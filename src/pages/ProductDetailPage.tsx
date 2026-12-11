import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Check, Film, Heart, Image as ImageIcon, MapPin, Minus, Play, Plus, ShieldCheck, ShoppingCart, Star, Truck } from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { ProductCard } from '../components/ProductCard';
import { ProductQuickViewModal } from '../components/ProductQuickViewModal';
import { ProductReview } from '../components/ProductReview';
import { BotanicalPairings } from '../components/BotanicalPairings';
import { SaffronBannerShowcase } from '../components/SaffronBannerShowcase';
import { ProductMetaManager, ProductNotFoundMeta } from '../components/SeoMetaManager';
import { VideoMediaPlayer } from '../components/VideoMediaPlayer';
import type { Product, Review } from '../types';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const mediaParam = searchParams.get('media');
  const navigate = useNavigate();
  const { addToCart, wishlistIds, toggleWishlist, getProductReviews, products, categories, blogs } =
    useStore();
  const { lang, ui, tProduct, tCategory, tBlog } = useLanguage();
  const buyActionsRef = useRef<HTMLDivElement>(null);
  const [showMobileStickyBar, setShowMobileStickyBar] = useState(false);

  const [product, setProduct] = useState<Product | null>(null);
  const [baseReviews, setBaseReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeMedia, setActiveMedia] = useState<{ type: 'image' | 'video'; index: number }>({
    type: 'image',
    index: 0,
  });
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'benefits' | 'ingredients' | 'usage'>('description');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Pincode checker
  const [pincode, setPincode] = useState('');
  const [pinStatus, setPinStatus] = useState<{
    serviceable: boolean;
    codAvailable: boolean;
    regionName: string;
    estimatedDays: string;
    shippingCharge: number;
  } | null>(null);
  const [pinError, setPinError] = useState('');

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setQty(1);
    api
      .getProductBySlug(slug)
      .then((res) => {
        if (!active) return;
        setProduct(res.product);
        setBaseReviews(res.reviews);
        setRelated(res.relatedProducts);
        setSelectedVariant(res.product.variants[0]?.label || res.product.weight || '');
        const wantsVideo = mediaParam === 'video' && (res.product.videos?.length ?? 0) > 0;
        setActiveMedia({ type: wantsVideo ? 'video' : 'image', index: 0 });
      })
      .catch(() => {
        if (active) setProduct(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, mediaParam]);

  useEffect(() => {
    const target = buyActionsRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowMobileStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [product?.id]);

  const handleCheckPincode = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');
    setPinStatus(null);
    try {
      const res = await api.checkPincode(pincode);
      setPinStatus(res);
    } catch (err) {
      setPinError(err instanceof Error ? err.message : 'Invalid pincode');
    }
  };

  const reviews = useMemo(
    () => (product ? getProductReviews(product.id, baseReviews) : []),
    [getProductReviews, product, baseReviews]
  );

  const localized = product ? tProduct(product) : null;
  const liveRatingAvg =
    product
      ? reviews.length > 0
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
        : product.ratingAvg
      : 5;

  const metaProduct = useMemo(
    () => (localized ? { ...localized, ratingAvg: liveRatingAvg } : null),
    [localized, liveRatingAvg]
  );

  const internalLinkProducts = useMemo(() => {
    if (!product) return [];
    const others = products.filter((p) => p.isActive !== false && p.id !== product.id);
    const sameCategory = others.filter((p) => p.categorySlug === product.categorySlug);
    const newArrivals = others.filter(
      (p) => p.categorySlug !== product.categorySlug && p.isNewArrival
    );
    const remaining = others.filter(
      (p) => p.categorySlug !== product.categorySlug && !p.isNewArrival
    );
    return [...sameCategory, ...newArrivals, ...remaining].map(tProduct);
  }, [products, product, tProduct]);

  const localizedCategories = useMemo(
    () => categories.filter((c) => c.isActive !== false).map(tCategory),
    [categories, tCategory]
  );

  const localizedBlogs = useMemo(() => blogs.map(tBlog), [blogs, tBlog]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="aspect-[4/3] bg-[#FCEEEF] rounded-xl animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 bg-[#FCEEEF] rounded w-3/4 animate-pulse" />
            <div className="h-24 bg-[#FCEEEF] rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product || !localized || !metaProduct) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <ProductNotFoundMeta slug={slug} />
        <h1 className="font-display text-4xl text-[#222222]">{ui.product.notFoundTitle}</h1>
        <p className="text-sm text-[#5E5752] mt-2">
          {ui.product.notFoundBody}
        </p>
        <Link
          to="/shop"
          className="inline-block mt-6 px-6 py-3 bg-[#B90E2E] text-white text-sm font-semibold rounded-full hover:bg-[#8E0921] transition-colors"
        >
          {ui.product.returnShop}
        </Link>
      </div>
    );
  }

  const currentVariant =
    product.variants.find((v) => v.label === selectedVariant) || product.variants[0];
  const displayPrice = currentVariant ? currentVariant.sellingPrice : product.sellingPrice;
  const displayMrp = currentVariant ? currentVariant.mrp : product.mrp;
  const displaySku = currentVariant ? currentVariant.sku : product.sku;
  const displayStock = currentVariant ? currentVariant.stock : product.stockQuantity;
  const isWishlisted = wishlistIds.includes(product.id);

  // Calculate transparent per-gram unit price for saffron & small-weight resins
  const gramMatch = (selectedVariant || product.weight || '').match(/(\d+(?:\.\d+)?)\s*g\b/i);
  const perGramPrice =
    gramMatch && Number(gramMatch[1]) > 0 && product.categorySlug === 'kashmiri-saffron'
      ? Math.round(displayPrice / Number(gramMatch[1]))
      : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 pb-24 lg:pb-12">
      <ProductMetaManager
        key={product.slug}
        product={metaProduct}
        slug={slug}
        selectedPrice={displayPrice}
        selectedMrp={displayMrp}
        selectedSku={displaySku}
        selectedStock={displayStock}
        reviewCount={reviews.length}
        topReviews={reviews.slice(0, 5)}
      />
      {/* Breadcrumb */}
      <nav className="text-xs text-[#5E5752] mb-8 flex items-center gap-2">
        <Link to="/" className="hover:text-[#B90E2E]">
          {ui.product.home}
        </Link>
        <span>/</span>
        <Link to={`/category/${product.categorySlug || ''}`} className="hover:text-[#B90E2E]">
          {localized.categoryName}
        </Link>
        <span>/</span>
        <span className="text-[#222222] font-medium truncate">{localized.name}</span>
      </nav>

      {/* Contiguous Gallery + Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left: Sticky Multi-Media Gallery (Images + Video Option) */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
          {(product.videos?.length ?? 0) > 0 && (
            <div className="inline-flex items-center gap-1 p-1 bg-[#FCEEEF] border border-[#F3D5DB] rounded-lg">
              <button
                type="button"
                onClick={() => setActiveMedia({ type: 'image', index: 0 })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeMedia.type === 'image'
                    ? 'bg-[#FFFFFF] text-[#222222] shadow-sm'
                    : 'text-[#5E5752] hover:text-[#B90E2E]'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                {ui.product.photos} ({product.images.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveMedia({ type: 'video', index: 0 })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeMedia.type === 'video'
                    ? 'bg-[#B90E2E] text-white shadow-sm'
                    : 'text-[#5E5752] hover:text-[#B90E2E]'
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                {ui.product.harvestVideo} ({product.videos?.length})
              </button>
            </div>
          )}

          <div className="relative aspect-[4/3] bg-[#FAF6F0] rounded-2xl overflow-hidden border border-[#EFE9E0]">
            {activeMedia.type === 'video' && product.videos?.[activeMedia.index] ? (
              <VideoMediaPlayer
                key={product.videos[activeMedia.index]}
                src={product.videos[activeMedia.index]}
                poster={product.images[0]}
                title={`${localized.name} harvest & purity video`}
              />
            ) : (
              <>
                <img
                  src={product.images[activeMedia.index] || product.images[0]}
                  alt={localized.name}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </>
            )}
          </div>

          {(product.images.length > 1 || (product.videos?.length ?? 0) > 0) && (
            <div className="flex flex-wrap gap-3">
              {product.images.map((img, i) => (
                <button
                  key={`img-${i}`}
                  type="button"
                  onClick={() => setActiveMedia({ type: 'image', index: i })}
                  className={`w-20 h-16 rounded-lg overflow-hidden border-2 cursor-pointer ${
                    activeMedia.type === 'image' && activeMedia.index === i
                      ? 'border-[#B90E2E]'
                      : 'border-[#EFE9E0] opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${localized.name} view ${i + 1}`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
              {(product.videos || []).map((_vid, vi) => (
                <button
                  key={`vid-${vi}`}
                  type="button"
                  onClick={() => setActiveMedia({ type: 'video', index: vi })}
                  className={`relative w-20 h-16 rounded-lg overflow-hidden border-2 bg-[#8E0921] cursor-pointer ${
                    activeMedia.type === 'video' && activeMedia.index === vi
                      ? 'border-[#B90E2E]'
                      : 'border-[#EFE9E0] opacity-85 hover:opacity-100'
                  }`}
                  title={`Play product video ${vi + 1}`}
                >
                  {product.images[0] && (
                    <img
                      src={product.images[0]}
                      alt={`${localized.name} video thumbnail ${vi + 1}`}
                      className="w-full h-full object-cover opacity-55"
                    />
                  )}
                  <span className="absolute inset-0 flex flex-col items-center justify-center text-white gap-0.5">
                    <Play className="w-4 h-4 fill-[#E3A41B] text-[#E3A41B]" />
                    <span className="text-[9px] font-semibold uppercase tracking-wider">{ui.product.videoBtn}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-6 space-y-6 bg-[#FFFFFF] p-6 sm:p-8 rounded-2xl border border-[#EFE9E0] shadow-xs">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5E5752]">
              <span>
                {localized.categoryName} · SKU: <span className="font-mono">{displaySku}</span>
              </span>
              <span className="text-[11px] font-medium text-[#5E5752]">
                {ui.product.originTag}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#222222] mt-2 leading-tight [text-wrap:balance]">
              {localized.name}
              {product.id === 'prod_mongra_saffron' && currentVariant?.weight && (
                <span className="text-[#B90E2E] font-medium"> · {currentVariant.weight}</span>
              )}
            </h1>

            {/* Minimalist Star-Rating & Social Proof Strip */}
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById('customer-reviews')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="inline-flex items-center gap-2 text-[#222222] font-semibold tabular-nums hover:underline cursor-pointer"
              >
                <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`w-4 h-4 ${
                        idx < Math.round(liveRatingAvg)
                          ? 'fill-[#E3A41B] text-[#E3A41B]'
                          : 'text-[#EFE9E0]'
                      }`}
                    />
                  ))}
                </span>
                <span>{liveRatingAvg.toFixed(1)}</span>
                <span className="font-normal text-[#5E5752]">
                  ({reviews.length}{' '}
                  {reviews.length === 1
                    ? ui.reviews.verifiedReviewSingle
                    : ui.reviews.verifiedReviewPlural}
                  )
                </span>
              </button>

              {reviews.length > 0 && (
                <>
                  <span className="text-[#F3D5DB]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#5E5752] tabular-nums">
                    {Math.round(
                      (reviews.filter((r) => r.rating >= 4).length / reviews.length) * 100
                    )}
                    % recommend
                  </span>
                </>
              )}

              <span className="text-[#F3D5DB]" aria-hidden="true">
                ·
              </span>

              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('write-review-form');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  el?.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true });
                }}
                className="font-semibold text-[#B90E2E] hover:underline cursor-pointer"
              >
                {ui.reviews.writeReview}
              </button>
            </div>

            <p className="mt-3 text-sm text-[#5E5752] leading-relaxed">
              {localized.shortDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-baseline gap-3 pt-4 border-t border-[#EFE9E0] tabular-nums">
            <span className="text-2xl font-bold text-[#B90E2E]">{formatINR(displayPrice)}</span>
            {displayMrp > displayPrice && (
              <>
                <span className="text-sm text-[#5E5752] line-through">
                  {formatINR(displayMrp)}
                </span>
                <span className="text-xs font-semibold text-[#1B8A4B] bg-[#1B8A4B]/10 border border-[#1B8A4B]/25 px-2.5 py-0.5 rounded-full">
                  -{Math.round(((displayMrp - displayPrice) / displayMrp) * 100)}%
                </span>
              </>
            )}
            {perGramPrice !== null && (
              <span className="text-xs font-semibold text-[#B90E2E]">
                ({formatINR(perGramPrice)} / {lang === 'hi' ? 'ग्राम' : 'gram'})
              </span>
            )}
            <span className="text-xs text-[#5E5752] ml-auto">{ui.product.inclusiveTaxes}</span>
          </div>

          {/* Variants Selector */}
          {product.variants.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-medium uppercase tracking-wider text-[#5E5752]">
                {ui.product.selectPack}
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v) => (
                  <button
                    key={v.sku}
                    type="button"
                    onClick={() => setSelectedVariant(v.label)}
                    className={`min-h-[42px] px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      selectedVariant === v.label
                        ? 'bg-[#B90E2E] text-white border-[#B90E2E]'
                        : 'bg-[#FFFFFF] text-[#222222] border-[#EFE9E0] hover:border-[#B90E2E]'
                    }`}
                  >
                    {v.label} · {formatINR(v.sellingPrice)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stock & Quantity + Primary Actions */}
          <div ref={buyActionsRef} className="space-y-3">
            <p className="text-xs font-semibold text-[#222222]">
              {displayStock > 0
                ? displayStock <= 10
                  ? `${ui.product.onlyPrefix} ${displayStock} ${ui.product.lowStockLeft}`
                  : ui.product.inStockDispatch
                : ui.product.currentlyOut}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-[#EFE9E0] rounded-full bg-[#FAF6F0]">
                <button
                  type="button"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-10 h-11 flex items-center justify-center hover:bg-[#FCEEEF] rounded-l-full cursor-pointer text-[#222222]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums text-[#222222]">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty(Math.min(Math.max(1, displayStock), qty + 1))}
                  className="w-10 h-11 flex items-center justify-center hover:bg-[#FCEEEF] rounded-r-full cursor-pointer text-[#222222]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={displayStock <= 0}
                onClick={() => addToCart(localized, selectedVariant, qty, true)}
                className="flex-1 min-w-[140px] h-11 px-5 rounded-full bg-[#B90E2E] text-white text-sm font-semibold hover:bg-[#8E0921] disabled:bg-[#EFE9E0] disabled:text-[#5E5752] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <ShoppingCart className="w-4 h-4" />
                {ui.product.addToBag}
              </button>

              <button
                type="button"
                disabled={displayStock <= 0}
                onClick={() => {
                  addToCart(localized, selectedVariant, qty, false);
                  navigate('/checkout');
                }}
                className="flex-1 min-w-[130px] h-11 px-5 rounded-full border border-[#B90E2E] bg-[#FFFFFF] text-[#B90E2E] text-sm font-semibold hover:bg-[#FCEEEF] disabled:bg-[#EFE9E0] disabled:text-[#5E5752] cursor-pointer transition-colors"
              >
                {ui.product.buyNow}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Save to wishlist"
                className="w-11 h-11 rounded-full border border-[#EFE9E0] bg-[#FFFFFF] flex items-center justify-center hover:bg-[#FCEEEF] cursor-pointer transition-colors"
              >
                <Heart
                  className={`w-4 h-4 ${isWishlisted ? 'fill-[#B90E2E] text-[#B90E2E]' : 'text-[#5E5752]'}`}
                />
              </button>
            </div>
          </div>

          {/* Pincode Serviceability Checker */}
          <div className="pt-5 border-t border-[#EFE9E0]">
            <p className="text-xs font-semibold text-[#222222] flex items-center gap-1.5 mb-2.5">
              <MapPin className="w-3.5 h-3.5 text-[#5E5752]" />
              {ui.product.checkDelivery}
            </p>
            <form onSubmit={handleCheckPincode} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder={ui.product.pincodePlaceholder}
                className="flex-1 px-3.5 py-2 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg font-mono focus:outline-none focus:border-[#B90E2E] text-[#222222]"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold border border-[#B90E2E] text-[#B90E2E] rounded-lg hover:bg-[#FCEEEF] cursor-pointer"
              >
                {ui.product.checkBtn}
              </button>
            </form>
            {pinError && <p className="text-xs text-[#B90E2E] mt-1.5">{pinError}</p>}
            {pinStatus && (
              <div className="mt-2.5 p-3 rounded-lg bg-[#FCEEEF] text-xs space-y-1 text-[#222222]">
                <p className="font-semibold flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#B90E2E]" />
                  {pinStatus.serviceable
                    ? `${ui.product.deliverableTo} ${pinStatus.regionName} ${ui.product.inDays} ${pinStatus.estimatedDays}`
                    : ui.product.unserviceable}
                </p>
                {pinStatus.serviceable && (
                  <p className="text-[#5E5752]">
                    {pinStatus.codAvailable ? `${ui.product.codAvailable} · ` : `${ui.product.prepaidOnly} · `}
                    {ui.product.shipping} {formatINR(pinStatus.shippingCharge)} ({ui.product.freeAbove})
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Product Details Tabs */}
          <div className="pt-5 border-t border-[#EFE9E0]">
            <div className="flex flex-wrap border-b border-[#EFE9E0] gap-6 text-xs font-semibold">
              {[
                { id: 'description', label: ui.product.tabDetails },
                ...((localized.benefits?.length ?? 0) > 0
                  ? [{ id: 'benefits', label: ui.product.tabBenefits }]
                  : []),
                { id: 'ingredients', label: ui.product.tabIngredients },
                { id: 'usage', label: ui.product.tabUsage },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() =>
                    setActiveTab(t.id as 'description' | 'benefits' | 'ingredients' | 'usage')
                  }
                  className={`pb-2.5 border-b-2 transition-colors cursor-pointer ${
                    activeTab === t.id
                      ? 'border-[#B90E2E] text-[#222222]'
                      : 'border-transparent text-[#5E5752] hover:text-[#B90E2E]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="pt-4 text-sm text-[#5E5752] leading-relaxed space-y-4">
              {activeTab === 'description' && (
                <>
                  <p className="text-[#222222] leading-relaxed">{localized.description}</p>

                  {product.id === 'prod_mongra_saffron' && (
                    <div className="space-y-4 pt-2 divide-y divide-[#EFE9E0]">
                      <section className="pt-3 first:pt-0 space-y-1.5">
                        <h2 className="font-display text-base sm:text-lg font-semibold text-[#222222]">
                          {lang === 'hi'
                            ? '1. केसर की 100% शुद्धता और ग्रेड-A1 मोंगरा गुणवत्ता'
                            : '1. 100% Purity & ISO-3632 Grade-A1 Mongra Quality'}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#5E5752] leading-relaxed">
                          {lang === 'hi'
                            ? 'हमारा कश्मीरी मोंगरा सैफ्रन (Kashmiri Mongra Saffron) केसर के फूल (Crocus sativus L.) का केवल सबसे शुद्ध और गहरे लाल रंग का ऊपरी हिस्सा (स्टिग्मा टिप) है। लच्छा केसर के विपरीत इसमें कोई पीला या सफेद डंठल नहीं मिलाया जाता। प्रत्येक बैच ISO-3632 ग्रेड-I मानकों पर खरा उतरता है (क्रोसिन > 240 रंग क्षमता, उच्च सैफ्रानल सुगंध और पिक्रोक्रोसिन स्वाद) — बिना किसी कृत्रिम रंग, केमिकल या प्रिज़र्वेटिव के।'
                            : 'Unlike Lacha saffron, which retains yellow-white style stems, our Kashmiri Mongra Saffron uses strictly the 100% pure deep crimson stigma tips of Crocus sativus L. Every harvest batch is ISO-3632 Grade-I lab verified (>240 crocin coloring strength, rich safranal aroma, and balanced picrocrocin) with zero synthetic dyes, mineral oil coating, or fillers.'}
                        </p>
                      </section>

                      <section className="pt-3 space-y-1.5">
                        <h2 className="font-display text-base sm:text-lg font-semibold text-[#222222]">
                          {lang === 'hi'
                            ? '2. भौगोलिक मूल: गुंदबल, पाम्पोर (कश्मीर केसर की पावन भूमि)'
                            : '2. Geographic Origin: Karewa Terraces of Gundbal, Pampore'}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#5E5752] leading-relaxed">
                          {lang === 'hi'
                            ? 'जम्मू और कश्मीर के पुलवामा ज़िले में स्थित पाम्पोर (Pampore) को "भारत के केसर शहर" के रूप में जाना जाता है। लगभग 1,600 मीटर की ऊँचाई पर स्थित गुंदबल की खनिज-संपन्न करेवा जलोढ़ मिट्टी, हिमालय की ताज़ा हवा और अक्टूबर–नवंबर की ठंडी सुबह केसर के रेशों को विश्व स्तर की औषधीय शक्ति व सुगंध देती हैं। यह GI-टैग (Geographical Indication) प्राप्त फसल भोर के समय हाथ से तोड़ी जाती है और प्राकृतिक रूप से सुखाई जाती है।'
                            : 'Hand-harvested at dawn in Gundbal, Pampore—India’s GI-tagged Saffron Town in Kashmir Valley—our flowers grow on mineral-rich Karewa alluvial plateaus at 1,600 meters elevation. The crisp autumn microclimate and snow-fed loamy soil naturally concentrate crocin and safranal levels far beyond imported grades, preserving authentic farm-to-jar traceability.'}
                        </p>
                      </section>

                      <section className="pt-3 space-y-1.5">
                        <h2 className="font-display text-base sm:text-lg font-semibold text-[#222222]">
                          {lang === 'hi'
                            ? '3. उपलब्ध वजन (0.5g–10g) व असली केसर की पहचान'
                            : '3. Available Pack Weights (0.5g–10g) & Purity Test'}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#5E5752] leading-relaxed">
                          {lang === 'hi'
                            ? 'आपकी आवश्यकता अनुसार यह शुद्ध कश्मीरी मोंगरा सैफ्रन एयरटाइट UV-सुरक्षित कांच की शीशी और कलेक्टर टिन में उपलब्ध है: 0.5 ग्राम ट्रायल पैक (₹419), 1 ग्राम जार (₹749), 2 ग्राम जार (₹1,390), 5 ग्राम कलेक्टर टिन (₹3,250) और 10 ग्राम फैमिली पैक (₹6,290)। शुद्धता जांचने के लिए 3–4 रेशे गुनगुने दूध या पानी में भिगोएँ—असली पम्पोर केसर तुरंत रंग नहीं छोड़ता, बल्कि 10–15 मिनट में धीरे-धीरे गहरा सुनहरा रंग देता है और रेशे लाल ही रहते हैं।'
                            : 'Available in UV-shielded airtight glass jars and collector tins: 0.5g Trial Vial (₹419), 1g Apothecary Jar (₹749), 2g Apothecary Jar (₹1,390 / ₹695 per g), 5g Collector Tin (₹3,250), and 10g Family Reserve Tin (₹6,290). To test purity at home, steep 3–4 threads in warm milk or water: genuine Pampore Mongra saffron releases a rich golden-amber infusion gradually over 10–15 minutes while the filaments remain deep red.'}
                        </p>
                      </section>

                      <section className="pt-3 space-y-2.5">
                        <h2 className="font-display text-base sm:text-lg font-semibold text-[#222222]">
                          {lang === 'hi'
                            ? '4. कश्मीरी मोंगरा सैफ्रन के खास स्वास्थ्य और आयुर्वेदिक लाभ'
                            : '4. Key Health & Ayurvedic Benefits of Kashmiri Mongra Saffron'}
                        </h2>
                        <ul className="space-y-2 text-xs sm:text-sm text-[#222222]">
                          <li className="flex items-start gap-2 leading-relaxed">
                            <Check className="w-4 h-4 text-[#B90E2E] shrink-0 mt-0.5" />
                            <span>
                              {lang === 'hi'
                                ? 'मूड संतुलन, तनाव मुक्ति और गहरी नींद: प्राकृतिक क्रोसिन और सैफ्रानल मानसिक शांति बढ़ाते हैं और रात को गुनगुने केसर दूध के साथ गहरी नींद में मदद करते हैं।'
                                : 'Mood Balance, Stress Relief & Restorative Sleep: Natural crocin and safranal soothe daily stress and encourage calm sleep when steeped in warm evening milk.'}
                            </span>
                          </li>
                          <li className="flex items-start gap-2 leading-relaxed">
                            <Check className="w-4 h-4 text-[#B90E2E] shrink-0 mt-0.5" />
                            <span>
                              {lang === 'hi'
                                ? 'चमकदार त्वचा और प्राकृतिक निखार: शक्तिशाली कैरोटीनॉयड एंटीऑक्सीडेंट्स त्वचा की रंगत निखारते हैं और अंदर से पोषण देते हैं।'
                                : 'Radiant Skin & Antioxidant Protection: Bioactive carotenoids combat oxidative stress to support a clear, luminous complexion from within.'}
                            </span>
                          </li>
                          <li className="flex items-start gap-2 leading-relaxed">
                            <Check className="w-4 h-4 text-[#B90E2E] shrink-0 mt-0.5" />
                            <span>
                              {lang === 'hi'
                                ? 'मातृ पोषण व महिलाओं का स्वास्थ्य: गर्भावस्था व प्रसवोत्तर देखभाल में पाचन, ऊर्जा और समग्र कल्याण के लिए आयुर्वेद में पारंपरिक रूप से उपयोगी (चिकित्सक की सलाह अनुसार)।'
                                : 'Maternal Nutrition & Women’s Vitality: Traditionally cherished in Ayurveda during motherhood for gentle digestion, balanced vitality, and comfort (with physician guidance).'}
                            </span>
                          </li>
                          <li className="flex items-start gap-2 leading-relaxed">
                            <Check className="w-4 h-4 text-[#B90E2E] shrink-0 mt-0.5" />
                            <span>
                              {lang === 'hi'
                                ? 'स्मरण शक्ति, आंखों की रोशनी और हृदय स्वास्थ्य: क्रोसिन और क्रोसेटिन कोशिकाओं की सुरक्षा कर एकाग्रता, दृष्टि और रोग-प्रतिरोधक क्षमता को सहारा देते हैं।'
                                : 'Memory, Vision & Cardiovascular Support: Potent crocin and crocetin nutrients help protect retinal cells, mental focus, and seasonal immunity.'}
                            </span>
                          </li>
                        </ul>
                      </section>
                    </div>
                  )}

                  {product.id !== 'prod_mongra_saffron' && (
                    <div className="space-y-4 pt-2 divide-y divide-[#EFE9E0]">
                      <section className="pt-3 first:pt-0 space-y-1.5">
                        <h2 className="font-display text-base sm:text-lg font-semibold text-[#222222]">
                          {lang === 'hi'
                            ? `1. ${localized.name} की शुद्धता व उत्पत्ति स्थान`
                            : `1. Purity, Sourcing & Regional Origin`}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#5E5752] leading-relaxed">
                          {localized.shortDescription}{' '}
                          {localized.specifications.length > 0
                            ? localized.specifications.map((s) => `${s.key}: ${s.value}`).join(' · ')
                            : lang === 'hi'
                            ? 'कश्मीर आयुर्वेद, गुंदबल (पाम्पोर) द्वारा लैब-परीक्षित व सीधे स्रोत से पैक किया गया।'
                            : 'Lab-verified and small-batch packed by Kashmir Ayurveda in Gundbal, Pampore, Jammu & Kashmir.'}
                        </p>
                      </section>

                      <section className="pt-3 space-y-1.5">
                        <h2 className="font-display text-base sm:text-lg font-semibold text-[#222222]">
                          {lang === 'hi'
                            ? '2. सामग्री, उपलब्ध वजन व पैक विकल्प'
                            : '2. Ingredients & Available Pack Weights'}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#5E5752] leading-relaxed">
                          <span className="font-semibold text-[#222222]">
                            {lang === 'hi' ? 'मुख्य सामग्री: ' : 'Composition: '}
                          </span>
                          {localized.ingredients}
                          {product.variants.length > 0 && (
                            <>
                              {' — '}
                              {lang === 'hi' ? 'उपलब्ध पैक: ' : 'Available packs: '}
                              {product.variants
                                .map((v) => `${v.label} (₹${v.sellingPrice.toLocaleString('en-IN')})`)
                                .join(', ')}
                              .
                            </>
                          )}
                        </p>
                      </section>

                      <section className="pt-3 space-y-1.5">
                        <h2 className="font-display text-base sm:text-lg font-semibold text-[#222222]">
                          {lang === 'hi'
                            ? '3. उपयोग की सही विधि व दैनिक सेवन'
                            : '3. How to Use & Daily Wellness Ritual'}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#5E5752] leading-relaxed">
                          {localized.usageInstructions}
                        </p>
                      </section>

                      {(localized.benefits?.length ?? 0) > 0 && (
                        <section className="pt-3 space-y-2.5">
                          <h2 className="font-display text-base sm:text-lg font-semibold text-[#222222]">
                            {lang === 'hi' ? `4. ${ui.product.keyBenefitsTitle}` : `4. ${ui.product.keyBenefitsTitle}`}
                          </h2>
                          <ul className="space-y-2 text-xs sm:text-sm text-[#222222]">
                            {localized.benefits!.map((b, idx) => (
                              <li key={idx} className="flex items-start gap-2 leading-relaxed">
                                <Check className="w-4 h-4 text-[#B90E2E] shrink-0 mt-0.5" />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        </section>
                      )}
                    </div>
                  )}

                  {localized.specifications.length > 0 && (
                    <dl className="divide-y divide-[#EFE9E0] border-t border-[#EFE9E0]">
                      {localized.specifications.map((spec) => (
                        <div key={spec.key} className="py-2 flex justify-between gap-4 text-xs">
                          <dt className="text-[#5E5752]">{spec.key}</dt>
                          <dd className="font-medium text-[#222222] text-right">{spec.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  {product.categorySlug === 'kashmiri-saffron' ? (
                    <div className="p-4 rounded-xl bg-[#FAF6F0] border border-[#EFE9E0] space-y-3 text-xs text-[#5E5752]">
                      <p className="font-semibold text-[#222222]">
                        {lang === 'hi'
                          ? '3 प्रमाणित कश्मीरी केसर ग्रेड (0.5g–10g) व असली केसर की पहचान'
                          : 'Our 3 Authentic Pampore Saffron Grades (0.5g–10g) & Purity Checklist'}
                      </p>
                      <p className="leading-relaxed">
                        {lang === 'hi'
                          ? 'मोगरा सैफ्रन: 0.5g ₹419 · 1g ₹749 · 2g ₹1,390 · 5g ₹3,250 · 10g ₹6,290 | प्रीमियम कश्मीरी सैफ्रन: 0.5g ₹499 (नियमित ₹599) · 1g ₹789 · 2g ₹1,479 · 5g ₹3,450 | कश्मीरी लच्छा सैफ्रन: 2g ₹1,149 · 5g ₹2,750 · 10g ₹5,190। गुनगुने दूध या पानी में 3 रेशे भिगोएँ—असली केसर धीरे-धीरे सुनहरा रंग छोड़ता है।'
                          : 'Mogra Saffron (0.5g ₹419 – 10g ₹6,290) · Premium Kashmiri Saffron (From Rs. 499.00 / Regular Rs. 599.00 – 10g ₹6,590) · Kashmiri Lachha Saffron (2g ₹1,149 – 10g ₹5,190). Soak 3–4 strands in warm milk, biryani, or Kahwa and store airtight away from sunlight.'}
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1 font-semibold text-[#B90E2E]">
                        {internalLinkProducts
                          .filter((op) => op.categorySlug === 'kashmiri-saffron')
                          .map((op) => (
                            <Link key={op.id} to={`/product/${op.slug}`} className="hover:underline">
                              {op.name} (₹{op.sellingPrice.toLocaleString('en-IN')}) →
                            </Link>
                          ))}
                        <Link to="/kashmiri-saffron" className="hover:underline">
                          {lang === 'hi' ? 'मुख्य कश्मीरी केसर गाइड →' : 'Kashmiri Saffron Hub →'}
                        </Link>
                        <Link to="/wholesale" className="hover:underline">
                          {lang === 'hi' ? 'होलसेल व थोक ऑर्डर (MOQ) →' : 'Bulk & Wholesale Saffron →'}
                        </Link>
                        <Link
                          to="/blog/health-benefits-of-kashmiri-mongra-saffron-and-price-per-gram"
                          className="hover:underline"
                        >
                          {lang === 'hi' ? 'केसर के फायदे व प्राइस गाइड →' : 'Saffron Benefits & Price Guide →'}
                        </Link>
                        <Link
                          to="/blog/pampore-kesar-vs-imported-saffron-purity-guide"
                          className="hover:underline"
                        >
                          {lang === 'hi' ? 'असली बनाम नकली केसर पहचान →' : 'Original vs Fake Saffron Test →'}
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-[#FAF6F0] border border-[#EFE9E0] space-y-2.5 text-xs">
                      <p className="font-semibold text-[#222222]">
                        {lang === 'hi'
                          ? 'संबंधित उत्पाद, श्रेणियाँ व आयुर्वेदिक शोध गाइड:'
                          : 'Explore Related Formulations, Categories & Research Guides:'}
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-2 font-semibold text-[#B90E2E]">
                        {internalLinkProducts.slice(0, 3).map((op) => (
                          <Link key={op.id} to={`/product/${op.slug}`} className="hover:underline">
                            {op.name} (₹{op.sellingPrice.toLocaleString('en-IN')}) →
                          </Link>
                        ))}
                        {product.categorySlug && (
                          <Link to={`/category/${product.categorySlug}`} className="hover:underline">
                            {lang === 'hi' ? `${localized.categoryName} संग्रह →` : `All ${localized.categoryName} →`}
                          </Link>
                        )}
                        <Link to="/kashmiri-saffron" className="hover:underline">
                          {lang === 'hi' ? 'कश्मीरी केसर गाइड →' : 'Kashmiri Saffron Hub →'}
                        </Link>
                        <Link
                          to={
                            product.categorySlug === 'natural-oils' || product.categorySlug === 'herbs-botanicals'
                              ? '/blog/organic-kashmiri-essential-oils-lavender-badam-walnut-guide'
                              : product.categorySlug === 'sea-buckthorn' || product.categorySlug === 'himalayan-shilajit'
                              ? '/blog/ladakh-sea-buckthorn-juice-and-himalayan-shilajit-benefits'
                              : '/blog/health-benefits-of-kashmiri-mongra-saffron-and-price-per-gram'
                          }
                          className="hover:underline"
                        >
                          {lang === 'hi' ? 'आयुर्वेदिक शोध गाइड पढ़ें →' : 'Read Botanical Guide →'}
                        </Link>
                      </div>
                    </div>
                  )}
                </>
              )}
              {activeTab === 'benefits' && (localized.benefits?.length ?? 0) > 0 && (
                <ul className="space-y-2.5 text-sm text-[#222222]">
                  {localized.benefits!.map((b, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 py-2 border-b border-[#EFE9E0] last:border-b-0"
                    >
                      <Check className="w-4 h-4 text-[#B90E2E] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              {activeTab === 'ingredients' && <p>{localized.ingredients}</p>}
              {activeTab === 'usage' && <p>{localized.usageInstructions}</p>}
            </div>
          </div>

          <div className="pt-4 border-t border-[#EFE9E0] flex flex-wrap items-center justify-between gap-4 text-xs text-[#5E5752]">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#B90E2E]" /> {ui.product.labTestedPurity}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#B90E2E]" /> {ui.product.originTag}
              </span>
            </div>
            <div className="bg-[#FCEEEF] border border-[#F3D5DB] rounded-xl px-3.5 py-1.5 text-center leading-none">
              <span className="font-display text-sm font-bold tracking-tight text-[#B90E2E]">
                kashmirayurveda.
              </span>
              <span className="block text-[7px] tracking-[0.2em] text-[#B90E2E]/80 font-medium mt-0.5">
                pure himalayan wellness
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Kashmiri Saffron 3-Poster Interactive Showcase (on all Saffron product pages) */}
      {(product.categorySlug === 'kashmiri-saffron' ||
        product.id === 'prod_mongra_saffron' ||
        product.id === 'prod_premium_kashmiri_saffron_jar' ||
        product.id === 'prod_pampore_lacha_saffron' ||
        product.id === 'prod_saffron_ritual_box') && (
        <SaffronBannerShowcase
          currentProduct={localized}
          selectedVariantLabel={selectedVariant}
          compact
          className="mt-10 rounded-3xl border border-[#EFE9E0]"
        />
      )}

      {/* Curated Botanical Pairings Widget */}
      <BotanicalPairings currentProduct={product} />

      {/* Customer Reviews & Rating System */}
      <ProductReview
        key={product.id}
        productId={product.id}
        productName={localized.name}
        ratingAvg={liveRatingAvg}
        reviews={reviews}
      />

      {/* Related Products */}
      {related.length > 0 && (
        <section className="cv-auto mt-16 sm:mt-20 pt-12 sm:pt-14 border-t border-[#EFE9E0] space-y-8">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#222222]">
            {ui.product.pairHeading}
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 lg:gap-7">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} onQuickView={setQuickViewProduct} />
            ))}
          </div>
        </section>
      )}

      {/* Comprehensive SEO Internal Linking Directory (Products, Categories, Pages & Research Blogs) */}
      <section
        aria-label={lang === 'hi' ? 'अन्य उत्पाद और मुख्य पेज लिंक' : 'Explore More Products, Pages & Guides'}
        className="cv-auto mt-14 pt-10 border-t border-[#EFE9E0] space-y-8"
      >
        <div className="bg-[#FFFFFF] border border-[#EFE9E0] rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE9E0] pb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B90E2E]">
                {lang === 'hi' ? 'संपूर्ण कश्मीर आयुर्वेद संग्रह' : 'Kashmir Ayurveda Internal Catalog'}
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#222222] mt-0.5">
                {lang === 'hi'
                  ? 'अन्य शुद्ध उत्पाद, श्रेणियाँ व शोध पेज देखें'
                  : 'Explore More Formulations, Categories & Research Pages'}
              </h2>
            </div>
            <div className="flex flex-wrap gap-3 text-xs font-semibold text-[#B90E2E]">
              <Link to="/shop" className="hover:underline">
                {lang === 'hi' ? 'सभी उत्पाद देखें →' : 'All Products →'}
              </Link>
              <Link to="/kashmiri-saffron" className="hover:underline">
                {lang === 'hi' ? 'कश्मीरी केसर पेज →' : 'Kashmiri Saffron Hub →'}
              </Link>
              <Link to="/wholesale" className="hover:underline">
                {lang === 'hi' ? 'होलसेल (MOQ) →' : 'Wholesale →'}
              </Link>
            </div>
          </div>

          {/* 1. Direct Links to Other Active Products */}
          {internalLinkProducts.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5E5752]">
                {lang === 'hi' ? 'अन्य लोकप्रिय व नए उत्पाद:' : 'Other Pure Formulations & New Launches:'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {internalLinkProducts.map((op) => (
                  <Link
                    key={op.id}
                    to={`/product/${op.slug}`}
                    className="px-3 py-2.5 rounded-lg bg-[#FAF6F0] border border-[#EFE9E0] hover:border-[#B90E2E] text-xs text-[#222222] hover:text-[#B90E2E] transition-colors flex items-center justify-between gap-2"
                  >
                    <span className="truncate font-medium">{op.name}</span>
                    <span className="text-[11px] font-semibold text-[#B90E2E] shrink-0 tabular-nums">
                      ₹{op.sellingPrice.toLocaleString('en-IN')}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* 2. Categories & Important Store Pages */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#EFE9E0]">
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5E5752]">
                {lang === 'hi' ? 'श्रेणी के अनुसार उत्पाद देखें:' : 'Browse by Wellness Category:'}
              </h3>
              <div className="flex flex-wrap gap-2">
                {localizedCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    className="px-3 py-1.5 rounded-lg bg-[#FAF6F0] border border-[#EFE9E0] hover:border-[#B90E2E] text-xs font-medium text-[#222222] hover:text-[#B90E2E] transition-colors"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5E5752]">
                {lang === 'hi' ? 'मुख्य पेज और शोध ब्लॉग:' : 'Storefront Pages & Botanical Research Guides:'}
              </h3>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-[#B90E2E]">
                <Link to="/about" className="hover:underline">
                  {lang === 'hi' ? 'हमारी पाम्पोर विरासत' : 'Our Pampore Heritage'}
                </Link>
                <Link to="/faq" className="hover:underline">
                  {lang === 'hi' ? 'शुद्धता व डिलीवरी FAQs' : 'Purity & Shipping FAQs'}
                </Link>
                <Link to="/contact" className="hover:underline">
                  {lang === 'hi' ? 'संपर्क करें' : 'Contact Us'}
                </Link>
                <Link to="/blog" className="hover:underline">
                  {lang === 'hi' ? 'आयुर्वेदिक ब्लॉग' : 'Ayurveda Blog'}
                </Link>
                {localizedBlogs.map((post) => (
                  <Link key={post.id} to={`/blog/${post.slug}`} className="hover:underline">
                    {post.title} →
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Mobile Sticky Bottom Buy Bar (appears cleanly after scrolling past primary CTA) */}
      {showMobileStickyBar && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[#EFE9E0] px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-6px_20px_-8px_rgba(142,9,33,0.14)] no-print">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#222222] truncate">{localized.name}</p>
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-sm font-bold text-[#B90E2E]">{formatINR(displayPrice)}</span>
              {selectedVariant && (
                <span className="text-[11px] text-[#5E5752] truncate">{selectedVariant}</span>
              )}
            </div>
          </div>
          <button
            type="button"
            disabled={displayStock <= 0}
            onClick={() => addToCart(localized, selectedVariant, qty, true)}
            className="min-h-[44px] px-5 rounded-full bg-[#B90E2E] hover:bg-[#8E0921] disabled:bg-[#EFE9E0] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>{displayStock <= 0 ? ui.product.soldOut : ui.product.addToBag}</span>
          </button>
        </div>
      )}

      {quickViewProduct && (
        <ProductQuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
      )}
    </div>
  );
}
