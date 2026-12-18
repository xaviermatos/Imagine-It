import React, { useState } from 'react';
import {
  Key,
  X,
  ExternalLink,
  Check,
  AlertCircle,
  Eye,
  EyeOff,
  Trash2,
  ShieldCheck,
  Sparkles,
  RefreshCw,
} from 'lucide-react';

interface ApiKeyModalProps {
  apiKey: string;
  onSaveKey: (key: string) => void;
  onClearKey: () => void;
  onClose: () => void;
  bannerMessage?: string;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  apiKey,
  onSaveKey,
  onClearKey,
  onClose,
  bannerMessage,
}) => {
  const [inputValue, setInputValue] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleValidateAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanKey = inputValue.trim();
    if (!cleanKey) {
      setErrorMsg('Please enter an API key.');
      return;
    }

    setIsValidating(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/validate-key', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-gemini-api-key': cleanKey,
        },
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Invalid API Key. Please verify and try again.');
      }

      onSaveKey(cleanKey);
      setSuccessMsg('API Key verified & saved! You can now generate custom products.');
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Key validation failed. Please check your key.');
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/75 dark:bg-neutral-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-3xl max-w-md w-full shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-stone-200 dark:border-neutral-800 flex items-center justify-between bg-stone-50 dark:bg-neutral-950/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/15 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-neutral-900 dark:text-white font-heading">
                Gemini API Key (BYOK)
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Generate your own custom products live
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white dark:bg-neutral-950 hover:bg-stone-100 dark:hover:bg-neutral-800 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white border border-stone-200 dark:border-neutral-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleValidateAndSave} className="p-5 space-y-4">
          {bannerMessage && (
            <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>{bannerMessage}</span>
            </div>
          )}

          <div className="p-3.5 bg-stone-50 dark:bg-neutral-950/80 rounded-xl border border-stone-200 dark:border-neutral-800/80 text-xs text-neutral-600 dark:text-neutral-300 space-y-2">
            <p className="font-semibold text-neutral-900 dark:text-white flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span>Free to explore &amp; generate</span>
            </p>
            <p className="text-neutral-500 dark:text-neutral-400 leading-relaxed">
              In <strong>Showcase Mode</strong>, you can explore pre-rendered campaigns with zero tokens. For unlimited custom generations and access to all Nano-Banana models, enter your Gemini API key below.
            </p>
            <div className="pt-1 flex items-center justify-between text-[11px]">
              <span className="text-neutral-500">Need a free key?</span>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 font-semibold inline-flex items-center gap-1 underline underline-offset-2"
              >
                <span>Get key on Google AI Studio</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-2">
              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block">
              Gemini API Key
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full bg-stone-50 dark:bg-neutral-950 border border-stone-300 dark:border-neutral-700 rounded-xl px-3.5 py-2.5 text-xs text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-600 focus:outline-none focus:border-amber-500 font-mono pr-10"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-2.5 text-neutral-400 dark:text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-neutral-500 flex items-center gap-1 mt-1">
              <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span>Stored only in your browser local storage. Never shared.</span>
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-200 dark:border-neutral-800">
            {apiKey ? (
              <button
                type="button"
                onClick={() => {
                  onClearKey();
                  setInputValue('');
                  setSuccessMsg('API Key removed. Switched to Free Weekly Mode.');
                }}
                className="px-3 py-2 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-500/10 transition-colors flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove Key</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-xl text-xs font-medium text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isValidating || !inputValue.trim()}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-neutral-950 shadow-md flex items-center gap-1.5 disabled:opacity-40"
              >
                {isValidating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Testing Key...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Save &amp; Unlock Live Studio</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
