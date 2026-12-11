import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckSquare, Eye, Heart, Minus, Play, Plus, Scale, ShoppingCart, Star } from 'lucide-react';
import { formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import type { Product } from '../types';

export function ProductCard({
  product,
  compareSelected = false,
  onToggleCompare,
  onQuickView,
}: {
  product: Product;
  compareSelected?: boolean;
  onToggleCompare?: (product: Product) => void;
  onQuickView?: (product: Product) => void;
}) {
  const { cart, addToCart, updateCartQty, wishlistIds, toggleWishlist, products } = useStore();
  const { lang, ui, tProduct } = useLanguage();
  const [imgError, setImgError] = useState(false);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  const liveStats = products.find((p) => p.id === product.id);
  const displayRatingAvg = liveStats ? liveStats.ratingAvg : product.ratingAvg;
  const displayReviewCount = liveStats ? liveStats.reviewCount : product.reviewCount;

  const localized = tProduct(product);
  const isWishlisted = wishlistIds.includes(product.id);
  const variants = product.variants && product.variants.length > 0 ? product.variants : [];
  const activeVariant = variants[selectedVariantIdx] || variants[0];

  const activeSku = activeVariant ? activeVariant.sku : product.sku;
  const activeStock = activeVariant ? activeVariant.stock : product.stockQuantity;
  const outOfStock = activeStock <= 0;

  const displayPrice = activeVariant ? activeVariant.sellingPrice : product.sellingPrice;
  const displayMrp = activeVariant ? activeVariant.mrp : product.mrp;
  const savings = Math.max(0, displayMrp - displayPrice);
  const discountPct =
    displayMrp > displayPrice
      ? Math.round(((displayMrp - displayPrice) / displayMrp) * 100)
      : product.discountPercent || 0;

  const primaryImage = product.images[0] || '';
  const secondaryImage = product.images[1] || '';

  const cartItem = cart.find((c) => c.sku === activeSku);
  const inCartQty = cartItem?.quantity ?? 0;

  const handleQuickAdd = () => {
    if (outOfStock) return;
    addToCart(product, activeVariant?.label, 1, false);
  };

  // Derive 2 crisp benefit micro-lines matching the tall card design
  const rawBenefits =
    localized.benefits && localized.benefits.length >= 2
      ? localized.benefits.slice(0, 2)
      : localized.shortDescription
          .split(/[·.,]/)
          .map((s) => s.trim())
          .filter((s) => s.length > 3)
          .slice(0, 2);

  const perDayEstimate = Math.max(12, Math.round(displayPrice / 30));

  const topTag = outOfStock
    ? ui.product.outOfStock
    : product.isBestSeller
      ? lang === 'hi'
        ? 'बेस्ट सेलर'
        : 'MOST POPULAR'
      : product.isNewArrival
        ? lang === 'hi'
          ? 'नया हार्वेस्ट'
          : 'FRESH HARVEST'
        : '';

  return (
    <article className="group flex flex-col bg-white rounded-2xl sm:rounded-[22px] border border-[#EFE9E0] shadow-[0_4px_20px_-6px_rgba(28,25,23,0.07)] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-8px_rgba(28,25,23,0.12)]">
      {/* Top Studio Image Container */}
      <div className="relative p-1.5 sm:p-2.5 pb-0">
        <div className="relative aspect-square sm:aspect-[4/3] bg-[#FAF6F0]/80 rounded-xl sm:rounded-2xl overflow-hidden">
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
              <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#FAF6F0]">
                <span className="font-display text-sm font-semibold text-[#222222]">
                  {localized.name}
                </span>
                <span className="text-[11px] text-[#5E5752] mt-1">{localized.categoryName}</span>
              </div>
            )}
          </Link>

          {/* Concise Top-Left Tag */}
          {topTag && (
            <span
              className={`hidden sm:inline-block absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase ${
                outOfStock
                  ? 'bg-[#222222] text-white'
                  : 'bg-[#B90E2E] text-white shadow-xs'
              }`}
            >
              {topTag}
            </span>
          )}

          {/* Discreet Quick View & Wishlist Icons */}
          <div className="absolute top-2 right-2 flex items-center gap-1">
            {onQuickView && (
              <button
                type="button"
                onClick={() => onQuickView(product)}
                aria-label={`Quick view ${localized.name}`}
                title={lang === 'hi' ? 'त्वरित देखें' : 'Quick View'}
                className="hidden sm:flex w-7 h-7 rounded-full bg-white/95 backdrop-blur-xs items-center justify-center text-[#222222] hover:text-[#B90E2E] shadow-xs cursor-pointer transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              className="w-7 h-7 rounded-full bg-white/95 backdrop-blur-xs flex items-center justify-center text-[#222222] hover:text-[#B90E2E] shadow-xs cursor-pointer transition-colors"
            >
              <Heart
                className={`w-3.5 h-3.5 transition-colors ${
                  isWishlisted ? 'fill-[#B90E2E] text-[#B90E2E]' : 'text-[#5E5752]'
                }`}
              />
            </button>
          </div>

          {(product.videos?.length ?? 0) > 0 && (
            <Link
              to={`/product/${product.slug}?media=video`}
              aria-label={`Watch harvest video for ${localized.name}`}
              className="hidden sm:inline-flex absolute bottom-4 right-2.5 items-center gap-1 bg-[#222222]/75 hover:bg-[#B90E2E] text-white text-[10px] font-medium px-2 py-0.5 rounded-full backdrop-blur-xs transition-colors"
            >
              <Play className="w-2.5 h-2.5 fill-white text-white" />
              {ui.product.videoBtn}
            </Link>
          )}
        </div>

        {/* Centered Overlapping Crimson Discount Pill (Matches Reference Cards) */}
        {discountPct > 0 && !outOfStock && (
          <div className="-mt-3 relative z-10 flex justify-center">
            <span className="px-3 sm:px-3.5 py-0.5 rounded-md sm:rounded-full bg-[#B90E2E] text-white text-[10px] sm:text-[11px] font-bold uppercase tracking-wide shadow-sm tabular-nums">
              {discountPct}% OFF
            </span>
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-2.5 sm:p-4 pt-2 flex flex-col flex-1 justify-between gap-2">
        <div className="space-y-1.5 sm:space-y-2">
          {/* Star Rating + Review Count + Optional Compare */}
          <div className="flex items-center justify-between gap-1.5">
            <Link
              to={`/product/${product.slug}#customer-reviews`}
              aria-label={`${displayRatingAvg.toFixed(1)} out of 5 stars (${displayReviewCount} reviews)`}
              className="inline-flex items-center gap-1 text-[11px] sm:text-xs text-[#222222] font-medium tabular-nums"
            >
              <div className="inline-flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${
                      idx < Math.round(displayRatingAvg)
                        ? 'fill-[#F5B301] text-[#F5B301]'
                        : 'text-[#E5E7EB]'
                    }`}
                  />
                ))}
              </div>
              <span className="font-semibold">{displayRatingAvg.toFixed(1)}</span>
              <span className="text-[#5E5752]">({displayReviewCount})</span>
            </Link>

            {onToggleCompare && (
              <button
                type="button"
                onClick={() => onToggleCompare(product)}
                aria-pressed={compareSelected}
                aria-label={`${compareSelected ? 'Remove from comparison' : 'Compare'}: ${localized.name}`}
                className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border transition-colors cursor-pointer ${
                  compareSelected
                    ? 'bg-[#FCEEEF] border-[#B90E2E] text-[#B90E2E]'
                    : 'bg-white border-[#EFE9E0] text-[#5E5752] hover:border-[#B90E2E]'
                }`}
              >
                {compareSelected ? <Check className="w-2.5 h-2.5" /> : <Scale className="w-2.5 h-2.5" />}
                <span>{lang === 'hi' ? 'तुलना' : 'Compare'}</span>
              </button>
            )}
          </div>

          {/* Concise Benefit Bullets (Desktop & Tablet) */}
          {rawBenefits.length > 0 && (
            <div className="hidden sm:flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#222222]">
              {rawBenefits.map((b, i) => (
                <span key={i} className="inline-flex items-center gap-1 leading-tight">
                  <Check className="w-3 h-3 text-[#B90E2E] shrink-0 stroke-[2.5]" />
                  <span className="line-clamp-1">{b}</span>
                </span>
              ))}
            </div>
          )}

          {/* Product Title & Short Subtitle */}
          <div>
            <Link
              to={`/product/${product.slug}`}
              className="block text-[13px] sm:text-[15px] font-semibold text-[#222222] leading-snug line-clamp-2 hover:text-[#B90E2E] transition-colors"
            >
              {localized.name}
            </Link>
            <p className="hidden sm:block text-xs text-[#5E5752] line-clamp-1 mt-0.5">
              {localized.shortDescription}
            </p>
          </div>

          {/* Price + Strikethrough + Blush Per-Day Pill (Desktop) */}
          <div className="flex flex-wrap items-baseline gap-1.5 tabular-nums pt-0.5">
            <span className="text-[15px] sm:text-[17px] font-bold text-[#222222]">
              {formatINR(displayPrice)}
            </span>
            {displayMrp > displayPrice && (
              <span className="text-[11px] sm:text-xs text-[#8C837D] line-through">
                {formatINR(displayMrp)}
              </span>
            )}
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-[#FCEEEF] text-[#B90E2E] text-[10px] font-medium">
              {lang === 'hi' ? `सिर्फ ₹${perDayEstimate}/दिन` : `Just ₹${perDayEstimate}/day`}
            </span>
          </div>

          {/* Sleek Prepaid Savings Capsule (Tablet/Desktop) */}
          <div className="hidden sm:flex items-center justify-between gap-2 rounded-full border border-[#DFD5C8] bg-white px-3 py-1 text-[11px]">
            <span className="text-[#222222] truncate">
              {lang === 'hi' ? 'प्रीपेड पर ' : 'Prepaid '}
              <strong className="text-[#1B8A4B] font-semibold">5% OFF</strong>
              <span className="text-[#5E5752]">{lang === 'hi' ? ' + COD' : ' + COD'}</span>
            </span>
            <Link
              to={`/product/${product.slug}`}
              className="px-2.5 py-0.5 rounded-full bg-[#B90E2E] text-white text-[10px] font-medium whitespace-nowrap shrink-0 hover:bg-[#9A0A25]"
            >
              {lang === 'hi' ? 'विवरण' : 'View Pack'}
            </Link>
          </div>

          {/* Interactive Pack Size Variant Selector */}
          {variants.length > 0 && (
            <div className="flex items-center justify-between gap-1.5 pt-0.5">
              <label
                htmlFor={`pack-select-${product.id}`}
                className="hidden sm:inline text-xs font-medium text-[#5E5752] whitespace-nowrap"
              >
                {lang === 'hi' ? 'पैक:' : 'Pack:'}
              </label>
              <select
                id={`pack-select-${product.id}`}
                value={selectedVariantIdx}
                onChange={(e) => setSelectedVariantIdx(Number(e.target.value))}
                className="flex-1 min-w-0 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl border border-[#DFD5C8] bg-white text-[11px] sm:text-xs font-medium text-[#222222] focus:outline-none focus:border-[#B90E2E] cursor-pointer truncate"
              >
                {variants.map((v, idx) => (
                  <option key={v.sku} value={idx}>
                    {v.label} · {formatINR(v.sellingPrice)}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Estimated Delivery & Dual Action Pills */}
        <div className="space-y-1.5 sm:space-y-2 pt-1">
          <p className="hidden sm:flex text-[11px] font-medium text-[#1B8A4B] items-center gap-1.5">
            <CheckSquare className="w-3.5 h-3.5 shrink-0" />
            <span>
              {lang === 'hi'
                ? 'अनुमानित डिलीवरी: 2–4 कार्य दिवस'
                : 'Estimated delivery: 2–4 business days'}
            </span>
          </p>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {savings > 0 && !outOfStock && (
              <span className="hidden sm:inline-block px-3 py-2 rounded-full border border-[#1B8A4B] text-[#1B8A4B] text-[11px] font-semibold tabular-nums whitespace-nowrap shrink-0">
                {lang === 'hi' ? `बचत ${formatINR(savings)}` : `SAVE ${formatINR(savings)}`}
              </span>
            )}

            {outOfStock ? (
              <button
                type="button"
                disabled
                className="flex-1 py-2 sm:py-2.5 px-3 sm:px-4 rounded-full bg-[#EFE9E0] text-[#8C837D] text-[11px] sm:text-xs font-semibold cursor-not-allowed"
              >
                {ui.product.soldOut}
              </button>
            ) : inCartQty > 0 && cartItem ? (
              <div
                className="flex-1 py-1 sm:py-1.5 px-2 rounded-full bg-[#222222] text-white inline-flex items-center justify-between"
                role="group"
                aria-label={`Quantity in cart for ${localized.name}`}
              >
                <button
                  type="button"
                  onClick={() => updateCartQty(cartItem.sku, inCartQty - 1)}
                  aria-label={`Decrease ${localized.name} quantity`}
                  className="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <Minus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </button>
                <span className="text-[11px] sm:text-xs font-semibold tabular-nums inline-flex items-center gap-1">
                  <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  {inCartQty}
                </span>
                <button
                  type="button"
                  onClick={() => updateCartQty(cartItem.sku, inCartQty + 1)}
                  aria-label={`Increase ${localized.name} quantity`}
                  className="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleQuickAdd}
                aria-label={`Add ${localized.name} to cart`}
                className="flex-1 py-2 sm:py-2.5 px-3 sm:px-4 rounded-full bg-[#B90E2E] hover:bg-[#9A0A25] text-white text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <span>{lang === 'hi' ? 'कार्ट में जोड़ें' : 'Add to Cart'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
