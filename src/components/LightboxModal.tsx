import React, { useState } from 'react';
import {
  X,
  Download,
  Copy,
  Check,
  Cpu,
  Sparkles,
  Info,
} from 'lucide-react';

interface LightboxModalProps {
  imageUrl: string;
  title: string;
  prompt?: string;
  onClose: () => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  imageUrl,
  title,
  prompt,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);

  const handleDownload = () => {
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.png`;
    a.click();
  };

  const handleCopyPrompt = () => {
    if (!prompt) return;
    navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-neutral-950/80 dark:bg-neutral-950/95 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative max-w-5xl w-full max-h-[95vh] flex flex-col bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-3xl overflow-hidden shadow-2xl">
        {/* Top Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200 dark:border-neutral-800 flex items-center justify-between bg-stone-50 dark:bg-neutral-950/70">
          <div>
            <h3 className="text-base font-bold text-neutral-900 dark:text-white font-heading">
              {title}
            </h3>
            <div className="flex items-center gap-2 mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                <Cpu className="w-3.5 h-3.5" />
                Nano-Banana Generation
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {prompt && (
              <button
                type="button"
                onClick={() => setShowPrompt(!showPrompt)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 border transition-all ${
                  showPrompt
                    ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40'
                    : 'bg-white dark:bg-neutral-950 hover:bg-stone-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-stone-200 dark:border-neutral-800'
                }`}
              >
                <Info className="w-3.5 h-3.5" />
                <span>Prompt Inspector</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleDownload}
              className="p-2 rounded-xl bg-white dark:bg-neutral-950 hover:bg-stone-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white border border-stone-200 dark:border-neutral-800 transition-colors"
              title="Download High-Resolution PNG"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white dark:bg-neutral-950 hover:bg-stone-100 dark:hover:bg-neutral-800 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white border border-stone-200 dark:border-neutral-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Image Display Area */}
        <div className="flex-1 overflow-auto p-4 sm:p-6 flex items-center justify-center bg-stone-100 dark:bg-neutral-950">
          <img
            src={imageUrl}
            alt={title}
            className="max-h-[72vh] w-auto max-w-full object-contain rounded-xl shadow-2xl border border-stone-200 dark:border-neutral-800/80"
          />
        </div>

        {/* Collapsible Prompt Inspector */}
        {showPrompt && prompt && (
          <div className="p-4 sm:p-5 border-t border-stone-200 dark:border-neutral-800 bg-stone-50 dark:bg-neutral-950/90 max-h-48 overflow-y-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Synthesized Prompt Sent to Nano-Banana
              </span>
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-white dark:bg-neutral-900 hover:bg-stone-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-stone-200 dark:border-neutral-700 flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy Prompt'}</span>
              </button>
            </div>
            <pre className="text-xs font-mono text-neutral-700 dark:text-neutral-300 bg-white dark:bg-neutral-900/80 p-3 rounded-xl whitespace-pre-wrap leading-relaxed border border-stone-200 dark:border-neutral-800">
              {prompt}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
