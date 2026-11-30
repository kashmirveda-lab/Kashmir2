import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, PackageCheck, Plus, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { formatINR } from '../lib/api';
import type { Product } from '../types';

interface ComboGalleryView {
  id: string;
  labelEn: string;
  labelHi: string;
  src: string;
  alt: string;
}

interface IncludedBundleItem {
  id: string;
  titleEn: string;
  titleHi: string;
  quantity: string;
  originEn: string;
  originHi: string;
  benefitEn: string;
  benefitHi: string;
  imageUrl: string;
  to: string;
}

const COMBO_GALLERY: ComboGalleryView[] = [
  {
    id: 'bundle',
    labelEn: 'Full 4-Piece Box',
    labelHi: 'संपूर्ण 4-पीस बॉक्स',
    src: '/src/assets/images/wellness_combo_box_hero_1796053809566.jpg',
    alt: 'Kashmir Ayurveda curated 4-in-1 wellness bundle of Shilajit, Saffron, Mixed Dry Fruits, and Sea Buckthorn Juice',
  },
  {
    id: 'flatlay',
    labelEn: 'Apothecary View',
    labelHi: 'एपोथेकरी दृश्य',
    src: '/src/assets/images/shilajit_4product_combo_1796051069077.jpg',
    alt: 'Four authentic Kashmiri botanical products arranged on reclaimed wood',
  },
  {
    id: 'dryfruits',
    labelEn: 'Mixed Dry Fruits',
    labelHi: 'मिक्स ड्राई फ्रूट्स',
    src: '/src/assets/images/wellness_mixed_dry_fruits_1796053809942.jpg',
    alt: 'Kashmiri Mamra almonds, snow-white walnuts, dried figs, and pistachios in walnut bowl',
  },
  {
    id: 'seabuckthorn',
    labelEn: 'Sea Buckthorn Juice',
    labelHi: 'सी बकथॉर्न जूस',
    src: '/src/assets/images/wellness_seabuckthorn_juice_1796053809920.jpg',
    alt: 'Cold-pressed amber bottle of Ladakh Sea Buckthorn juice with fresh orange berries',
  },
];

const INCLUDED_ITEMS: IncludedBundleItem[] = [
  {
    id: 'shilajit',
    titleEn: 'Pure Himalayan Shilajit Resin',
    titleHi: 'शुद्ध हिमालयी शिलाजीत रेज़िन',
    quantity: '20g Amber Jar',
    originEn: '16,000 ft Ladakh · >72% Fulvic Acid',
    originHi: '16,000 फीट लद्दाख · >72% फुल्विक एसिड',
    benefitEn: 'Daily stamina, cellular energy & post-activity recovery.',
    benefitHi: 'दैनिक ऊर्जा, सहनशक्ति और थकान से रिकवरी के लिए।',
    imageUrl: '/src/assets/images/shilajit_gold_resin_real_1796051068620.jpg',
    to: '/product/pure-himalayan-gold-grade-shilajit-resin',
  },
  {
    id: 'saffron',
    titleEn: 'GI-Tagged Mongra Saffron',
    titleHi: 'GI-टैग मोंगरा केसर',
    quantity: '2g Crystal Jar',
    originEn: 'Pampore Grade-A1 · ISO-3632',
    originHi: 'पाम्पोर ग्रेड-A1 · ISO-3632 प्रमाणित',
    benefitEn: 'Natural crocin radiance, mood uplift & restful evenings.',
    benefitHi: 'त्वचा की चमक, शांत मन और बेहतर नींद के लिए।',
    imageUrl: '/src/assets/images/cat_saffron_1795009090608.jpg',
    to: '/product/pampore-grade-a1-mongra-saffron',
  },
  {
    id: 'dry-fruits',
    titleEn: 'Kashmiri Mixed Dry Fruits',
    titleHi: 'कश्मीरी मिक्स ड्राई फ्रूट्स',
    quantity: '250g Artisanal Pack',
    originEn: 'Mamra Almonds · Walnuts · Figs · Pistachios',
    originHi: 'मामरा बादाम · अखरोट · अंजीर · पिस्ता',
    benefitEn: 'Unbleached orchard nutrition for daily brain & heart vitality.',
    benefitHi: 'मस्तिष्क, हृदय और दैनिक पोषण के लिए शुद्ध कश्मीरी मेवे।',
    imageUrl: '/src/assets/images/wellness_mixed_dry_fruits_1796053809942.jpg',
    to: '/category/dry-fruits-nuts',
  },
  {
    id: 'seabuckthorn',
    titleEn: 'Wild Sea Buckthorn Juice',
    titleHi: 'जंगली सी बकथॉर्न जूस',
    quantity: '500ml Glass Bottle',
    originEn: 'Leh-Ladakh · Cold-Pressed Omega 3-6-7-9',
    originHi: 'लेह-लद्दाख · कोल्ड-प्रेस्ड ओमेगा 3-6-7-9',
    benefitEn: 'Zero added sugar Vitamin C & natural immunity shield.',
    benefitHi: 'बिना अतिरिक्त चीनी के विटामिन C और इम्यूनिटी सुरक्षा।',
    imageUrl: '/src/assets/images/wellness_seabuckthorn_juice_1796053809920.jpg',
    to: '/product/kashmir-ayurveda-sea-buckthorn-juice-500ml',
  },
];

const FALLBACK_COMBO_PRODUCT: Product = {
  id: 'prod_shilajit_4in1_wellness_combo',
  name: 'Himalayan Wellness 4-in-1 Combo (Shilajit, Saffron, Dry Fruits & Sea Buckthorn)',
  slug: 'himalayan-shilajit-4-in-1-wellness-combo',
  shortDescription:
    'Complete 4-piece daily vitality bundle: Pure Shilajit Resin (20g), Pampore Mongra Saffron (2g), Kashmiri Mixed Dry Fruits (250g) & Sea Buckthorn Juice (500ml).',
  description:
    'Curated morning-to-evening Himalayan wellness ritual combining sun-purified Shilajit resin, GI-tagged Mongra saffron, Kashmiri mixed dry fruits, and cold-pressed Ladakh Sea Buckthorn juice.',
  mrp: 3999,
  sellingPrice: 2500,
  discountPercent: 37,
  sku: 'KA-CMB-2500',
  stockQuantity: 42,
  lowStockThreshold: 8,
  categoryId: 'cat_shilajit',
  weight: '4-Piece Curated Box (772g + 500ml)',
  variants: [
    {
      label: 'Complete 4-in-1 Wellness Combo Box',
      weight: 'Shilajit 20g + Saffron 2g + Dry Fruits 250g + Juice 500ml',
      mrp: 3999,
      sellingPrice: 2500,
      sku: 'KA-CMB-2500',
      stock: 42,
    },
  ],
  images: ['/src/assets/images/wellness_combo_box_hero_1796053809566.jpg'],
  ingredients:
    'Pure Himalayan Shilajit Resin (20g), Pampore Mongra Saffron (2g), Kashmiri Mixed Dry Fruits (250g), Wild Ladakh Sea Buckthorn Juice (500ml)',
  usageInstructions:
    'Take 25ml Sea Buckthorn Juice or a pea-sized dose of Shilajit with soaked dry fruits in the morning, and steep 2 saffron strands in warm evening milk.',
  specifications: [],
  ratingAvg: 4.9,
  reviewCount: 54,
  seoTitle: 'Himalayan 4-in-1 Wellness Combo | Kashmir Ayurveda',
  seoDescription: 'Curated wellness bundle at ₹2,500.',
  relatedIds: [],
  isFeatured: true,
  isBestSeller: true,
  isNewArrival: true,
  isSpecialOffer: true,
  isActive: true,
  createdAt: '2026-11-30T00:00:00.000Z',
};

function ComboImage({
  src,
  alt,
  fallbackTitle,
  className = '',
}: {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div className="w-full h-full flex items-center justify-center p-6 text-center bg-gradient-to-br from-[#F7F8F5] to-[#E7F0EB]">
        <span className="font-display text-lg font-semibold text-[#164A36]">{fallbackTitle}</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function WellnessCombosSection() {
  const { products, addToCart } = useStore();
  const { lang } = useLanguage();
  const [activeViewIdx, setActiveViewIdx] = useState(0);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const liveComboProduct =
    products.find(
      (p) =>
        p.id === 'prod_shilajit_4in1_wellness_combo' ||
        p.slug === 'himalayan-shilajit-4-in-1-wellness-combo'
    ) || FALLBACK_COMBO_PRODUCT;

  const companionCombos = products.filter(
    (p) =>
      p.id === 'prod_kashmiri_kehwa_immunity_duo' ||
      p.id === 'prod_saffron_ritual_box'
  );

  const activeView = COMBO_GALLERY[activeViewIdx] || COMBO_GALLERY[0];

  const handleAddBundle = () => {
    addToCart(liveComboProduct, liveComboProduct.variants[0]?.label, 1, true);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <section
      id="wellness-combos"
      className="bg-[#F7F8F5] border-y border-[#E2E7E3] py-14 sm:py-16 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D9531E]">
              {lang === 'hi'
                ? 'वेलनेस कॉम्बोज़ · संपूर्ण दैनिक आयुर्वेदिक पैक'
                : 'Wellness Combos · Curated Value Bundles'}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C2420] [text-wrap:balance]">
              {lang === 'hi'
                ? 'कश्मीर आयुर्वेद विशेष वेलनेस कॉम्बो'
                : 'Signature Kashmiri Wellness Combos'}
            </h2>
            <p className="text-sm text-[#4F5E56] max-w-2xl leading-relaxed">
              {lang === 'hi'
                ? 'एक साथ चार शुद्ध हिमालयी उत्पाद — शिलाजीत, केसर, मिक्स ड्राई फ्रूट्स और सी बकथॉर्न जूस ₹2,500 के विशेष कॉम्बो मूल्य पर।'
                : 'Four small-batch Himalayan essentials curated to work together from sunrise to rest — bundled at flat ₹2,500 with pan-India express shipping.'}
            </p>
          </div>

          <Link
            to="/shop?tag=offer"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#164A36] hover:text-[#D9531E] transition-colors whitespace-nowrap shrink-0"
          >
            {lang === 'hi' ? 'सभी कॉम्बो देखें' : 'View All Special Bundles'}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Main Flagship 4-in-1 Combo Split Module */}
        <div className="bg-[#FFFFFF] border border-[#E2E7E3] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-xs">
          {/* Left: Interactive Studio Showcase (7 Cols) */}
          <div className="lg:col-span-7 relative flex flex-col justify-between bg-[#EEF3EF] border-b lg:border-b-0 lg:border-r border-[#E2E7E3]">
            <div className="relative flex-1 min-h-[320px] sm:min-h-[420px] overflow-hidden">
              <ComboImage
                key={activeView.id}
                src={activeView.src}
                alt={activeView.alt}
                fallbackTitle="4-in-1 Kashmiri Wellness Combo"
                className="w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0C261B]/85 via-[#0C261B]/35 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex flex-wrap items-end justify-between gap-4 text-[#FFFFFF]">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#EFA124]">
                    {lang === 'hi'
                      ? 'पाम्पोर · लेह-लद्दाख · पुलवामा'
                      : 'Pampore · Leh-Ladakh · Pulwama'}
                  </p>
                  <p className="font-display text-lg sm:text-xl font-medium mt-0.5">
                    {lang === 'hi'
                      ? 'शिलाजीत + केसर + ड्राई फ्रूट्स + सी बकथॉर्न जूस'
                      : 'Shilajit · Mongra Saffron · Mixed Dry Fruits · Sea Buckthorn Juice'}
                  </p>
                </div>
                <span className="text-xs font-mono text-[#E7EFE9] tabular-nums">
                  4 Full-Size Essentials
                </span>
              </div>
            </div>

            {/* Thumbnail Angle Switcher */}
            <div className="bg-[#FFFFFF] px-4 py-3 border-t border-[#E2E7E3] flex items-center gap-3 overflow-x-auto">
              {COMBO_GALLERY.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveViewIdx(idx)}
                  className={`flex items-center gap-2.5 pr-3 pl-1.5 py-1.5 rounded-lg border text-left transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    idx === activeViewIdx
                      ? 'border-[#164A36] bg-[#F7F8F5] text-[#164A36]'
                      : 'border-[#E2E7E3] bg-[#FFFFFF] text-[#4F5E56] hover:border-[#164A36]/40'
                  }`}
                >
                  <img
                    src={item.src}
                    alt={lang === 'hi' ? item.labelHi : item.labelEn}
                    referrerPolicy="no-referrer"
                    className="w-10 h-8 rounded object-cover shrink-0 bg-[#E7F0EB]"
                  />
                  <span className="text-xs font-semibold">
                    {lang === 'hi' ? item.labelHi : item.labelEn}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Contiguous Bundle Curation & Purchase Module (5 Cols) */}
          <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#4F5E56]">
                <span className="font-semibold text-[#164A36]">
                  {lang === 'hi' ? '4-इन-1 दैनिक रिचुअल पैक' : '4-in-1 Daily Vitality Pack'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">SKU {liveComboProduct.sku}</span>
                <span aria-hidden="true">·</span>
                <span>{lang === 'hi' ? 'NABL लैब प्रमाणित' : 'NABL Lab-Tested'}</span>
              </div>

              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C2420] leading-tight [text-wrap:balance]">
                  {lang === 'hi'
                    ? 'हिमालयी शिलाजीत, केसर, मिक्स ड्राई फ्रूट्स व सी बकथॉर्न कॉम्बो'
                    : 'Himalayan Shilajit, Saffron, Mixed Dry Fruits & Sea Buckthorn Combo'}
                </h3>
                <p className="text-sm text-[#4F5E56] mt-2.5 leading-relaxed">
                  {lang === 'hi'
                    ? 'सुबह की ऊर्जा, इम्यूनिटी और त्वचा के निखार के लिए चार प्रमाणित कश्मीरी उत्पाद — एक आकर्षक वेलनेस बॉक्स में।'
                    : 'A synergistic morning-to-evening Kashmiri routine pairing fulvic-rich Shilajit resin and vitamin-rich Sea Buckthorn juice with Pampore saffron and orchard dry fruits.'}
                </p>
              </div>

              {/* Clean Hairline-Separated Bundle Checklist */}
              <div className="border-t border-[#E2E7E3] pt-4 space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E8078]">
                  {lang === 'hi' ? 'इस बॉक्स में शामिल 4 उत्पाद' : 'Included Inside This Box'}
                </p>
                <ul className="divide-y divide-[#F2F5F2] text-sm">
                  {INCLUDED_ITEMS.map((item) => (
                    <li key={item.id} className="py-2 flex items-center justify-between gap-3">
                      <span className="font-medium text-[#1C2420] truncate">
                        {lang === 'hi' ? item.titleHi : item.titleEn}
                      </span>
                      <span className="text-xs font-mono text-[#4F5E56] tabular-nums whitespace-nowrap shrink-0">
                        {item.quantity}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Pricing & Checkout Action */}
            <div className="pt-5 border-t border-[#E2E7E3] space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-3xl sm:text-4xl font-semibold text-[#1C2420] tabular-nums">
                    {formatINR(liveComboProduct.sellingPrice)}
                  </span>
                  <span className="text-base text-[#6E8078] line-through tabular-nums">
                    {formatINR(liveComboProduct.mrp)}
                  </span>
                </div>
                <span className="text-xs font-semibold text-[#164A36] tabular-nums">
                  {lang === 'hi'
                    ? `₹${(liveComboProduct.mrp - liveComboProduct.sellingPrice).toLocaleString('en-IN')} की बचत · ${liveComboProduct.discountPercent}% छूट`
                    : `Save ${formatINR(liveComboProduct.mrp - liveComboProduct.sellingPrice)} (${liveComboProduct.discountPercent}% off)`}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleAddBundle}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-lg bg-[#D9531E] text-[#FFFFFF] text-sm font-semibold hover:bg-[#C04415] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="w-4 h-4" />
                      {lang === 'hi' ? 'बैग में जोड़ा गया' : 'Added to Bag'}
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      {lang === 'hi'
                        ? `कॉम्बो खरीदें — ${formatINR(liveComboProduct.sellingPrice)}`
                        : `Add Combo to Bag — ${formatINR(liveComboProduct.sellingPrice)}`}
                    </>
                  )}
                </button>
                <Link
                  to={`/product/${liveComboProduct.slug}`}
                  className="inline-flex items-center justify-center gap-1.5 py-3.5 px-5 rounded-lg border border-[#164A36]/30 bg-[#FFFFFF] text-[#164A36] text-sm font-semibold hover:bg-[#F7F8F5] transition-colors whitespace-nowrap"
                >
                  {lang === 'hi' ? 'पूरा विवरण' : 'View Details'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#4F5E56]">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#164A36]" />
                  {lang === 'hi' ? 'मुफ़्त एक्सप्रेस शिपिंग' : 'Free Express Pan-India Shipping'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#164A36]" />
                  {lang === 'hi' ? 'कैश ऑन डिलीवरी उपलब्ध' : 'COD & Razorpay Active'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Card Individual Ingredients Breakdown */}
        <div>
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#1C2420]">
              {lang === 'hi'
                ? 'कॉम्बो बॉक्स के सभी 4 प्रीमियम घटक'
                : 'What Goes Inside the ₹2,500 Wellness Combo'}
            </h3>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#4F5E56]">
              <PackageCheck className="w-4 h-4 text-[#164A36]" />
              {lang === 'hi' ? 'ताज़ा छोटा-बैच पैकिंग' : 'Fresh Small-Batch Dispatch'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {INCLUDED_ITEMS.map((item) => (
              <Link
                key={item.id}
                to={item.to}
                className="group bg-[#FFFFFF] border border-[#E2E7E3] rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:border-[#164A36]/40 hover:shadow-md"
              >
                <div className="aspect-[4/3] bg-[#E7F0EB] overflow-hidden border-b border-[#E2E7E3]">
                  <ComboImage
                    src={item.imageUrl}
                    alt={lang === 'hi' ? item.titleHi : item.titleEn}
                    fallbackTitle={item.titleEn}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#164A36]">
                      {lang === 'hi' ? item.originHi : item.originEn}
                    </p>
                    <h4 className="font-display text-lg font-semibold text-[#1C2420] mt-1 group-hover:text-[#164A36] leading-snug">
                      {lang === 'hi' ? item.titleHi : item.titleEn}
                    </h4>
                    <p className="text-xs text-[#4F5E56] mt-1.5 leading-relaxed">
                      {lang === 'hi' ? item.benefitHi : item.benefitEn}
                    </p>
                  </div>
                  <div className="pt-2.5 border-t border-[#F2F5F2] flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-[#1C2420] tabular-nums">
                      {item.quantity}
                    </span>
                    <span className="font-semibold text-[#D9531E] inline-flex items-center gap-1">
                      {lang === 'hi' ? 'देखें' : 'Explore'}
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Companion Ritual Bundles (When Present in Storefront Catalog) */}
        {companionCombos.length > 0 && (
          <div className="pt-6 border-t border-[#E2E7E3]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#6E8078] mb-4">
              {lang === 'hi' ? 'अन्य लोकप्रिय वेलनेस कॉम्बो' : 'More Curated Ritual Combos'}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {companionCombos.map((combo) => (
                <div
                  key={combo.id}
                  className="bg-[#FFFFFF] border border-[#E2E7E3] rounded-2xl p-4 sm:p-5 flex items-center gap-5 hover:border-[#164A36]/40 transition-colors"
                >
                  <Link
                    to={`/product/${combo.slug}`}
                    className="w-28 h-24 rounded-xl overflow-hidden bg-[#F7F8F5] border border-[#E2E7E3] shrink-0"
                  >
                    <ComboImage
                      src={combo.images[0] || ''}
                      alt={combo.name}
                      fallbackTitle={combo.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <p className="text-[11px] font-mono text-[#6E8078] truncate">
                      {combo.weight} · {combo.sku}
                    </p>
                    <Link
                      to={`/product/${combo.slug}`}
                      className="block font-display text-lg font-semibold text-[#1C2420] hover:text-[#164A36] truncate"
                    >
                      {combo.name}
                    </Link>
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex items-baseline gap-2">
                        <span className="text-base font-semibold text-[#1C2420] tabular-nums">
                          {formatINR(combo.sellingPrice)}
                        </span>
                        {combo.mrp > combo.sellingPrice && (
                          <span className="text-xs text-[#6E8078] line-through tabular-nums">
                            {formatINR(combo.mrp)}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(combo, combo.variants[0]?.label, 1, false)}
                        aria-label={`Add ${combo.name} to bag`}
                        title={lang === 'hi' ? 'बैग में जोड़ें' : 'Add to bag'}
                        className="w-10 h-10 rounded-xl bg-[#0F4A42] hover:bg-[#164A36] text-[#FFFFFF] flex items-center justify-center shadow-xs transition-all active:scale-95 cursor-pointer shrink-0"
                      >
                        <Plus className="w-4 h-4 stroke-[2.5]" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
