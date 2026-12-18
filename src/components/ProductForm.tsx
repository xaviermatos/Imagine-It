import React, { useState } from 'react';
import {
  Wand2,
  Sparkles,
  Layers,
  Palette,
  Tag,
  Upload,
  RefreshCw,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Cpu,
  AlertTriangle,
  UserX,
} from 'lucide-react';
import { AspectRatioType, ProductData, NanoBananaModel, AVAILABLE_MODELS } from '../types';
import { containsHumanGenerationRequest, NO_HUMANS_POLICY_MESSAGE } from '../utils/contentPolicy';

interface ProductFormProps {
  product: ProductData;
  setProduct: React.Dispatch<React.SetStateAction<ProductData>>;
  onGenerateMaster: (aspectRatio: AspectRatioType) => Promise<void>;
  isGeneratingMaster: boolean;
  onApplyTaglines?: (taglines: Record<string, string>) => void;
  model: NanoBananaModel;
  onSelectModel: (m: NanoBananaModel) => void;
  hasCustomKey: boolean;
  onOpenKeyModal: () => void;
}

export const ProductForm: React.FC<ProductFormProps> = ({
  product,
  setProduct,
  onGenerateMaster,
  isGeneratingMaster,
  onApplyTaglines,
  model,
  onSelectModel,
  hasCustomKey,
  onOpenKeyModal,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(true);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<AspectRatioType>('1:1');
  const [enhanceSuccess, setEnhanceSuccess] = useState(false);

  const [policyWarning, setPolicyWarning] = useState<string | null>(null);

  // Handle AI enhancement
  const handleEnhanceWithAI = async () => {
    if (!product.name) return;
    if (containsHumanGenerationRequest(product.name, product.category, product.description)) {
      setPolicyWarning(NO_HUMANS_POLICY_MESSAGE);
      return;
    }
    setPolicyWarning(null);
    setIsEnhancing(true);
    setEnhanceSuccess(false);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const savedKey = localStorage.getItem('imagine_it_gemini_api_key');
      if (savedKey) headers['x-gemini-api-key'] = savedKey;

      const res = await fetch('/api/enhance-prompt', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          productName: product.name,
          productDescription: product.description,
          category: product.category,
        }),
      });
      const data = await res.json();
      if (data.success && data.data) {
        const d = data.data;
        setProduct((prev) => ({
          ...prev,
          description: d.enhancedDescription || prev.description,
          materialsColors: d.materialsColors || prev.materialsColors,
          keyDetails: d.keyDetails || prev.keyDetails,
        }));
        if (d.taglines && onApplyTaglines) {
          onApplyTaglines(d.taglines);
        }
        setEnhanceSuccess(true);
        setTimeout(() => setEnhanceSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Enhance failed:', err);
    } finally {
      setIsEnhancing(false);
    }
  };

  // Handle user uploading an existing image as Master Reference
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setPolicyWarning('Please upload a PNG, JPEG, or WebP product image.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setPolicyWarning('Reference image must be 8 MB or smaller.');
      return;
    }
    setPolicyWarning(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (base64) {
        setProduct((prev) => ({
          ...prev,
          masterImageUrl: base64,
          masterSignature: undefined,
          masterPrompt: 'User-uploaded reference product photo',
          masterModelUsed: 'Custom Upload',
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const selectedModelMeta = AVAILABLE_MODELS.find((m) => m.id === model) || AVAILABLE_MODELS[0];

  return (
    <div className="bg-white/95 dark:bg-neutral-900/90 border border-stone-200 dark:border-neutral-800 rounded-2xl p-5 md:p-6 shadow-xl shadow-stone-200/50 dark:shadow-none backdrop-blur-sm transition-colors duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-stone-200 dark:border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-500 text-neutral-950 font-bold text-xs shadow-sm">
              1
            </span>
            <h2 className="text-lg font-bold text-neutral-900 dark:text-white font-heading">
              Describe Your Product
            </h2>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Define your product once. The model anchors its design to maintain identity across all mediums.
          </p>
        </div>

        {/* AI Enhancer button */}
        <button
          type="button"
          onClick={handleEnhanceWithAI}
          disabled={!product.name.trim() || isEnhancing}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all border ${
            enhanceSuccess
              ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
              : 'bg-gradient-to-r from-amber-500/15 to-orange-500/15 hover:from-amber-500/25 hover:to-orange-500/25 text-amber-700 dark:text-amber-300 border-amber-500/30'
          } disabled:opacity-40 disabled:cursor-not-allowed`}
          title="Use Gemini to elevate your product description with distinctive materials and catchy medium slogans"
        >
          {isEnhancing ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Wand2 className="w-3.5 h-3.5" />
          )}
          <span>{isEnhancing ? 'Refining...' : enhanceSuccess ? 'Details Enhanced!' : 'AI Magic Polish'}</span>
        </button>
      </div>

      <div className="space-y-4">
        {/* Products & Objects Only Policy Notice */}
        <div className="p-3 rounded-xl bg-amber-500/10 dark:bg-amber-500/10 border border-amber-500/25 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300">
          <UserX className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Products &amp; Environments Only: </span>
            <span>
              We do not generate humans, people, faces, hands, or portraits in any images. Please describe physical products and objects only.
            </span>
          </div>
        </div>

        {policyWarning && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-2 text-xs text-red-700 dark:text-red-300">
            <AlertTriangle className="w-4 h-4 text-red-500 dark:text-red-400 shrink-0" />
            <span>{policyWarning}</span>
          </div>
        )}

        {/* Name and Category in two columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2 space-y-1.5">
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span>Product Name</span>
              <span className="text-amber-500">*</span>
            </label>
            <input
              type="text"
              value={product.name}
              onChange={(e) => setProduct({ ...product, name: e.target.value })}
              placeholder="e.g. Lumina Prism Smart Speaker"
              className="w-full bg-stone-50 dark:bg-neutral-950 border border-stone-300/80 dark:border-neutral-700/80 rounded-xl px-3.5 py-2 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span>Category</span>
            </label>
            <input
              type="text"
              value={product.category}
              onChange={(e) => setProduct({ ...product, category: e.target.value })}
              placeholder="e.g. Consumer Audio, Luxury Watch"
              className="w-full bg-stone-50 dark:bg-neutral-950 border border-stone-300/80 dark:border-neutral-700/80 rounded-xl px-3.5 py-2 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all"
            />
          </div>
        </div>

        {/* Product Description */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 flex items-center justify-between gap-2 flex-wrap">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span>Product Concept &amp; Design Description</span>
              <span className="text-amber-500">*</span>
            </span>
            <span className="text-[11px] text-neutral-400 dark:text-neutral-500">
              The clearer the geometry &amp; form, the higher the consistency
            </span>
          </label>
          <textarea
            rows={3}
            value={product.description}
            onChange={(e) => setProduct({ ...product, description: e.target.value })}
            placeholder="Describe what the product looks like, its overall geometry, form factor, and industrial design..."
            className="w-full bg-stone-50 dark:bg-neutral-950 border border-stone-300/80 dark:border-neutral-700/80 rounded-xl px-3.5 py-2 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all resize-none"
          />
        </div>

        {/* Model Selection Row (for BYOK Live Studio) */}
        <div className="p-3.5 bg-stone-50 dark:bg-neutral-950/70 rounded-xl border border-stone-200 dark:border-neutral-800 space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span>Select Image Model:</span>
            </label>
            <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
              {selectedModelMeta.quotaNote}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {AVAILABLE_MODELS.map((m) => {
              const isSelected = model === m.id;
              const isLockedForFree = !hasCustomKey && m.id !== 'gemini-3.1-flash-lite-image';
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    if (isLockedForFree) {
                      onOpenKeyModal();
                      return;
                    }
                    onSelectModel(m.id);
                  }}
                  className={`p-2.5 rounded-xl text-left border transition-all relative ${
                    isSelected
                      ? 'bg-amber-500/15 border-amber-500/60 ring-1 ring-amber-500/30 shadow-sm'
                      : 'bg-white dark:bg-neutral-950 hover:bg-stone-100 dark:hover:bg-neutral-900 border-stone-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1 gap-1">
                    <span
                      className={`text-xs font-bold flex items-center gap-1 flex-wrap ${
                        isSelected ? 'text-amber-700 dark:text-amber-300' : 'text-neutral-800 dark:text-neutral-200'
                      }`}
                    >
                      {m.name}
                      {isLockedForFree && (
                        <span className="text-[9px] text-amber-600 dark:text-amber-400 font-normal">
                          (Needs API Key)
                        </span>
                      )}
                    </span>
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-medium shrink-0 ${
                        m.isCheapest
                          ? 'bg-emerald-500/15 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                          : 'bg-stone-200/80 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                      }`}
                    >
                      {m.badge}
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral-500 dark:text-neutral-400 line-clamp-1">
                    {m.description}
                  </p>
                </button>
              );
            })}
          </div>

          {!hasCustomKey && (
            <p className="text-[11px] text-amber-700 dark:text-amber-300/90 pt-1 flex items-center gap-1.5">
              <span>⚡ Free weekly uses are locked to Nano-Banana Lite. Enter your API key to unlock other models.</span>
            </p>
          )}

          {model !== 'gemini-3.1-flash-lite-image' && (
            <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-lg text-[11px] text-amber-800 dark:text-amber-300 flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                <strong>Note:</strong> Higher quality models consume quota faster on free tier keys. If you encounter a limit warning, you can switch back to Nano-Banana Lite at any time.
              </span>
            </div>
          )}
        </div>

        {/* Toggle Advanced Visual Details */}
        <div>
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 transition-colors py-1"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
            <span className="font-medium">
              {showAdvanced ? 'Hide Identity Anchors' : 'Fine-tune Materials, Colors & Logo (Improves Consistency)'}
            </span>
            {showAdvanced ? (
              <ChevronUp className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500" />
            )}
          </button>

          {showAdvanced && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2.5 p-3.5 bg-stone-50 dark:bg-neutral-950/60 rounded-xl border border-stone-200 dark:border-neutral-800">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                  <span>Materials, Finish &amp; Colors</span>
                </label>
                <input
                  type="text"
                  value={product.materialsColors}
                  onChange={(e) => setProduct({ ...product, materialsColors: e.target.value })}
                  placeholder="e.g. Brushed obsidian aluminum, copper accent ring, matte white glass"
                  className="w-full bg-white dark:bg-neutral-900 border border-stone-300/80 dark:border-neutral-700/80 rounded-lg px-3 py-1.5 text-xs text-neutral-800 dark:text-neutral-200 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                  <span>Signature Visual Markers &amp; Logo</span>
                </label>
                <input
                  type="text"
                  value={product.keyDetails}
                  onChange={(e) => setProduct({ ...product, keyDetails: e.target.value })}
                  placeholder="e.g. Hexagonal embossed emblem on top, chamfered edge bevels"
                  className="w-full bg-white dark:bg-neutral-900 border border-stone-300/80 dark:border-neutral-700/80 rounded-lg px-3 py-1.5 text-xs text-neutral-800 dark:text-neutral-200 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* Master Shot Generation Controls */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-stone-200/80 dark:border-neutral-800/80">
          <div className="flex items-center gap-2">
            <span className="text-xs text-neutral-500 dark:text-neutral-400 font-medium">Aspect Ratio:</span>
            {(['1:1', '4:3', '16:9'] as AspectRatioType[]).map((ar) => (
              <button
                key={ar}
                type="button"
                onClick={() => setAspectRatio(ar)}
                className={`px-2.5 py-1 rounded-md text-xs font-mono transition-all ${
                  aspectRatio === ar
                    ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/40 font-semibold'
                    : 'bg-stone-100 dark:bg-neutral-950 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 border border-stone-200 dark:border-neutral-800'
                }`}
              >
                {ar}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {/* Upload custom reference image */}
            <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white bg-stone-100 hover:bg-stone-200 dark:bg-neutral-950 dark:hover:bg-neutral-800 border border-stone-300/80 dark:border-neutral-700/80 transition-all">
              <Upload className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              <span>Use My Own Photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>

            {/* Generate button */}
            <button
              type="button"
              onClick={() => onGenerateMaster(aspectRatio)}
              disabled={!product.name.trim() || !product.description.trim() || isGeneratingMaster}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-neutral-950 shadow-lg shadow-amber-500/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isGeneratingMaster ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Synthesizing Master...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {product.masterImageUrl ? 'Re-Generate Master Shot' : 'Imagine Master Product Shot'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
