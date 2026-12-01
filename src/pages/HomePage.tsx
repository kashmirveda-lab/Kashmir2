import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Leaf,
  MessageCircle,
  Star,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { buildWhatsAppLink } from '../lib/api';
import { ProductCard } from '../components/ProductCard';
import { Artisans } from '../components/Artisans';
import { ValleyVideoGallery } from '../components/ValleyVideoGallery';
import { IndiaDeliveryMap } from '../components/IndiaDeliveryMap';
import { WellnessCombosSection } from '../components/WellnessCombosSection';

interface EditorialConcern {
  id: string;
  concern: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  to: string;
  imageUrl: string;
}

const WELLNESS_CONCERNS: EditorialConcern[] = [
  {
    id: 'vitality',
    concern: 'Strength & Stamina',
    title: 'Daily Vitality & Endurance',
    subtitle: 'Sun-purified Himalayan Shilajit resin (>72% fulvic acid) & wild roots.',
    ctaLabel: 'Shop Shilajit',
    to: '/category/himalayan-shilajit',
    imageUrl: '/src/assets/images/concern_vitality_shilajit_1795108849060.jpg',
  },
  {
    id: 'radiance',
    concern: 'Skin & Glow Rituals',
    title: 'Saffron Radiance & Oils',
    subtitle: 'GI-tagged Mongra saffron & wood-pressed Badam Rogan facial elixirs.',
    ctaLabel: 'Explore Oils & Saffron',
    to: '/category/natural-oils',
    imageUrl: '/src/assets/images/concern_radiance_saffron_1795108849306.jpg',
  },
  {
    id: 'immunity',
    concern: 'Immunity & Leh-Ladakh',
    title: 'Ladakh Sea Buckthorn Berries',
    subtitle: 'Wild sun-dried Leh berries & cold-pressed Omega-7 elixirs.',
    ctaLabel: 'Shop Sea Buckthorn',
    to: '/category/sea-buckthorn',
    imageUrl: '/src/assets/images/real_ladakh_seabuckthorn_1795109970332.jpg',
  },
  {
    id: 'calm',
    concern: 'Calm Mind & Digestion',
    title: 'Evening Kahwa & Herbs',
    subtitle: 'Spiced Pampore saffron green tea, chamomile & restorative adaptogens.',
    ctaLabel: 'Browse Infusions',
    to: '/category/kashmiri-kahwa',
    imageUrl: '/src/assets/images/concern_calm_kahwa_1795108849354.jpg',
  },
];

function SafeEditorialImage({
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
      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#F2EFE9]">
        <span className="font-display text-lg font-medium text-[#1C1E1B]">{fallbackTitle}</span>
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

export function HomePage() {
  const { settings, categories, banners, products, reviews, videos, loadingStore } = useStore();
  const { lang, ui, tCategory } = useLanguage();
  const [activeShelf, setActiveShelf] = useState<'bestseller' | 'featured' | 'new' | 'offer'>(
    'bestseller'
  );
  const [discoveryMode, setDiscoveryMode] = useState<'concern' | 'category'>('concern');
  const [heroIdx, setHeroIdx] = useState(0);

  const localizedCategories = categories.map(tCategory);
  const heroBanners = banners.filter((b) => b.placement === 'hero' && b.isActive);
  const rawHeroBanner = heroBanners[0];
  const heroAdminVideos = videos.filter((v) => v.placement === 'hero' && v.isActive);

  const baseCampaigns = [
    {
      id: rawHeroBanner?.id || 'heritage',
      eyebrow:
        lang === 'hi'
          ? 'शुद्ध हिमालयी आयुर्वेद · NABL लैब-परीक्षित'
          : settings.heroEyebrow || 'Himalayan Apothecary · NABL Lab-Tested',
      title:
        lang === 'hi'
          ? 'दैनिक ऊर्जा और संतुलन के लिए शुद्ध हिमालयी आयुर्वेद'
          : rawHeroBanner?.title || 'Pure Himalayan Formulations for Daily Vitality',
      subtitle:
        lang === 'hi'
          ? 'पाम्पोर से GI-टैग ग्रेड-A1 मोंगरा केसर, शुगर-फ्री कश्मीरी कहवा, सूर्य-शुद्ध शिलाजीत और कच्चा व्हाइट सुलई शहद।'
          : rawHeroBanner?.subtitle ||
            'Small-batch Kashmiri Mongra Saffron, Sun-Purified Shilajit Resin, Sugar-Free Kehwa, and Raw Forest Honey sourced from Pampore.',
      ctaText: lang === 'hi' ? 'संग्रह देखें' : rawHeroBanner?.ctaText || 'Shop Formulations',
      ctaLink: rawHeroBanner?.ctaLink || '/shop',
      secondaryText: ui.home.shopBestSellers,
      secondaryLink: '/shop?tag=bestseller',
      imageUrl: rawHeroBanner?.imageUrl || '/src/assets/images/kashmir_snow_mountains_1795109569476.jpg',
      videoUrl: rawHeroBanner?.videoUrl || heroAdminVideos[0]?.videoUrl || '',
    },
    {
      id: 'kehwa',
      eyebrow:
        lang === 'hi'
          ? 'शून्य अतिरिक्त चीनी · पाम्पोर केसर व इलायची'
          : 'Zero Added Sugar · Pampore Saffron & Spices',
      title:
        lang === 'hi'
          ? 'रॉयल कश्मीरी कहवा चाय (शुगर-फ्री)'
          : 'Sugar-Free Kashmiri Kehwa for Calm & Digestion',
      subtitle:
        lang === 'hi'
          ? 'हरी चाय, शुद्ध केसर, दालचीनी, लौंग और कश्मीरी बादाम का पारंपरिक मिश्रण।'
          : 'Traditional green tea leaves steeped with Mongra saffron, cardamom, cinnamon, and crushed Kashmiri almonds.',
      ctaText: lang === 'hi' ? 'कहवा चाय खरीदें' : 'Shop Kashmiri Kehwa',
      ctaLink: '/product/kashmir-ayurveda-kashmiri-kehwa-tea-sugar-free-100g',
      secondaryText: lang === 'hi' ? 'सभी इन्फ्यूजन' : 'Explore Infusions',
      secondaryLink: '/category/kashmiri-kahwa',
      imageUrl: '/src/assets/images/kahwa_spices_real_1796051070292.jpg',
      videoUrl: '',
    },
    {
      id: 'combo',
      eyebrow:
        lang === 'hi'
          ? 'विशेष वेलनेस कॉम्बो · ₹2,500'
          : 'Curated Wellness Bundle · ₹2,500',
      title:
        lang === 'hi'
          ? '4-इन-1 हिमालयी शिलाजीत वेलनेस कॉम्बो'
          : '4-in-1 Himalayan Wellness Pack @ ₹2,500',
      subtitle:
        lang === 'hi'
          ? 'शुद्ध शिलाजीत रेज़िन + मोंगरा केसर + मिक्स ड्राई फ्रूट्स + लद्दाख सी बकथॉर्न जूस एक साथ।'
          : 'Pure Shilajit Resin, Mongra Saffron, Kashmiri Mixed Dry Fruits, and cold-pressed Sea Buckthorn Juice in one daily box.',
      ctaText: lang === 'hi' ? 'कॉम्बो खरीदें' : 'Shop 4-in-1 Combo',
      ctaLink: '/product/himalayan-shilajit-4-in-1-wellness-combo',
      secondaryText: lang === 'hi' ? 'विशेष ऑफ़र' : 'Explore Offers',
      secondaryLink: '/shop?tag=offer',
      imageUrl: '/src/assets/images/wellness_combo_box_hero_1796053809566.jpg',
      videoUrl: '',
    },
  ];

  const extraHeroSlides = [
    ...heroBanners.slice(1).map((b) => ({
      id: b.id,
      eyebrow: settings.heroEyebrow || 'Direct From Gundbal, Pampore',
      title: b.title,
      subtitle: b.subtitle,
      ctaText: b.ctaText || 'Shop Now',
      ctaLink: b.ctaLink || '/shop',
      secondaryText: ui.home.shopBestSellers,
      secondaryLink: '/shop?tag=bestseller',
      imageUrl: b.imageUrl,
      videoUrl: b.videoUrl || '',
    })),
    ...heroAdminVideos.slice(rawHeroBanner?.videoUrl ? 0 : 1).map((v) => ({
      id: v.id,
      eyebrow: v.region || 'Kashmir Ayurveda Harvest Reel',
      title: v.title,
      subtitle: v.caption || 'Small-batch Himalayan formulations harvested at peak potency.',
      ctaText: v.productLabel || 'Shop Formulation',
      ctaLink: v.productLink || '/shop',
      secondaryText: ui.home.shopBestSellers,
      secondaryLink: '/shop',
      imageUrl: v.posterUrl || '/src/assets/images/kashmir_snow_mountains_1795109569476.jpg',
      videoUrl: v.videoUrl,
    })),
  ];

  const heroCampaigns = [...baseCampaigns, ...extraHeroSlides];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroCampaigns.length);
    }, 7500);
    return () => window.clearInterval(timer);
  }, [heroCampaigns.length]);

  const activeHero = heroCampaigns[heroIdx] || heroCampaigns[0];

  const localizedConcerns = WELLNESS_CONCERNS.map((c) => {
    const t = ui.home.concerns.find((x) => x.id === c.id);
    return t ? { ...c, ...t } : c;
  });

  const shelfProducts = products
    .filter((p) => {
      if (activeShelf === 'bestseller') return p.isBestSeller;
      if (activeShelf === 'featured') return p.isFeatured;
      if (activeShelf === 'new') return p.isNewArrival;
      return p.isSpecialOffer;
    })
    .slice(0, 6);

  return (
    <div className="bg-[#FAF9F6] text-[#1C1E1B]">
      {/* 1. Minimalist Full-Height Hero */}
      <section className="relative w-full min-h-[calc(100dvh-108px)] flex items-end lg:items-center overflow-hidden bg-[#1C2521] text-[#FAF9F6]">
        <div className="absolute inset-0">
          {activeHero.videoUrl ? (
            <video
              key={activeHero.videoUrl}
              src={activeHero.videoUrl}
              poster={activeHero.imageUrl}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <SafeEditorialImage
              key={activeHero.id}
              src={activeHero.imageUrl}
              alt={activeHero.title}
              fallbackTitle={settings.brandName}
              className="w-full h-full object-cover object-center"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#141715]/84 via-[#141715]/48 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#141715]/75 via-transparent to-transparent"
          />
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 sm:py-24 flex flex-col justify-between min-h-[calc(100dvh-108px)]">
          <div className="my-auto max-w-2xl space-y-6">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#DFC69E]">
              {activeHero.eyebrow}
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-medium text-[#FAF9F6] leading-[1.08] tracking-[-0.025em] [text-wrap:balance]">
              {activeHero.title}
            </h1>

            <p className="text-base sm:text-lg text-[#FAF9F6]/85 leading-relaxed max-w-xl">
              {activeHero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-6 pt-3">
              <Link
                to={activeHero.ctaLink}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#FAF9F6] text-[#1C1E1B] text-sm font-medium hover:bg-[#E6E2DA] transition-colors whitespace-nowrap"
              >
                {activeHero.ctaText}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to={activeHero.secondaryLink}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#FAF9F6] underline decoration-[#FAF9F6]/40 underline-offset-4 hover:decoration-[#FAF9F6] transition-colors whitespace-nowrap"
              >
                {activeHero.secondaryText}
              </Link>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#FAF9F6]/75">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#FAF9F6] tabular-nums">
                <Star className="w-3.5 h-3.5 fill-[#DFC69E] text-[#DFC69E]" />
                {ui.home.heroRating}
              </span>
              <span aria-hidden="true">·</span>
              <span>{ui.home.heroLabTested}</span>
              <span aria-hidden="true">·</span>
              <span>{ui.home.heroFreeShipping}</span>
            </div>
          </div>

          {/* Minimal Carousel Controls */}
          <div className="pt-8 flex items-center justify-between gap-4 border-t border-white/15">
            <div className="flex items-center gap-2">
              {heroCampaigns.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setHeroIdx(idx)}
                  aria-label={c.title}
                  className={`h-1 rounded-full transition-all cursor-pointer ${
                    idx === heroIdx ? 'w-9 bg-[#FAF9F6]' : 'w-2.5 bg-white/35 hover:bg-white/65'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setHeroIdx((prev) => (prev - 1 + heroCampaigns.length) % heroCampaigns.length)
                }
                aria-label="Previous campaign"
                className="w-9 h-9 rounded-lg border border-white/25 bg-black/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/15 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setHeroIdx((prev) => (prev + 1) % heroCampaigns.length)}
                aria-label="Next campaign"
                className="w-9 h-9 rounded-lg border border-white/25 bg-black/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/15 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Quiet 4-Pillar Trust Strip */}
      <section className="bg-[#FFFFFF] border-b border-[#E6E2DA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg border border-[#E6E2DA] bg-[#FAF9F6] text-[#243D32] flex items-center justify-center shrink-0">
              <FlaskConical className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#1C1E1B]">
                {ui.home.pillars[0].title}
              </h2>
              <p className="text-xs text-[#5E5D57] mt-1.5 leading-relaxed">
                {ui.home.pillars[0].desc}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg border border-[#E6E2DA] bg-[#FAF9F6] text-[#243D32] flex items-center justify-center shrink-0">
              <Leaf className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#1C1E1B]">
                {ui.home.pillars[1].title}
              </h2>
              <p className="text-xs text-[#5E5D57] mt-1.5 leading-relaxed">
                {ui.home.pillars[1].desc}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg border border-[#E6E2DA] bg-[#FAF9F6] text-[#8F6B43] flex items-center justify-center shrink-0">
              <Award className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#1C1E1B]">
                {ui.home.pillars[2].title}
              </h2>
              <p className="text-xs text-[#5E5D57] mt-1.5 leading-relaxed">
                {ui.home.pillars[2].desc}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg border border-[#E6E2DA] bg-[#FAF9F6] text-[#243D32] flex items-center justify-center shrink-0">
              <Truck className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#1C1E1B]">
                {ui.home.pillars[3].title}
              </h2>
              <p className="text-xs text-[#5E5D57] mt-1.5 leading-relaxed">
                {ui.home.pillars[3].desc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Curated Formulations Product Shelf */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#8F6B43]">
              {ui.home.harvestKicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1E1B] mt-2">
              {ui.home.harvestHeading}
            </h2>
          </div>

          <div className="inline-flex flex-wrap items-center gap-5 border-b border-[#E6E2DA]">
            {[
              { id: 'bestseller', label: ui.home.shelfBest },
              { id: 'featured', label: ui.home.shelfFeatured },
              { id: 'new', label: ui.home.shelfNew },
              { id: 'offer', label: ui.home.shelfOffer },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() =>
                  setActiveShelf(tab.id as 'bestseller' | 'featured' | 'new' | 'offer')
                }
                className={`pb-3 -mb-px text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  activeShelf === tab.id
                    ? 'border-[#1C1E1B] text-[#1C1E1B]'
                    : 'border-transparent text-[#5E5D57] hover:text-[#1C1E1B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loadingStore ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 rounded-xl bg-[#F2EFE9] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {shelfProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        <div className="mt-12 flex justify-center">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#E6E2DA] text-[#1C1E1B] bg-[#FFFFFF] text-xs font-medium uppercase tracking-[0.12em] hover:border-[#243D32] hover:bg-[#243D32] hover:text-[#FAF9F6] transition-colors"
          >
            {ui.home.exploreComplete} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 4. Curated Wellness Combos Showcase (₹2,500 4-in-1 Bundle) */}
      <WellnessCombosSection />

      {/* 5. Organized Collection & Ritual Explorer */}
      <section
        id="shop-by-concern"
        className="bg-[#FFFFFF] border-b border-[#E6E2DA] py-20 sm:py-24 scroll-mt-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#8F6B43]">
                {lang === 'hi' ? 'लक्षित आयुर्वेदिक समाधान' : 'Targeted Ayurvedic Solutions'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1E1B] mt-2">
                {discoveryMode === 'concern' ? ui.home.byConcernHeading : ui.home.byCategoryHeading}
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 p-1 bg-[#FAF9F6] rounded-lg border border-[#E6E2DA]">
              <button
                type="button"
                onClick={() => setDiscoveryMode('concern')}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  discoveryMode === 'concern'
                    ? 'bg-[#243D32] text-[#FAF9F6]'
                    : 'text-[#5E5D57] hover:text-[#1C1E1B]'
                }`}
              >
                {ui.home.byConcernBtn}
              </button>
              <button
                type="button"
                onClick={() => setDiscoveryMode('category')}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  discoveryMode === 'category'
                    ? 'bg-[#243D32] text-[#FAF9F6]'
                    : 'text-[#5E5D57] hover:text-[#1C1E1B]'
                }`}
              >
                {ui.home.allCategoriesBtn} ({localizedCategories.length})
              </button>
            </div>
          </div>

          {discoveryMode === 'concern' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {localizedConcerns.map((item) => (
                <Link
                  key={item.id}
                  to={item.to}
                  className="group bg-[#FAF9F6] border border-[#E6E2DA] rounded-xl overflow-hidden flex flex-col transition-colors duration-300 hover:border-[#C5BFB4]"
                >
                  <div className="aspect-[4/3] bg-[#F2EFE9] overflow-hidden border-b border-[#E6E2DA]">
                    <SafeEditorialImage
                      src={item.imageUrl}
                      alt={item.title}
                      fallbackTitle={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1 justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8F6B43]">
                        {item.concern}
                      </p>
                      <h3 className="font-display text-lg font-medium text-[#1C1E1B] mt-1.5 group-hover:text-[#243D32]">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#5E5D57] mt-2 leading-relaxed">
                        {item.subtitle}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#243D32] pt-3 border-t border-[#E6E2DA]">
                      {item.ctaLabel}
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {localizedCategories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  className="group bg-[#FAF9F6] border border-[#E6E2DA] rounded-xl overflow-hidden hover:border-[#C5BFB4] transition-colors"
                >
                  <div className="aspect-[4/3] bg-[#F2EFE9] overflow-hidden border-b border-[#E6E2DA]">
                    <SafeEditorialImage
                      src={cat.imageUrl}
                      alt={cat.name}
                      fallbackTitle={cat.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-base font-medium text-[#1C1E1B] group-hover:text-[#243D32]">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#8A877F] mt-1 tabular-nums">
                      {cat.productCount ?? 0} {ui.home.formulationsUnit}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Pampore Provenance & Purity Standards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="relative rounded-xl overflow-hidden border border-[#E6E2DA] min-h-[300px] bg-[#F2EFE9]">
              <SafeEditorialImage
                src={settings.storyImageUrl}
                alt="Saffron crocus harvest in Pampore, Kashmir"
                fallbackTitle="Pampore Valley Harvest"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#161916]/85 to-transparent text-[#FAF9F6]">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#DFC69E] font-medium">
                  {ui.home.pamporeLabel}
                </p>
                <p className="font-display text-lg font-medium mt-0.5">{ui.home.pamporeTitle}</p>
              </div>
            </div>
            <div className="relative rounded-xl overflow-hidden border border-[#E6E2DA] min-h-[300px] bg-[#F2EFE9]">
              <SafeEditorialImage
                src="/src/assets/images/real_ladakh_seabuckthorn_1795109970332.jpg"
                alt="Wild Sea Buckthorn and Himalayan highlands in Leh-Ladakh"
                fallbackTitle="Leh-Ladakh Highlands"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#161916]/85 to-transparent text-[#FAF9F6]">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#DFC69E] font-medium">
                  {ui.home.ladakhLabel}
                </p>
                <p className="font-display text-lg font-medium mt-0.5">{ui.home.ladakhTitle}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#8F6B43]">
                {ui.home.provenanceKicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1E1B] mt-2 [text-wrap:balance]">
                {lang === 'hi'
                  ? 'पाम्पोर की करेवा पहाड़ियों से जुड़ा शुद्ध सफर'
                  : settings.storyTitle}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#5E5D57] leading-relaxed">
                {lang === 'hi'
                  ? 'गुंदबल, पाम्पोर में जन्मे कश्मीर आयुर्वेद की साझेदारी पीढ़ी-दर-पीढ़ी केसर उत्पादकों, जंगली शहद संग्रहकर्ताओं और आयुर्वेदिक वैद्यों से जुड़ी है। हर जार कोल्ड-प्रोसेस्ड व लैब-परीक्षित है।'
                  : settings.storyBody}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {(lang === 'hi'
                ? [
                    {
                      title: 'GI-टैग पाम्पोर प्रामाणिकता',
                      detail: 'गुंदबल के किसानों से सीधी फसल साझेदारी और हर जार पर ट्रेस करने योग्य बैच कोड।',
                    },
                    {
                      title: 'NABL लैब व शुद्धता प्रमाणित',
                      detail: 'ISO-3632 केसर, NMR शहद शुद्धता और भारी-धातु परीक्षित शिलाजीत।',
                    },
                    {
                      title: 'छोटे बैच की कोल्ड प्रोसेसिंग',
                      detail: 'लकड़ी के कोल्हू के तेल और बिना गर्म किया कच्चा शहद।',
                    },
                    {
                      title: 'पूरे भारत में बीमित डिस्पैच',
                      detail: 'कश्मीर से 24 घंटे में सुरक्षित कांच की पैकेजिंग में रवानगी।',
                    },
                  ]
                : settings.whyChooseItems
              ).map((item) => (
                <div key={item.title} className="bg-[#FFFFFF] p-4 rounded-xl border border-[#E6E2DA]">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#243D32] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-medium text-[#1C1E1B]">{item.title}</h3>
                      <p className="text-xs text-[#5E5D57] mt-1 leading-relaxed">{item.detail}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Verified Customer Testimonials */}
      <section className="bg-[#F2EFE9] border-y border-[#E6E2DA] py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#8F6B43]">
                {ui.home.patronsKicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1E1B] mt-2">
                {ui.home.patronsHeading}
              </h2>
            </div>
            <p className="text-xs text-[#5E5D57] tabular-nums">
              {ui.home.patronsRatingPrefix}{' '}
              <span className="font-semibold text-[#1C1E1B]">4.9 / 5</span>{' '}
              {ui.home.patronsRatingSuffix}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {reviews.slice(0, 3).map((rev) => (
              <div
                key={rev.id}
                className="p-7 rounded-xl bg-[#FFFFFF] border border-[#E6E2DA] flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#8F6B43] mb-4">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-[#8F6B43]" />
                    ))}
                  </div>
                  <h3 className="font-display text-lg font-medium text-[#1C1E1B]">
                    {rev.title}
                  </h3>
                  <p className="text-sm text-[#5E5D57] mt-2.5 leading-relaxed">{rev.comment}</p>
                </div>
                <div className="pt-4 border-t border-[#F2EFE9] text-xs text-[#8A877F]">
                  <span className="font-medium text-[#1C1E1B]">{rev.customerName}</span>
                  {rev.productName ? ` · ${rev.productName}` : ''}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Artisans, Field Stories, Pan-India Dispatch & Quiet Consultation */}
      <section className="bg-[#FFFFFF] py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
          <Artisans />

          <div className="pt-16 border-t border-[#E6E2DA]">
            <ValleyVideoGallery />
          </div>

          <div className="pt-16 border-t border-[#E6E2DA]">
            <IndiaDeliveryMap />
          </div>

          {/* Quiet Herbal Guidance Card */}
          <div className="bg-[#FAF9F6] border border-[#E6E2DA] rounded-xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#8F6B43]">
                {lang === 'hi' ? 'निःशुल्क आयुर्वेदिक परामर्श' : 'Ayurvedic Guidance'}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#1C1E1B]">
                {lang === 'hi'
                  ? 'अपनी दिनचर्या के लिए सही मात्रा और उत्पाद चुनें'
                  : 'Need help selecting the right formulation for your routine?'}
              </h3>
              <p className="text-sm text-[#5E5D57] leading-relaxed">
                {lang === 'hi'
                  ? 'केसर, शिलाजीत, कहवा या शहद की सही खुराक और संयोजन के लिए पाम्पोर में हमारी हर्बल टीम से सीधे बात करें।'
                  : 'Connect with our Pampore botanical specialists for dosage schedules, daily pairing tips, and lab batch reports.'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={buildWhatsAppLink(
                  settings.whatsappNumber,
                  'Namaste Kashmir Ayurveda! Please guide me on the best formulation and dosage for my routine.'
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#243D32] text-[#FAF9F6] text-sm font-medium hover:bg-[#182922] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                {lang === 'hi' ? 'व्हाट्सएप सलाह' : 'Consult on WhatsApp'}
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#FFFFFF] border border-[#E6E2DA] text-[#1C1E1B] text-sm font-medium hover:border-[#C5BFB4] transition-colors whitespace-nowrap"
              >
                {lang === 'hi' ? 'संदेश भेजें' : 'Ask Our Team'}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
