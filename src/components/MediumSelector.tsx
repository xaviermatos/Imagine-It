import React, { useState } from 'react';
import {
  Tv,
  Newspaper,
  Smartphone,
  Train,
  BookOpen,
  MapPin,
  ShoppingBag,
  Sparkles,
  CheckSquare,
  Square,
  Plus,
  Play,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  UserX,
} from 'lucide-react';
import { MediumDefinition, AspectRatioType, MediumShotState } from '../types';
import { containsHumanGenerationRequest, NO_HUMANS_POLICY_MESSAGE } from '../utils/contentPolicy';

interface MediumSelectorProps {
  mediums: MediumDefinition[];
  selectedMediumIds: string[];
  onToggleMedium: (id: string) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
  mediumStates: Record<string, MediumShotState>;
  onUpdateMediumState: (id: string, updates: Partial<MediumShotState>) => void;
  onImagineAllSelected: () => Promise<void>;
  isBatchGenerating: boolean;
  hasMasterImage: boolean;
  onAddCustomMedium: (customDef: MediumDefinition) => void;
}

export const MediumSelector: React.FC<MediumSelectorProps> = ({
  mediums,
  selectedMediumIds,
  onToggleMedium,
  onSelectAll,
  onClearAll,
  mediumStates,
  onUpdateMediumState,
  onImagineAllSelected,
  isBatchGenerating,
  hasMasterImage,
  onAddCustomMedium,
}) => {
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customDescription, setCustomDescription] = useState('');
  const [customAspectRatio, setCustomAspectRatio] = useState<AspectRatioType>('16:9');
  const [customTagline, setCustomTagline] = useState('');
  const [expandedMediumId, setExpandedMediumId] = useState<string | null>(null);
  const [customPolicyError, setCustomPolicyError] = useState<string | null>(null);

  const getIcon = (name: string) => {
    switch (name) {
      case 'Tv':
        return <Tv className="w-4 h-4 text-amber-500 dark:text-amber-400" />;
      case 'Newspaper':
        return <Newspaper className="w-4 h-4 text-amber-500 dark:text-amber-400" />;
      case 'Smartphone':
        return <Smartphone className="w-4 h-4 text-amber-500 dark:text-amber-400" />;
      case 'Train':
        return <Train className="w-4 h-4 text-amber-500 dark:text-amber-400" />;
      case 'BookOpen':
        return <BookOpen className="w-4 h-4 text-amber-500 dark:text-amber-400" />;
      case 'MapPin':
        return <MapPin className="w-4 h-4 text-amber-500 dark:text-amber-400" />;
      case 'ShoppingBag':
        return <ShoppingBag className="w-4 h-4 text-amber-500 dark:text-amber-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-amber-500 dark:text-amber-400" />;
    }
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    if (containsHumanGenerationRequest(customTitle, customDescription, customTagline)) {
      setCustomPolicyError(NO_HUMANS_POLICY_MESSAGE);
      return;
    }
    setCustomPolicyError(null);
    const id = `custom_${Date.now()}`;
    const newDef: MediumDefinition = {
      id,
      title: customTitle.trim(),
      badge: 'Custom Medium',
      category: 'Experiential',
      iconName: 'Sparkles',
      aspectRatio: customAspectRatio,
      description: customDescription || `Authentic placement in ${customTitle}`,
      defaultPromptModifier: customDescription || `A photo of an advertisement in ${customTitle}`,
      defaultTagline: customTagline || 'Experience the Future.',
      vibeOptions: ['Cinematic Golden Hour', 'Sleek Minimalist', 'Vibrant Neon', 'Natural Daylight'],
    };
    onAddCustomMedium(newDef);
    setShowCustomModal(false);
    setCustomTitle('');
    setCustomDescription('');
    setCustomTagline('');
  };

  return (
    <div className="bg-white/95 dark:bg-neutral-900/90 border border-stone-200 dark:border-neutral-800 rounded-2xl p-5 md:p-6 shadow-xl shadow-stone-200/50 dark:shadow-none backdrop-blur-sm transition-colors duration-300">
      {/* Title & Batch Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 mb-4 border-b border-stone-200 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-500 text-neutral-950 font-bold text-xs shadow-sm">
              2
            </span>
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white font-heading">
              Select Mediums to Imagine
            </h2>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Nano-Banana adapts the master product into each real-world medium while keeping geometry &amp; branding identical.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 mr-2">
            <button
              type="button"
              onClick={onSelectAll}
              className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors font-medium underline underline-offset-2"
            >
              Select All
            </button>
            <span>&bull;</span>
            <button
              type="button"
              onClick={onClearAll}
              className="hover:text-neutral-900 dark:hover:text-neutral-200 transition-colors font-medium"
            >
              Clear
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowCustomModal(true)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 hover:bg-stone-200 dark:bg-neutral-950 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-stone-300/80 dark:border-neutral-700/80 flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
            <span>Add Custom Medium</span>
          </button>

          <button
            type="button"
            onClick={onImagineAllSelected}
            disabled={
              selectedMediumIds.length === 0 ||
              isBatchGenerating ||
              !hasMasterImage
            }
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-neutral-950 shadow-md shadow-amber-500/20 flex items-center gap-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            title={
              !hasMasterImage
                ? 'Generate or upload a Master Product Shot in Step 1 first'
                : 'Imagine across all selected mediums'
            }
          >
            {isBatchGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Imagining Selected ({selectedMediumIds.length})...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>
                  Imagine Selected ({selectedMediumIds.length})
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {!hasMasterImage && (
        <div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/25 rounded-xl text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>
            <strong>Tip:</strong> Generate the Master Product Shot in Step 1 first. This creates the reference anchor so Nano-Banana reproduces the exact product design without deviation!
          </span>
        </div>
      )}

      {/* Grid of Mediums */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {mediums.map((m) => {
          const isSelected = selectedMediumIds.includes(m.id);
          const state = mediumStates[m.id] || {
            mediumId: m.id,
            mediumTitle: m.title,
            aspectRatio: m.aspectRatio,
            vibe: m.vibeOptions[0] || 'Cinematic daylight',
            tagline: m.defaultTagline,
            status: 'idle',
          };
          const isExpanded = expandedMediumId === m.id;

          return (
            <div
              key={m.id}
              className={`rounded-xl border transition-all duration-200 overflow-hidden ${
                isSelected
                  ? 'bg-amber-50/70 dark:bg-neutral-950/90 border-amber-500/50 shadow-lg shadow-amber-500/5 ring-1 ring-amber-500/30'
                  : 'bg-stone-50/70 dark:bg-neutral-950/40 border-stone-200 dark:border-neutral-800 hover:border-stone-300 dark:hover:border-neutral-700'
              }`}
            >
              {/* Header Card */}
              <div
                className="p-3.5 cursor-pointer flex items-start justify-between gap-2.5 select-none"
                onClick={() => onToggleMedium(m.id)}
              >
                <div className="flex items-start gap-2.5">
                  <button
                    type="button"
                    className="mt-0.5 text-amber-500 dark:text-amber-400 focus:outline-none"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleMedium(m.id);
                    }}
                  >
                    {isSelected ? (
                      <CheckSquare className="w-4 h-4 text-amber-500 dark:text-amber-400 fill-amber-400/20" />
                    ) : (
                      <Square className="w-4 h-4 text-neutral-400 dark:text-neutral-600" />
                    )}
                  </button>

                  <div>
                    <div className="flex items-center gap-1.5">
                      {getIcon(m.iconName)}
                      <h4 className="text-xs font-bold text-neutral-900 dark:text-neutral-100 font-heading">
                        {m.title}
                      </h4>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-amber-600 dark:text-amber-400/90 font-medium">
                        {m.badge}
                      </span>
                      <span className="text-[10px] text-neutral-500 font-mono">
                        {state.aspectRatio}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status indicator or expand toggle */}
                <div className="flex items-center gap-1">
                  {state.status === 'completed' && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500" title="Generated" />
                  )}
                  {state.status === 'generating' && (
                    <RefreshCw className="w-3 h-3 text-amber-500 dark:text-amber-400 animate-spin" />
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpandedMediumId(isExpanded ? null : m.id);
                    }}
                    className="p-1 rounded text-neutral-400 dark:text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
                    title="Customize Vibe & Tagline"
                  >
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Collapsible fine-tuning options */}
              {isExpanded && (
                <div className="p-3 pt-2 border-t border-stone-200 dark:border-neutral-800/80 bg-white dark:bg-neutral-900/60 space-y-2.5 text-xs">
                  {/* Tagline */}
                  <div>
                    <label className="text-[10px] font-medium text-neutral-500 dark:text-neutral-400 block mb-1">
                      Ad Headline / Tagline:
                    </label>
                    <input
                      type="text"
                      value={state.tagline}
                      onChange={(e) =>
                        onUpdateMediumState(m.id, { tagline: e.target.value })
                      }
                      placeholder="e.g. Slogan to print on ad"
                      className="w-full bg-stone-50 dark:bg-neutral-950 border border-stone-300/80 dark:border-neutral-700/80 rounded-lg px-2.5 py-1 text-xs text-neutral-800 dark:text-neutral-200 placeholder:text-neutral-400 dark:placeholder:text-neutral-600 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Vibe selection */}
                  <div>
                    <label className="text-[10px] font-medium text-neutral-500 dark:text-neutral-400 block mb-1">
                      Lighting / Mood:
                    </label>
                    <select
                      value={state.vibe}
                      onChange={(e) =>
                        onUpdateMediumState(m.id, { vibe: e.target.value })
                      }
                      className="w-full bg-stone-50 dark:bg-neutral-950 border border-stone-300/80 dark:border-neutral-700/80 rounded-lg px-2 py-1 text-xs text-neutral-800 dark:text-neutral-300 focus:outline-none focus:border-amber-500"
                    >
                      {m.vibeOptions.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Aspect Ratio */}
                  <div>
                    <label className="text-[10px] font-medium text-neutral-500 dark:text-neutral-400 block mb-1">
                      Aspect Ratio:
                    </label>
                    <div className="flex gap-1">
                      {(['16:9', '4:3', '1:1', '3:4', '9:16'] as AspectRatioType[]).map(
                        (ar) => (
                          <button
                            key={ar}
                            type="button"
                            onClick={() =>
                              onUpdateMediumState(m.id, { aspectRatio: ar })
                            }
                            className={`flex-1 py-0.5 rounded text-[10px] font-mono border ${
                              state.aspectRatio === ar
                                ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40 font-bold'
                                : 'bg-stone-100 dark:bg-neutral-950 text-neutral-500 border-stone-200 dark:border-neutral-800 hover:text-neutral-800 dark:hover:text-neutral-300'
                            }`}
                          >
                            {ar}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Custom Medium Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/70 dark:bg-neutral-950/80 backdrop-blur-sm">
          <div className="bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-2xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-base font-bold text-neutral-900 dark:text-white font-heading mb-1">
              Add Custom Medium
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-4">
              Imagine your product anywhere in the world — an airport gate, blimp, neon kiosk, or vintage matchbook.
            </p>

            <form onSubmit={handleCreateCustom} className="space-y-3.5">
              <div>
                <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1">
                  Medium Name <span className="text-amber-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="e.g. Airport Departure Gate Screen"
                  className="w-full bg-stone-50 dark:bg-neutral-950 border border-stone-300/80 dark:border-neutral-700/80 rounded-xl px-3 py-2 text-xs text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1">
                  Scene &amp; Context Description
                </label>
                <textarea
                  rows={2}
                  value={customDescription}
                  onChange={(e) => setCustomDescription(e.target.value)}
                  placeholder="Describe the environment (e.g. Modern glass airport terminal with runways visible outside...)"
                  className="w-full bg-stone-50 dark:bg-neutral-950 border border-stone-300/80 dark:border-neutral-700/80 rounded-xl px-3 py-2 text-xs text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-amber-500 resize-none"
                />
                <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-400 flex items-center gap-1">
                  <UserX className="w-3 h-3 shrink-0" />
                  <span>Products &amp; environments only — no humans, faces, or people are generated.</span>
                </p>
              </div>

              {customPolicyError && (
                <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-700 dark:text-red-300">
                  {customPolicyError}
                </div>
              )}

              <div>
                <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1">
                  Default Tagline
                </label>
                <input
                  type="text"
                  value={customTagline}
                  onChange={(e) => setCustomTagline(e.target.value)}
                  placeholder="e.g. Travel With Distinction."
                  className="w-full bg-stone-50 dark:bg-neutral-950 border border-stone-300/80 dark:border-neutral-700/80 rounded-xl px-3 py-2 text-xs text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1">
                  Aspect Ratio
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {(['16:9', '4:3', '1:1', '3:4', '9:16'] as AspectRatioType[]).map((ar) => (
                    <button
                      key={ar}
                      type="button"
                      onClick={() => setCustomAspectRatio(ar)}
                      className={`py-1 rounded-lg text-xs font-mono border ${
                        customAspectRatio === ar
                          ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/50 font-bold'
                          : 'bg-stone-100 dark:bg-neutral-950 text-neutral-600 dark:text-neutral-400 border-stone-200 dark:border-neutral-800'
                      }`}
                    >
                      {ar}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-medium text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-neutral-950 shadow-md"
                >
                  Add Medium
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
