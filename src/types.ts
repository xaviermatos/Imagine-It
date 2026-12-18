export type NanoBananaModel =
  | 'gemini-3.1-flash-lite-image'
  | 'gemini-nano-banana-2.1'
  | 'gemini-3-pro-image';

export interface ModelOption {
  id: NanoBananaModel;
  name: string;
  badge: string;
  description: string;
  quotaNote: string;
  isCheapest?: boolean;
}

export const AVAILABLE_MODELS: ModelOption[] = [
  {
    id: 'gemini-3.1-flash-lite-image',
    name: 'Nano-Banana Lite',
    badge: 'Cheapest & Fastest',
    description: 'Lowest token cost and highest free tier allowance. Great for rapid generation.',
    quotaNote: 'Best for free tier keys with highest request allowance.',
    isCheapest: true,
  },
  {
    id: 'gemini-nano-banana-2.1',
    name: 'Nano-Banana 2.1',
    badge: '1K Ultra HD',
    description: 'High-definition 1K resolution with enhanced material textures and lighting.',
    quotaNote: 'Uses more tokens per image. Requires active quota.',
  },
  {
    id: 'gemini-3-pro-image',
    name: 'Nano-Banana Pro',
    badge: 'Studio Grade',
    description: 'Highest fidelity commercial studio packshot rendering with maximum detail.',
    quotaNote: 'Professional grade model. Paid tier key recommended.',
  },
];

export type AspectRatioType = '1:1' | '16:9' | '9:16' | '3:4' | '4:3';

export interface ProductData {
  id: string;
  name: string;
  category: string;
  description: string;
  materialsColors: string;
  keyDetails: string;
  masterImageUrl?: string;
  masterSignature?: string;
  masterPrompt?: string;
  masterModelUsed?: string;
  createdAt: number;
}

export interface MediumDefinition {
  id: string;
  title: string;
  badge: string;
  category: 'Out-of-Home' | 'Print' | 'Digital' | 'Retail' | 'Experiential';
  iconName: string;
  aspectRatio: AspectRatioType;
  description: string;
  defaultPromptModifier: string;
  defaultTagline: string;
  vibeOptions: string[];
}

export interface MediumShotState {
  mediumId: string;
  mediumTitle: string;
  imageUrl?: string;
  prompt?: string;
  aspectRatio: AspectRatioType;
  vibe: string;
  tagline: string;
  modelUsed?: string;
  status: 'idle' | 'generating' | 'completed' | 'error';
  error?: string;
  createdAt?: number;
}
