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
import { HomeSeoMeta } from '../components/SeoMetaManager';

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
  eager = false,
}: {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#EEF4F3]">
        <span className="font-display text-lg font-semibold text-[#0F172A]">{fallbackTitle}</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function HomePage() {
  const { settings, categories, banners, products, reviews, videos, loadingStore } = useStore();
  const { lang, ui, tCategory, tProduct } = useLanguage();
  const [activeShelf, setActiveShelf] = useState<'bestseller' | 'featured' | 'new' | 'offer'>(
    'bestseller'
  );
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
          ? 'वैद्य-प्रमाणित निवारक आयुर्वेद · NABL लैब-परीक्षित'
          : settings.heroEyebrow || 'Vaidya-Curated Preventive Ayurveda · NABL Lab-Tested',
      title:
        lang === 'hi'
          ? 'दैनिक ऊर्जा और संतुलन के लिए शुद्ध हिमालयी आयुर्वेद'
          : rawHeroBanner?.title || 'Pure Himalayan Formulations, Curated by Vaidyas',
      subtitle:
        lang === 'hi'
          ? 'पाम्पोर से GI-टैग ग्रेड-A1 मोंगरा केसर, शुगर-फ्री कश्मीरी कहवा, सूर्य-शुद्ध शिलाजीत और कच्चा व्हाइट सुलई शहद।'
          : rawHeroBanner?.subtitle ||
            'Small-batch Kashmiri Mongra Saffron, Sun-Purified Shilajit Resin, Sugar-Free Kehwa, and Raw Forest Honey sourced directly from Pampore.',
      ctaText: lang === 'hi' ? 'संग्रह देखें' : rawHeroBanner?.ctaText || 'Shop Formulations',
      ctaLink: rawHeroBanner?.ctaLink || '/shop',
      secondaryText: lang === 'hi' ? '₹2,500 वेलनेस कॉम्बो' : 'Shop ₹2,500 Wellness Combo',
      secondaryLink: '/product/himalayan-shilajit-4-in-1-wellness-combo',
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
    <div className="bg-[#F6F8F9] text-[#0F172A]">
      <HomeSeoMeta products={products} />
      {/* 1. Clinical-Botanical Hero Banner */}
      <section className="relative w-full min-h-[430px] sm:min-h-[500px] lg:min-h-[580px] flex items-end lg:items-center overflow-hidden bg-[#002B36] text-white">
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
              eager
              className="w-full h-full object-cover object-center"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#002B36]/92 via-[#003B46]/65 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#002B36]/80 via-transparent to-transparent"
          />
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10 sm:py-20 flex flex-col justify-between min-h-[430px] sm:min-h-[500px] lg:min-h-[580px]">
          <div className="my-auto max-w-2xl space-y-4 sm:space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7DD3C0]">
              {activeHero.eyebrow}
            </p>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-bold text-white leading-[1.08] tracking-[-0.025em] [text-wrap:balance]">
              {activeHero.title}
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-white/85 leading-relaxed max-w-xl">
              {activeHero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4 sm:gap-5 pt-2">
              <Link
                to={activeHero.ctaLink}
                className="inline-flex items-center gap-2 min-h-[44px] px-7 py-3 rounded-lg bg-[#00796B] text-white text-sm font-semibold hover:bg-[#005B4F] transition-colors whitespace-nowrap shadow-md"
              >
                {activeHero.ctaText}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to={activeHero.secondaryLink}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-white underline decoration-white/45 underline-offset-4 hover:decoration-white transition-colors whitespace-nowrap"
              >
                {activeHero.secondaryText}
              </Link>
            </div>

            <div className="pt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/80">
              <span className="inline-flex items-center gap-1.5 font-semibold text-white tabular-nums">
                <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                {ui.home.heroRating}
              </span>
              <span aria-hidden="true">·</span>
              <span>{ui.home.heroLabTested}</span>
              <span aria-hidden="true">·</span>
              <span>{ui.home.heroFreeShipping}</span>
            </div>
          </div>

          {/* Carousel Controls */}
          <div className="pt-6 flex items-center justify-between gap-4 border-t border-white/15">
            <div className="flex items-center gap-2">
              {heroCampaigns.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setHeroIdx(idx)}
                  aria-label={c.title}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === heroIdx ? 'w-9 bg-[#F6F8F9]' : 'w-2.5 bg-white/35 hover:bg-white/65'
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
                className="w-9 h-9 rounded-lg border border-white/25 bg-black/25 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/15 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setHeroIdx((prev) => (prev + 1) % heroCampaigns.length)}
                aria-label="Next campaign"
                className="w-9 h-9 rounded-lg border border-white/25 bg-black/25 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/15 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Clinical Authority & Trust Strip */}
      <section className="bg-white border-b border-[#DCE5E8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg border border-[#B2DFDB] bg-[#E6F4F1] text-[#00796B] flex items-center justify-center shrink-0">
              <FlaskConical className="w-4 h-4 stroke-[2]" />
            </div>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.08em] text-[#0F172A]">
                {ui.home.pillars[0].title}
              </h2>
              <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                {ui.home.pillars[0].desc}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg border border-[#B2DFDB] bg-[#E6F4F1] text-[#00796B] flex items-center justify-center shrink-0">
              <Leaf className="w-4 h-4 stroke-[2]" />
            </div>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.08em] text-[#0F172A]">
                {ui.home.pillars[1].title}
              </h2>
              <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                {ui.home.pillars[1].desc}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg border border-[#B2DFDB] bg-[#E6F4F1] text-[#00796B] flex items-center justify-center shrink-0">
              <Award className="w-4 h-4 stroke-[2]" />
            </div>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.08em] text-[#0F172A]">
                {ui.home.pillars[2].title}
              </h2>
              <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                {ui.home.pillars[2].desc}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg border border-[#B2DFDB] bg-[#E6F4F1] text-[#00796B] flex items-center justify-center shrink-0">
              <Truck className="w-4 h-4 stroke-[2]" />
            </div>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-[0.08em] text-[#0F172A]">
                {ui.home.pillars[3].title}
              </h2>
              <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                {ui.home.pillars[3].desc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Cureka-Style Visual Shop By Category Grid */}
      <section className="bg-[#F6F8F9] border-b border-[#DCE5E8] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00796B]">
                {lang === 'hi' ? 'श्रेणी के अनुसार चुनें' : 'Clinical & Heritage Storefront'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] mt-1">
                {ui.home.byCategoryHeading}
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#00796B] hover:underline whitespace-nowrap"
            >
              {lang === 'hi' ? 'सभी श्रेणियाँ देखें' : 'View All Categories'}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {localizedCategories.slice(0, 8).map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="group bg-white border border-[#DCE5E8] rounded-xl p-2.5 flex flex-col items-center text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-[#00796B] hover:shadow-md"
              >
                <div className="w-full aspect-square rounded-lg bg-[#F8FAFC] overflow-hidden border border-[#DCE5E8] mb-2.5">
                  <SafeEditorialImage
                    src={cat.imageUrl}
                    alt={cat.name}
                    fallbackTitle={cat.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                  />
                </div>
                <h3 className="font-display text-xs font-semibold text-[#0F172A] group-hover:text-[#00796B] line-clamp-2 leading-snug">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-[#64748B] mt-0.5 tabular-nums">
                  {cat.productCount ?? 0} {ui.home.formulationsUnit}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Curated Formulations & Bestsellers Product Shelf */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00796B]">
              {ui.home.harvestKicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] mt-1.5">
              {ui.home.harvestHeading}
            </h2>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white rounded-lg border border-[#DCE5E8]">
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
                className={`px-3.5 py-2 text-xs sm:text-[13px] font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  activeShelf === tab.id
                    ? 'bg-[#00796B] text-white'
                    : 'text-[#475569] hover:text-[#00796B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loadingStore ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 rounded-xl bg-[#EEF4F3] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
            {shelfProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        <div className="mt-10 flex justify-center">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-lg border border-[#00796B] text-[#00796B] bg-white text-xs sm:text-sm font-semibold hover:bg-[#00796B] hover:text-white transition-colors"
          >
            {ui.home.exploreComplete} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 5. Curated Wellness Combos Showcase (₹2,500 4-in-1 Bundle) */}
      <WellnessCombosSection />

      {/* 6. Shop By Health Concern */}
      <section
        id="shop-by-concern"
        className="cv-auto bg-white border-b border-[#DCE5E8] py-16 sm:py-20 scroll-mt-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00796B]">
                {lang === 'hi' ? 'लक्षित आयुर्वेदिक समाधान' : 'Targeted Preventive Care'}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] mt-1.5">
                {ui.home.byConcernHeading}
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#00796B] hover:underline whitespace-nowrap"
            >
              {lang === 'hi' ? 'सभी समाधान देखें' : 'Browse All Formulations'}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {localizedConcerns.map((item) => (
              <Link
                key={item.id}
                to={item.to}
                className="group bg-[#F6F8F9] border border-[#DCE5E8] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:border-[#CBD5E1] hover:shadow-md"
              >
                <div className="aspect-[4/3] bg-[#EEF4F3] overflow-hidden border-b border-[#DCE5E8]">
                  <SafeEditorialImage
                    src={item.imageUrl}
                    alt={item.title}
                    fallbackTitle={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#00796B]">
                      {item.concern}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#0F172A] mt-1 group-hover:text-[#00796B]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">
                      {item.subtitle}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] pt-3 border-t border-[#DCE5E8]">
                    {item.ctaLabel}
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Pampore Provenance & Purity Standards */}
      <section className="cv-auto max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="relative rounded-xl overflow-hidden border border-[#DCE5E8] min-h-[290px] bg-[#EEF4F3]">
              <SafeEditorialImage
                src={settings.storyImageUrl}
                alt="Saffron crocus harvest in Pampore, Kashmir"
                fallbackTitle="Pampore Valley Harvest"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#002B36]/85 to-transparent text-white">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#7DD3C0] font-semibold">
                  {ui.home.pamporeLabel}
                </p>
                <p className="font-display text-lg font-semibold mt-0.5">{ui.home.pamporeTitle}</p>
              </div>
            </div>
            <div className="relative rounded-xl overflow-hidden border border-[#DCE5E8] min-h-[290px] bg-[#EEF4F3]">
              <SafeEditorialImage
                src="/src/assets/images/real_ladakh_seabuckthorn_1795109970332.jpg"
                alt="Wild Sea Buckthorn and Himalayan highlands in Leh-Ladakh"
                fallbackTitle="Leh-Ladakh Highlands"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#002B36]/85 to-transparent text-white">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#7DD3C0] font-semibold">
                  {ui.home.ladakhLabel}
                </p>
                <p className="font-display text-lg font-semibold mt-0.5">{ui.home.ladakhTitle}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00796B]">
                {ui.home.provenanceKicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] mt-1.5 [text-wrap:balance]">
                {lang === 'hi'
                  ? 'पाम्पोर की करेवा पहाड़ियों से जुड़ा शुद्ध सफर'
                  : settings.storyTitle}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#475569] leading-relaxed">
                {lang === 'hi'
                  ? 'गुंदबल, पाम्पोर में जन्मे कश्मीर आयुर्वेद की साझेदारी पीढ़ी-दर-पीढ़ी केसर उत्पादकों, जंगली शहद संग्रहकर्ताओं और आयुर्वेदिक वैद्यों से जुड़ी है। हर जार कोल्ड-प्रोसेस्ड व लैब-परीक्षित है।'
                  : settings.storyBody}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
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
                <div key={item.title} className="bg-white p-4 rounded-xl border border-[#DCE5E8]">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#00796B] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-semibold text-[#0F172A]">{item.title}</h3>
                      <p className="text-xs text-[#475569] mt-1 leading-relaxed">{item.detail}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Verified Customer Reviews */}
      <section className="cv-auto bg-[#F6F8F9] border-y border-[#DCE5E8] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00796B]">
                {ui.home.patronsKicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] mt-1.5">
                {ui.home.patronsHeading}
              </h2>
            </div>
            <p className="text-xs text-[#475569] tabular-nums">
              {ui.home.patronsRatingPrefix}{' '}
              <span className="font-bold text-[#00796B]">4.9 / 5</span>{' '}
              {ui.home.patronsRatingSuffix}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7">
            {reviews.slice(0, 3).map((rev) => (
              <div
                key={rev.id}
                className="p-6 sm:p-7 rounded-xl bg-white border border-[#DCE5E8] flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#F59E0B] mb-4">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-[#F59E0B]" />
                    ))}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#0F172A]">
                    {rev.title}
                  </h3>
                  <p className="text-sm text-[#475569] mt-2.5 leading-relaxed">{rev.comment}</p>
                </div>
                <div className="pt-4 border-t border-[#EEF4F3] text-xs text-[#64748B]">
                  <span className="font-semibold text-[#0F172A]">{rev.customerName}</span>
                  {rev.productName ? ` · ${rev.productName}` : ''}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Artisans, Watch & Shop Video Reels, Pan-India Network & Clinical Guidance */}
      <section className="cv-auto bg-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <Artisans />

          <div className="pt-10 border-t border-[#DCE5E8]">
            <ValleyVideoGallery />
          </div>

          <div className="pt-10 border-t border-[#DCE5E8]">
            <IndiaDeliveryMap />
          </div>

          {/* Clinical Herbal Guidance Strip */}
          <div className="bg-[#E6F4F1] border border-[#B2DFDB] rounded-xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00695C]">
                {lang === 'hi' ? 'निःशुल्क आयुर्वेदिक परामर्श' : 'Ayurvedic Vaidya Guidance'}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
                {lang === 'hi'
                  ? 'अपनी दिनचर्या के लिए सही मात्रा और उत्पाद चुनें'
                  : 'Need help selecting the right formulation for your routine?'}
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                {lang === 'hi'
                  ? 'केसर, शिलाजीत, कहवा या शहद की सही खुराक और संयोजन के लिए पाम्पोर में हमारी हर्बल टीम से सीधे बात करें।'
                  : 'Connect with our Pampore botanical specialists for dosage schedules, daily pairing tips, and NABL lab batch reports.'}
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
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#00796B] text-white text-sm font-semibold hover:bg-[#005B4F] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                {lang === 'hi' ? 'व्हाट्सएप सलाह' : 'Consult on WhatsApp'}
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white border border-[#DCE5E8] text-[#0F172A] text-sm font-semibold hover:border-[#00796B] transition-colors whitespace-nowrap"
              >
                {lang === 'hi' ? 'संदेश भेजें' : 'Ask Our Team'}
              </Link>
            </div>
          </div>

          {/* 10. Search-Indexable Botanical Harvest, Saffron Rate & Purity Index */}
          <article className="pt-10 border-t border-[#DCE5E8] space-y-6">
            <div className="max-w-4xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00796B]">
                {lang === 'hi'
                  ? 'कश्मीर आयुर्वेद ऑनलाइन स्टोर · पंपोर का असली केसर व कश्मीरी केसर की कीमत'
                  : 'Kashmir Ayurveda Online Store · Pampore Saffron Rate & Purity Index'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] mt-1 [text-wrap:balance]">
                {lang === 'hi'
                  ? 'असली कश्मीरी केसर, कश्मीरी मोंगरा केसर, प्योर शिलाजीत और ऑर्गेनिक एसेंशियल ऑयल्स'
                  : 'Buy Pure Kashmiri Mongra Saffron Online, Pure Shilajit & Organic Oils'}
              </h2>
              <p className="text-sm text-[#475569] mt-2 leading-relaxed">
                {lang === 'hi'
                  ? 'कश्मीर आयुर्वेद (Kashmir Ayurveda Saffron & Kesar) सीधे पंपोर, कश्मीर से सबसे अच्छा कश्मीरी केसर (प्रीमियम कश्मीरी केसर व शुद्ध कश्मीरी केसर) लाता है। मोंगरा केसर ऑनलाइन और 1 ग्राम केसर की कीमत (₹749), 2g (₹1,390 — ₹695/g शुद्ध केसर की कीमत) व 5g (₹3,250) के साथ कश्मीरी केसर खरीदें, असली केसर की पहचान जानें, और NABL-परीक्षित शिलाजीत, लद्दाख सीबकथॉर्न व बादाम, अखरोट, खुबानी और लैवेंडर के तेल ऑनलाइन मंगवाएं।'
                  : 'Kashmir Ayurveda Online Store delivers authentic Kashmiri saffron direct from Kashmir (GI-tagged Pampore Mongra Saffron & Kashmir Valley Kesar) across India. If you are wondering where to buy original Kashmiri saffron online, check our transparent saffron price in India: 1 gram saffron price is ₹749, 2 gram saffron price is ₹1,390 (₹695 pure saffron price per gram), and 5 gram collector tins are ₹3,250—alongside NABL-tested Pure Shilajit, Ladakh Sea Buckthorn Juice, and cold-pressed Badam Almond, Walnut, Apricot & Kashmir Lavender oils.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  title:
                    lang === 'hi'
                      ? 'ऑथेंटिक पम्पोर व प्रीमियम कश्मीरी केसर'
                      : 'Authentic Pampore & Premium Kashmiri Saffron',
                  desc:
                    lang === 'hi'
                      ? 'मोंगरा केसर (0.5g ₹419 से 10g), साबुत लच्छा केसर, रॉयल गोल्ड टिन व मातृ देखभाल केसर — पम्पोर से सीधे।'
                      : 'Shop Grade-A1 Mongra (0.5g ₹419–10g), Whole Culinary Lacha, Royal Reserve Gold Tin & Maternal Care Kesar direct from Pampore.',
                  to: '/category/kashmiri-saffron',
                },
                {
                  title:
                    lang === 'hi'
                      ? 'प्योर हिमालयी शिलाजीत रेज़िन'
                      : 'Pure Himalayan Shilajit Resin',
                  desc:
                    lang === 'hi'
                      ? '16,000+ फीट ऊँचाई का त्रिफला-शोधित व NABL लैब परीक्षित (>72% फुल्विक) शिलाजीत।'
                      : 'NABL heavy-metal tested resin (>72% fulvic acid) purified cleanly in Triphala kwath.',
                  to: '/product/pure-himalayan-gold-grade-shilajit-resin',
                },
                {
                  title:
                    lang === 'hi'
                      ? 'ऑर्गेनिक एसेंशियल व बादाम तेल'
                      : 'Organic Essential & Nut Oils',
                  desc:
                    lang === 'hi'
                      ? 'लैवेंडर एसेंशियल ऑयल व कोल्ड-प्रेस्ड बादाम, कागज़ी अखरोट व खुबानी के तेल।'
                      : 'Steam-distilled Kashmir Lavender Essential Oil, Badam Rogan, Walnut & Apricot oils.',
                  to: '/category/natural-oils',
                },
                {
                  title:
                    lang === 'hi'
                      ? 'लद्दाख सीबकथॉर्न जूस (500 ML)'
                      : 'Ladakh Sea Buckthorn Juice',
                  desc:
                    lang === 'hi'
                      ? 'ओमेगा 3, 6, 7, 9 व विटामिन C से भरपूर 100% शुद्ध कोल्ड-एक्सट्रैक्टेड जूस।'
                      : 'Wild 11,500 ft Leh-Ladakh berry juice packed with natural Vitamin C & Omega-7.',
                  to: '/product/kashmir-ayurveda-sea-buckthorn-juice-500ml',
                },
              ].map((guide) => (
                <Link
                  key={guide.to}
                  to={guide.to}
                  className="p-4 rounded-xl bg-[#F6F8F9] border border-[#DCE5E8] hover:border-[#00796B] transition-colors flex flex-col justify-between gap-2"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-[#0F172A]">{guide.title}</h3>
                    <p className="text-xs text-[#475569] mt-1 leading-relaxed">{guide.desc}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#00796B] pt-1">
                    {lang === 'hi' ? 'केसर व उत्पाद देखें' : 'Explore'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>

            {/* Saffron Grades, Purity Check & Everyday Usage Reference Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 rounded-xl bg-[#F6F8F9] border border-[#DCE5E8]">
              <div>
                <h3 className="text-sm font-semibold text-[#0F172A]">
                  {lang === 'hi'
                    ? 'असली केसर की पहचान और मोंगरा बनाम लच्छा'
                    : 'Mongra vs Lacha & How to Identify Pure Saffron'}
                </h3>
                <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                  {lang === 'hi'
                    ? 'कश्मीर का असली केसर (मोंगरा) केवल गहरे लाल सिरे से बनता है जिसमें पीला डंठल नहीं होता। शुद्धता जांचने के लिए 2 रेशे गुनगुने पानी या दूध में भिगोएं—असली कश्मीरी केसर धीरे-धीरे सुनहरा पीला रंग छोड़ता है और रेशे लाल बने रहते हैं।'
                    : 'Among types of Kashmiri saffron, Mongra is top-grade pure crimson stigmas with zero yellow style (unlike Lacha). To check saffron purity (original vs fake saffron), steep 2 strands in warm water or milk: real Pampore kesar releases a luminous golden hue slowly while strands stay deep red.'}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#0F172A]">
                  {lang === 'hi'
                    ? 'दूध, खाना और कश्मीरी केसर के फायदे व उपयोग'
                    : 'Kashmiri Saffron Benefits & Saffron in Milk / Cooking'}
                </h3>
                <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                  {lang === 'hi'
                    ? 'केसर के उपयोग: रात को गर्म दूध में 3–4 रेशे, बिरयानी, खीर व कहवा में भिगोकर लें। शुद्ध केसर मूड, नींद, त्वचा की चमक और इम्यूनिटी बढ़ाने में मदद करता है। नमी से बचाने के लिए एयरटाइट कांच के जार में ठंडी व अंधेरी जगह रखें।'
                    : 'How to use saffron: crush 3–4 strands of pure kesar in warm milk, dessert, biryani, or Kashmiri Kahwa for 15 minutes before serving. Benefits of pure saffron include mood balance, restful sleep, radiant skin, and antioxidant vitality. Store in an airtight glass jar away from light.'}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#0F172A]">
                  {lang === 'hi'
                    ? 'पारदर्शी कश्मीरी केसर की कीमत (1g, 2g, 5g)'
                    : 'Kashmir Saffron Rate & Direct Online Delivery'}
                </h3>
                <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                  {lang === 'hi'
                    ? 'असली केसर ऑनलाइन खरीदें और प्रीमियम कश्मीरी केसर रेट की तुलना करें: 1 ग्राम ₹749 · 2 ग्राम ₹1,390 (₹695/g) · 5 ग्राम ₹3,250 (₹650/g)। पूरे भारत में प्रीमियम डिलीवरी उपलब्ध।'
                    : 'Compare original kesar price & saffron cost per gram at Kashmir Ayurveda: 1g Kashmiri Saffron ₹749 · 2g Mongra Kesar ₹1,390 (₹695/g) · 5g Collector Tin ₹3,250 (₹650/g) with Pan-India dispatch.'}
                </p>
                <Link
                  to="/category/kashmiri-saffron"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#00796B] hover:underline mt-2"
                >
                  {lang === 'hi' ? 'कश्मीरी मोंगरा केसर संग्रह देखें' : 'Shop Kashmiri Saffron Collection'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Direct Product & New Arrival Internal Links Directory */}
            <div className="pt-5 border-t border-[#EEF4F3] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0F172A]">
                  {lang === 'hi'
                    ? 'सभी शुद्ध उत्पादों और नए लॉन्च के डायरेक्ट लिंक:'
                    : 'Direct Links to All Pure Formulations & New Launches:'}
                </h3>
                <Link
                  to="/kashmiri-saffron"
                  className="text-xs font-semibold text-[#00796B] hover:underline inline-flex items-center gap-1"
                >
                  {lang === 'hi' ? 'कश्मीरी केसर गाइड हब →' : 'Kashmiri Saffron Hub →'}
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {products.filter((p) => p.isActive !== false).map((rawProd) => {
                  const lp = tProduct(rawProd);
                  return (
                    <Link
                      key={rawProd.id}
                      to={`/product/${rawProd.slug}`}
                      className="px-3 py-2 rounded-lg bg-[#F6F8F9] border border-[#DCE5E8] hover:border-[#00796B] text-xs text-[#0F172A] hover:text-[#00796B] transition-colors flex items-center justify-between gap-2"
                    >
                      <span className="truncate font-medium">{lp.name}</span>
                      <span className="text-[11px] font-semibold text-[#00796B] shrink-0">
                        ₹{rawProd.sellingPrice.toLocaleString('en-IN')}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Research & Editorial Backlink Guides Strip */}
            <div className="pt-4 border-t border-[#EEF4F3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#64748B]">
                {lang === 'hi' ? 'प्रामाणिक शोध लेख और गाइड:' : 'Authentic Research Guides:'}
              </span>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#00796B]">
                <Link
                  to="/blog/health-benefits-of-kashmiri-mongra-saffron-and-price-per-gram"
                  className="hover:underline"
                >
                  {lang === 'hi'
                    ? 'ऑर्गेनिक केसर के फायदे व प्राइस पर ग्राम →'
                    : 'Benefits of Kashmiri Saffron & 1g–5g Price →'}
                </Link>
                <Link
                  to="/blog/pampore-kesar-vs-imported-saffron-purity-guide"
                  className="hover:underline"
                >
                  {lang === 'hi'
                    ? 'असली बनाम नकली केसर पहचान गाइड →'
                    : 'How to Identify Original vs Fake Saffron →'}
                </Link>
                <Link
                  to="/blog/organic-kashmiri-essential-oils-lavender-badam-walnut-guide"
                  className="hover:underline"
                >
                  {lang === 'hi'
                    ? 'ऑर्गेनिक एसेंशियल ऑयल्स गाइड →'
                    : 'Organic Kashmiri Essential Oils Guide →'}
                </Link>
                <Link
                  to="/blog/ladakh-sea-buckthorn-juice-and-himalayan-shilajit-benefits"
                  className="hover:underline"
                >
                  {lang === 'hi'
                    ? 'लद्दाख सी बकथॉर्न व शिलाजीत गाइड →'
                    : 'Ladakh Sea Buckthorn & Shilajit Guide →'}
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
