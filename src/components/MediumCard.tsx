import React from 'react';
import {
  Download,
  RefreshCw,
  Columns,
  AlertCircle,
  Eye,
  Tv,
  Newspaper,
  Smartphone,
  Train,
  BookOpen,
  MapPin,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { MediumShotState, MediumDefinition, AspectRatioType } from '../types';

interface MediumCardProps {
  definition: MediumDefinition;
  state: MediumShotState;
  onGenerate: () => void;
  onOpenLightbox: (imageUrl: string, title: string, prompt?: string) => void;
  onCompareWithMaster: (mediumId: string) => void;
  hasMasterImage: boolean;
}

export const MediumCard: React.FC<MediumCardProps> = ({
  definition,
  state,
  onGenerate,
  onOpenLightbox,
  onCompareWithMaster,
  hasMasterImage,
}) => {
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

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!state.imageUrl) return;
    const a = document.createElement('a');
    a.href = state.imageUrl;
    a.download = `imagine_it_${definition.id}_${Date.now()}.png`;
    a.click();
  };

  // Convert aspect ratio to Tailwind classes
  const getAspectRatioClass = (ar: AspectRatioType) => {
    switch (ar) {
      case '16:9':
        return 'aspect-video';
      case '4:3':
        return 'aspect-[4/3]';
      case '1:1':
        return 'aspect-square';
      case '3:4':
        return 'aspect-[3/4]';
      case '9:16':
        return 'aspect-[9/16]';
      default:
        return 'aspect-video';
    }
  };

  return (
    <div className="bg-white/95 dark:bg-neutral-900/90 border border-stone-200 dark:border-neutral-800 rounded-2xl overflow-hidden shadow-lg shadow-stone-200/40 dark:shadow-xl backdrop-blur-sm flex flex-col justify-between transition-all duration-300 hover:border-amber-500/40 dark:hover:border-neutral-700 hover:-translate-y-0.5">
      {/* Top Header */}
      <div className="p-4 pb-3 flex items-center justify-between border-b border-stone-200/80 dark:border-neutral-800/80">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-stone-100 dark:bg-neutral-950 border border-stone-200 dark:border-neutral-800">
            {getIcon(definition.iconName)}
          </div>
          <div>
            <h3 className="text-sm font-bold text-neutral-900 dark:text-white font-heading">
              {definition.title}
            </h3>
            <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
              {definition.badge}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-stone-100 dark:bg-neutral-950 text-neutral-600 dark:text-neutral-400 border border-stone-200 dark:border-neutral-800">
            {state.aspectRatio}
          </span>
          {state.status === 'completed' && (
            <button
              type="button"
              onClick={() => onCompareWithMaster(definition.id)}
              className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-neutral-950 dark:hover:bg-neutral-800 text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 border border-stone-200 dark:border-neutral-800 transition-colors"
              title="Compare Side-by-Side or Split Slider with Master Anchor"
            >
              <Columns className="w-3.5 h-3.5" />
            </button>
          )}
          {state.status === 'completed' && (
            <button
              type="button"
              onClick={handleDownload}
              className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-neutral-950 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white border border-stone-200 dark:border-neutral-800 transition-colors"
              title="Download Image"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Visual Display Frame */}
      <div className="p-3">
        <div
          className={`relative w-full rounded-xl overflow-hidden bg-stone-100 dark:bg-neutral-950 border border-stone-200/80 dark:border-neutral-800/80 flex items-center justify-center group ${getAspectRatioClass(
            state.aspectRatio
          )}`}
        >
          {state.status === 'completed' && state.imageUrl ? (
            <>
              <img
                src={state.imageUrl}
                alt={definition.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 cursor-pointer"
                onClick={() =>
                  onOpenLightbox(
                    state.imageUrl!,
                    `${definition.title} Placement`,
                    state.prompt
                  )
                }
              />

              {/* Tagline Overlay if present */}
              {state.tagline && (
                <div className="absolute bottom-2 left-2 right-2 p-2 rounded-lg bg-white/90 dark:bg-neutral-950/85 backdrop-blur-md border border-stone-200/80 dark:border-neutral-800/80 text-[11px] text-neutral-800 dark:text-neutral-200 line-clamp-1 pointer-events-none shadow-lg">
                  <span className="text-amber-600 dark:text-amber-400 font-semibold mr-1.5">Ad Copy:</span>
                  &ldquo;{state.tagline}&rdquo;
                </div>
              )}

              {/* Hover actions */}
              <div
                className="absolute inset-0 bg-neutral-950/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 cursor-pointer pointer-events-auto"
                onClick={() =>
                  onOpenLightbox(
                    state.imageUrl!,
                    `${definition.title} Placement`,
                    state.prompt
                  )
                }
              >
                <span className="px-3.5 py-1.5 rounded-lg bg-white/95 dark:bg-neutral-900/95 text-neutral-900 dark:text-white text-xs font-semibold border border-stone-200 dark:border-neutral-700 flex items-center gap-1.5 shadow-xl">
                  <Eye className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                  Inspect Full
                </span>
              </div>
            </>
          ) : state.status === 'generating' ? (
            <div className="p-6 text-center space-y-3">
              <div className="relative mx-auto w-10 h-10 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-2 border-amber-500/20 border-t-amber-500 animate-spin"></div>
                <Sparkles className="w-4 h-4 text-amber-500 dark:text-amber-400 animate-pulse" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
                  Synthesizing {definition.title}...
                </p>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  Adapting product anchor into medium
                </p>
              </div>
            </div>
          ) : state.status === 'error' ? (
            <div className="p-5 text-center space-y-2.5">
              <div className="w-10 h-10 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto text-red-500 dark:text-red-400">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold text-red-600 dark:text-red-300">
                  Generation Error
                </p>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-2">
                  {state.error || 'Failed to render image.'}
                </p>
              </div>
              <button
                type="button"
                onClick={onGenerate}
                disabled={!hasMasterImage}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-200 hover:bg-stone-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 transition-colors inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3 h-3" />
                Retry Medium
              </button>
            </div>
          ) : (
            <div className="p-6 text-center space-y-3">
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 flex items-center justify-center mx-auto text-neutral-400 dark:text-neutral-500 shadow-sm dark:shadow-none">
                {getIcon(definition.iconName)}
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Ready to Imagine
                </p>
                <p className="text-[11px] text-neutral-500 max-w-[220px] mx-auto line-clamp-2">
                  {definition.description}
                </p>
              </div>
              <button
                type="button"
                onClick={onGenerate}
                disabled={!hasMasterImage}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-neutral-950 transition-colors inline-flex items-center gap-1.5 shadow disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Imagine This Shot
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Footer Details */}
      <div className="p-3 pt-2 border-t border-stone-200/80 dark:border-neutral-800/80 flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
        <span className="truncate max-w-[180px]">
          <span className="text-neutral-400 dark:text-neutral-500 mr-1">Vibe:</span>
          <span className="text-neutral-700 dark:text-neutral-300">{state.vibe}</span>
        </span>

        {state.status === 'completed' && (
          <button
            type="button"
            onClick={onGenerate}
            className="text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 font-medium flex items-center gap-1 transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Re-imagine</span>
          </button>
        )}
      </div>
    </div>
  );
};
