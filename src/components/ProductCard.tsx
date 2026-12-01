import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Minus, Play, Plus, Share2, ShoppingCart, Star } from 'lucide-react';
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
    <article className="group flex flex-col bg-[#FFFFFF] border border-[#E6E2DA] rounded-xl overflow-hidden transition-colors duration-300 hover:border-[#C5BFB4]">
      {/* Uncluttered Photo-First Media Stage */}
      <div className="relative aspect-[4/3] bg-[#F2EFE9] overflow-hidden border-b border-[#E6E2DA]">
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
                    ? 'group-hover:opacity-0 group-hover:scale-[1.02]'
                    : 'group-hover:scale-[1.03]'
                }`}
              />
              {secondaryImage && (
                <img
                  src={secondaryImage}
                  alt={`${localized.name} alternate view`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-0 scale-[1.02] transition-all duration-500 group-hover:opacity-100 group-hover:scale-100"
                />
              )}
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#F2EFE9]">
              <span className="font-display text-lg font-medium text-[#1C1E1B]">
                {localized.name}
              </span>
              <span className="text-xs text-[#5E5D57] mt-1">{localized.categoryName}</span>
            </div>
          )}
        </Link>

        {/* Quiet Top-Right Utility Actions (Share + Wishlist) */}
        <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleShare}
            aria-label={`Share ${localized.name}`}
            className="w-8 h-8 rounded-full bg-[#FFFFFF]/90 backdrop-blur-sm border border-[#E6E2DA] flex items-center justify-center text-[#1C1E1B] hover:bg-white transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className="w-8 h-8 rounded-full bg-[#FFFFFF]/90 backdrop-blur-sm border border-[#E6E2DA] flex items-center justify-center text-[#1C1E1B] hover:bg-white transition-colors cursor-pointer"
          >
            <Heart
              className={`w-3.5 h-3.5 transition-colors ${
                isWishlisted ? 'fill-[#8F6B43] text-[#8F6B43]' : 'text-[#5E5D57]'
              }`}
            />
          </button>
        </div>

        {/* Show Top-Left Tag ONLY if Out of Stock (Keeps Photography Uncluttered) */}
        {outOfStock && (
          <div className="absolute top-3.5 left-3.5 bg-[#1C1E1B]/85 text-[#FAF9F6] text-[10px] font-medium tracking-wider uppercase px-2.5 py-1 rounded">
            {ui.product.outOfStock}
          </div>
        )}

        {/* Bottom-Left Subtle Frosted Rating */}
        <Link
          to={`/product/${product.slug}#customer-reviews`}
          aria-label={`Rated ${displayRatingAvg.toFixed(1)} out of 5 (${displayReviewCount} reviews)`}
          className="absolute bottom-3.5 left-3.5 bg-[#FFFFFF]/92 backdrop-blur-sm border border-[#E6E2DA] rounded-md px-2.5 py-1 inline-flex items-center gap-1 text-xs font-medium text-[#1C1E1B] tabular-nums hover:bg-white transition-colors"
        >
          <Star className="w-3 h-3 fill-[#8F6B43] text-[#8F6B43]" />
          <span>{displayRatingAvg.toFixed(1)}</span>
        </Link>

        {/* Optional Video Indicator on Bottom-Right */}
        {(product.videos?.length ?? 0) > 0 && (
          <Link
            to={`/product/${product.slug}?media=video`}
            aria-label={`Watch harvest video for ${localized.name}`}
            className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1 bg-[#1C1E1B]/80 hover:bg-[#243D32] text-[#FAF9F6] text-[10px] font-medium tracking-wider uppercase px-2.5 py-1 rounded border border-white/15 backdrop-blur-sm transition-colors"
          >
            <Play className="w-3 h-3 fill-[#FAF9F6] text-[#FAF9F6]" />
            {ui.product.videoBtn}
          </Link>
        )}
      </div>

      {/* Airy Minimalist Product Details & Trolley Control */}
      <div className="p-6 flex flex-col flex-1 justify-between gap-5">
        <div>
          <Link
            to={`/product/${product.slug}`}
            className="block font-display text-lg sm:text-[19px] font-medium text-[#1C1E1B] leading-snug line-clamp-2 hover:text-[#243D32] transition-colors"
          >
            {localized.name}
          </Link>

          <p className="mt-2 text-sm text-[#5E5D57] line-clamp-2 leading-relaxed">
            {localized.shortDescription}
          </p>
        </div>

        <div className="pt-2 flex items-end justify-between gap-3">
          <div className="flex flex-col tabular-nums">
            <div className="flex items-baseline gap-2">
              <span className="text-lg sm:text-xl font-semibold text-[#1C1E1B] tracking-tight">
                {formatINR(displayPrice)}
              </span>
              {displayMrp > displayPrice && (
                <span className="text-xs text-[#8A877F] line-through">
                  {formatINR(displayMrp)}
                </span>
              )}
            </div>
            {localized.weight && (
              <span className="text-[11px] text-[#8A877F] mt-0.5 truncate max-w-[180px]">
                {localized.weight}
              </span>
            )}
          </div>

          {outOfStock ? (
            <button
              type="button"
              disabled
              className="h-10 px-3.5 rounded-lg bg-[#F2EFE9] text-[#8A877F] text-xs font-medium cursor-not-allowed whitespace-nowrap shrink-0"
            >
              {ui.product.soldOut}
            </button>
          ) : inCartQty > 0 && cartItem ? (
            <div
              className="h-10 rounded-lg bg-[#243D32] text-[#FAF9F6] inline-flex items-center shrink-0 overflow-hidden"
              role="group"
              aria-label={`Quantity in cart for ${localized.name}`}
            >
              <button
                type="button"
                onClick={() => updateCartQty(cartItem.sku, inCartQty - 1)}
                aria-label={`Decrease ${localized.name} quantity`}
                className="w-8 h-full flex items-center justify-center hover:bg-[#182922] transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5 stroke-[2]" />
              </button>
              <span className="px-1.5 text-xs font-semibold tabular-nums inline-flex items-center gap-1 justify-center">
                <ShoppingCart className="w-3.5 h-3.5 text-[#FAF9F6]" />
                {inCartQty}
              </span>
              <button
                type="button"
                onClick={() => updateCartQty(cartItem.sku, inCartQty + 1)}
                aria-label={`Increase ${localized.name} quantity`}
                className="w-8 h-full flex items-center justify-center hover:bg-[#182922] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2]" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleQuickAdd}
              aria-label={`Add ${localized.name} to cart`}
              title={ui.product.addToBag}
              className="w-10 h-10 rounded-lg bg-[#243D32] hover:bg-[#182922] text-[#FAF9F6] flex items-center justify-center transition-colors active:scale-95 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2]" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
