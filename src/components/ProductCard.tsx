import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart, Play, ShoppingBag, Star } from 'lucide-react';
import { formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import type { Product } from '../types';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, wishlistIds, toggleWishlist } = useStore();
  const { ui, tProduct } = useLanguage();
  const [imgError, setImgError] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const localized = tProduct(product);
  const isWishlisted = wishlistIds.includes(product.id);
  const outOfStock = product.stockQuantity <= 0;
  const primaryImage = product.images[0] || '';
  const secondaryImage = product.images[1] || '';

  const handleQuickAdd = () => {
    if (outOfStock) return;
    addToCart(product);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1200);
  };

  return (
    <article className="group flex flex-col bg-[#FFFFFF] border border-[#D2DEE6] rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C97A16]/75 hover:shadow-[0_14px_30px_-14px_rgba(13,59,73,0.22)]">
      <div className="relative aspect-[4/3] bg-[#EBF1F5] overflow-hidden border-b border-[#D2DEE6]">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          {!imgError && primaryImage ? (
            <>
              <img
                src={primaryImage}
                alt={product.name}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className={`w-full h-full object-cover transition-all duration-500 ${
                  secondaryImage
                    ? 'group-hover:opacity-0 group-hover:scale-[1.03]'
                    : 'group-hover:scale-[1.04]'
                }`}
              />
              {secondaryImage && (
                <img
                  src={secondaryImage}
                  alt={`${product.name} alternate view`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-0 scale-[1.03] transition-all duration-500 group-hover:opacity-100 group-hover:scale-100"
                />
              )}
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#EBF1F5] to-[#E4F0F4]">
              <span className="font-display text-lg font-semibold text-[#0D3B49]">
                {product.name}
              </span>
              <span className="text-xs text-[#3E5360] mt-1">{product.categoryName}</span>
            </div>
          )}
        </Link>

        {/* Official Kashmir Ayurveda Brand Seal on Every Product */}
        <div className="absolute top-3 left-3 bg-[#FFFFFF]/95 backdrop-blur-sm border border-[#D2DEE6] rounded-md px-2 py-1 shadow-sm pointer-events-none">
          <img
            src="/assets/aistudio/WhatsApp_Image_2026-11-19_at_7.53.57_PM_a9ed166b.jpeg"
            alt="Kashmir Ayurveda"
            className="h-5 w-auto object-contain mix-blend-multiply"
          />
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#FFFFFF]/95 backdrop-blur-sm border border-[#D2DEE6] flex items-center justify-center text-[#0F1F28] hover:bg-white transition-colors cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isWishlisted ? 'fill-[#A8253A] text-[#A8253A]' : 'text-[#3E5360]'
            }`}
          />
        </button>

        {outOfStock ? (
          <div className="absolute bottom-3 left-3 bg-[#102B38]/90 text-[#F6F9FB] text-[11px] font-medium tracking-wider uppercase px-2.5 py-1 rounded">
            {ui.product.outOfStock}
          </div>
        ) : product.isBestSeller ? (
          <div className="absolute bottom-3 left-3 bg-[#FFFFFF]/95 backdrop-blur-sm text-[#A8253A] text-[10px] font-semibold tracking-[0.14em] uppercase px-2.5 py-1 rounded border border-[#D2DEE6]">
            {ui.product.bestseller}
          </div>
        ) : product.isNewArrival ? (
          <div className="absolute bottom-3 left-3 bg-[#FFFFFF]/95 backdrop-blur-sm text-[#C97A16] text-[10px] font-semibold tracking-[0.14em] uppercase px-2.5 py-1 rounded border border-[#D2DEE6]">
            {ui.product.newHarvest}
          </div>
        ) : null}

        {(product.videos?.length ?? 0) > 0 && (
          <Link
            to={`/product/${product.slug}?media=video`}
            aria-label={`Watch harvest video for ${localized.name}`}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1 bg-[#07242C]/90 hover:bg-[#0D3B49] text-[#F6F9FB] text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded border border-[#F6F9FB]/20 backdrop-blur-sm transition-colors"
          >
            <Play className="w-3 h-3 fill-[#E6AA3A] text-[#E6AA3A]" />
            {ui.product.videoBtn}
          </Link>
        )}
      </div>

      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.1em] text-[#647987]">
            <span className="truncate font-medium">
              {localized.categoryName || 'Botanicals'}
              {localized.weight ? ` · ${localized.weight}` : ''}
            </span>
            <span className="flex items-center gap-1 text-[#0F1F28] font-semibold tabular-nums shrink-0 normal-case tracking-normal text-xs">
              <Star className="w-3.5 h-3.5 fill-[#C97A16] text-[#C97A16]" />
              {product.ratingAvg.toFixed(1)}
              {product.reviewCount > 0 && (
                <span className="text-[#647987] font-normal">({product.reviewCount})</span>
              )}
            </span>
          </div>

          <Link
            to={`/product/${product.slug}`}
            className="block mt-2 font-display text-xl font-semibold text-[#0F1F28] leading-snug line-clamp-2 min-h-[3.25rem] hover:text-[#0D3B49] transition-colors"
          >
            {localized.name}
          </Link>

          <p className="mt-1.5 text-sm text-[#3E5360] line-clamp-2 leading-relaxed">
            {localized.shortDescription}
          </p>
        </div>

        <div className="pt-3.5 border-t border-[#EBF1F5] flex items-center justify-between gap-3">
          <div className="flex flex-col tabular-nums">
            <div className="flex items-baseline gap-2">
              <span className="text-[17px] font-semibold text-[#0F1F28]">
                {formatINR(product.sellingPrice)}
              </span>
              {product.mrp > product.sellingPrice && (
                <span className="text-xs text-[#647987] line-through">
                  {formatINR(product.mrp)}
                </span>
              )}
            </div>
            {product.discountPercent > 0 && (
              <span className="text-[11px] font-semibold text-[#A8253A]">
                {ui.product.savePct} {product.discountPercent}%
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={handleQuickAdd}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              addedFeedback
                ? 'bg-[#155464] text-[#F6F9FB]'
                : 'bg-[#0D3B49] text-[#F6F9FB] hover:bg-[#155464] disabled:bg-[#D2DEE6] disabled:text-[#647987]'
            }`}
          >
            {addedFeedback ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#E6AA3A]" />
                {ui.product.added}
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                {outOfStock ? ui.product.soldOut : ui.product.addToBag}
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
