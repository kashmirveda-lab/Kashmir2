import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Heart, Minus, Play, Plus, Scale, Share2, ShoppingCart, Star } from 'lucide-react';
import { formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import type { Product } from '../types';

export function ProductCard({
  product,
  compareSelected = false,
  onToggleCompare,
}: {
  product: Product;
  compareSelected?: boolean;
  onToggleCompare?: (product: Product) => void;
}) {
  const { cart, addToCart, updateCartQty, wishlistIds, toggleWishlist, products, notify } =
    useStore();
  const { lang, ui, tProduct } = useLanguage();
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
  const discountPct =
    displayMrp > displayPrice
      ? Math.round(((displayMrp - displayPrice) / displayMrp) * 100)
      : 0;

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
    <article className="group flex flex-col bg-white border border-[#DCE5E8] rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[#00796B]/45 hover:shadow-[0_14px_30px_-14px_rgba(0,43,54,0.12)]">
      {/* Studio Media Stage (~65% visual height) */}
      <div className="relative aspect-[4/3] bg-[#F8FAFC] overflow-hidden border-b border-[#DCE5E8]">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          {!imgError && primaryImage ? (
            <>
              <img
                src={primaryImage}
                alt={localized.name}
                loading="lazy"
                decoding="async"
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
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-0 scale-[1.02] transition-all duration-500 group-hover:opacity-100 group-hover:scale-100"
                />
              )}
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#F6F8F9]">
              <span className="font-display text-lg font-semibold text-[#0F172A]">
                {localized.name}
              </span>
              <span className="text-xs text-[#475569] mt-1">{localized.categoryName}</span>
            </div>
          )}
        </Link>

        {/* Top-Left Single Status / Discount Tag */}
        {outOfStock ? (
          <div className="absolute top-3 left-3 bg-[#002B36]/85 text-white text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded">
            {ui.product.outOfStock}
          </div>
        ) : discountPct >= 5 ? (
          <div className="absolute top-3 left-3 bg-[#E6F4F1] border border-[#B2DFDB] text-[#00695C] text-[11px] font-semibold px-2 py-0.5 rounded tabular-nums">
            {discountPct}% OFF
          </div>
        ) : null}

        {/* Top-Right Utility Actions (Share + Wishlist) */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleShare}
            aria-label={`Share ${localized.name}`}
            className="w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-white/95 backdrop-blur-sm border border-[#DCE5E8] flex items-center justify-center text-[#374151] hover:text-[#00796B] hover:border-[#00796B]/40 transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className="w-9 h-9 sm:w-8 sm:h-8 rounded-full bg-white/95 backdrop-blur-sm border border-[#DCE5E8] flex items-center justify-center text-[#374151] hover:text-[#00796B] hover:border-[#00796B]/40 transition-colors cursor-pointer"
          >
            <Heart
              className={`w-3.5 h-3.5 transition-colors ${
                isWishlisted ? 'fill-[#00796B] text-[#00796B]' : 'text-[#475569]'
              }`}
            />
          </button>
        </div>

        {/* Optional Video Play Affordance on Bottom-Right */}
        {(product.videos?.length ?? 0) > 0 && (
          <Link
            to={`/product/${product.slug}?media=video`}
            aria-label={`Watch harvest video for ${localized.name}`}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1 bg-[#002B36]/85 hover:bg-[#00796B] text-white text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded border border-white/15 backdrop-blur-sm transition-colors"
          >
            <Play className="w-3 h-3 fill-white text-white" />
            {ui.product.videoBtn}
          </Link>
        )}
      </div>

      {/* Cureka-Grade Structured Product Information & Trolley Control */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-4">
        <div className="space-y-1.5">
          {/* Quiet Muted Metadata Line */}
          <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#64748B]">
            <span className="uppercase tracking-wider truncate">
              {localized.categoryName || 'Ayurvedic Formulation'}
              {localized.weight ? ` · ${localized.weight}` : ''}
            </span>
          </div>

          <Link
            to={`/product/${product.slug}`}
            className="block font-display text-base sm:text-[17px] font-semibold text-[#0F172A] leading-snug line-clamp-2 hover:text-[#00796B] transition-colors"
          >
            {localized.name}
          </Link>

          <p className="text-xs text-[#475569] line-clamp-2 leading-relaxed">
            {localized.shortDescription}
          </p>

          {/* Verified Star Rating + Optional Compare Toggle */}
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <Link
              to={`/product/${product.slug}#customer-reviews`}
              className="inline-flex items-center gap-1.5 text-xs text-[#475569] hover:text-[#00796B] tabular-nums"
            >
              <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
              <span className="font-semibold text-[#0F172A]">{displayRatingAvg.toFixed(1)}</span>
              <span aria-hidden="true">·</span>
              <span>({displayReviewCount})</span>
            </Link>

            {onToggleCompare && (
              <button
                type="button"
                onClick={() => onToggleCompare(product)}
                aria-pressed={compareSelected}
                aria-label={`${compareSelected ? 'Remove from comparison' : 'Compare'}: ${localized.name}`}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                  compareSelected
                    ? 'bg-[#E6F4F1] border-[#00796B] text-[#00695C]'
                    : 'bg-[#F6F8F9] border-[#DCE5E8] text-[#475569] hover:border-[#00796B]/60 hover:text-[#00796B]'
                }`}
              >
                {compareSelected ? (
                  <Check className="w-3 h-3 stroke-[2.5]" />
                ) : (
                  <Scale className="w-3 h-3" />
                )}
                <span>
                  {compareSelected
                    ? lang === 'hi'
                      ? 'चयनित'
                      : 'Comparing'
                    : lang === 'hi'
                    ? 'तुलना करें'
                    : 'Compare'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Aligned Pricing & Trolley Add Bar */}
        <div className="pt-3 border-t border-[#EEF4F3] flex items-center justify-between gap-3">
          <div className="flex flex-col tabular-nums">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-[#0F172A] tracking-tight">
                {formatINR(displayPrice)}
              </span>
              {displayMrp > displayPrice && (
                <span className="text-xs text-[#64748B] line-through">
                  {formatINR(displayMrp)}
                </span>
              )}
            </div>
            {displayMrp > displayPrice && (
              <span className="text-[11px] font-semibold text-[#00796B]">
                {lang === 'hi'
                  ? `बचत ${formatINR(displayMrp - displayPrice)}`
                  : `Save ${formatINR(displayMrp - displayPrice)}`}
              </span>
            )}
          </div>

          {outOfStock ? (
            <button
              type="button"
              disabled
              className="h-11 sm:h-10 px-3.5 rounded-lg bg-[#EEF4F3] text-[#64748B] text-xs font-semibold cursor-not-allowed whitespace-nowrap shrink-0"
            >
              {ui.product.soldOut}
            </button>
          ) : inCartQty > 0 && cartItem ? (
            <div
              className="h-11 sm:h-10 rounded-lg bg-[#00796B] text-white inline-flex items-center shrink-0 overflow-hidden shadow-xs"
              role="group"
              aria-label={`Quantity in cart for ${localized.name}`}
            >
              <button
                type="button"
                onClick={() => updateCartQty(cartItem.sku, inCartQty - 1)}
                aria-label={`Decrease ${localized.name} quantity`}
                className="w-9 sm:w-8 h-full flex items-center justify-center hover:bg-[#005B4F] transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5 stroke-[2.25]" />
              </button>
              <span className="px-2 text-xs font-semibold tabular-nums inline-flex items-center gap-1 justify-center">
                <ShoppingCart className="w-3.5 h-3.5 text-white" />
                {inCartQty}
              </span>
              <button
                type="button"
                onClick={() => updateCartQty(cartItem.sku, inCartQty + 1)}
                aria-label={`Increase ${localized.name} quantity`}
                className="w-9 sm:w-8 h-full flex items-center justify-center hover:bg-[#005B4F] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.25]" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleQuickAdd}
              aria-label={`Add ${localized.name} to cart`}
              title={ui.product.addToBag}
              className="h-11 sm:h-10 px-4 sm:px-3.5 rounded-lg bg-[#00796B] hover:bg-[#005B4F] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors active:scale-95 cursor-pointer shrink-0 whitespace-nowrap shadow-xs"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>{lang === 'hi' ? 'जोड़ें' : 'Add'}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
