import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShoppingBag, ShoppingCart, Sparkles } from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import type { Product } from '../types';

export interface SaffronCampaignPoster {
  id: string;
  imageUrl: string;
  badgeEn: string;
  badgeHi: string;
  titleEn: string;
  titleHi: string;
  captionEn: string;
  captionHi: string;
  primaryCtaEn: string;
  primaryCtaHi: string;
}

export const SAFFRON_CAMPAIGN_POSTERS: SaffronCampaignPoster[] = [
  {
    id: 'saffron-glow-vitality',
    imageUrl: '/assets/aistudio/Glow___Vitality_20261210_195311_0000_99e608a8.png',
    badgeEn: 'GI-Tagged Pampore Harvest',
    badgeHi: 'GI-टैग पाम्पोर फसल',
    titleEn: 'Glow & Vitality Purely',
    titleHi: 'शुद्ध निखार और ऊर्जा',
    captionEn: 'Handpicked Grade-A1 Mongra Saffron (>250 Crocin) · ISO-3632 Lab Verified',
    captionHi: 'हाथ से चुना ग्रेड-A1 मोंगरा केसर (>250 क्रोसिन) · ISO-3632 प्रमाणित',
    primaryCtaEn: 'Shop Saffron Now',
    primaryCtaHi: 'केसर अभी खरीदें',
  },
  {
    id: 'saffron-lab-tested-trust',
    imageUrl: '/assets/aistudio/Lab-Tested_Trust_20261210_195311_0001_1958772e.png',
    badgeEn: 'Lab Tested ISO-3632',
    badgeHi: 'लैब परीक्षित ISO-3632',
    titleEn: 'Pure by Nature. Trusted Always.',
    titleHi: 'प्रकृति से शुद्ध · सदैव विश्वसनीय',
    captionEn: '>250 Crocin · GI Pampore Origin · Zero Artificial Dye · Grade A1 Purity',
    captionHi: '>250 क्रोसिन · पाम्पोर उत्पत्ति · शून्य कृत्रिम रंग · ग्रेड A1 शुद्धता',
    primaryCtaEn: 'Buy Lab-Tested Jar',
    primaryCtaHi: 'शुद्ध जार खरीदें',
  },
  {
    id: 'saffron-everyday-benefits',
    imageUrl: '/assets/aistudio/Everyday_Benefits_20261210_195311_0002_6e766925.png',
    badgeEn: 'Most Popular · 4.9★ (42)',
    badgeHi: 'सबसे लोकप्रिय · 4.9★ (42)',
    titleEn: 'Radiant Skin & Mood Balance',
    titleHi: 'दमकती त्वचा व मानसिक संतुलन',
    captionEn: 'Natural crocin & safranal for luminous complexion, mood lift & calm rest',
    captionHi: 'प्राकृतिक क्रोसिन व सैफ्रानल से चमकदार त्वचा, शांति और गहरी नींद',
    primaryCtaEn: 'Buy Popular 1g Pack',
    primaryCtaHi: 'लोकप्रिय पैक खरीदें',
  },
];

export const DEFAULT_MONGRA_SAFFRON_FALLBACK: Product = {
  id: 'prod_mongra_saffron',
  name: 'Kashmiri Mongra Saffron (Grade-A1) · Pampore GI-Tagged Kesar',
  slug: 'pampore-grade-a1-mongra-saffron',
  shortDescription:
    'Handpicked Grade-A1 Kashmiri Mongra Saffron from Gundbal, Pampore tested >250 Crocin with ISO-3632 purity.',
  description:
    '100% pure deep-crimson Kashmiri Mongra saffron stigma tips harvested at dawn in Gundbal, Pampore.',
  mrp: 890,
  sellingPrice: 749,
  discountPercent: 16,
  sku: 'KA-SAF-1G',
  stockQuantity: 45,
  lowStockThreshold: 5,
  categoryId: 'cat_saffron',
  categoryName: 'Kashmiri Saffron',
  categorySlug: 'kashmiri-saffron',
  weight: '1g Apothecary Jar',
  variants: [
    { label: '0.5g Trial Glass Vial', weight: '0.5g', mrp: 490, sellingPrice: 419, sku: 'KA-SAF-05G', stock: 54 },
    { label: '1g Apothecary Jar', weight: '1g', mrp: 890, sellingPrice: 749, sku: 'KA-SAF-1G', stock: 45 },
    { label: '2g Apothecary Jar', weight: '2g', mrp: 1650, sellingPrice: 1390, sku: 'KA-SAF-2G', stock: 64 },
    { label: '5g Collector Tin', weight: '5g', mrp: 3900, sellingPrice: 3250, sku: 'KA-SAF-5G', stock: 22 },
    { label: '10g Family Reserve Tin', weight: '10g', mrp: 7500, sellingPrice: 6290, sku: 'KA-SAF-10G', stock: 14 },
  ],
  images: ['/src/assets/images/cat_saffron_1795009090608.jpg'],
  ingredients: '100% Pure Crocus sativus L. (Grade-A1 Kashmiri Mongra Stigma Tips)',
  usageInstructions: 'Steep 4–6 threads in warm milk or lukewarm water for 10–15 minutes.',
  specifications: [
    { key: 'Origin', value: 'Gundbal, Pampore, Jammu & Kashmir' },
    { key: 'Certification', value: 'GI-Tagged & ISO-3632 Class I (>250 Crocin)' },
  ],
  ratingAvg: 4.9,
  reviewCount: 42,
  seoTitle: 'Kashmiri Mongra Saffron (Grade-A1) | Kashmir Ayurveda',
  seoDescription: 'Buy GI-tagged Pampore Grade-A1 Kashmiri Mongra Saffron direct from farmers.',
  relatedIds: ['prod_premium_kashmiri_saffron_jar', 'prod_pampore_lacha_saffron'],
  isFeatured: true,
  isBestSeller: true,
  isNewArrival: false,
  isSpecialOffer: false,
  isActive: true,
  createdAt: '2025-10-01T00:00:00.000Z',
};

export function SaffronBannerShowcase({
  currentProduct,
  selectedVariantLabel,
  className = '',
  compact = false,
}: {
  currentProduct?: Product | null;
  selectedVariantLabel?: string;
  className?: string;
  compact?: boolean;
}) {
  const navigate = useNavigate();
  const { products, addToCart } = useStore();
  const { lang, tProduct } = useLanguage();
  const [fetchedMongra, setFetchedMongra] = useState<Product | null>(null);

  const storeMongra = useMemo(
    () =>
      products.find(
        (p) =>
          p.slug === 'pampore-grade-a1-mongra-saffron' || p.id === 'prod_mongra_saffron'
      ) || null,
    [products]
  );

  useEffect(() => {
    if (currentProduct || storeMongra) return;
    let active = true;
    api
      .getProductBySlug('pampore-grade-a1-mongra-saffron')
      .then((res) => {
        if (active && res.product) setFetchedMongra(res.product);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [currentProduct, storeMongra]);

  const targetRawProduct =
    currentProduct || storeMongra || fetchedMongra || DEFAULT_MONGRA_SAFFRON_FALLBACK;
  const targetProduct = useMemo(() => tProduct(targetRawProduct), [targetRawProduct, tProduct]);

  const variants = targetProduct.variants && targetProduct.variants.length > 0
    ? targetProduct.variants
    : [
        {
          label: targetProduct.weight || '1g Apothecary Jar',
          weight: targetProduct.weight || '1g',
          mrp: targetProduct.mrp,
          sellingPrice: targetProduct.sellingPrice,
          sku: targetProduct.sku,
          stock: targetProduct.stockQuantity,
        },
      ];

  const defaultLabel = useMemo(() => {
    if (selectedVariantLabel && variants.some((v) => v.label === selectedVariantLabel)) {
      return selectedVariantLabel;
    }
    const oneGram = variants.find((v) => /\b1g\b/i.test(v.weight || v.label));
    return (oneGram || variants[0]).label;
  }, [selectedVariantLabel, variants]);

  const [chosenVariant, setChosenVariant] = useState<string>(defaultLabel);

  useEffect(() => {
    setChosenVariant(defaultLabel);
  }, [defaultLabel]);

  const activeVariant =
    variants.find((v) => v.label === chosenVariant) || variants[0];

  const handleBuyNow = () => {
    addToCart(targetProduct, activeVariant.label, 1, false);
    navigate('/checkout');
  };

  const handleAddToCart = () => {
    addToCart(targetProduct, activeVariant.label, 1, true);
  };

  return (
    <section
      aria-label={
        lang === 'hi'
          ? 'कश्मीरी केसर अभियान बैनर और त्वरित खरीदारी'
          : 'Kashmiri Saffron Campaign Showcase & Instant Buy'
      }
      className={`bg-[#FAF6F0] ${compact ? 'py-7 sm:py-10' : 'py-10 sm:py-14'} ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Clean Editorial Header + Interactive Pack Weight Selector */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#EFE9E0] pb-5">
          <div className="space-y-1.5 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B90E2E]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {lang === 'hi'
                  ? 'गुंदबल, पाम्पोर · शुद्ध कश्मीरी मोंगरा केसर'
                  : 'Gundbal, Pampore · GI-Tagged Saffron Showcase'}
              </span>
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#222222] [text-wrap:balance]">
              {currentProduct
                ? lang === 'hi'
                  ? `${targetProduct.name} — शुद्धता और त्वरित ऑर्डर`
                  : `${targetProduct.name} — Harvest, Lab Trust & Instant Order`
                : lang === 'hi'
                ? 'कश्मीरी केसर: शुद्धता, लैब परीक्षण और सीधी खरीदारी'
                : 'Kashmiri Saffron: Purity, Lab Verification & Instant Shop'}
            </h2>
            <p className="text-xs sm:text-sm text-[#5E5752]">
              {lang === 'hi'
                ? 'किसी भी बैनर या नीचे दिए बटन पर क्लिक करके तुरंत कार्ट में जोड़ें या सीधे खरीदें।'
                : 'Click any saffron poster or action button below to immediately Add to Cart or Buy Now.'}
            </p>
          </div>

          {/* Interactive Variant Pill Bar */}
          <div className="flex flex-wrap items-center gap-2">
            {variants.slice(0, 5).map((v) => (
              <button
                key={v.sku}
                type="button"
                onClick={() => setChosenVariant(v.label)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  activeVariant.label === v.label
                    ? 'bg-[#B90E2E] text-white border-[#B90E2E] shadow-xs'
                    : 'bg-white text-[#222222] border-[#E6DDD1] hover:border-[#B90E2E]'
                }`}
              >
                {v.weight || v.label} · {formatINR(v.sellingPrice)}
              </button>
            ))}
          </div>
        </div>

        {/* 3 Portrait Poster Cards: Mobile Horizontal Swipe + Desktop 3-Column Grid */}
        <div className="flex md:grid md:grid-cols-3 gap-4 sm:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-2 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {SAFFRON_CAMPAIGN_POSTERS.map((poster) => (
            <article
              key={poster.id}
              className="w-[82%] sm:w-[60%] md:w-auto shrink-0 snap-center bg-white rounded-[24px] border border-[#EFE9E0] overflow-hidden shadow-[0_14px_34px_-18px_rgba(34,34,34,0.18)] flex flex-col justify-between group"
            >
              {/* Uncropped 9:16 Clickable Poster Area */}
              <button
                type="button"
                onClick={handleBuyNow}
                aria-label={`${lang === 'hi' ? poster.primaryCtaHi : poster.primaryCtaEn} — ${targetProduct.name} (${activeVariant.label})`}
                className="relative w-full aspect-[9/16] bg-[#FAF6F0] overflow-hidden cursor-pointer text-left block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B90E2E]"
              >
                <img
                  src={poster.imageUrl}
                  alt={`${poster.titleEn} — ${targetProduct.name}`}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.015]"
                />
              </button>

              {/* Interactive Direct Purchase Controls */}
              <div className="p-4 sm:p-5 bg-white border-t border-[#EFE9E0] space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#B90E2E] uppercase tracking-wider truncate">
                      {lang === 'hi' ? poster.badgeHi : poster.badgeEn}
                    </p>
                    <h3 className="font-display text-base sm:text-lg font-medium text-[#222222] leading-snug truncate">
                      {lang === 'hi' ? poster.titleHi : poster.titleEn}
                    </h3>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <span className="block text-sm sm:text-base font-bold text-[#B90E2E]">
                      {formatINR(activeVariant.sellingPrice)}
                    </span>
                    {activeVariant.mrp > activeVariant.sellingPrice && (
                      <span className="block text-[11px] text-[#5E5752] line-through">
                        {formatINR(activeVariant.mrp)}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs text-[#5E5752] leading-relaxed line-clamp-2">
                  {lang === 'hi' ? poster.captionHi : poster.captionEn}
                </p>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="min-h-[42px] px-3 py-2 rounded-full bg-[#B90E2E] hover:bg-[#8E0921] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs whitespace-nowrap"
                  >
                    <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                    <span>{lang === 'hi' ? 'अभी खरीदें' : 'Buy Now'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="min-h-[42px] px-3 py-2 rounded-full border border-[#B90E2E] bg-white hover:bg-[#FCEEEF] text-[#B90E2E] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                    <span>{lang === 'hi' ? 'कार्ट में जोड़ें' : 'Add to Cart'}</span>
                  </button>
                </div>

                {!currentProduct && (
                  <Link
                    to={`/product/${targetProduct.slug}`}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5E5752] hover:text-[#B90E2E] transition-colors"
                  >
                    <span>
                      {lang === 'hi'
                        ? `${activeVariant.weight || activeVariant.label} विवरण व लैब रिपोर्ट देखें`
                        : `View ${activeVariant.weight || activeVariant.label} Details & Lab Report`}
                    </span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
