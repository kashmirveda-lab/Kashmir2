import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Minus, Plus, ShieldCheck, ShoppingCart, Star, Truck, X } from 'lucide-react';
import { formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import type { Product } from '../types';

export function ProductQuickViewModal({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  const { addToCart } = useStore();
  const { lang, ui, tProduct } = useLanguage();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setSelectedVariantIdx(0);
    setActiveImageIdx(0);
    setQty(1);
    setAdded(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const localized = tProduct(product);
  const variant = product.variants[selectedVariantIdx] || product.variants[0];
  const price = variant ? variant.sellingPrice : product.sellingPrice;
  const mrp = variant ? variant.mrp : product.mrp;
  const discountPct = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const stockAvailable = variant ? variant.stock : product.stockQuantity;
  const outOfStock = stockAvailable <= 0;
  const displayImage = product.images[activeImageIdx] || product.images[0] || '';

  const handleAdd = () => {
    if (outOfStock) return;
    addToCart(product, variant?.label, qty, false);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#222222]/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6 no-print"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view: ${localized.name}`}
    >
      <div
        className="w-full max-w-3xl max-h-[90dvh] bg-[#FFFFFF] border border-[#EFE9E0] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#EFE9E0] bg-[#FAF6F0]">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B90E2E]">
            {lang === 'hi' ? 'त्वरित उत्पाद विवरण' : 'Quick View · Kashmir Ayurveda'}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick view"
            className="w-8 h-8 rounded-full bg-white border border-[#EFE9E0] flex items-center justify-center text-[#222222] hover:border-[#B90E2E] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Left Gallery */}
          <div className="md:col-span-6 space-y-3">
            <div className="relative aspect-square rounded-xl overflow-hidden bg-[#FAF6F0] border border-[#EFE9E0]">
              {displayImage ? (
                <img
                  src={displayImage}
                  alt={localized.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-6 text-center font-display text-lg text-[#222222]">
                  {localized.name}
                </div>
              )}
              {discountPct >= 5 && (
                <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/95 border border-[#F3D5DB] text-[#B90E2E] text-xs font-bold tabular-nums">
                  -{discountPct}%
                </span>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={img + idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`w-14 h-14 rounded-lg overflow-hidden border shrink-0 cursor-pointer ${
                      idx === activeImageIdx ? 'border-[#B90E2E] ring-1 ring-[#B90E2E]' : 'border-[#EFE9E0]'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${localized.name} thumbnail ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Contiguous Info */}
          <div className="md:col-span-6 space-y-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5E5752]">
                {localized.categoryName || 'Kashmir Ayurveda'}
                {localized.weight ? ` · ${localized.weight}` : ''}
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#222222] mt-1 leading-snug">
                {localized.name}
              </h2>
              <div className="flex items-center gap-1.5 mt-2 text-xs text-[#5E5752] tabular-nums">
                <span className="inline-flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < Math.round(product.ratingAvg)
                          ? 'fill-[#E3A41B] text-[#E3A41B]'
                          : 'text-[#EFE9E0]'
                      }`}
                    />
                  ))}
                </span>
                <span className="font-semibold text-[#222222]">{product.ratingAvg.toFixed(1)}</span>
                <span>({product.reviewCount})</span>
              </div>
            </div>

            <div className="flex items-baseline gap-2.5 tabular-nums pt-1 border-t border-[#EFE9E0]">
              <span className="text-2xl font-bold text-[#B90E2E]">{formatINR(price)}</span>
              {mrp > price && (
                <span className="text-sm text-[#5E5752] line-through">{formatINR(mrp)}</span>
              )}
              {mrp > price && (
                <span className="text-xs font-semibold text-[#B90E2E]">
                  {lang === 'hi'
                    ? `बचत ${formatINR(mrp - price)}`
                    : `Save ${formatINR(mrp - price)}`}
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-[#5E5752] leading-relaxed">
              {localized.shortDescription}
            </p>

            {product.variants.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5E5752]">
                  {lang === 'hi' ? 'पैक / वज़न चुनें' : 'Select Size / Variant'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v, idx) => (
                    <button
                      key={v.sku}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        idx === selectedVariantIdx
                          ? 'bg-[#B90E2E] text-white border-[#B90E2E]'
                          : 'bg-[#FAF6F0] text-[#222222] border-[#EFE9E0] hover:border-[#B90E2E]'
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <div className="inline-flex items-center border border-[#EFE9E0] rounded-lg bg-[#FAF6F0] h-11">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-9 h-full flex items-center justify-center text-[#222222] hover:bg-[#EFE9E0]/40 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-9 text-center text-sm font-semibold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(stockAvailable || 10, q + 1))}
                  aria-label="Increase quantity"
                  className="w-9 h-full flex items-center justify-center text-[#222222] hover:bg-[#EFE9E0]/40 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAdd}
                className="flex-1 h-11 px-5 rounded-full bg-[#B90E2E] hover:bg-[#8E0921] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {outOfStock ? (
                  <span>{ui.product.soldOut}</span>
                ) : added ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{lang === 'hi' ? 'कार्ट में जोड़ा गया' : 'Added to Cart'}</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" />
                    <span>{lang === 'hi' ? 'कार्ट में जोड़ें' : 'Add to Cart'}</span>
                  </>
                )}
              </button>
            </div>

            <div className="pt-3 border-t border-[#EFE9E0] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5E5752]">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#B90E2E]" />
                {lang === 'hi' ? '100% शुद्ध व लैब-परीक्षित' : '100% Pure & Lab-Tested'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#B90E2E]" />
                {lang === 'hi' ? 'पूरे भारत में डिलीवरी' : 'Express Pan-India Dispatch'}
              </span>
            </div>

            <Link
              to={`/product/${product.slug}`}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B90E2E] hover:underline pt-1"
            >
              {lang === 'hi' ? 'पूरा विवरण, सामग्री और समीक्षाएँ देखें' : 'View Full Details & Lab Specs'}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
