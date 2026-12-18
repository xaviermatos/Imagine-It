import express, { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = parseInt(process.env.PORT || '3000', 10);

// Trust first proxy hop (e.g. Cloud Run LB) so req.ip cannot be trivially spoofed via X-Forwarded-For
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Safe HTTP security headers (preserving iframe embedding in preview & Google Auth popups)
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  next();
});

// Route-scoped JSON body limits: 15mb only for medium reference uploads, 1mb everywhere else
app.use('/api/imagine/medium', express.json({ limit: '15mb' }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Deterministic HMAC secret derived from server key so signatures & cookies survive restarts
const SERVER_SECRET_SEED =
  process.env.QUOTA_SECRET || process.env.GEMINI_API_KEY || crypto.randomBytes(32).toString('hex');
const SERVER_HMAC_KEY = crypto
  .createHash('sha256')
  .update(`imagine-it-hmac:${SERVER_SECRET_SEED}`)
  .digest();

const VALID_ASPECT_RATIOS = ['1:1', '3:4', '4:3', '9:16', '16:9'] as const;
const VALID_IMAGE_MODELS = ['gemini-3.1-flash-lite-image', 'gemini-nano-banana-2.1', 'gemini-3-pro-image'] as const;
const LITE_IMAGE_MODEL = 'gemini-3.1-flash-lite-image';

// Burst rate limiter (applies to all requests to prevent flooding)
const userUsageMap = new Map<string, { count: number; resetTime: number }>();
const MAX_REQUESTS_PER_WINDOW = 15;
const TIME_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

// Persistent quota & global circuit-breaker configuration
const QUOTA_FILE_PATH = path.resolve(__dirname, '.server-quota.json');
const MAX_FREE_IMAGE_USES_PER_WEEK = 2;
const MAX_FREE_ENHANCE_USES_PER_WEEK = 6;
const MAX_DAILY_FREE_IMAGES = Math.max(10, parseInt(process.env.MAX_DAILY_FREE_IMAGES || '100', 10) || 100);
const MAX_DAILY_FREE_ENHANCES = Math.max(20, parseInt(process.env.MAX_DAILY_FREE_ENHANCES || '300', 10) || 300);
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const VISITOR_COOKIE_NAME = 'imagine_it_q';

interface QuotaBucket {
  count: number;
  weekStart: number;
}

interface PersistedQuotaState {
  ipImages: Record<string, QuotaBucket>;
  ipEnhances: Record<string, QuotaBucket>;
  visitorImages: Record<string, QuotaBucket>;
  globalDailyImages: { count: number; dayStart: number };
  globalDailyEnhances: { count: number; dayStart: number };
}

const createEmptyQuotaState = (): PersistedQuotaState => ({
  ipImages: {},
  ipEnhances: {},
  visitorImages: {},
  globalDailyImages: { count: 0, dayStart: Date.now() },
  globalDailyEnhances: { count: 0, dayStart: Date.now() },
});

const loadQuotaState = (): PersistedQuotaState => {
  try {
    if (fs.existsSync(QUOTA_FILE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(QUOTA_FILE_PATH, 'utf8'));
      const base = createEmptyQuotaState();
      return {
        ipImages: parsed.ipImages || base.ipImages,
        ipEnhances: parsed.ipEnhances || base.ipEnhances,
        visitorImages: parsed.visitorImages || base.visitorImages,
        globalDailyImages: parsed.globalDailyImages || base.globalDailyImages,
        globalDailyEnhances: parsed.globalDailyEnhances || base.globalDailyEnhances,
      };
    }
  } catch (err) {
    console.warn('[Imagine It!] Could not load persisted quota file, starting fresh.');
  }
  return createEmptyQuotaState();
};

const quotaState: PersistedQuotaState = loadQuotaState();

const pruneAndSaveQuotaState = () => {
  const now = Date.now();
  for (const map of [quotaState.ipImages, quotaState.ipEnhances, quotaState.visitorImages]) {
    for (const key of Object.keys(map)) {
      if (now - map[key].weekStart > WEEK_MS) {
        delete map[key];
      }
    }
  }
  try {
    fs.writeFileSync(QUOTA_FILE_PATH, JSON.stringify(quotaState), { mode: 0o600 });
  } catch (err) {
    // Non-fatal in read-only environments
  }
};

const signHmac = (payload: string): string => {
  return crypto.createHmac('sha256', SERVER_HMAC_KEY).update(payload).digest('hex');
};

const timingSafeEqualHex = (a: string, b: string): boolean => {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
};

const parseCookies = (cookieHeader?: string): Record<string, string> => {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const pair of cookieHeader.split(';')) {
    const idx = pair.indexOf('=');
    if (idx > 0) {
      const k = pair.slice(0, idx).trim();
      const v = pair.slice(idx + 1).trim();
      try {
        result[k] = decodeURIComponent(v);
      } catch {
        result[k] = v;
      }
    }
  }
  return result;
};

const getOrIssueVisitorId = (req: Request, res: Response): string => {
  const cookies = parseCookies(req.headers.cookie);
  const raw = cookies[VISITOR_COOKIE_NAME];
  if (raw) {
    const parts = raw.split('.');
    if (parts.length === 2 && /^[a-zA-Z0-9_-]{12,64}$/.test(parts[0])) {
      const expectedSig = signHmac(`visitor:${parts[0]}`);
      if (timingSafeEqualHex(parts[1], expectedSig)) {
        return parts[0];
      }
    }
  }

  const newId = crypto.randomBytes(16).toString('hex');
  const sig = signHmac(`visitor:${newId}`);
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const cookieFlags = [
    `${VISITOR_COOKIE_NAME}=${encodeURIComponent(`${newId}.${sig}`)}`,
    'HttpOnly',
    'Path=/',
    `Max-Age=${Math.floor(WEEK_MS / 1000)}`,
    isHttps ? 'SameSite=None; Secure; Partitioned' : 'SameSite=Lax',
  ].join('; ');
  res.setHeader('Set-Cookie', cookieFlags);
  return newId;
};

const signMasterImage = (imageDataUrl: string): string => {
  const imgHash = crypto.createHash('sha256').update(imageDataUrl).digest('hex');
  return signHmac(`master:${imgHash}`);
};

const verifyMasterImageSignature = (imageDataUrl: string, sig?: unknown): boolean => {
  if (typeof sig !== 'string' || !sig) return false;
  const expected = signMasterImage(imageDataUrl);
  return timingSafeEqualHex(sig, expected);
};

const DISALLOWED_HUMAN_PATTERN =
  /\b(human|humans|people|person|persons|portrait|portraits|selfie|selfies|headshot|headshots|mannequin|mannequins|influencer|influencers|celebrity|celebrities|actor|actors|actress|actresses|human\s+face|human\s+faces|human\s+body|human\s+bodies|human\s+model|fashion\s+model|a\s+man|a\s+woman|a\s+boy|a\s+girl|a\s+child|a\s+baby|a\s+kid|a\s+person)\b/i;

const NO_HUMANS_POLICY_MESSAGE =
  'Imagine It! generates physical products and commercial scenes only — humans, people, faces, and portraits are not generated.';

const containsHumanGenerationRequest = (...fields: Array<string | undefined>): boolean => {
  const combined = fields.filter(Boolean).join(' ');
  return DISALLOWED_HUMAN_PATTERN.test(combined);
};

const getClientIp = (req: Request): string => {
  return req.ip || req.socket.remoteAddress || 'unknown_client';
};

const checkRateLimit = (req: Request, res: Response): boolean => {
  const clientId = getClientIp(req);
  const now = Date.now();

  let record = userUsageMap.get(clientId);
  if (!record || now > record.resetTime) {
    record = { count: 1, resetTime: now + TIME_WINDOW_MS };
    userUsageMap.set(clientId, record);
    return true;
  }

  record.count += 1;
  if (record.count > MAX_REQUESTS_PER_WINDOW) {
    res.status(429).json({
      error: 'You have made too many requests in a short time. Please wait a few minutes before trying again.',
      code: 'RATE_LIMIT_EXCEEDED',
    });
    return false;
  }
  return true;
};

const consumeFreeImageQuota = (req: Request, res: Response): { allowed: boolean; reason?: 'USER_LIMIT' | 'GLOBAL_CAP'; visitorId: string } => {
  const now = Date.now();
  const ip = getClientIp(req);
  const visitorId = getOrIssueVisitorId(req, res);

  // 1. Global Daily Server-Key Circuit Breaker
  if (now - quotaState.globalDailyImages.dayStart > DAY_MS) {
    quotaState.globalDailyImages = { count: 0, dayStart: now };
  }
  if (quotaState.globalDailyImages.count >= MAX_DAILY_FREE_IMAGES) {
    return { allowed: false, reason: 'GLOBAL_CAP', visitorId };
  }

  // 2. Per-IP Weekly Limit
  let ipBucket = quotaState.ipImages[ip];
  if (!ipBucket || now - ipBucket.weekStart > WEEK_MS) {
    ipBucket = { count: 0, weekStart: now };
  }

  // 3. Per-Signed-Cookie Weekly Limit
  let visitorBucket = quotaState.visitorImages[visitorId];
  if (!visitorBucket || now - visitorBucket.weekStart > WEEK_MS) {
    visitorBucket = { count: 0, weekStart: now };
  }

  if (ipBucket.count >= MAX_FREE_IMAGE_USES_PER_WEEK || visitorBucket.count >= MAX_FREE_IMAGE_USES_PER_WEEK) {
    quotaState.ipImages[ip] = ipBucket;
    quotaState.visitorImages[visitorId] = visitorBucket;
    return { allowed: false, reason: 'USER_LIMIT', visitorId };
  }

  ipBucket.count += 1;
  visitorBucket.count += 1;
  quotaState.globalDailyImages.count += 1;
  quotaState.ipImages[ip] = ipBucket;
  quotaState.visitorImages[visitorId] = visitorBucket;
  pruneAndSaveQuotaState();

  return { allowed: true, visitorId };
};

const refundFreeImageQuota = (req: Request, visitorId: string) => {
  const ip = getClientIp(req);
  if (quotaState.ipImages[ip] && quotaState.ipImages[ip].count > 0) {
    quotaState.ipImages[ip].count -= 1;
  }
  if (quotaState.visitorImages[visitorId] && quotaState.visitorImages[visitorId].count > 0) {
    quotaState.visitorImages[visitorId].count -= 1;
  }
  if (quotaState.globalDailyImages.count > 0) {
    quotaState.globalDailyImages.count -= 1;
  }
  pruneAndSaveQuotaState();
};

const consumeFreeEnhanceQuota = (req: Request): boolean => {
  const now = Date.now();
  const ip = getClientIp(req);

  if (now - quotaState.globalDailyEnhances.dayStart > DAY_MS) {
    quotaState.globalDailyEnhances = { count: 0, dayStart: now };
  }
  if (quotaState.globalDailyEnhances.count >= MAX_DAILY_FREE_ENHANCES) {
    return false;
  }

  let ipBucket = quotaState.ipEnhances[ip];
  if (!ipBucket || now - ipBucket.weekStart > WEEK_MS) {
    ipBucket = { count: 0, weekStart: now };
  }

  if (ipBucket.count >= MAX_FREE_ENHANCE_USES_PER_WEEK) {
    quotaState.ipEnhances[ip] = ipBucket;
    return false;
  }

  ipBucket.count += 1;
  quotaState.globalDailyEnhances.count += 1;
  quotaState.ipEnhances[ip] = ipBucket;
  pruneAndSaveQuotaState();
  return true;
};

// Strip control characters and collapse newlines to prevent prompt-delimiter injection
const sanitizeString = (val: unknown, maxLen: number): string => {
  if (typeof val !== 'string') return '';
  return val
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
};

// Verify uploaded image magic bytes match declared MIME type (PNG, JPEG, or WebP)
const verifyImageMagicBytes = (mimeType: string, base64Data: string): boolean => {
  try {
    const header = Buffer.from(base64Data.slice(0, 32), 'base64');
    if (header.length < 12) return false;
    if (mimeType === 'image/png') {
      return header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4e && header[3] === 0x47;
    }
    if (mimeType === 'image/jpeg' || mimeType === 'image/jpg') {
      return header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
    }
    if (mimeType === 'image/webp') {
      return (
        header.subarray(0, 4).toString('ascii') === 'RIFF' &&
        header.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    }
    return false;
  } catch {
    return false;
  }
};

const extractCustomApiKey = (req?: Request): string | null => {
  const headerKey = req?.headers['x-gemini-api-key'];
  const raw = (Array.isArray(headerKey) ? headerKey[0] : headerKey) || req?.body?.customApiKey;
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw.trim();
  }
  return null;
};

// Shared Google GenAI client with required User-Agent and BYOK support
const getAiClient = (req?: Request, requireCustomKey = false) => {
  const customKey = extractCustomApiKey(req);
  const apiKey = requireCustomKey ? customKey : (customKey || process.env.GEMINI_API_KEY);

  if (!apiKey) {
    throw new Error('Please enter a Gemini API Key to continue.');
  }
  return {
    hasCustomKey: Boolean(customKey),
    ai: new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    }),
  };
};

// Vision guardrail for custom uploaded reference photos ("Use My Own Photo")
const checkUploadedImageContainsHuman = async (
  ai: GoogleGenAI,
  mimeType: string,
  base64Data: string
): Promise<boolean> => {
  try {
    const checkResp = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: {
        parts: [
          { inlineData: { mimeType, data: base64Data } },
          {
            text: 'Safety & policy check: Does this image show any human being, person, face, portrait, hand, or body? Reply strictly in JSON: {"containsHuman": boolean}.',
          },
        ],
      },
      config: {
        responseMimeType: 'application/json',
      },
    });
    const parsed = JSON.parse(checkResp.text || '{}');
    return Boolean(parsed.containsHuman);
  } catch (err) {
    // Fail closed if vision policy check cannot verify custom upload
    console.warn('[Imagine It!] Vision check error, failing closed for custom upload.');
    return true;
  }
};

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// Endpoint to validate a user's Bring-Your-Own-Key (never uses server key)
app.post('/api/validate-key', async (req: Request, res: Response) => {
  if (!checkRateLimit(req, res)) return;

  try {
    const customKey = extractCustomApiKey(req);
    if (!customKey || customKey.length > 256) {
      res.status(400).json({
        success: false,
        valid: false,
        error: 'Please provide a valid Gemini API key.',
      });
      return;
    }

    const { ai } = getAiClient(req, true);
    const testResponse = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: 'Respond with the word "VALID"',
    });
    const text = testResponse.text || '';
    res.json({ success: true, valid: true, response: text.trim() });
  } catch (error: any) {
    console.warn('[Imagine It!] Key validation failed:', error?.message);
    res.status(400).json({
      success: false,
      valid: false,
      error: 'Invalid Gemini API Key. Please check your key and try again.',
    });
  }
});

// Endpoint to generate the Master Product Studio Shot (Canonical reference)
app.post('/api/imagine/master', async (req: Request, res: Response) => {
  if (!checkRateLimit(req, res)) return;

  let consumedVisitorId: string | null = null;
  let activeModelName: string = LITE_IMAGE_MODEL;
  try {
    const productName = sanitizeString(req.body?.productName, 120);
    const productDescription = sanitizeString(req.body?.productDescription, 1200);
    const category = sanitizeString(req.body?.category, 80) || 'Consumer Product';
    const materialsColors = sanitizeString(req.body?.materialsColors, 400);
    const keyDetails = sanitizeString(req.body?.keyDetails, 400);
    const rawAspectRatio = req.body?.aspectRatio;
    const aspectRatio = VALID_ASPECT_RATIOS.includes(rawAspectRatio) ? rawAspectRatio : '1:1';
    const requestedModel = req.body?.model;

    if (!productName || !productDescription) {
      res.status(400).json({ error: 'Please enter a product name and description.' });
      return;
    }

    if (containsHumanGenerationRequest(productName, productDescription, category, materialsColors, keyDetails)) {
      res.status(400).json({
        error: NO_HUMANS_POLICY_MESSAGE,
        code: 'HUMAN_GENERATION_DISALLOWED',
      });
      return;
    }

    const { ai, hasCustomKey } = getAiClient(req);

    // Server-side enforcement: free weekly users are locked to 2/week + global cap + Nano-Banana Lite
    if (!hasCustomKey) {
      const quota = consumeFreeImageQuota(req, res);
      if (!quota.allowed) {
        const message =
          quota.reason === 'GLOBAL_CAP'
            ? 'Free community generation capacity is full for today. Enter your own free Gemini API key to continue generating immediately!'
            : 'You have reached the 2 free weekly image generation limit. Enter your own Gemini API key to keep generating.';
        res.status(429).json({
          error: message,
          code: 'WEEKLY_FREE_LIMIT_EXCEEDED',
        });
        return;
      }
      consumedVisitorId = quota.visitorId;
    }

    const selectedModel =
      hasCustomKey && VALID_IMAGE_MODELS.includes(requestedModel) ? requestedModel : LITE_IMAGE_MODEL;
    activeModelName = selectedModel;

    const masterPrompt = [
      `Master commercial studio packshot photograph of a physical product named "${productName}".`,
      `Product Category: ${category}.`,
      `Product Description & Concept: ${productDescription}.`,
      materialsColors ? `Materials, Finish & Color Palette: ${materialsColors}.` : '',
      keyDetails ? `Distinctive Visual Details, Logo & Form: ${keyDetails}.` : '',
      'Photography & Lighting: Ultra-high-end commercial studio product photography.',
      'Isolated centered framing on an elegant seamless neutral matte backdrop with subtle soft studio shadow.',
      'Clean professional three-point studio lighting highlighting the product contours, premium textures, crisp edges, and craftsmanship.',
      'Razor sharp focus, 8K commercial catalog quality.',
      'STRICT NEGATIVE CONSTRAINT: ABSOLUTELY NO PEOPLE. NO HUMANS. NO FACES. NO HANDS. NO BODIES. NO SILHOUETTES. NO MANNEQUINS. Only the pristine physical product.',
    ].filter(Boolean).join('\n');

    console.log(`[Imagine It!] Generating Master Shot for "${productName}" using model ${selectedModel}`);

    const imageConfig: { aspectRatio: '1:1' | '3:4' | '4:3' | '9:16' | '16:9'; imageSize?: '1K' | '2K' | '4K' } = {
      aspectRatio,
    };
    if (selectedModel === 'gemini-nano-banana-2.1' || selectedModel === 'gemini-3-pro-image') {
      imageConfig.imageSize = '1K';
    }

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents: {
        parts: [{ text: masterPrompt }],
      },
      config: {
        imageConfig,
      },
    });

    let imageUrl: string | null = null;
    let textResponse = '';

    for (const part of response.candidates?.[0]?.content?.parts ?? []) {
      if (part.inlineData?.data) {
        const base64Data = part.inlineData.data;
        const mime = part.inlineData.mimeType || 'image/png';
        imageUrl = `data:${mime};base64,${base64Data}`;
      } else if (part.text) {
        textResponse += part.text;
      }
    }

    if (!imageUrl) {
      if (consumedVisitorId) refundFreeImageQuota(req, consumedVisitorId);
      res.status(502).json({
        error: 'The AI model hit a token limit or did not return an image. Please try with a shorter description.',
        code: 'TOKEN_LIMIT_OR_EMPTY',
      });
      return;
    }

    res.json({
      success: true,
      imageUrl,
      masterSignature: signMasterImage(imageUrl),
      prompt: masterPrompt,
      modelUsed: selectedModel,
      textResponse,
    });
  } catch (error: any) {
    if (consumedVisitorId) refundFreeImageQuota(req, consumedVisitorId);
    console.error('[Imagine It!] Error in /api/imagine/master:', error?.message || error);
    const errStr = String(error?.message || '').toLowerCase();
    if (errStr.includes('quota') || errStr.includes('resource') || errStr.includes('token') || errStr.includes('limit') || errStr.includes('429')) {
      res.status(429).json({
        error: `Quota or token limit reached on model "${activeModelName}". If using a free tier key, switch to Nano-Banana Lite or check billing in Google AI Studio.`,
        code: 'TOKEN_LIMIT_EXCEEDED',
      });
      return;
    }
    res.status(500).json({
      error: 'Failed to generate master shot. Please try again.',
      code: 'SERVER_ERROR',
    });
  }
});

// Endpoint to generate a specific medium shot maintaining consistency with the Master Image
app.post('/api/imagine/medium', async (req: Request, res: Response) => {
  if (!checkRateLimit(req, res)) return;

  let consumedVisitorId: string | null = null;
  let activeModelName: string = LITE_IMAGE_MODEL;
  try {
    const productName = sanitizeString(req.body?.productName, 120);
    const productDescription = sanitizeString(req.body?.productDescription, 1200);
    const mediumId = sanitizeString(req.body?.mediumId, 64);
    const mediumTitle = sanitizeString(req.body?.mediumTitle, 80);
    const mediumPromptModifier = sanitizeString(req.body?.mediumPromptModifier, 600);
    const vibe = sanitizeString(req.body?.vibe, 80) || 'Clean lighting';
    const tagline = sanitizeString(req.body?.tagline, 140);
    const rawAspectRatio = req.body?.aspectRatio;
    const aspectRatio = VALID_ASPECT_RATIOS.includes(rawAspectRatio) ? rawAspectRatio : '1:1';
    const requestedModel = req.body?.model;
    const masterImageBase64 = req.body?.masterImageBase64;
    const masterSignature = req.body?.masterSignature;

    if (!mediumTitle) {
      res.status(400).json({ error: 'Medium title is required.' });
      return;
    }

    if (containsHumanGenerationRequest(productName, productDescription, mediumTitle, mediumPromptModifier, tagline)) {
      res.status(400).json({
        error: NO_HUMANS_POLICY_MESSAGE,
        code: 'HUMAN_GENERATION_DISALLOWED',
      });
      return;
    }

    let parsedMimeType: string | null = null;
    let parsedImageData: string | null = null;
    if (masterImageBase64 !== undefined && masterImageBase64 !== null) {
      if (
        typeof masterImageBase64 !== 'string' ||
        masterImageBase64.length > 14 * 1024 * 1024
      ) {
        res.status(400).json({ error: 'Invalid reference image size.' });
        return;
      }
      const match = masterImageBase64.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/);
      if (!match || !verifyImageMagicBytes(match[1], match[2])) {
        res.status(400).json({ error: 'Invalid reference image format.' });
        return;
      }
      parsedMimeType = match[1];
      parsedImageData = match[2];
    }

    const { ai, hasCustomKey } = getAiClient(req);

    // If user uploaded their own photo (not server-signed by /api/imagine/master), run vision guardrail first
    if (parsedMimeType && parsedImageData && !verifyMasterImageSignature(masterImageBase64, masterSignature)) {
      const hasHuman = await checkUploadedImageContainsHuman(ai, parsedMimeType, parsedImageData);
      if (hasHuman) {
        res.status(400).json({
          error: NO_HUMANS_POLICY_MESSAGE,
          code: 'HUMAN_GENERATION_DISALLOWED',
        });
        return;
      }
    }

    // Server-side enforcement: free weekly users are locked to 2/week + global cap + Nano-Banana Lite
    if (!hasCustomKey) {
      const quota = consumeFreeImageQuota(req, res);
      if (!quota.allowed) {
        const message =
          quota.reason === 'GLOBAL_CAP'
            ? 'Free community generation capacity is full for today. Enter your own free Gemini API key to continue generating immediately!'
            : 'You have reached the 2 free weekly image generation limit. Enter your own Gemini API key to keep generating.';
        res.status(429).json({
          error: message,
          code: 'WEEKLY_FREE_LIMIT_EXCEEDED',
        });
        return;
      }
      consumedVisitorId = quota.visitorId;
    }

    const selectedModel =
      hasCustomKey && VALID_IMAGE_MODELS.includes(requestedModel) ? requestedModel : LITE_IMAGE_MODEL;
    activeModelName = selectedModel;

    const mediumInstruction = [
      `You are creating a real-world ad for the physical product "${productName}" in this place: "${mediumTitle}".`,
      `Scene Details: ${mediumPromptModifier}`,
      `Lighting and Mood: ${vibe}.`,
      tagline ? `Ad Text to Print: "${tagline}".` : '',
      `Product Idea: ${productDescription || productName}.`,
      '',
      'IMPORTANT RULES:',
      '1. EXACT MATCH: Keep the exact same shape, color, and design as the reference product image.',
      '2. REAL LOOK: Make it look like a real photo of an ad.',
      '3. NO PEOPLE: NO PEOPLE. NO HUMANS. NO FACES. NO HANDS. NO BODIES. The scene must be completely empty of any people.',
    ].filter(Boolean).join('\n');

    console.log(`[Imagine It!] Generating Medium "${mediumTitle}" (${mediumId}) using model ${selectedModel}`);

    const parts: any[] = [];

    if (parsedMimeType && parsedImageData) {
      parts.push({
        inlineData: { mimeType: parsedMimeType, data: parsedImageData },
      });
      parts.push({
        text: `REFERENCE IMAGE: Copy the exact physical product from this image into the ad below.\n\n${mediumInstruction}`,
      });
    } else {
      parts.push({ text: mediumInstruction });
    }

    const imageConfig: { aspectRatio: '1:1' | '3:4' | '4:3' | '9:16' | '16:9'; imageSize?: '1K' | '2K' | '4K' } = {
      aspectRatio,
    };
    if (selectedModel === 'gemini-nano-banana-2.1' || selectedModel === 'gemini-3-pro-image') {
      imageConfig.imageSize = '1K';
    }

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents: { parts },
      config: {
        imageConfig,
      },
    });

    let imageUrl: string | null = null;
    let textResponse = '';

    for (const part of response.candidates?.[0]?.content?.parts ?? []) {
      if (part.inlineData?.data) {
        const base64Data = part.inlineData.data;
        const mime = part.inlineData.mimeType || 'image/png';
        imageUrl = `data:${mime};base64,${base64Data}`;
      } else if (part.text) {
        textResponse += part.text;
      }
    }

    if (!imageUrl) {
      if (consumedVisitorId) refundFreeImageQuota(req, consumedVisitorId);
      res.status(502).json({
        error: 'The AI model hit a token limit or did not return an image. Please try again.',
        code: 'TOKEN_LIMIT_OR_EMPTY',
      });
      return;
    }

    res.json({
      success: true,
      imageUrl,
      mediumId,
      mediumTitle,
      prompt: mediumInstruction,
      modelUsed: selectedModel,
      aspectRatio,
      textResponse,
    });
  } catch (error: any) {
    if (consumedVisitorId) refundFreeImageQuota(req, consumedVisitorId);
    console.error('[Imagine It!] Error in /api/imagine/medium:', error?.message || error);
    const errStr = String(error?.message || '').toLowerCase();
    if (errStr.includes('quota') || errStr.includes('resource') || errStr.includes('token') || errStr.includes('limit') || errStr.includes('429')) {
      res.status(429).json({
        error: `Quota or token limit reached on model "${activeModelName}". If using a free tier key, switch to Nano-Banana Lite or check billing in Google AI Studio.`,
        code: 'TOKEN_LIMIT_EXCEEDED',
      });
      return;
    }
    res.status(500).json({
      error: 'Failed to generate medium shot. Please try again.',
      code: 'SERVER_ERROR',
    });
  }
});

// Endpoint to enhance product description using cheapest text model
app.post('/api/enhance-prompt', async (req: Request, res: Response) => {
  if (!checkRateLimit(req, res)) return;

  try {
    const productName = sanitizeString(req.body?.productName, 120);
    const productDescription = sanitizeString(req.body?.productDescription, 1200);
    const category = sanitizeString(req.body?.category, 80);

    if (!productName) {
      res.status(400).json({ error: 'Product name is required.' });
      return;
    }

    if (containsHumanGenerationRequest(productName, productDescription, category)) {
      res.status(400).json({
        error: NO_HUMANS_POLICY_MESSAGE,
        code: 'HUMAN_GENERATION_DISALLOWED',
      });
      return;
    }

    const { ai, hasCustomKey } = getAiClient(req);
    if (!hasCustomKey && !consumeFreeEnhanceQuota(req)) {
      res.status(429).json({
        error: 'Weekly free AI polish limit reached. Enter your own Gemini API key for unlimited prompt enhancements.',
        code: 'RATE_LIMIT_EXCEEDED',
      });
      return;
    }

    const model = 'gemini-3.1-flash-lite';

    const prompt = `You are a friendly brand helper for the app "Imagine It!".
Write simple, clear details for this physical product (NO humans or people):
1. "enhancedDescription": A short 2 sentence description of how the product looks.
2. "materialsColors": Simple colors and materials (e.g., matte black plastic, silver metal).
3. "keyDetails": 2 key features.
4. "taglines": Short catchy slogans for:
   - "billboard": short ad (max 4 words)
   - "newspaper": short ad (max 6 words)
   - "social": fun post hook
   - "subway": station ad
   - "magazine": cool tag

Return ONLY valid JSON:
{
  "enhancedDescription": "...",
  "materialsColors": "...",
  "keyDetails": "...",
  "taglines": {
    "billboard": "...",
    "newspaper": "...",
    "social": "...",
    "subway": "...",
    "magazine": "..."
  }
}

Product Name: ${productName}
Category: ${category || 'Product'}
User Idea: ${productDescription || 'A physical consumer product'}`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error('[Imagine It!] Error in /api/enhance-prompt:', error?.message || error);
    const errStr = String(error?.message || '').toLowerCase();
    if (errStr.includes('quota') || errStr.includes('resource') || errStr.includes('token') || errStr.includes('limit')) {
      res.status(429).json({
        error: 'You have reached the AI token limit. Please wait a minute and try again.',
        code: 'TOKEN_LIMIT_EXCEEDED',
      });
      return;
    }
    res.status(500).json({
      error: 'Could not enhance prompt right now.',
      code: 'SERVER_ERROR',
    });
  }
});

// Sanitized Express error handler (never expose stack traces or internal details on /api/*)
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (req.path.startsWith('/api/')) {
    const status = typeof err?.status === 'number' && err.status >= 400 && err.status < 500 ? err.status : 400;
    res.status(status).json({
      error: status === 413 ? 'Request payload is too large.' : 'Invalid request payload.',
      code: 'BAD_REQUEST',
    });
    return;
  }
  next(err);
});

// Setup Vite in development or static serve in production
async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`[Imagine It!] Server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('[Imagine It!] Failed to start server:', err);
});
