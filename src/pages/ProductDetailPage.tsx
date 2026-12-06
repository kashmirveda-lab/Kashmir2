import React, { useEffect, useMemo, useState } from 'react';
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
  const { addToCart, wishlistIds, toggleWishlist, getProductReviews } = useStore();
  const { ui, tProduct } = useLanguage();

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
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

          <div className="flex items-baseline gap-3 pt-4 border-t border-[#DCE5E8] tabular-nums">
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
                    className={`px-4 py-2.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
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
          <div className="space-y-3">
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
                  <p>{localized.description}</p>
                  {(localized.benefits?.length ?? 0) > 0 && (
                    <div className="p-4 rounded-xl bg-[#F6F8F9] border border-[#DCE5E8] space-y-2.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
                        {ui.product.keyBenefitsTitle}
                      </p>
                      <ul className="space-y-2 text-xs text-[#0F172A]">
                        {localized.benefits!.map((b, idx) => (
                          <li key={idx} className="flex items-start gap-2 leading-relaxed">
                            <Check className="w-4 h-4 text-[#00796B] shrink-0 mt-0.5" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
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
        <section className="mt-20 pt-14 border-t border-[#DCE5E8] space-y-8">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[#0F172A]">
            {ui.product.pairHeading}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
