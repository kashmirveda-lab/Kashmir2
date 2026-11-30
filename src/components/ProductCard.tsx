import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Minus, Play, Plus, Share2, Star } from 'lucide-react';
import { formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import type { Product } from '../types';

export function ProductCard({ product }: { product: Product }) {
  const { cart, addToCart, updateCartQty, wishlistIds, toggleWishlist, products, notify } =
    useStore();
  const { ui, tProduct } = useLanguage();
  const [imgError, setImgError] = useState(false);

  const liveStats = products.find((p) => p.id === product.id);
  const displayRatingAvg = liveStats ? liveStats.ratingAvg : product.ratingAvg;
  const displayReviewCount = liveStats ? liveStats.reviewCount : product.reviewCount;

  const localized = tProduct(product);
  const isWishlisted = wishlistIds.includes(product.id);
  const outOfStock = product.stockQuantity <= 0;
  const primaryImage = product.images[0] || '';
  const secondaryImage = product.images[1] || '';

  const defaultVariant = product.variants[0];
  const defaultSku = defaultVariant ? defaultVariant.sku : product.sku;
  const displayPrice = defaultVariant ? defaultVariant.sellingPrice : product.sellingPrice;
  const displayMrp = defaultVariant ? defaultVariant.mrp : product.mrp;

  const cartItem =
    cart.find((c) => c.sku === defaultSku) ||
    cart.find((c) => c.productId === product.id);
  const inCartQty = cartItem?.quantity ?? 0;

  const handleQuickAdd = () => {
    if (outOfStock) return;
    addToCart(product, defaultVariant?.label, 1, false);
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/product/${product.slug}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: localized.name,
          text: localized.shortDescription,
          url: shareUrl,
        });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      notify('Product link copied to clipboard', 'info');
    } catch {
      // User dismissed native share sheet
    }
  };

  return (
    <article className="group flex flex-col bg-[#FFFFFF] border border-[#E2E7E3] rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:border-[#0F4A42]/40 hover:shadow-[0_14px_30px_-14px_rgba(15,74,66,0.14)]">
      {/* Media Stage */}
      <div className="relative aspect-[4/3] bg-[#F4F6F4] overflow-hidden border-b border-[#E2E7E3]">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          {!imgError && primaryImage ? (
            <>
              <img
                src={primaryImage}
                alt={localized.name}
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
                  alt={`${localized.name} alternate view`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-0 scale-[1.03] transition-all duration-500 group-hover:opacity-100 group-hover:scale-100"
                />
              )}
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F7F8F5] to-[#E7F0EB]">
              <span className="font-display text-lg font-semibold text-[#164A36]">
                {localized.name}
              </span>
              <span className="text-xs text-[#4F5E56] mt-1">{localized.categoryName}</span>
            </div>
          )}
        </Link>

        {/* Top-Right Utility Actions (Share + Wishlist) */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleShare}
            aria-label={`Share ${localized.name}`}
            className="w-9 h-9 rounded-full bg-[#FFFFFF]/92 backdrop-blur-sm border border-[#E2E7E3] flex items-center justify-center text-[#1C2420] hover:bg-white transition-colors cursor-pointer shadow-xs"
          >
            <Share2 className="w-4 h-4 text-[#1C2420]" />
          </button>
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className="w-9 h-9 rounded-full bg-[#FFFFFF]/92 backdrop-blur-sm border border-[#E2E7E3] flex items-center justify-center text-[#1C2420] hover:bg-white transition-colors cursor-pointer shadow-xs"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                isWishlisted ? 'fill-[#D9531E] text-[#D9531E]' : 'text-[#4F5E56]'
              }`}
            />
          </button>
        </div>

        {/* Top-Left Status Label (Out of Stock / Single Highlight) */}
        {outOfStock ? (
          <div className="absolute top-3 left-3 bg-[#1C2420]/90 text-[#FFFFFF] text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md">
            {ui.product.outOfStock}
          </div>
        ) : product.isBestSeller ? (
          <div className="absolute top-3 left-3 bg-[#0F4A42]/92 text-[#FFFFFF] text-[10px] font-semibold tracking-[0.1em] uppercase px-2.5 py-1 rounded-md">
            {ui.product.bestseller}
          </div>
        ) : product.isNewArrival ? (
          <div className="absolute top-3 left-3 bg-[#FFFFFF]/95 backdrop-blur-sm text-[#D9531E] text-[10px] font-semibold tracking-[0.1em] uppercase px-2.5 py-1 rounded-md border border-[#E2E7E3]">
            {ui.product.newHarvest}
          </div>
        ) : null}

        {/* Bottom-Left Frosted Rating Chip (Matches Reference Layout) */}
        <Link
          to={`/product/${product.slug}#customer-reviews`}
          aria-label={`Rated ${displayRatingAvg.toFixed(1)} out of 5 (${displayReviewCount} reviews)`}
          className="absolute bottom-3 left-3 bg-[#FFFFFF]/94 backdrop-blur-sm border border-[#E2E7E3] rounded-md px-2.5 py-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1C2420] shadow-xs tabular-nums hover:bg-white transition-colors"
        >
          <Star className="w-3.5 h-3.5 fill-[#B89F8D] text-[#B89F8D]" />
          <span className="underline decoration-[#1C2420]/50 underline-offset-2">
            {displayRatingAvg.toFixed(1)}
          </span>
        </Link>

        {/* Optional Video Indicator on Bottom-Right */}
        {(product.videos?.length ?? 0) > 0 && (
          <Link
            to={`/product/${product.slug}?media=video`}
            aria-label={`Watch harvest video for ${localized.name}`}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1 bg-[#1C2420]/85 hover:bg-[#0F4A42] text-[#FFFFFF] text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-md border border-white/15 backdrop-blur-sm transition-colors"
          >
            <Play className="w-3 h-3 fill-[#EFA124] text-[#EFA124]" />
            {ui.product.videoBtn}
          </Link>
        )}
      </div>

      {/* Editorial Copy & Square '+' Add-to-Cart Footer */}
      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div>
          <Link
            to={`/product/${product.slug}`}
            className="block font-display text-xl sm:text-[22px] font-medium text-[#1C2420] leading-snug line-clamp-2 hover:text-[#0F4A42] transition-colors"
          >
            {localized.name}
          </Link>

          <p className="mt-1.5 text-sm text-[#56655D] line-clamp-2 leading-relaxed">
            {localized.shortDescription}
          </p>
        </div>

        <div className="pt-2 flex items-end justify-between gap-3">
          <div className="flex flex-col tabular-nums">
            <div className="flex items-baseline gap-2">
              <span className="text-xl sm:text-2xl font-bold text-[#1C2420] tracking-tight">
                {formatINR(displayPrice)}
              </span>
              {displayMrp > displayPrice && (
                <span className="text-xs text-[#6E8078] line-through">
                  {formatINR(displayMrp)}
                </span>
              )}
            </div>
            {localized.weight && (
              <span className="text-[11px] text-[#6E8078] mt-0.5 truncate max-w-[175px]">
                {localized.weight}
              </span>
            )}
          </div>

          {outOfStock ? (
            <button
              type="button"
              disabled
              className="h-11 px-3.5 rounded-xl bg-[#E2E7E3] text-[#6E8078] text-xs font-semibold cursor-not-allowed whitespace-nowrap shrink-0"
            >
              {ui.product.soldOut}
            </button>
          ) : inCartQty > 0 && cartItem ? (
            <div
              className="h-11 rounded-xl bg-[#0F4A42] text-[#FFFFFF] inline-flex items-center shadow-xs shrink-0 overflow-hidden"
              role="group"
              aria-label={`Quantity in bag for ${localized.name}`}
            >
              <button
                type="button"
                onClick={() => updateCartQty(cartItem.sku, inCartQty - 1)}
                aria-label={`Decrease ${localized.name} quantity`}
                className="w-9 h-full flex items-center justify-center hover:bg-[#164A36] transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
              <span className="px-2 text-sm font-semibold tabular-nums min-w-[1.75rem] text-center">
                {inCartQty}
              </span>
              <button
                type="button"
                onClick={() => updateCartQty(cartItem.sku, inCartQty + 1)}
                aria-label={`Increase ${localized.name} quantity`}
                className="w-9 h-full flex items-center justify-center hover:bg-[#164A36] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleQuickAdd}
              aria-label={`Add ${localized.name} to bag`}
              title={ui.product.addToBag}
              className="w-11 h-11 rounded-xl bg-[#0F4A42] hover:bg-[#164A36] text-[#FFFFFF] flex items-center justify-center shadow-xs transition-all active:scale-95 cursor-pointer shrink-0"
            >
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
