import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  ProductData,
  MediumDefinition,
  MediumShotState,
  NanoBananaModel,
  AspectRatioType,
} from './types';
import {
  DEFAULT_MEDIUMS,
  SHOWCASE_CAMPAIGNS,
} from './constants/presets';
import { Header } from './components/Header';
import { ProductForm } from './components/ProductForm';
import { MasterProductView } from './components/MasterProductView';
import { MediumSelector } from './components/MediumSelector';
import { CampaignGallery } from './components/CampaignGallery';
import { ConsistencyComparator } from './components/ConsistencyComparator';
import { LightboxModal } from './components/LightboxModal';
import { ApiKeyModal } from './components/ApiKeyModal';
import { AdminAnalyticsModal } from './components/AdminAnalyticsModal';
import { WorkspaceBar } from './components/WorkspaceBar';
import { auth, logVisitorSession, logAppAction } from './firebase';
import { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { getFreeUsesStatus, consumeFreeUse } from './utils/freeUses';
import { containsHumanGenerationRequest, NO_HUMANS_POLICY_MESSAGE } from './utils/contentPolicy';
import {
  SavedWorkspace,
  SavedMediumSetting,
  getLocalWorkspaces,
  saveLocalWorkspace,
  deleteLocalWorkspace,
  loadCloudWorkspaces,
  saveCloudWorkspace,
  deleteCloudWorkspace,
  transferLocalWorkspacesToCloud,
} from './utils/workspaces';
import {
  Sparkles,
  AlertCircle,
  Eye,
  Wand2,
  Lock,
  ArrowRight,
  Shield,
  Zap,
  Layers,
  SlidersHorizontal,
  UserX,
} from 'lucide-react';

export default function App() {
  const [model, setModel] = useState<NanoBananaModel>('gemini-3.1-flash-lite-image');

  // Theme state: defaults to original dark mode, persisted in localStorage
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('imagine_it_theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('imagine_it_theme', theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Mode: 'showcase' (demo gallery with zero token cost) vs 'custom' (live studio)
  const [activeMode, setActiveMode] = useState<'showcase' | 'custom'>('showcase');

  // Automatically log visitor session on mount
  useEffect(() => {
    logVisitorSession();
  }, []);

  // BYOK API Key from localStorage
  const [customApiKey, setCustomApiKey] = useState<string>(() => {
    return localStorage.getItem('imagine_it_gemini_api_key') || '';
  });
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [keyModalBanner, setKeyModalBanner] = useState<string | undefined>(undefined);
  const [hasMadeChoice, setHasMadeChoice] = useState<boolean>(false);

  // Google Auth & Saved Workspaces state
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [localWorkspaces, setLocalWorkspaces] = useState<SavedWorkspace[]>(() => getLocalWorkspaces());
  const [cloudWorkspaces, setCloudWorkspaces] = useState<SavedWorkspace[]>([]);
  const [workspaceBusy, setWorkspaceBusy] = useState(false);
  const [workspaceStatus, setWorkspaceStatus] = useState<string | null>(null);
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);
  const [showTransferBanner, setShowTransferBanner] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setLocalWorkspaces(getLocalWorkspaces());
      if (nextUser) {
        setShowTransferBanner(true);
        try {
          const items = await loadCloudWorkspaces(nextUser.uid);
          setCloudWorkspaces(items);
        } catch (err) {
          console.error('Failed to load cloud workspaces:', err);
        }
      } else {
        setCloudWorkspaces([]);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setWorkspaceError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error('Google sign-in error:', err);
      setWorkspaceError(err?.message || 'Could not sign in with Google.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleGoogleSignOut = async () => {
    try {
      await signOut(auth);
      setCloudWorkspaces([]);
      setWorkspaceStatus('Signed out.');
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  // Active showcase campaign
  const [activeShowcaseId, setActiveShowcaseId] = useState<string>('aurasphere');
  const activeShowcase =
    SHOWCASE_CAMPAIGNS.find((c) => c.id === activeShowcaseId) || SHOWCASE_CAMPAIGNS[0];

  // Custom Product state (for live studio) - unpopulated by default
  const [customProduct, setCustomProduct] = useState<ProductData>(() => {
    return {
      id: 'custom_prod_' + Date.now(),
      name: '',
      category: '',
      description: '',
      materialsColors: '',
      keyDetails: '',
      createdAt: Date.now(),
    };
  });

  // Lock model to nano-banana-lite when using free weekly uses (no custom API key)
  useEffect(() => {
    if (!customApiKey.trim() && model !== 'gemini-3.1-flash-lite-image') {
      setModel('gemini-3.1-flash-lite-image');
    }
  }, [customApiKey, model]);

  const [mediums, setMediums] = useState<MediumDefinition[]>(DEFAULT_MEDIUMS);
  const [selectedMediumIds, setSelectedMediumIds] = useState<string[]>([
    'billboard',
    'newspaper',
    'social',
    'subway',
    'magazine',
  ]);

  // Medium states for Custom mode
  const [customMediumStates, setCustomMediumStates] = useState<Record<string, MediumShotState>>(() => {
    const initial: Record<string, MediumShotState> = {};
    DEFAULT_MEDIUMS.forEach((m) => {
      initial[m.id] = {
        mediumId: m.id,
        mediumTitle: m.title,
        aspectRatio: m.aspectRatio,
        vibe: m.vibeOptions[0] || 'Sunset Golden Hour',
        tagline: m.defaultTagline,
        status: 'idle',
      };
    });
    return initial;
  });

  const [isGeneratingMaster, setIsGeneratingMaster] = useState(false);
  const [isBatchGenerating, setIsBatchGenerating] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  // Modals
  const [lightboxData, setLightboxData] = useState<{
    imageUrl: string;
    title: string;
    prompt?: string;
  } | null>(null);

  const [comparatorMediumId, setComparatorMediumId] = useState<string | null>(null);

  // Save API key to localStorage
  const handleSaveKey = (key: string) => {
    setCustomApiKey(key);
    localStorage.setItem('imagine_it_gemini_api_key', key);
    setGlobalError(null);
  };

  const handleClearKey = () => {
    setCustomApiKey('');
    localStorage.removeItem('imagine_it_gemini_api_key');
  };

  // Switch Mode cleanly (ensures selection flag is set)
  const handleSwitchMode = (mode: 'showcase' | 'custom') => {
    setActiveMode(mode);
    setHasMadeChoice(true);
  };

  // Return to Welcome Screen
  const handleReturnHome = () => {
    setHasMadeChoice(false);
  };

  // Switch Showcase Campaign
  const handleSelectShowcase = (id: string) => {
    setActiveShowcaseId(id);
  };

  // Helper to make API headers including custom key if present
  const getRequestHeaders = () => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (customApiKey.trim()) {
      headers['x-gemini-api-key'] = customApiKey.trim();
    }
    return headers;
  };

  // Generate the Master Studio Shot in Live Studio
  const handleGenerateMaster = async (aspectRatio: AspectRatioType = '1:1') => {
    if (!customProduct.name || !customProduct.description) return;
    if (
      containsHumanGenerationRequest(
        customProduct.name,
        customProduct.category,
        customProduct.description,
        customProduct.materialsColors,
        customProduct.keyDetails
      )
    ) {
      setGlobalError(NO_HUMANS_POLICY_MESSAGE);
      return;
    }
    if (!customApiKey.trim()) {
      const { usesLeft } = getFreeUsesStatus();
      if (usesLeft <= 0) {
        setKeyModalBanner('You have used your 2 free weekly image generations! Please enter your Gemini API key to continue generating custom products.');
        setShowKeyModal(true);
        return;
      }
      consumeFreeUse();
    }
    setIsGeneratingMaster(true);
    setGlobalError(null);

    try {
      const response = await fetch('/api/imagine/master', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({
          productName: customProduct.name,
          productDescription: customProduct.description,
          category: customProduct.category,
          materialsColors: customProduct.materialsColors,
          keyDetails: customProduct.keyDetails,
          aspectRatio,
          model,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        if (data.code === 'WEEKLY_FREE_LIMIT_EXCEEDED') {
          setKeyModalBanner(data.error);
          setShowKeyModal(true);
        }
        throw new Error(data.error || 'Failed to generate master shot');
      }

      setCustomProduct((prev) => ({
        ...prev,
        masterImageUrl: data.imageUrl,
        masterSignature: data.masterSignature,
        masterPrompt: data.prompt,
        masterModelUsed: data.modelUsed,
      }));

      // Log telemetry action
      logAppAction('generate_master', { productName: customProduct.name, aspectRatio, model });
    } catch (err: any) {
      console.error('Error generating master:', err);
      setGlobalError(err.message || 'Failed to generate master shot.');
    } finally {
      setIsGeneratingMaster(false);
    }
  };

  // Generate a single medium shot in Live Studio
  const handleGenerateMedium = async (mediumId: string) => {
    const mediumDef = mediums.find((m) => m.id === mediumId);
    if (!mediumDef) return;

    const currentMediumState = customMediumStates[mediumId] || {
      mediumId,
      mediumTitle: mediumDef.title,
      aspectRatio: mediumDef.aspectRatio,
      vibe: mediumDef.vibeOptions[0] || 'Default',
      tagline: mediumDef.defaultTagline,
      status: 'idle',
    };

    if (
      containsHumanGenerationRequest(
        customProduct.name,
        customProduct.description,
        mediumDef.title,
        mediumDef.defaultPromptModifier,
        currentMediumState.tagline
      )
    ) {
      setGlobalError(NO_HUMANS_POLICY_MESSAGE);
      return;
    }

    if (!customApiKey.trim()) {
      const { usesLeft } = getFreeUsesStatus();
      if (usesLeft <= 0) {
        setKeyModalBanner('You have used your 2 free weekly image generations! Please enter your Gemini API key to continue generating custom products.');
        setShowKeyModal(true);
        return;
      }
      consumeFreeUse();
    }

    setCustomMediumStates((prev) => ({
      ...prev,
      [mediumId]: {
        ...currentMediumState,
        status: 'generating',
        error: undefined,
      },
    }));

    try {
      const response = await fetch('/api/imagine/medium', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({
          masterImageBase64: customProduct.masterImageUrl,
          masterSignature: customProduct.masterSignature,
          productName: customProduct.name,
          productDescription: customProduct.description,
          mediumId,
          mediumTitle: mediumDef.title,
          mediumPromptModifier: mediumDef.defaultPromptModifier,
          aspectRatio: currentMediumState.aspectRatio,
          vibe: currentMediumState.vibe,
          tagline: currentMediumState.tagline,
          model,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        if (data.code === 'WEEKLY_FREE_LIMIT_EXCEEDED') {
          setKeyModalBanner(data.error);
          setShowKeyModal(true);
        }
        throw new Error(data.error || 'Failed to imagine in medium');
      }

      setCustomMediumStates((prev) => ({
        ...prev,
        [mediumId]: {
          ...currentMediumState,
          imageUrl: data.imageUrl,
          prompt: data.prompt,
          modelUsed: data.modelUsed,
          status: 'completed',
          createdAt: Date.now(),
        },
      }));

      // Log telemetry action
      logAppAction('generate_medium', { mediumId, mediumTitle: mediumDef.title, model });
    } catch (err: any) {
      console.error(`Error generating medium ${mediumId}:`, err);
      setCustomMediumStates((prev) => ({
        ...prev,
        [mediumId]: {
          ...currentMediumState,
          status: 'error',
          error: err.message || 'Generation failed',
        },
      }));
    }
  };

  // Batch imagine all selected mediums in Live Studio
  const handleImagineAllSelected = async () => {
    if (!customApiKey.trim()) {
      const { usesLeft } = getFreeUsesStatus();
      if (usesLeft <= 0) {
        setKeyModalBanner('You have used your 2 free weekly image generations! Please enter your Gemini API key to continue generating custom products.');
        setShowKeyModal(true);
        return;
      }
    }
    if (!customProduct.masterImageUrl || selectedMediumIds.length === 0 || isBatchGenerating) {
      return;
    }
    setIsBatchGenerating(true);
    setGlobalError(null);

    for (const id of selectedMediumIds) {
      if (!customApiKey.trim() && getFreeUsesStatus().usesLeft <= 0) {
        setKeyModalBanner('You reached your 2 free weekly image generations! Enter your Gemini API key to generate additional mediums.');
        setShowKeyModal(true);
        break;
      }
      await handleGenerateMedium(id);
    }

    setIsBatchGenerating(false);
  };

  // Toggle selection of a medium
  const handleToggleMedium = (id: string) => {
    setSelectedMediumIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => setSelectedMediumIds(mediums.map((m) => m.id));
  const handleClearAll = () => setSelectedMediumIds([]);

  const handleUpdateMediumState = (id: string, updates: Partial<MediumShotState>) => {
    setCustomMediumStates((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] || {
          mediumId: id,
          mediumTitle: '',
          aspectRatio: '1:1',
          vibe: 'Default',
          tagline: '',
          status: 'idle',
        }),
        ...updates,
      },
    }));
  };

  const handleAddCustomMedium = (customDef: MediumDefinition) => {
    setMediums((prev) => [...prev, customDef]);
    setSelectedMediumIds((prev) => [...prev, customDef.id]);
    setCustomMediumStates((prev) => ({
      ...prev,
      [customDef.id]: {
        mediumId: customDef.id,
        mediumTitle: customDef.title,
        aspectRatio: customDef.aspectRatio,
        vibe: customDef.vibeOptions[0] || 'Default',
        tagline: customDef.defaultTagline,
        status: 'idle',
      },
    }));
  };

  const handleApplyTaglines = (taglines: Record<string, string>) => {
    setCustomMediumStates((prev) => {
      const next = { ...prev };
      if (taglines.billboard && next.billboard) next.billboard = { ...next.billboard, tagline: taglines.billboard };
      if (taglines.newspaper && next.newspaper) next.newspaper = { ...next.newspaper, tagline: taglines.newspaper };
      if (taglines.social && next.social) next.social = { ...next.social, tagline: taglines.social };
      if (taglines.subway && next.subway) next.subway = { ...next.subway, tagline: taglines.subway };
      if (taglines.magazine && next.magazine) next.magazine = { ...next.magazine, tagline: taglines.magazine };
      return next;
    });
  };

  // Current active data according to mode
  const currentProductData: ProductData =
    activeMode === 'showcase'
      ? {
          id: activeShowcase.id,
          name: activeShowcase.name,
          category: activeShowcase.category,
          description: activeShowcase.description,
          materialsColors: activeShowcase.materialsColors,
          keyDetails: activeShowcase.keyDetails,
          masterImageUrl: activeShowcase.masterImageUrl,
          masterPrompt: activeShowcase.masterPrompt,
          masterModelUsed: 'gemini-3.1-flash-lite-image',
          createdAt: Date.now(),
        }
      : customProduct;

  const currentMediumStates: Record<string, MediumShotState> =
    activeMode === 'showcase' ? activeShowcase.mediumShots : customMediumStates;

  const { usesLeft } = getFreeUsesStatus();

  const handleSaveCurrentWorkspace = async () => {
    if (!customProduct.name.trim() || !customProduct.description.trim()) return;
    setWorkspaceBusy(true);
    setWorkspaceStatus(null);
    setWorkspaceError(null);

    const mediumSettings: Record<string, SavedMediumSetting> = {};
    Object.values(customMediumStates).forEach((s) => {
      mediumSettings[s.mediumId] = {
        aspectRatio: s.aspectRatio,
        vibe: s.vibe,
        tagline: s.tagline,
      };
    });

    const customOnlyMediums = mediums.filter(
      (m) => !DEFAULT_MEDIUMS.some((d) => d.id === m.id)
    );

    const payload = {
      id: customProduct.id,
      name: customProduct.name,
      category: customProduct.category,
      description: customProduct.description,
      materialsColors: customProduct.materialsColors,
      keyDetails: customProduct.keyDetails,
      model,
      masterPrompt: customProduct.masterPrompt || '',
      selectedMediumIds,
      mediumSettings,
      customMediums: customOnlyMediums,
    };

    try {
      if (user) {
        await saveCloudWorkspace(user.uid, payload);
        const refreshed = await loadCloudWorkspaces(user.uid);
        setCloudWorkspaces(refreshed);
        setWorkspaceStatus(`Saved "${customProduct.name}" to your Google Cloud account.`);
      } else {
        saveLocalWorkspace(payload);
        setLocalWorkspaces(getLocalWorkspaces());
        setWorkspaceStatus(`Saved "${customProduct.name}" locally in this browser.`);
      }
    } catch (err: any) {
      setWorkspaceError(err?.message || 'Failed to save campaign.');
    } finally {
      setWorkspaceBusy(false);
    }
  };

  const handleLoadSavedWorkspace = (ws: SavedWorkspace) => {
    setCustomProduct({
      id: ws.id,
      name: ws.name,
      category: ws.category,
      description: ws.description,
      materialsColors: ws.materialsColors,
      keyDetails: ws.keyDetails,
      masterPrompt: ws.masterPrompt,
      createdAt: ws.updatedAtMs || Date.now(),
    });
    if (customApiKey.trim()) {
      setModel(ws.model);
    } else {
      setModel('gemini-3.1-flash-lite-image');
    }
    const mergedMediums = [...DEFAULT_MEDIUMS, ...(ws.customMediums || [])];
    setMediums(mergedMediums);
    setSelectedMediumIds(ws.selectedMediumIds);
    setCustomMediumStates(() => {
      const next: Record<string, MediumShotState> = {};
      mergedMediums.forEach((m) => {
        const savedSetting = ws.mediumSettings?.[m.id];
        next[m.id] = {
          mediumId: m.id,
          mediumTitle: m.title,
          aspectRatio: savedSetting?.aspectRatio || m.aspectRatio,
          vibe: savedSetting?.vibe || m.vibeOptions[0] || 'Default',
          tagline: savedSetting?.tagline ?? m.defaultTagline,
          status: 'idle',
        };
      });
      return next;
    });
    setWorkspaceStatus(`Loaded "${ws.name}".`);
  };

  const handleDeleteSavedWorkspace = async (ws: SavedWorkspace) => {
    setWorkspaceBusy(true);
    setWorkspaceStatus(null);
    setWorkspaceError(null);
    try {
      if (ws.source === 'cloud' && user) {
        await deleteCloudWorkspace(user.uid, ws.id);
        setCloudWorkspaces(await loadCloudWorkspaces(user.uid));
      } else {
        deleteLocalWorkspace(ws.id);
        setLocalWorkspaces(getLocalWorkspaces());
      }
      setWorkspaceStatus(`Deleted "${ws.name}".`);
    } catch (err: any) {
      setWorkspaceError(err?.message || 'Failed to delete saved campaign.');
    } finally {
      setWorkspaceBusy(false);
    }
  };

  const handleTransferLocalToCloud = async () => {
    if (!user) return;
    setWorkspaceBusy(true);
    setWorkspaceStatus(null);
    setWorkspaceError(null);
    try {
      const count = await transferLocalWorkspacesToCloud(user.uid);
      setLocalWorkspaces(getLocalWorkspaces());
      setCloudWorkspaces(await loadCloudWorkspaces(user.uid));
      setShowTransferBanner(false);
      setWorkspaceStatus(`Transferred ${count} local campaign${count === 1 ? '' : 's'} to Cloud Firestore!`);
    } catch (err: any) {
      setWorkspaceError(err?.message || 'Failed to transfer local campaigns to cloud.');
    } finally {
      setWorkspaceBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 flex flex-col selection:bg-amber-500/30 selection:text-amber-900 dark:selection:text-amber-200 transition-colors duration-300 studio-grid-bg">
      {/* Top Navigation */}
      <Header
        hasMadeChoice={hasMadeChoice}
        hasCustomKey={Boolean(customApiKey.trim())}
        onOpenKeyModal={() => setShowKeyModal(true)}
        activeMode={activeMode}
        setActiveMode={handleSwitchMode}
        showcaseCampaigns={SHOWCASE_CAMPAIGNS}
        activeShowcaseId={activeShowcaseId}
        onSelectShowcase={handleSelectShowcase}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onReturnHome={handleReturnHome}
        user={user}
        onSignIn={handleGoogleSignIn}
        onSignOut={handleGoogleSignOut}
        isSigningIn={isSigningIn}
      />

      {/* Main Container */}
      {!hasMadeChoice ? (
        <main className="flex-1 flex items-center justify-center p-4 sm:p-8 relative overflow-hidden">
          {/* Ambient radial studio glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] bg-amber-500/10 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="relative z-10 max-w-3xl w-full bg-white/95 dark:bg-gradient-to-br dark:from-neutral-900 dark:via-neutral-900/95 dark:to-neutral-950 border border-stone-200 dark:border-amber-500/25 rounded-3xl p-6 sm:p-10 shadow-2xl shadow-stone-300/50 dark:shadow-black/60 space-y-8 backdrop-blur-md my-auto"
          >
            {/* Header Block */}
            <div className="text-center space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/15 dark:bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-bold tracking-wide uppercase">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                <span>Multi-Medium Visual Consistency Studio</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-neutral-900 dark:text-white font-heading tracking-tight leading-tight">
                One Product.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 dark:from-amber-400 dark:via-orange-400 dark:to-amber-200">
                  Every Medium.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-xl mx-auto">
                Anchor a product&apos;s exact physical geometry and branding, then project it across billboards, print broadsheets, transit stations, and social flatlays. Choose how you want to begin:
              </p>
            </div>

            {/* Primary Choice Cards (No generated content revealed prior to selection) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <motion.button
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.99 }}
                type="button"
                onClick={() => handleSwitchMode('custom')}
                className="p-6 rounded-2xl bg-stone-50 hover:bg-amber-50/70 dark:bg-neutral-900/90 dark:hover:bg-neutral-800/90 border border-stone-200 dark:border-neutral-700 hover:border-amber-500 dark:hover:border-amber-500 text-left transition-all space-y-3 group shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Wand2 className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500 text-neutral-950">
                    {usesLeft}/2 Free Weekly
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-base font-bold text-neutral-900 dark:text-white font-heading flex items-center justify-between">
                    <span>Use Free Weekly Generation</span>
                    <ArrowRight className="w-4 h-4 text-amber-500 dark:text-amber-400 group-hover:translate-x-1 transition-transform" />
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                    Create your own custom product studio packshot and campaign ads using 1 of your {usesLeft}/2 weekly free uses.
                  </p>
                </div>
              </motion.button>

              <motion.button
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.99 }}
                type="button"
                onClick={() => handleSwitchMode('showcase')}
                className="p-6 rounded-2xl bg-stone-50 hover:bg-orange-50/60 dark:bg-neutral-900/90 dark:hover:bg-neutral-800/90 border border-stone-200 dark:border-neutral-700 hover:border-orange-500 dark:hover:border-amber-500 text-left transition-all space-y-3 group shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-orange-500/15 text-orange-600 dark:text-orange-400 border border-orange-500/25 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Eye className="w-5 h-5" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-stone-200/80 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-stone-300 dark:border-neutral-700">
                    0 Tokens &bull; Instant
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-base font-bold text-neutral-900 dark:text-white font-heading flex items-center justify-between">
                    <span>View Showcase Examples</span>
                    <ArrowRight className="w-4 h-4 text-orange-500 dark:text-amber-400 group-hover:translate-x-1 transition-transform" />
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
                    Inspect pre-rendered multi-medium product campaigns, split-slider comparisons, and full prompts instantly.
                  </p>
                </div>
              </motion.button>
            </div>

            {/* Clean Architectural Specs Row (Zero generated images) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-stone-100/80 dark:bg-neutral-950/60 border border-stone-200/80 dark:border-neutral-800/80 flex items-center gap-2.5">
                <Lock className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0" />
                <div className="text-left">
                  <p className="text-[11px] font-bold text-neutral-800 dark:text-neutral-200">Canonical Anchor</p>
                  <p className="text-[10px] text-neutral-500 dark:text-neutral-400">Strict silhouette lock</p>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-stone-100/80 dark:bg-neutral-950/60 border border-stone-200/80 dark:border-neutral-800/80 flex items-center gap-2.5">
                <Layers className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0" />
                <div className="text-left">
                  <p className="text-[11px] font-bold text-neutral-800 dark:text-neutral-200">8+ Ad Mediums</p>
                  <p className="text-[10px] text-neutral-500 dark:text-neutral-400">Billboards to newsprint</p>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-stone-100/80 dark:bg-neutral-950/60 border border-stone-200/80 dark:border-neutral-800/80 flex items-center gap-2.5">
                <SlidersHorizontal className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0" />
                <div className="text-left">
                  <p className="text-[11px] font-bold text-neutral-800 dark:text-neutral-200">Split Inspector</p>
                  <p className="text-[10px] text-neutral-500 dark:text-neutral-400">Interactive side-by-side audit</p>
                </div>
              </div>
            </div>

            {/* Products-Only Content Notice */}
            <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center gap-2 text-xs text-amber-800 dark:text-amber-300 text-center">
              <UserX className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                <strong>Products &amp; Objects Only:</strong> We do not generate humans, faces, hands, or portraits in any images.
              </span>
            </div>

            {/* Bottom Key / Quota Status Bar */}
            <div className="pt-4 border-t border-stone-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Zap className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400" />
                <span>{usesLeft}/2 Free Weekly Uses Remaining</span>
              </span>
              <button
                type="button"
                onClick={() => setShowKeyModal(true)}
                className="text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 font-semibold underline underline-offset-2"
              >
                {customApiKey ? 'Custom API Key Active' : 'Enter API Key (Optional)'}
              </button>
            </div>
          </motion.div>
        </main>
      ) : (
        <motion.main
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8"
        >
          {/* Global Error Banner */}
          {globalError && (
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-xs sm:text-sm text-red-700 dark:text-red-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-5 h-5 text-red-500 dark:text-red-400 shrink-0" />
                <span>{globalError}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {globalError.toLowerCase().includes('quota') && model !== 'gemini-3.1-flash-lite-image' && (
                  <button
                    onClick={() => {
                      setModel('gemini-3.1-flash-lite-image');
                      setGlobalError(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 text-neutral-950 font-bold text-xs hover:bg-amber-400 transition-colors shadow-sm"
                  >
                    Switch to Nano-Banana Lite (Cheapest)
                  </button>
                )}
                <button
                  onClick={() => setGlobalError(null)}
                  className="text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white text-xs font-semibold px-2 py-1"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Hero Banner: Explains Showcase Mode vs Live Studio */}
          <div className="relative rounded-3xl p-6 sm:p-8 bg-white/95 dark:bg-gradient-to-br dark:from-neutral-900 dark:via-neutral-900/90 dark:to-neutral-950 border border-stone-200 dark:border-neutral-800 shadow-xl shadow-stone-200/50 dark:shadow-2xl overflow-hidden transition-colors duration-300">
            <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="relative z-10 max-w-4xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 dark:bg-amber-500/10 border border-amber-500/30 dark:border-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                  {activeMode === 'showcase'
                    ? 'Interactive Showcase Gallery'
                    : customApiKey.trim()
                    ? 'Live Studio (BYOK Active)'
                    : `Live Studio (${usesLeft}/2 Free Weekly Uses)`}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white tracking-tight font-heading">
                {activeMode === 'showcase' ? (
                  <>
                    Product Consistency in Action. <br className="hidden sm:inline" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 dark:from-amber-400 dark:via-orange-400 dark:to-amber-200">
                      Billboards, Newspapers &amp; Social Feeds.
                    </span>
                  </>
                ) : (
                  <>
                    Live Custom Studio. <br className="hidden sm:inline" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 dark:from-amber-400 dark:via-orange-400 dark:to-amber-200">
                      Create Product Ads with Strict Consistency.
                    </span>
                  </>
                )}
              </h1>

              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-3xl">
                {activeMode === 'showcase' ? (
                  <>
                    Explore fully rendered campaigns demonstrating how Nano-Banana reproduces the <strong>exact same product design across every medium</strong>—with <strong>zero token cost and instant loading</strong> for visitors.
                  </>
                ) : (
                  <>
                    Design your own product from scratch. You have <strong>{usesLeft} free weekly uses</strong> available on Nano-Banana Lite without needing an API key! (Enter your own API key anytime for unlimited generations and all models).
                  </>
                )}
              </p>

              {/* Mode Switcher Action Banner */}
              <div className="pt-2 flex flex-wrap items-center gap-3">
                {activeMode === 'showcase' ? (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-neutral-500 dark:text-neutral-400 font-medium">Switch Showcase:</span>
                      {SHOWCASE_CAMPAIGNS.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => handleSelectShowcase(c.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                            activeShowcaseId === c.id
                              ? 'bg-amber-500 text-neutral-950 border-amber-500 shadow-md'
                              : 'bg-stone-100 dark:bg-neutral-950 hover:bg-stone-200 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-stone-200 dark:border-neutral-700/80'
                          }`}
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => {
                        if (!customApiKey.trim() && usesLeft <= 0) {
                          setKeyModalBanner('You have used your 2 free weekly image generations! Enter your Gemini API key to create custom products.');
                          setShowKeyModal(true);
                        } else {
                          setActiveMode('custom');
                        }
                      }}
                      className="sm:ml-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-amber-700 dark:text-amber-300 bg-amber-500/15 dark:bg-amber-500/10 hover:bg-amber-500/25 dark:hover:bg-amber-500/20 border border-amber-500/30 transition-all"
                    >
                      <Wand2 className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                      <span>
                        {customApiKey.trim()
                          ? 'Open Live Custom Studio'
                          : `Try Live Studio (${usesLeft}/2 Free Left)`}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <div className="flex items-center gap-3 w-full justify-between flex-wrap">
                    <div className="text-xs text-neutral-700 dark:text-neutral-300 flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-500 dark:text-amber-400 fill-amber-500 dark:fill-amber-400" />
                      <span>
                        {customApiKey.trim()
                          ? 'Your Gemini API Key is loaded. Custom creations are live across all models!'
                          : `You have ${usesLeft}/2 free weekly uses ready! (API key optional)`}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setActiveMode('showcase')}
                        className="px-3 py-1.5 rounded-xl text-xs font-medium text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
                      >
                        Back to Showcase
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Saved Campaigns & Cloud Sync Bar (Live Studio) */}
          {activeMode === 'custom' && (
            <WorkspaceBar
              user={user}
              onSignIn={handleGoogleSignIn}
              isSigningIn={isSigningIn}
              localWorkspaces={localWorkspaces}
              cloudWorkspaces={cloudWorkspaces}
              onSaveCurrent={handleSaveCurrentWorkspace}
              onLoadWorkspace={handleLoadSavedWorkspace}
              onDeleteWorkspace={handleDeleteSavedWorkspace}
              onTransferLocalToCloud={handleTransferLocalToCloud}
              canSaveCurrent={Boolean(customProduct.name.trim() && customProduct.description.trim())}
              isBusy={workspaceBusy}
              statusMessage={workspaceStatus}
              errorMessage={workspaceError}
              onDismissBanner={() => {
                setWorkspaceStatus(null);
                setWorkspaceError(null);
              }}
              showTransferBanner={showTransferBanner}
              onDismissTransferBanner={() => setShowTransferBanner(false)}
            />
          )}

          {/* Step 1: Product Formulation & Master Shot */}
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2">
              {activeMode === 'showcase' ? (
                <div className="bg-white/95 dark:bg-neutral-900/90 border border-stone-200 dark:border-neutral-800 rounded-2xl p-5 md:p-6 shadow-xl shadow-stone-200/50 dark:shadow-none backdrop-blur-sm space-y-4 transition-colors duration-300">
                  <div className="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-neutral-800">
                    <div>
                      <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider block">
                        Featured Showcase Product
                      </span>
                      <h2 className="text-xl font-extrabold text-neutral-900 dark:text-white font-heading mt-0.5">
                        {activeShowcase.name}
                      </h2>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                      {activeShowcase.category}
                    </span>
                  </div>

                  <div className="space-y-3 text-xs text-neutral-700 dark:text-neutral-300">
                    <div>
                      <span className="font-semibold text-neutral-500 dark:text-neutral-400 block mb-0.5">
                        Product Design Concept:
                      </span>
                      <p className="text-neutral-800 dark:text-neutral-200 leading-relaxed bg-stone-50 dark:bg-neutral-950/60 p-3 rounded-xl border border-stone-200 dark:border-neutral-800">
                        {activeShowcase.description}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="bg-stone-50 dark:bg-neutral-950/60 p-3 rounded-xl border border-stone-200 dark:border-neutral-800">
                        <span className="font-semibold text-neutral-500 dark:text-neutral-400 block mb-0.5">
                          Materials &amp; Finish:
                        </span>
                        <p className="text-neutral-700 dark:text-neutral-300">{activeShowcase.materialsColors}</p>
                      </div>

                      <div className="bg-stone-50 dark:bg-neutral-950/60 p-3 rounded-xl border border-stone-200 dark:border-neutral-800">
                        <span className="font-semibold text-neutral-500 dark:text-neutral-400 block mb-0.5">
                          Branding &amp; Geometry Anchors:
                        </span>
                        <p className="text-neutral-700 dark:text-neutral-300">{activeShowcase.keyDetails}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-stone-50 dark:bg-neutral-950/80 rounded-xl border border-stone-200/80 dark:border-neutral-800/80 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400">
                      <Lock className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                      <span>Visual Identity Locked into Nano-Banana</span>
                    </div>
                    <button
                      onClick={() => {
                        if (!customApiKey.trim() && usesLeft <= 0) {
                          setKeyModalBanner('You have used your 2 free weekly image generations! Enter your Gemini API key to create custom products.');
                          setShowKeyModal(true);
                        } else {
                          setActiveMode('custom');
                        }
                      }}
                      className="text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 font-bold flex items-center gap-1"
                    >
                      <span>Create Your Own Product</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ) : (
                <ProductForm
                  product={customProduct}
                  setProduct={setCustomProduct}
                  onGenerateMaster={handleGenerateMaster}
                  isGeneratingMaster={isGeneratingMaster}
                  onApplyTaglines={handleApplyTaglines}
                  model={model}
                  onSelectModel={setModel}
                  hasCustomKey={Boolean(customApiKey.trim())}
                  onOpenKeyModal={() => setShowKeyModal(true)}
                />
              )}
            </div>

            <div className="lg:col-span-1">
              <MasterProductView
                product={currentProductData}
                isGenerating={isGeneratingMaster}
                onOpenLightbox={(imageUrl, title, prompt) =>
                  setLightboxData({ imageUrl, title, prompt })
                }
              />
            </div>
          </section>

          {/* Step 2: Medium Selection (in Custom Mode only) */}
          {activeMode === 'custom' && (
            <section>
              <MediumSelector
                mediums={mediums}
                selectedMediumIds={selectedMediumIds}
                onToggleMedium={handleToggleMedium}
                onSelectAll={handleSelectAll}
                onClearAll={handleClearAll}
                mediumStates={customMediumStates}
                onUpdateMediumState={handleUpdateMediumState}
                onImagineAllSelected={handleImagineAllSelected}
                isBatchGenerating={isBatchGenerating}
                hasMasterImage={Boolean(customProduct.masterImageUrl)}
                onAddCustomMedium={handleAddCustomMedium}
              />
            </section>
          )}

          {/* Step 3: Campaign Gallery */}
          <section>
            <CampaignGallery
              mediums={mediums}
              mediumStates={currentMediumStates}
              onGenerateMedium={handleGenerateMedium}
              onOpenLightbox={(imageUrl, title, prompt) =>
                setLightboxData({ imageUrl, title, prompt })
              }
              onCompareWithMaster={(mediumId) => setComparatorMediumId(mediumId)}
              hasMasterImage={Boolean(currentProductData.masterImageUrl)}
              productName={currentProductData.name}
            />
          </section>
        </motion.main>
      )}

      {/* Consistency Comparator Modal */}
      {comparatorMediumId && (
        <ConsistencyComparator
          masterImageUrl={currentProductData.masterImageUrl}
          productName={currentProductData.name}
          mediumState={
            currentMediumStates[comparatorMediumId] || {
              mediumId: comparatorMediumId,
              mediumTitle: 'Medium Shot',
              aspectRatio: '16:9',
              vibe: 'Default',
              tagline: '',
              status: 'completed',
            }
          }
          mediumDef={
            mediums.find((m) => m.id === comparatorMediumId) || {
              id: comparatorMediumId,
              title: 'Medium Shot',
              badge: 'Placement',
              category: 'Out-of-Home',
              iconName: 'Sparkles',
              aspectRatio: '16:9',
              description: '',
              defaultPromptModifier: '',
              defaultTagline: '',
              vibeOptions: [],
            }
          }
          onClose={() => setComparatorMediumId(null)}
        />
      )}

      {/* Lightbox Modal */}
      {lightboxData && (
        <LightboxModal
          imageUrl={lightboxData.imageUrl}
          title={lightboxData.title}
          prompt={lightboxData.prompt}
          onClose={() => setLightboxData(null)}
        />
      )}

      {/* BYOK Modal */}
      {showKeyModal && (
        <ApiKeyModal
          apiKey={customApiKey}
          onSaveKey={(key) => {
            handleSaveKey(key);
            setKeyModalBanner(undefined);
          }}
          onClearKey={handleClearKey}
          onClose={() => {
            setShowKeyModal(false);
            setKeyModalBanner(undefined);
          }}
          bannerMessage={keyModalBanner}
        />
      )}

      {/* Admin Analytics Modal */}
      {showAdminModal && (
        <AdminAnalyticsModal onClose={() => setShowAdminModal(false)} />
      )}

      {/* Clean Footer */}
      <footer className="border-t border-stone-200 dark:border-neutral-900 bg-white/90 dark:bg-neutral-950 py-6 mt-12 text-center text-xs text-neutral-500 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-neutral-800 dark:text-neutral-300 font-heading">Imagine It!</span>
            <span>&bull;</span>
            <span className="text-neutral-500 dark:text-neutral-400">Multi-Medium Product Consistency Studio</span>
          </div>
          <div className="flex items-center gap-3 flex-wrap justify-center">
            <button
              onClick={() => setShowAdminModal(true)}
              className="inline-flex items-center gap-1 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
              title="Admin Analytics"
            >
              <Shield className="w-3 h-3 text-amber-500 dark:text-amber-400" />
              <span>Admin Analytics</span>
            </button>
            <span>&bull;</span>
            <span className="text-neutral-600 dark:text-neutral-400 font-medium">Created By Xavier Matos</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
