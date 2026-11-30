import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart, Play, ShoppingBag, Star } from 'lucide-react';
import { formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import type { Product } from '../types';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, wishlistIds, toggleWishlist, products } = useStore();
  const { ui, tProduct } = useLanguage();
  const [imgError, setImgError] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const liveStats = products.find((p) => p.id === product.id);
  const displayRatingAvg = liveStats ? liveStats.ratingAvg : product.ratingAvg;
  const displayReviewCount = liveStats ? liveStats.reviewCount : product.reviewCount;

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
    <article className="group flex flex-col bg-[#FFFFFF] border border-[#E2E7E3] rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-[#164A36]/40 hover:shadow-[0_14px_30px_-14px_rgba(22,74,54,0.15)]">
      <div className="relative aspect-[4/3] bg-[#F7F8F5] overflow-hidden border-b border-[#E2E7E3]">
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
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F7F8F5] to-[#E7F0EB]">
              <span className="font-display text-lg font-semibold text-[#164A36]">
                {product.name}
              </span>
              <span className="text-xs text-[#4F5E56] mt-1">{product.categoryName}</span>
            </div>
          )}
        </Link>

        {/* Wishlist Action */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#FFFFFF]/92 backdrop-blur-sm border border-[#E2E7E3] flex items-center justify-center text-[#1C2420] hover:bg-white transition-colors cursor-pointer"
        >
          <Heart
            className={`w-3.5 h-3.5 transition-colors ${
              isWishlisted ? 'fill-[#D9531E] text-[#D9531E]' : 'text-[#4F5E56]'
            }`}
          />
        </button>

        {/* Single Clean Status Tag */}
        {outOfStock ? (
          <div className="absolute top-3 left-3 bg-[#1C2420]/90 text-[#FFFFFF] text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md">
            {ui.product.outOfStock}
          </div>
        ) : product.isBestSeller ? (
          <div className="absolute top-3 left-3 bg-[#164A36] text-[#FFFFFF] text-[10px] font-semibold tracking-[0.1em] uppercase px-2.5 py-1 rounded-md">
            {ui.product.bestseller}
          </div>
        ) : product.isNewArrival ? (
          <div className="absolute top-3 left-3 bg-[#FFFFFF]/95 backdrop-blur-sm text-[#D9531E] text-[10px] font-semibold tracking-[0.1em] uppercase px-2.5 py-1 rounded-md border border-[#E2E7E3]">
            {ui.product.newHarvest}
          </div>
        ) : null}

        {(product.videos?.length ?? 0) > 0 && (
          <Link
            to={`/product/${product.slug}?media=video`}
            aria-label={`Watch harvest video for ${localized.name}`}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1 bg-[#1C2420]/85 hover:bg-[#164A36] text-[#FFFFFF] text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border border-white/15 backdrop-blur-sm transition-colors"
          >
            <Play className="w-3 h-3 fill-[#EFA124] text-[#EFA124]" />
            {ui.product.videoBtn}
          </Link>
        )}
      </div>

      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.1em] text-[#6E8078]">
            <span className="truncate font-medium">
              {localized.categoryName || 'Botanicals'}
              {localized.weight ? ` · ${localized.weight}` : ''}
            </span>
            <span className="flex items-center gap-1 text-[#1C2420] font-semibold tabular-nums shrink-0 normal-case tracking-normal text-xs">
              <Star className="w-3.5 h-3.5 fill-[#EFA124] text-[#EFA124]" />
              {displayRatingAvg.toFixed(1)}
              {displayReviewCount > 0 && (
                <span className="text-[#6E8078] font-normal">({displayReviewCount})</span>
              )}
            </span>
          </div>

          <Link
            to={`/product/${product.slug}`}
            className="block mt-2 font-display text-lg sm:text-xl font-semibold text-[#1C2420] leading-snug line-clamp-2 min-h-[3.25rem] hover:text-[#164A36] transition-colors"
          >
            {localized.name}
          </Link>

          <p className="mt-1.5 text-sm text-[#4F5E56] line-clamp-2 leading-relaxed">
            {localized.shortDescription}
          </p>
        </div>

        <div className="pt-3.5 border-t border-[#F2F5F2] flex items-center justify-between gap-3">
          <div className="flex flex-col tabular-nums">
            <div className="flex items-baseline gap-2">
              <span className="text-[17px] font-bold text-[#1C2420]">
                {formatINR(product.sellingPrice)}
              </span>
              {product.mrp > product.sellingPrice && (
                <span className="text-xs text-[#6E8078] line-through">
                  {formatINR(product.mrp)}
                </span>
              )}
            </div>
            {product.discountPercent > 0 && (
              <span className="text-[11px] font-bold text-[#D9531E]">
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
                ? 'bg-[#164A36] text-[#FFFFFF]'
                : 'bg-[#D9531E] text-[#FFFFFF] hover:bg-[#C04415] disabled:bg-[#E2E7E3] disabled:text-[#6E8078]'
            }`}
          >
            {addedFeedback ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#EFA124]" />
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
