import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Check, Film, Heart, Image as ImageIcon, MapPin, Minus, Play, Plus, ShieldCheck, ShoppingCart, Star, Truck } from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { ProductCard } from '../components/ProductCard';
import { ProductReview } from '../components/ProductReview';
import { BotanicalPairings } from '../components/BotanicalPairings';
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
          <div className="aspect-[4/3] bg-[#EEF4F3] rounded-xl animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 bg-[#EEF4F3] rounded w-3/4 animate-pulse" />
            <div className="h-24 bg-[#EEF4F3] rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product || !localized || !metaProduct) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <ProductNotFoundMeta slug={slug} />
        <h1 className="font-display text-4xl text-[#0F172A]">{ui.product.notFoundTitle}</h1>
        <p className="text-sm text-[#475569] mt-2">
          {ui.product.notFoundBody}
        </p>
        <Link
          to="/shop"
          className="inline-block mt-6 px-6 py-3 bg-[#00796B] text-[#F6F8F9] text-sm font-medium rounded-lg hover:bg-[#005B4F] transition-colors"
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
      <nav className="text-xs text-[#64748B] mb-8 flex items-center gap-2">
        <Link to="/" className="hover:text-[#00796B]">
          {ui.product.home}
        </Link>
        <span>/</span>
        <Link to={`/category/${product.categorySlug || ''}`} className="hover:text-[#00796B]">
          {localized.categoryName}
        </Link>
        <span>/</span>
        <span className="text-[#0F172A] font-medium truncate">{localized.name}</span>
      </nav>

      {/* Contiguous Gallery + Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left: Sticky Multi-Media Gallery (Images + Video Option) */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
          {(product.videos?.length ?? 0) > 0 && (
            <div className="inline-flex items-center gap-1 p-1 bg-[#EEF4F3] border border-[#DCE5E8] rounded-lg">
              <button
                type="button"
                onClick={() => setActiveMedia({ type: 'image', index: 0 })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeMedia.type === 'image'
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-[#475569] hover:text-[#00796B]'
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
                    ? 'bg-[#00796B] text-[#F6F8F9] shadow-sm'
                    : 'text-[#475569] hover:text-[#00796B]'
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                {ui.product.harvestVideo} ({product.videos?.length})
              </button>
            </div>
          )}

          <div className="relative aspect-[4/3] bg-[#EEF4F3] rounded-xl overflow-hidden border border-[#DCE5E8]">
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
                      ? 'border-[#00796B]'
                      : 'border-[#DCE5E8] opacity-75 hover:opacity-100'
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
                  className={`relative w-20 h-16 rounded-lg overflow-hidden border-2 bg-[#002B36] cursor-pointer ${
                    activeMedia.type === 'video' && activeMedia.index === vi
                      ? 'border-[#00796B]'
                      : 'border-[#DCE5E8] opacity-85 hover:opacity-100'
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
                  <span className="absolute inset-0 flex flex-col items-center justify-center text-[#F6F8F9] gap-0.5">
                    <Play className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
                    <span className="text-[9px] font-semibold uppercase tracking-wider">{ui.product.videoBtn}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-6 space-y-6 bg-white p-6 sm:p-8 rounded-xl border border-[#DCE5E8]">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
              <span>
                {localized.categoryName} · SKU: <span className="font-mono">{displaySku}</span>
              </span>
              <span className="text-[11px] font-medium text-[#475569]">
                {ui.product.originTag}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F172A] mt-2 leading-tight [text-wrap:balance]">
              {localized.name}
              {product.id === 'prod_mongra_saffron' && currentVariant?.weight && (
                <span className="text-[#00796B] font-medium"> · {currentVariant.weight}</span>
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
                className="inline-flex items-center gap-2 text-[#0F172A] font-semibold tabular-nums hover:underline cursor-pointer"
              >
                <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`w-4 h-4 ${
                        idx < Math.round(liveRatingAvg)
                          ? 'fill-[#F59E0B] text-[#F59E0B]'
                          : 'text-[#DCE5E8]'
                      }`}
                    />
                  ))}
                </span>
                <span>{liveRatingAvg.toFixed(1)}</span>
                <span className="font-normal text-[#475569]">
                  ({reviews.length}{' '}
                  {reviews.length === 1
                    ? ui.reviews.verifiedReviewSingle
                    : ui.reviews.verifiedReviewPlural}
                  )
                </span>
              </button>

              {reviews.length > 0 && (
                <>
                  <span className="text-[#CBD5E1]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#475569] tabular-nums">
                    {Math.round(
                      (reviews.filter((r) => r.rating >= 4).length / reviews.length) * 100
                    )}
                    % recommend
                  </span>
                </>
              )}

              <span className="text-[#CBD5E1]" aria-hidden="true">
                ·
              </span>

              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('write-review-form');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  el?.querySelector<HTMLInputElement>('input')?.focus({ preventScroll: true });
                }}
                className="font-semibold text-[#00796B] hover:text-[#00796B] hover:underline cursor-pointer"
              >
                {ui.reviews.writeReview}
              </button>
            </div>

            <p className="mt-3 text-sm text-[#475569] leading-relaxed">
              {localized.shortDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-baseline gap-3 pt-4 border-t border-[#DCE5E8] tabular-nums">
            <span className="text-2xl font-semibold text-[#0F172A]">{formatINR(displayPrice)}</span>
            {displayMrp > displayPrice && (
              <>
                <span className="text-sm text-[#64748B] line-through">
                  {formatINR(displayMrp)}
                </span>
                <span className="text-xs font-medium text-[#00796B]">
                  {ui.product.savePct} {Math.round(((displayMrp - displayPrice) / displayMrp) * 100)}%
                </span>
              </>
            )}
            {perGramPrice !== null && (
              <span className="text-xs font-semibold text-[#00796B]">
                ({formatINR(perGramPrice)} / {lang === 'hi' ? 'ग्राम' : 'gram'})
              </span>
            )}
            <span className="text-xs text-[#64748B] ml-auto">{ui.product.inclusiveTaxes}</span>
          </div>

          {/* Variants Selector */}
          {product.variants.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-medium uppercase tracking-wider text-[#475569]">
                {ui.product.selectPack}
              </p>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v) => (
                  <button
                    key={v.sku}
                    type="button"
                    onClick={() => setSelectedVariant(v.label)}
                    className={`min-h-[42px] px-4 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      selectedVariant === v.label
                        ? 'bg-[#00796B] text-white border-[#00796B]'
                        : 'bg-white text-[#0F172A] border-[#DCE5E8] hover:border-[#00796B]'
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
            <p className="text-xs font-semibold text-[#0F172A]">
              {displayStock > 0
                ? displayStock <= 10
                  ? `${ui.product.onlyPrefix} ${displayStock} ${ui.product.lowStockLeft}`
                  : ui.product.inStockDispatch
                : ui.product.currentlyOut}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center border border-[#DCE5E8] rounded-lg bg-white">
                <button
                  type="button"
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-10 h-11 flex items-center justify-center hover:bg-[#F6F8F9] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty(Math.min(Math.max(1, displayStock), qty + 1))}
                  className="w-10 h-11 flex items-center justify-center hover:bg-[#F6F8F9] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={displayStock <= 0}
                onClick={() => addToCart(localized, selectedVariant, qty, true)}
                className="flex-1 min-w-[140px] h-11 px-5 rounded-lg bg-[#00796B] text-white text-sm font-semibold hover:bg-[#005B4F] disabled:bg-[#DCE5E8] disabled:text-[#64748B] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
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
                className="flex-1 min-w-[130px] h-11 px-5 rounded-lg border border-[#00796B] bg-white text-[#0F172A] text-sm font-semibold hover:bg-[#EEF4F3] disabled:bg-[#DCE5E8] disabled:text-[#64748B] cursor-pointer transition-colors"
              >
                {ui.product.buyNow}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Save to wishlist"
                className="w-11 h-11 rounded-lg border border-[#DCE5E8] bg-white flex items-center justify-center hover:bg-[#EEF4F3] cursor-pointer transition-colors"
              >
                <Heart
                  className={`w-4 h-4 ${isWishlisted ? 'fill-[#00796B] text-[#00796B]' : 'text-[#475569]'}`}
                />
              </button>
            </div>
          </div>

          {/* Pincode Serviceability Checker */}
          <div className="pt-5 border-t border-[#DCE5E8]">
            <p className="text-xs font-semibold text-[#0F172A] flex items-center gap-1.5 mb-2.5">
              <MapPin className="w-3.5 h-3.5 text-[#475569]" />
              {ui.product.checkDelivery}
            </p>
            <form onSubmit={handleCheckPincode} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder={ui.product.pincodePlaceholder}
                className="flex-1 px-3.5 py-2 text-sm bg-white border border-[#DCE5E8] rounded-lg font-mono focus:outline-none focus:border-[#00796B]"
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold border border-[#00796B] text-[#0F172A] rounded-lg hover:bg-[#EEF4F3] cursor-pointer"
              >
                {ui.product.checkBtn}
              </button>
            </form>
            {pinError && <p className="text-xs text-red-700 mt-1.5">{pinError}</p>}
            {pinStatus && (
              <div className="mt-2.5 p-3 rounded-lg bg-[#EEF4F3] text-xs space-y-1 text-[#0F172A]">
                <p className="font-semibold flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#0F172A]" />
                  {pinStatus.serviceable
                    ? `${ui.product.deliverableTo} ${pinStatus.regionName} ${ui.product.inDays} ${pinStatus.estimatedDays}`
                    : ui.product.unserviceable}
                </p>
                {pinStatus.serviceable && (
                  <p className="text-[#475569]">
                    {pinStatus.codAvailable ? `${ui.product.codAvailable} · ` : `${ui.product.prepaidOnly} · `}
                    {ui.product.shipping} {formatINR(pinStatus.shippingCharge)} ({ui.product.freeAbove})
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Product Details Tabs */}
          <div className="pt-5 border-t border-[#DCE5E8]">
            <div className="flex flex-wrap border-b border-[#DCE5E8] gap-6 text-xs font-semibold">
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
                      ? 'border-[#00796B] text-[#0F172A]'
                      : 'border-transparent text-[#64748B] hover:text-[#00796B]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="pt-4 text-sm text-[#475569] leading-relaxed space-y-4">
              {activeTab === 'description' && (
                <>
                  <p className="text-[#334155] leading-relaxed">{localized.description}</p>

                  {product.id === 'prod_mongra_saffron' && (
                    <div className="space-y-4 pt-1">
                      <section className="p-4 rounded-xl bg-[#F6F8F9] border border-[#DCE5E8] space-y-2">
                        <h2 className="font-display text-base sm:text-lg font-semibold text-[#0F172A]">
                          {lang === 'hi'
                            ? '1. केसर की 100% शुद्धता और ग्रेड-A1 मोंगरा गुणवत्ता'
                            : '1. 100% Purity & ISO-3632 Grade-A1 Mongra Quality'}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                          {lang === 'hi'
                            ? 'हमारा कश्मीरी मोंगरा सैफ्रन (Kashmiri Mongra Saffron) केसर के फूल (Crocus sativus L.) का केवल सबसे शुद्ध और गहरे लाल रंग का ऊपरी हिस्सा (स्टिग्मा टिप) है। लच्छा केसर के विपरीत इसमें कोई पीला या सफेद डंठल नहीं मिलाया जाता। प्रत्येक बैच ISO-3632 ग्रेड-I मानकों पर खरा उतरता है (क्रोसिन > 240 रंग क्षमता, उच्च सैफ्रानल सुगंध और पिक्रोक्रोसिन स्वाद) — बिना किसी कृत्रिम रंग, केमिकल या प्रिज़र्वेटिव के।'
                            : 'Unlike Lacha saffron, which retains yellow-white style stems, our Kashmiri Mongra Saffron uses strictly the 100% pure deep crimson stigma tips of Crocus sativus L. Every harvest batch is ISO-3632 Grade-I lab verified (>240 crocin coloring strength, rich safranal aroma, and balanced picrocrocin) with zero synthetic dyes, mineral oil coating, or fillers.'}
                        </p>
                      </section>

                      <section className="p-4 rounded-xl bg-[#F6F8F9] border border-[#DCE5E8] space-y-2">
                        <h2 className="font-display text-base sm:text-lg font-semibold text-[#0F172A]">
                          {lang === 'hi'
                            ? '2. भौगोलिक मूल: गुंदबल, पाम्पोर (कश्मीर केसर की पावन भूमि)'
                            : '2. Geographic Origin: Karewa Terraces of Gundbal, Pampore'}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                          {lang === 'hi'
                            ? 'जम्मू और कश्मीर के पुलवामा ज़िले में स्थित पाम्पोर (Pampore) को "भारत के केसर शहर" के रूप में जाना जाता है। लगभग 1,600 मीटर की ऊँचाई पर स्थित गुंदबल की खनिज-संपन्न करेवा जलोढ़ मिट्टी, हिमालय की ताज़ा हवा और अक्टूबर–नवंबर की ठंडी सुबह केसर के रेशों को विश्व स्तर की औषधीय शक्ति व सुगंध देती हैं। यह GI-टैग (Geographical Indication) प्राप्त फसल भोर के समय हाथ से तोड़ी जाती है और प्राकृतिक रूप से सुखाई जाती है।'
                            : 'Hand-harvested at dawn in Gundbal, Pampore—India’s GI-tagged Saffron Town in Kashmir Valley—our flowers grow on mineral-rich Karewa alluvial plateaus at 1,600 meters elevation. The crisp autumn microclimate and snow-fed loamy soil naturally concentrate crocin and safranal levels far beyond imported grades, preserving authentic farm-to-jar traceability.'}
                        </p>
                      </section>

                      <section className="p-4 rounded-xl bg-[#F6F8F9] border border-[#DCE5E8] space-y-2">
                        <h2 className="font-display text-base sm:text-lg font-semibold text-[#0F172A]">
                          {lang === 'hi'
                            ? '3. उपलब्ध वजन (0.5g–10g) व असली केसर की पहचान'
                            : '3. Available Pack Weights (0.5g–10g) & Purity Test'}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                          {lang === 'hi'
                            ? 'आपकी आवश्यकता अनुसार यह शुद्ध कश्मीरी मोंगरा सैफ्रन एयरटाइट UV-सुरक्षित कांच की शीशी और कलेक्टर टिन में उपलब्ध है: 0.5 ग्राम ट्रायल पैक (₹419), 1 ग्राम जार (₹749), 2 ग्राम जार (₹1,390), 5 ग्राम कलेक्टर टिन (₹3,250) और 10 ग्राम फैमिली पैक (₹6,290)। शुद्धता जांचने के लिए 3–4 रेशे गुनगुने दूध या पानी में भिगोएँ—असली पम्पोर केसर तुरंत रंग नहीं छोड़ता, बल्कि 10–15 मिनट में धीरे-धीरे गहरा सुनहरा रंग देता है और रेशे लाल ही रहते हैं।'
                            : 'Available in UV-shielded airtight glass jars and collector tins: 0.5g Trial Vial (₹419), 1g Apothecary Jar (₹749), 2g Apothecary Jar (₹1,390 / ₹695 per g), 5g Collector Tin (₹3,250), and 10g Family Reserve Tin (₹6,290). To test purity at home, steep 3–4 threads in warm milk or water: genuine Pampore Mongra saffron releases a rich golden-amber infusion gradually over 10–15 minutes while the filaments remain deep red.'}
                        </p>
                      </section>

                      <section className="p-4 rounded-xl bg-[#F6F8F9] border border-[#DCE5E8] space-y-2.5">
                        <h2 className="font-display text-base sm:text-lg font-semibold text-[#0F172A]">
                          {lang === 'hi'
                            ? '4. कश्मीरी मोंगरा सैफ्रन के खास स्वास्थ्य और आयुर्वेदिक लाभ'
                            : '4. Key Health & Ayurvedic Benefits of Kashmiri Mongra Saffron'}
                        </h2>
                        <ul className="space-y-2 text-xs sm:text-sm text-[#0F172A]">
                          <li className="flex items-start gap-2 leading-relaxed">
                            <Check className="w-4 h-4 text-[#00796B] shrink-0 mt-0.5" />
                            <span>
                              {lang === 'hi'
                                ? 'मूड संतुलन, तनाव मुक्ति और गहरी नींद: प्राकृतिक क्रोसिन और सैफ्रानल मानसिक शांति बढ़ाते हैं और रात को गुनगुने केसर दूध के साथ गहरी नींद में मदद करते हैं।'
                                : 'Mood Balance, Stress Relief & Restorative Sleep: Natural crocin and safranal soothe daily stress and encourage calm sleep when steeped in warm evening milk.'}
                            </span>
                          </li>
                          <li className="flex items-start gap-2 leading-relaxed">
                            <Check className="w-4 h-4 text-[#00796B] shrink-0 mt-0.5" />
                            <span>
                              {lang === 'hi'
                                ? 'चमकदार त्वचा और प्राकृतिक निखार: शक्तिशाली कैरोटीनॉयड एंटीऑक्सीडेंट्स त्वचा की रंगत निखारते हैं और अंदर से पोषण देते हैं।'
                                : 'Radiant Skin & Antioxidant Protection: Bioactive carotenoids combat oxidative stress to support a clear, luminous complexion from within.'}
                            </span>
                          </li>
                          <li className="flex items-start gap-2 leading-relaxed">
                            <Check className="w-4 h-4 text-[#00796B] shrink-0 mt-0.5" />
                            <span>
                              {lang === 'hi'
                                ? 'मातृ पोषण व महिलाओं का स्वास्थ्य: गर्भावस्था व प्रसवोत्तर देखभाल में पाचन, ऊर्जा और समग्र कल्याण के लिए आयुर्वेद में पारंपरिक रूप से उपयोगी (चिकित्सक की सलाह अनुसार)।'
                                : 'Maternal Nutrition & Women’s Vitality: Traditionally cherished in Ayurveda during motherhood for gentle digestion, balanced vitality, and comfort (with physician guidance).'}
                            </span>
                          </li>
                          <li className="flex items-start gap-2 leading-relaxed">
                            <Check className="w-4 h-4 text-[#00796B] shrink-0 mt-0.5" />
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
                    <div className="space-y-4 pt-1">
                      <section className="p-4 rounded-xl bg-[#F6F8F9] border border-[#DCE5E8] space-y-2">
                        <h2 className="font-display text-base sm:text-lg font-semibold text-[#0F172A]">
                          {lang === 'hi'
                            ? `1. ${localized.name} की शुद्धता व उत्पत्ति स्थान`
                            : `1. Purity, Sourcing & Regional Origin`}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                          {localized.shortDescription}{' '}
                          {localized.specifications.length > 0
                            ? localized.specifications.map((s) => `${s.key}: ${s.value}`).join(' · ')
                            : lang === 'hi'
                            ? 'कश्मीर आयुर्वेद, गुंदबल (पाम्पोर) द्वारा लैब-परीक्षित व सीधे स्रोत से पैक किया गया।'
                            : 'Lab-verified and small-batch packed by Kashmir Ayurveda in Gundbal, Pampore, Jammu & Kashmir.'}
                        </p>
                      </section>

                      <section className="p-4 rounded-xl bg-[#F6F8F9] border border-[#DCE5E8] space-y-2">
                        <h2 className="font-display text-base sm:text-lg font-semibold text-[#0F172A]">
                          {lang === 'hi'
                            ? '2. सामग्री, उपलब्ध वजन व पैक विकल्प'
                            : '2. Ingredients & Available Pack Weights'}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                          <span className="font-semibold text-[#0F172A]">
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

                      <section className="p-4 rounded-xl bg-[#F6F8F9] border border-[#DCE5E8] space-y-2">
                        <h2 className="font-display text-base sm:text-lg font-semibold text-[#0F172A]">
                          {lang === 'hi'
                            ? '3. उपयोग की सही विधि व दैनिक सेवन'
                            : '3. How to Use & Daily Wellness Ritual'}
                        </h2>
                        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                          {localized.usageInstructions}
                        </p>
                      </section>

                      {(localized.benefits?.length ?? 0) > 0 && (
                        <section className="p-4 rounded-xl bg-[#F6F8F9] border border-[#DCE5E8] space-y-2.5">
                          <h2 className="font-display text-base sm:text-lg font-semibold text-[#0F172A]">
                            {lang === 'hi' ? `4. ${ui.product.keyBenefitsTitle}` : `4. ${ui.product.keyBenefitsTitle}`}
                          </h2>
                          <ul className="space-y-2 text-xs sm:text-sm text-[#0F172A]">
                            {localized.benefits!.map((b, idx) => (
                              <li key={idx} className="flex items-start gap-2 leading-relaxed">
                                <Check className="w-4 h-4 text-[#00796B] shrink-0 mt-0.5" />
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        </section>
                      )}
                    </div>
                  )}

                  {localized.specifications.length > 0 && (
                    <dl className="divide-y divide-[#EEF4F3] border-t border-[#EEF4F3]">
                      {localized.specifications.map((spec) => (
                        <div key={spec.key} className="py-2 flex justify-between gap-4 text-xs">
                          <dt className="text-[#64748B]">{spec.key}</dt>
                          <dd className="font-medium text-[#0F172A] text-right">{spec.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  {product.categorySlug === 'kashmiri-saffron' ? (
                    <div className="p-4 rounded-xl bg-[#F6F8F9] border border-[#DCE5E8] space-y-3 text-xs text-[#475569]">
                      <p className="font-semibold text-[#0F172A]">
                        {lang === 'hi'
                          ? '3 प्रमाणित कश्मीरी केसर ग्रेड (0.5g–10g) व असली केसर की पहचान'
                          : 'Our 3 Authentic Pampore Saffron Grades (0.5g–10g) & Purity Checklist'}
                      </p>
                      <p className="leading-relaxed">
                        {lang === 'hi'
                          ? 'मोगरा सैफ्रन: 0.5g ₹419 · 1g ₹749 · 2g ₹1,390 · 5g ₹3,250 · 10g ₹6,290 | प्रीमियम कश्मीरी सैफ्रन: 0.5g ₹499 (नियमित ₹599) · 1g ₹789 · 2g ₹1,479 · 5g ₹3,450 | कश्मीरी लच्छा सैफ्रन: 2g ₹1,149 · 5g ₹2,750 · 10g ₹5,190। गुनगुने दूध या पानी में 3 रेशे भिगोएँ—असली केसर धीरे-धीरे सुनहरा रंग छोड़ता है।'
                          : 'Mogra Saffron (0.5g ₹419 – 10g ₹6,290) · Premium Kashmiri Saffron (From Rs. 499.00 / Regular Rs. 599.00 – 10g ₹6,590) · Kashmiri Lachha Saffron (2g ₹1,149 – 10g ₹5,190). Soak 3–4 strands in warm milk, biryani, or Kahwa and store airtight away from sunlight.'}
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1 font-semibold text-[#00796B]">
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
                    <div className="p-4 rounded-xl bg-[#F6F8F9] border border-[#DCE5E8] space-y-2.5 text-xs">
                      <p className="font-semibold text-[#0F172A]">
                        {lang === 'hi'
                          ? 'संबंधित उत्पाद, श्रेणियाँ व आयुर्वेदिक शोध गाइड:'
                          : 'Explore Related Formulations, Categories & Research Guides:'}
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-2 font-semibold text-[#00796B]">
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
                <ul className="space-y-2.5 text-sm text-[#0F172A]">
                  {localized.benefits!.map((b, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 p-3 rounded-lg bg-[#F6F8F9] border border-[#DCE5E8]"
                    >
                      <Check className="w-4 h-4 text-[#00796B] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              {activeTab === 'ingredients' && <p>{localized.ingredients}</p>}
              {activeTab === 'usage' && <p>{localized.usageInstructions}</p>}
            </div>
          </div>

          <div className="pt-4 border-t border-[#DCE5E8] flex flex-wrap items-center justify-between gap-4 text-xs text-[#475569]">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#0F172A]" /> {ui.product.labTestedPurity}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#0F172A]" /> {ui.product.originTag}
              </span>
            </div>
            <div className="bg-white border border-[#DCE5E8] rounded-lg px-2.5 py-1">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-11-19_at_7.53.57_PM_a9ed166b.jpeg"
                alt="Kashmir Ayurveda"
                className="h-9 w-auto object-contain"
              />
            </div>
          </div>
        </div>
      </div>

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
        <section className="cv-auto mt-16 sm:mt-20 pt-12 sm:pt-14 border-t border-[#DCE5E8] space-y-8">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F172A]">
            {ui.product.pairHeading}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Comprehensive SEO Internal Linking Directory (Products, Categories, Pages & Research Blogs) */}
      <section
        aria-label={lang === 'hi' ? 'अन्य उत्पाद और मुख्य पेज लिंक' : 'Explore More Products, Pages & Guides'}
        className="cv-auto mt-14 pt-10 border-t border-[#DCE5E8] space-y-8"
      >
        <div className="bg-white border border-[#DCE5E8] rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF4F3] pb-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#00796B]">
                {lang === 'hi' ? 'संपूर्ण कश्मीर आयुर्वेद संग्रह' : 'Kashmir Ayurveda Internal Catalog'}
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0F172A] mt-0.5">
                {lang === 'hi'
                  ? 'अन्य शुद्ध उत्पाद, श्रेणियाँ व शोध पेज देखें'
                  : 'Explore More Formulations, Categories & Research Pages'}
              </h2>
            </div>
            <div className="flex flex-wrap gap-3 text-xs font-semibold text-[#00796B]">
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
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#475569]">
                {lang === 'hi' ? 'अन्य लोकप्रिय व नए उत्पाद:' : 'Other Pure Formulations & New Launches:'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {internalLinkProducts.map((op) => (
                  <Link
                    key={op.id}
                    to={`/product/${op.slug}`}
                    className="px-3 py-2.5 rounded-lg bg-[#F6F8F9] border border-[#DCE5E8] hover:border-[#00796B] text-xs text-[#0F172A] hover:text-[#00796B] transition-colors flex items-center justify-between gap-2"
                  >
                    <span className="truncate font-medium">{op.name}</span>
                    <span className="text-[11px] font-semibold text-[#00796B] shrink-0">
                      ₹{op.sellingPrice.toLocaleString('en-IN')}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* 2. Categories & Important Store Pages */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#EEF4F3]">
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#475569]">
                {lang === 'hi' ? 'श्रेणी के अनुसार उत्पाद देखें:' : 'Browse by Wellness Category:'}
              </h3>
              <div className="flex flex-wrap gap-2">
                {localizedCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    className="px-3 py-1.5 rounded-lg bg-[#F6F8F9] border border-[#DCE5E8] hover:border-[#00796B] text-xs font-medium text-[#0F172A] hover:text-[#00796B] transition-colors"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#475569]">
                {lang === 'hi' ? 'मुख्य पेज और शोध ब्लॉग:' : 'Storefront Pages & Botanical Research Guides:'}
              </h3>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-[#00796B]">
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
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#DCE5E8] px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-6px_20px_-8px_rgba(0,43,54,0.14)] no-print">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#0F172A] truncate">{localized.name}</p>
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-sm font-bold text-[#0F172A]">{formatINR(displayPrice)}</span>
              {selectedVariant && (
                <span className="text-[11px] text-[#64748B] truncate">{selectedVariant}</span>
              )}
            </div>
          </div>
          <button
            type="button"
            disabled={displayStock <= 0}
            onClick={() => addToCart(localized, selectedVariant, qty, true)}
            className="min-h-[44px] px-4 rounded-lg bg-[#00796B] hover:bg-[#005B4F] disabled:bg-[#DCE5E8] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>{displayStock <= 0 ? ui.product.soldOut : ui.product.addToBag}</span>
          </button>
        </div>
      )}
    </div>
  );
}
