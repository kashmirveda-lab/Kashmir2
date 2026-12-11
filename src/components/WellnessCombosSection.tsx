import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronLeft, ChevronRight, ShoppingCart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { formatINR } from '../lib/api';
import { ProductCard } from './ProductCard';
import type { Product } from '../types';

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

export function WellnessCombosSection({
  onQuickView,
}: {
  onQuickView?: (product: Product) => void;
}) {
  const { products, addToCart } = useStore();
  const { lang } = useLanguage();
  const [addedFeedback, setAddedFeedback] = useState(false);
  const sliderRef = useRef<HTMLDivElement>(null);

  const liveComboProduct =
    products.find(
      (p) =>
        p.id === 'prod_shilajit_4in1_wellness_combo' ||
        p.slug === 'himalayan-shilajit-4-in-1-wellness-combo'
    ) || FALLBACK_COMBO_PRODUCT;

  const comboProducts = products
    .filter(
      (p) =>
        p.isActive !== false &&
        (p.isSpecialOffer ||
          p.slug.includes('combo') ||
          p.slug.includes('duo') ||
          p.discountPercent >= 15)
    )
    .slice(0, 8);

  const displayComboList =
    comboProducts.length > 0 ? comboProducts : [liveComboProduct];

  const handleAddBundle = () => {
    addToCart(liveComboProduct, liveComboProduct.variants[0]?.label, 1, true);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const scrollCombos = (dir: -1 | 1) => {
    if (!sliderRef.current) return;
    sliderRef.current.scrollBy({
      left: dir * Math.max(260, sliderRef.current.clientWidth * 0.78),
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="wellness-combos"
      className="py-10 sm:py-14 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B90E2E]">
              {lang === 'hi' ? 'सुपर सेवर कॉम्बो डील' : 'BUNDLES & SAVE'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-normal text-[#222222] mt-1">
              {lang === 'hi' ? 'विशेष वेलनेस स्टैक' : 'Featured Stacks'}
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/shop?tag=offer"
              className="px-4 py-1.5 rounded-full border border-[#B90E2E] text-[#B90E2E] text-xs font-semibold hover:bg-[#B90E2E] hover:text-white transition-colors"
            >
              {lang === 'hi' ? 'सभी कॉम्बो देखें' : 'View All Bundles'}
            </Link>
            <button
              type="button"
              onClick={() => scrollCombos(-1)}
              aria-label="Previous combo deals"
              className="w-9 h-9 rounded-full bg-[#FCEEEF] text-[#B90E2E] hover:bg-[#B90E2E] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCombos(1)}
              aria-label="Next combo deals"
              className="w-9 h-9 rounded-full bg-[#FCEEEF] text-[#B90E2E] hover:bg-[#B90E2E] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Horizontal Carousel on Mobile / 4-Column on Desktop */}
        <div
          ref={sliderRef}
          className="grid grid-flow-col auto-cols-[78%] sm:auto-cols-[47%] lg:grid-flow-row lg:grid-cols-4 gap-4 sm:gap-5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {displayComboList.slice(0, 4).map((combo) => (
            <div key={combo.id} className="snap-start">
              <ProductCard product={combo} onQuickView={onQuickView} />
            </div>
          ))}
        </div>

        {/* Signature 4-in-1 Wellness Stack Spotlight */}
        <div className="mt-4 bg-white border border-[#EFE9E0] rounded-[24px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center shadow-[0_6px_22px_-8px_rgba(28,25,23,0.08)]">
          <div className="lg:col-span-6 aspect-[16/10] sm:aspect-[16/9] overflow-hidden bg-[#FCEEEF]">
            <img
              src="/src/assets/images/wellness_combo_box_hero_1796053809566.jpg"
              alt="Kashmir Ayurveda 4-in-1 Wellness Bundle Box"
              loading="lazy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-6 sm:p-10 space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-[#DFF5E6] text-[#1B8A4B] text-[11px] font-semibold uppercase tracking-wider">
              {lang === 'hi' ? '37% तक बचत · 4-इन-1 दैनिक पैक' : 'SAVE UP TO 37% · 4-IN-1 DAILY STACK'}
            </span>
            <h3 className="text-xl sm:text-2xl font-medium text-[#222222] leading-snug">
              {lang === 'hi'
                ? 'शिलाजीत रेज़िन + मोंगरा केसर + ड्राई फ्रूट्स व सी बकथॉर्न जूस'
                : 'Shilajit Resin, Mongra Saffron, Mixed Dry Fruits & Sea Buckthorn'}
            </h3>
            <p className="text-xs sm:text-sm text-[#5E5752] leading-relaxed">
              {lang === 'hi'
                ? 'दैनिक ऊर्जा, सहनशक्ति और त्वचा की देखभाल के लिए 4 पूर्ण-आकार के शुद्ध हिमालयी उत्पाद।'
                : 'Four full-size authentic Pampore and Ladakh botanicals paired together for morning vitality & evening glow.'}
            </p>
            <div className="flex flex-wrap items-baseline gap-2.5 tabular-nums">
              <span className="text-xl sm:text-2xl font-bold text-[#222222]">
                {formatINR(liveComboProduct.sellingPrice)}
              </span>
              <span className="text-sm text-[#8C837D] line-through">
                {formatINR(liveComboProduct.mrp)}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#B90E2E] text-white text-[11px] font-semibold">
                {liveComboProduct.discountPercent}% OFF
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={handleAddBundle}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#B90E2E] text-white text-xs font-semibold hover:bg-[#9A0A25] transition-colors cursor-pointer whitespace-nowrap shadow-xs"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    {lang === 'hi' ? 'जोड़ा गया' : 'Added to Cart'}
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-3.5 h-3.5" />
                    {lang === 'hi' ? 'कॉम्बो खरीदें' : 'Add Stack to Cart'}
                  </>
                )}
              </button>
              <Link
                to={`/product/${liveComboProduct.slug}`}
                className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full border border-[#222222] text-xs font-semibold text-[#222222] hover:bg-[#FAF6F0] transition-colors"
              >
                {lang === 'hi' ? 'विवरण देखें' : 'View Stack Details'}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
