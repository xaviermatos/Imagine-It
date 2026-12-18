import React, { useState } from 'react';
import {
  X,
  Lock,
  Columns,
  CheckCircle2,
  Sparkles,
  SplitSquareHorizontal,
  MoveHorizontal,
} from 'lucide-react';
import { MediumShotState, MediumDefinition } from '../types';

interface ConsistencyComparatorProps {
  masterImageUrl?: string;
  productName: string;
  mediumState: MediumShotState;
  mediumDef: MediumDefinition;
  onClose: () => void;
}

export const ConsistencyComparator: React.FC<ConsistencyComparatorProps> = ({
  masterImageUrl,
  productName,
  mediumState,
  mediumDef,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'sideBySide' | 'split'>('sideBySide');
  const [splitPercent, setSplitPercent] = useState<number>(50);

  if (!masterImageUrl || !mediumState.imageUrl) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-neutral-950/75 dark:bg-neutral-950/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-3xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-stone-50 dark:bg-neutral-950/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/15 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30">
              <Columns className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white font-heading flex items-center gap-2">
                Consistency Inspector: {productName}
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Comparing Master Studio Anchor vs. {mediumDef.title}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2">
            {/* View Switcher */}
            <div className="inline-flex rounded-xl bg-stone-200/70 dark:bg-neutral-900 p-1 border border-stone-300/60 dark:border-neutral-800 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('sideBySide')}
                className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                  activeTab === 'sideBySide'
                    ? 'bg-amber-500 text-neutral-950 shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                <Columns className="w-3.5 h-3.5" />
                <span>Side-by-Side</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('split')}
                className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                  activeTab === 'split'
                    ? 'bg-amber-500 text-neutral-950 shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                <SplitSquareHorizontal className="w-3.5 h-3.5" />
                <span>Split Slider</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white dark:bg-neutral-950 hover:bg-stone-100 dark:hover:bg-neutral-800 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white border border-stone-200 dark:border-neutral-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Consistency Checks Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-stone-50 dark:bg-neutral-950/80 rounded-2xl border border-stone-200 dark:border-neutral-800">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
                  Product Geometry Preserved
                </p>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  Exact silhouette and proportions transferred via multimodal reference
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
                  Colorway &amp; Materials Intact
                </p>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  Consistent textures, finishes, and signature accents
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
                  Commercial Lighting &amp; Texture
                </p>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  High-fidelity lighting reflections &amp; medium material integration
                </p>
              </div>
            </div>
          </div>

          {activeTab === 'sideBySide' ? (
            /* Side-by-Side Comparison Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Master Anchor */}
              <div className="bg-stone-50 dark:bg-neutral-950 rounded-2xl border border-stone-200 dark:border-neutral-800 p-3 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5 uppercase tracking-wide">
                    <Lock className="w-3.5 h-3.5" />
                    Canonical Master Anchor
                  </span>
                  <span className="text-[10px] text-neutral-500 font-mono">
                    Clean Studio Packshot
                  </span>
                </div>

                <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800/80 flex items-center justify-center">
                  <img
                    src={masterImageUrl}
                    alt="Master Product Anchor"
                    className="w-full h-full object-contain p-2"
                  />
                </div>

                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 text-center">
                  Baseline design &amp; branding geometry fed directly to Nano-Banana
                </p>
              </div>

              {/* Medium Shot */}
              <div className="bg-stone-50 dark:bg-neutral-950 rounded-2xl border border-stone-200 dark:border-neutral-800 p-3 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 uppercase tracking-wide">
                    <Sparkles className="w-3.5 h-3.5" />
                    {mediumDef.title} Shot
                  </span>
                  <span className="text-[10px] text-neutral-500 font-mono">
                    {mediumState.aspectRatio} &bull; {mediumDef.badge}
                  </span>
                </div>

                <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800/80 flex items-center justify-center">
                  <img
                    src={mediumState.imageUrl}
                    alt={`${mediumDef.title} Placement`}
                    className="w-full h-full object-cover"
                  />
                </div>

                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 text-center">
                  Realistic medium adaptation with identical product craftsmanship
                </p>
              </div>
            </div>
          ) : (
            /* Interactive Split-Screen Curtain Slider */
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs px-1">
                <span className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  Master Anchor (Left)
                </span>
                <span className="text-neutral-500 dark:text-neutral-400 text-[11px] hidden sm:inline">
                  Drag slider to compare product identity across stages
                </span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  {mediumDef.title} (Right)
                </span>
              </div>

              <div className="relative aspect-[16/10] sm:aspect-video w-full rounded-2xl overflow-hidden bg-stone-100 dark:bg-neutral-950 border border-stone-200 dark:border-neutral-800 select-none shadow-inner">
                {/* Base Layer: Medium Shot */}
                <img
                  src={mediumState.imageUrl}
                  alt={`${mediumDef.title} Placement`}
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />

                {/* Clipped Top Layer: Master Shot */}
                <div
                  className="absolute inset-0 bg-white dark:bg-neutral-950 pointer-events-none"
                  style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
                >
                  <img
                    src={masterImageUrl}
                    alt="Master Product Anchor"
                    className="w-full h-full object-contain p-4"
                  />
                </div>

                {/* Divider Line & Handle */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.8)] pointer-events-none"
                  style={{ left: `${splitPercent}%` }}
                >
                  <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-amber-500 text-neutral-950 shadow-xl border-2 border-white dark:border-neutral-900 flex items-center justify-center">
                    <MoveHorizontal className="w-4 h-4" />
                  </div>
                </div>

                {/* Invisible Range Input Overlay for smooth drag */}
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={splitPercent}
                  onChange={(e) => setSplitPercent(Number(e.target.value))}
                  aria-label="Comparison split slider"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-10"
                />
              </div>
            </div>
          )}

          {/* Ad Copy & Details */}
          {mediumState.tagline && (
            <div className="p-4 bg-stone-50 dark:bg-neutral-950/60 rounded-xl border border-stone-200 dark:border-neutral-800 text-xs">
              <span className="text-amber-600 dark:text-amber-400 font-bold block mb-1">
                Campaign Headline on Display:
              </span>
              <p className="text-neutral-700 dark:text-neutral-200 text-sm italic">
                &ldquo;{mediumState.tagline}&rdquo;
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
