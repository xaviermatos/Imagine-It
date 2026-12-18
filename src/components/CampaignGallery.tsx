import React, { useState } from 'react';
import {
  Filter,
  FolderDown,
} from 'lucide-react';
import { MediumDefinition, MediumShotState } from '../types';
import { MediumCard } from './MediumCard';

interface CampaignGalleryProps {
  mediums: MediumDefinition[];
  mediumStates: Record<string, MediumShotState>;
  onGenerateMedium: (id: string) => void;
  onOpenLightbox: (imageUrl: string, title: string, prompt?: string) => void;
  onCompareWithMaster: (mediumId: string) => void;
  hasMasterImage: boolean;
  productName: string;
}

export const CampaignGallery: React.FC<CampaignGalleryProps> = ({
  mediums,
  mediumStates,
  onGenerateMedium,
  onOpenLightbox,
  onCompareWithMaster,
  hasMasterImage,
  productName,
}) => {
  const [filterCategory, setFilterCategory] = useState<string>('All');

  const categories = ['All', 'Out-of-Home', 'Print', 'Digital', 'Retail', 'Experiential'];

  const filteredMediums = mediums.filter((m) => {
    if (filterCategory === 'All') return true;
    return m.category === filterCategory;
  });

  const completedCount = mediums.filter(
    (m) => mediumStates[m.id]?.status === 'completed'
  ).length;

  const handleDownloadAll = () => {
    const completed = mediums
      .map((m) => ({ title: m.title, state: mediumStates[m.id] }))
      .filter((item) => item.state?.imageUrl);

    completed.forEach((item, index) => {
      setTimeout(() => {
        const a = document.createElement('a');
        a.href = item.state.imageUrl!;
        a.download = `${productName.toLowerCase().replace(/\s+/g, '_')}_${item.state.mediumId}.png`;
        a.click();
      }, index * 400);
    });
  };

  return (
    <div className="space-y-5">
      {/* Gallery Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-white/95 dark:bg-neutral-900/90 border border-stone-200 dark:border-neutral-800 rounded-2xl shadow-xl shadow-stone-200/50 dark:shadow-none backdrop-blur-sm transition-colors duration-300">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-500 text-neutral-950 font-bold text-xs shadow-sm">
              3
            </span>
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white font-heading">
              Multi-Medium Campaign Gallery
            </h2>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Your product realized across diverse real-world mediums with strict design consistency.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-neutral-950 border border-stone-200 dark:border-neutral-800 text-xs font-mono text-neutral-700 dark:text-neutral-300 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 dark:bg-amber-400"></span>
            <span>
              {completedCount} / {mediums.length} Imagined
            </span>
          </div>

          {completedCount > 0 && (
            <button
              type="button"
              onClick={handleDownloadAll}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-500/10 hover:bg-amber-500/20 dark:bg-neutral-950 dark:hover:bg-neutral-800 text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 border border-amber-500/30 flex items-center gap-1.5 transition-all shadow-sm"
              title="Download all generated campaign shots as PNG files"
            >
              <FolderDown className="w-3.5 h-3.5" />
              <span>Export All ({completedCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* Category filter buttons */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        <Filter className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500 mr-1 shrink-0" />
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCategory(cat)}
            className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
              filterCategory === cat
                ? 'bg-amber-500 text-neutral-950 font-semibold shadow-sm'
                : 'bg-white dark:bg-neutral-900/80 hover:bg-stone-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 border border-stone-200 dark:border-neutral-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Medium Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredMediums.map((m) => {
          const state = mediumStates[m.id] || {
            mediumId: m.id,
            mediumTitle: m.title,
            aspectRatio: m.aspectRatio,
            vibe: m.vibeOptions[0] || 'Cinematic daylight',
            tagline: m.defaultTagline,
            status: 'idle',
          };

          return (
            <MediumCard
              key={m.id}
              definition={m}
              state={state}
              onGenerate={() => onGenerateMedium(m.id)}
              onOpenLightbox={onOpenLightbox}
              onCompareWithMaster={onCompareWithMaster}
              hasMasterImage={hasMasterImage}
            />
          );
        })}
      </div>
    </div>
  );
};
