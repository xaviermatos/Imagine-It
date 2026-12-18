import React from 'react';
import {
  Lock,
  Download,
  Maximize2,
  Cpu,
  ShieldCheck,
  Eye,
  Camera,
  Layers,
} from 'lucide-react';
import { ProductData } from '../types';

interface MasterProductViewProps {
  product: ProductData;
  isGenerating: boolean;
  onOpenLightbox: (imageUrl: string, title: string, prompt?: string) => void;
}

export const MasterProductView: React.FC<MasterProductViewProps> = ({
  product,
  isGenerating,
  onOpenLightbox,
}) => {
  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!product.masterImageUrl) return;
    const a = document.createElement('a');
    a.href = product.masterImageUrl;
    a.download = `${product.name.toLowerCase().replace(/\s+/g, '_')}_master_shot.png`;
    a.click();
  };

  return (
    <div className="bg-white/95 dark:bg-neutral-900/90 border border-stone-200 dark:border-neutral-800 rounded-2xl p-5 md:p-6 shadow-xl shadow-stone-200/50 dark:shadow-none backdrop-blur-sm flex flex-col justify-between transition-colors duration-300">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-stone-200 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-500/15 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-bold">
              <Lock className="w-3.5 h-3.5" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-white uppercase tracking-wider font-heading flex items-center gap-1.5">
                Master Product Anchor
              </h3>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                Canonical reference for cross-medium consistency
              </p>
            </div>
          </div>

          {product.masterImageUrl && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleDownload}
                className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-neutral-950 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white border border-stone-200 dark:border-neutral-800 transition-colors"
                title="Download Master Image"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox(
                    product.masterImageUrl!,
                    `${product.name} — Master Shot`,
                    product.masterPrompt
                  )
                }
                className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-neutral-950 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white border border-stone-200 dark:border-neutral-800 transition-colors"
                title="Expand Fullscreen"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Image Frame */}
        <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-stone-100 dark:bg-neutral-950 border border-stone-200 dark:border-neutral-800 flex items-center justify-center group">
          {product.masterImageUrl ? (
            <>
              <img
                src={product.masterImageUrl}
                alt={product.name}
                className="w-full h-full object-contain p-2 transition-transform duration-500 group-hover:scale-105 cursor-pointer"
                onClick={() =>
                  onOpenLightbox(
                    product.masterImageUrl!,
                    `${product.name} — Master Shot`,
                    product.masterPrompt
                  )
                }
              />

              {/* Overlay Badges */}
              <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 pointer-events-none">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/90 dark:bg-neutral-950/85 backdrop-blur-md text-amber-700 dark:text-amber-300 border border-amber-500/40 flex items-center gap-1 shadow-md">
                  <Lock className="w-2.5 h-2.5" />
                  Locked Anchor
                </span>
              </div>

              {/* Hover overlay hint */}
              <div
                onClick={() =>
                  onOpenLightbox(
                    product.masterImageUrl!,
                    `${product.name} — Master Shot`,
                    product.masterPrompt
                  )
                }
                className="absolute inset-0 bg-neutral-950/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer pointer-events-auto"
              >
                <span className="px-3.5 py-1.5 rounded-lg bg-white/95 dark:bg-neutral-900/95 text-neutral-900 dark:text-white text-xs font-semibold border border-stone-200 dark:border-neutral-700 flex items-center gap-1.5 shadow-xl">
                  <Eye className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                  Click to Inspect
                </span>
              </div>
            </>
          ) : isGenerating ? (
            <div className="p-6 text-center space-y-3">
              <div className="relative mx-auto w-12 h-12 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-2 border-amber-500/20 border-t-amber-500 animate-spin"></div>
                <Camera className="w-5 h-5 text-amber-500 dark:text-amber-400 animate-pulse" />
              </div>
              <div>
                <p className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
                  Synthesizing Master Shot...
                </p>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
                  Nano-Banana is rendering high-fidelity studio packshot
                </p>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 flex items-center justify-center mx-auto text-neutral-400 dark:text-neutral-500 shadow-sm dark:shadow-none">
                <Layers className="w-6 h-6 text-amber-500/70 dark:text-amber-400/50" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  No Master Shot Yet
                </p>
                <p className="text-[11px] text-neutral-500 max-w-[200px] mx-auto">
                  Click &ldquo;Imagine Master Product Shot&rdquo; to anchor the physical design before projecting into mediums.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-4 pt-3 border-t border-stone-200/80 dark:border-neutral-800/80">
        <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
          <span className="flex items-center gap-1">
            <Cpu className="w-3 h-3 text-amber-500 dark:text-amber-400" />
            <span>Model:</span>
            <span className="text-neutral-800 dark:text-neutral-200 font-mono">
              {product.masterModelUsed || 'Nano-Banana'}
            </span>
          </span>
          <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" />
            Studio Packshot
          </span>
        </div>
      </div>
    </div>
  );
};
