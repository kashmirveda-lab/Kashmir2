import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Instagram,
  Leaf,
  MessageCircle,
  ShieldCheck,
  Star,
  Stethoscope,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { buildWhatsAppLink } from '../lib/api';
import { ProductCard } from '../components/ProductCard';
import { Artisans } from '../components/Artisans';
import { ValleyVideoGallery } from '../components/ValleyVideoGallery';
import { IndiaDeliveryMap } from '../components/IndiaDeliveryMap';
import { KashmirSeasonShowcase } from '../components/KashmirSeasonShowcase';
import { KashmirDelivery3DBanner } from '../components/KashmirDelivery3DBanner';
import { HeaderProductSlideshow } from '../components/HeaderProductSlideshow';
import { SeasonalManager } from '../components/SeasonalManager';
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
      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F7F8F5] to-[#E7F0EB]">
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
  const offerBanner = banners.find((b) => b.placement === 'offer');

  const baseCampaigns = [
    {
      id: rawHeroBanner?.id || 'heritage',
      eyebrow:
        lang === 'hi'
          ? 'न्यू-एज हिमालयी आयुर्वेद · NABL लैब-परीक्षित'
          : settings.heroEyebrow || 'New-Age Himalayan Ayurveda · NABL Lab-Tested',
      title:
        lang === 'hi'
          ? 'दैनिक ऊर्जा और संतुलन के लिए शुद्ध हिमालयी आयुर्वेद'
          : rawHeroBanner?.title || 'Pure Himalayan Formulations for Daily Vitality',
      subtitle:
        lang === 'hi'
          ? 'पाम्पोर से GI-टैग ग्रेड-A1 मोंगरा केसर, शुगर-फ्री कश्मीरी कहवा चाय, सूर्य-शुद्ध शिलाजीत और कच्चा व्हाइट सुलई शहद।'
          : rawHeroBanner?.subtitle ||
            'Lab-tested Kashmiri Mongra Saffron, Sun-Purified Shilajit Resin, Sugar-Free Kehwa, and Raw Forest Honey crafted in Pampore.',
      ctaText: lang === 'hi' ? 'सभी उत्पाद देखें' : rawHeroBanner?.ctaText || 'Shop Formulations',
      ctaLink: rawHeroBanner?.ctaLink || '/shop',
      secondaryText: ui.home.shopBestSellers,
      secondaryLink: '/shop?tag=bestseller',
      imageUrl: rawHeroBanner?.imageUrl || '/src/assets/images/kashmir_snow_mountains_1795109569476.jpg',
      videoUrl: rawHeroBanner?.videoUrl || heroAdminVideos[0]?.videoUrl || '',
      originKicker: ui.home.heroOriginKicker,
      originTitle: ui.home.heroOriginTitle,
      originLink: '/product/kashmir-ayurveda-kashmiri-kehwa-tea-sugar-free-100g',
      originCta: lang === 'hi' ? 'ताज़ा कहवा संग्रह' : 'Shop Sugar-Free Kehwa',
    },
    {
      id: 'kehwa',
      eyebrow:
        lang === 'hi'
          ? 'शून्य अतिरिक्त चीनी · पाम्पोर केसर व हरी इलायची'
          : 'Zero Added Sugar · Pampore Saffron & Spices',
      title:
        lang === 'hi'
          ? 'रॉयल कश्मीरी कहवा चाय (शुगर-फ्री)'
          : 'Sugar-Free Kashmiri Kehwa Tea for Calm & Digestion',
      subtitle:
        lang === 'hi'
          ? 'हरी चाय, शुद्ध केसर, दालचीनी, लौंग और कश्मीरी बादाम का प्राचीन मिश्रण — बिना चीनी के हल्की गर्माहट और प्रतिरक्षा।'
          : 'Traditional green tea leaves steeped with Mongra saffron, cardamom, cinnamon, and crushed Kashmiri almonds.',
      ctaText: lang === 'hi' ? 'कहवा चाय खरीदें' : 'Shop Kashmiri Kehwa',
      ctaLink: '/product/kashmir-ayurveda-kashmiri-kehwa-tea-sugar-free-100g',
      secondaryText: lang === 'hi' ? 'कहवा संग्रह' : 'All Infusions',
      secondaryLink: '/category/kashmiri-kahwa',
      imageUrl: '/src/assets/images/kahwa_spices_real_1796051070292.jpg',
      videoUrl: '',
      originKicker: lang === 'hi' ? 'दैनिक वेलनेस चाय' : 'Daily Metabolism & Immunity',
      originTitle: lang === 'hi' ? '100 ग्राम कलेक्टर टिन · बिना चीनी' : '100g Collector Tin · Pure Spices',
      originLink: '/category/kashmiri-kahwa',
      originCta: lang === 'hi' ? 'कहवा देखें' : 'View All Teas',
    },
    {
      id: 'combo',
      eyebrow:
        lang === 'hi'
          ? 'महाबचत कॉम्बो · ₹1,499 की सीधी बचत'
          : 'Value Wellness Pack · Save ₹1,499 Today',
      title:
        lang === 'hi'
          ? '4-इन-1 हिमालयी शिलाजीत पावर कॉम्बो'
          : '4-in-1 Himalayan Shilajit Wellness Pack @ ₹2,500',
      subtitle:
        lang === 'hi'
          ? 'शुद्ध शिलाजीत रेज़िन + मोंगरा केसर + मिक्स ड्राई फ्रूट + लद्दाख सी बकथॉर्न जूस एक साथ संपूर्ण ऊर्जा पैक में।'
          : 'Complete daily routine: Pure Shilajit Resin + Mongra Saffron + Mix Dry Fruit + Ladakh Sea Buckthorn Juice.',
      ctaText: lang === 'hi' ? 'कॉम्बो अभी खरीदें' : 'Shop 4-in-1 Combo',
      ctaLink: '/product/himalayan-shilajit-4-in-1-wellness-combo',
      secondaryText: lang === 'hi' ? 'विशेष ऑफ़र' : 'Explore Offers',
      secondaryLink: '/shop?tag=offer',
      imageUrl: '/src/assets/images/wellness_combo_box_hero_1796053809566.jpg',
      videoUrl: '',
      originKicker: lang === 'hi' ? 'सर्वाधिक लोकप्रिय पैक' : 'Most Gifted Combo',
      originTitle: lang === 'hi' ? 'मुफ़्त एक्सप्रेस शिपिंग शामिल' : 'Includes Express Insured Shipping',
      originLink: '/shop?tag=offer',
      originCta: lang === 'hi' ? 'सभी कॉम्बो' : 'All Value Packs',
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
      originKicker: ui.home.heroOriginKicker,
      originTitle: ui.home.heroOriginTitle,
      originLink: b.ctaLink || '/shop',
      originCta: b.ctaText || 'Explore',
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
      originKicker: v.region || 'Pampore Valley',
      originTitle: v.title,
      originLink: v.productLink || '/shop',
      originCta: v.productLabel || 'Explore',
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
    <div className="bg-[#FFFFFF] text-[#1C2420]">
      {/* 1. Full-Screen Edge-to-Edge Hero Banner (Supports Image & Admin-Uploaded Video) */}
      <section className="relative w-full min-h-[calc(100dvh-104px)] flex items-end lg:items-center overflow-hidden bg-[#0E2B1F] text-[#FFFFFF]">
        {/* Full-Bleed Background Media Layer */}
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
          {/* High-Contrast Emerald Editorial Scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#081F16]/90 via-[#0C2C1F]/68 to-[#081F16]/30"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#081F16]/85 via-transparent to-[#081F16]/25"
          />
        </div>

        {/* Full-Screen Foreground Content */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:py-20 lg:py-24 flex flex-col justify-between min-h-[calc(100dvh-104px)]">
          <div className="my-auto grid grid-cols-1 lg:grid-cols-12 items-end gap-10">
            <div className="lg:col-span-8 space-y-6">
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-[#EFA124]">
                {activeHero.eyebrow}
              </p>

              <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.1rem] font-semibold text-[#FFFFFF] leading-[1.05] [text-wrap:balance] drop-shadow-sm">
                {activeHero.title}
              </h1>

              <p className="text-base sm:text-lg lg:text-[19px] text-[#E9EFEA] leading-relaxed max-w-2xl">
                {activeHero.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to={activeHero.ctaLink}
                  className="inline-flex items-center gap-2 px-7 py-4 rounded-lg bg-[#D9531E] text-[#FFFFFF] text-sm sm:text-base font-semibold hover:bg-[#C04415] transition-colors whitespace-nowrap shadow-lg"
                >
                  {activeHero.ctaText}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to={activeHero.secondaryLink}
                  className="inline-flex items-center gap-2 px-7 py-4 rounded-lg border border-white/40 bg-white/10 backdrop-blur-sm text-[#FFFFFF] text-sm sm:text-base font-semibold hover:bg-white/20 transition-colors whitespace-nowrap"
                >
                  {activeHero.secondaryText}
                </Link>
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#D7E4DC]">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#FFFFFF] tabular-nums">
                  <Star className="w-4 h-4 fill-[#EFA124] text-[#EFA124]" />
                  {ui.home.heroRating}
                </span>
                <span aria-hidden="true">·</span>
                <span>{ui.home.heroLabTested}</span>
                <span aria-hidden="true">·</span>
                <span>{ui.home.heroFreeShipping}</span>
              </div>
            </div>

            {/* Right-Bottom Origin Spotlight Card */}
            <div className="lg:col-span-4 lg:justify-self-end w-full max-w-sm">
              <div className="rounded-xl bg-[#0B241A]/80 backdrop-blur-md border border-white/15 p-5 space-y-2 shadow-xl">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#EFA124] font-semibold">
                  {activeHero.originKicker}
                </p>
                <p className="text-base font-medium text-[#FFFFFF] leading-snug">
                  {activeHero.originTitle}
                </p>
                <Link
                  to={activeHero.originLink}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#EFA124] hover:underline pt-1"
                >
                  {activeHero.originCta}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom Carousel Navigation Bar */}
          <div className="pt-8 flex items-center justify-between gap-4 border-t border-white/15">
            <div className="flex items-center gap-2">
              {heroCampaigns.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setHeroIdx(idx)}
                  aria-label={c.title}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === heroIdx ? 'w-10 bg-[#D9531E]' : 'w-2.5 bg-white/40 hover:bg-white/70'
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
                className="w-9 h-9 rounded-lg border border-white/25 bg-black/25 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setHeroIdx((prev) => (prev + 1) % heroCampaigns.length)}
                aria-label="Next campaign"
                className="w-9 h-9 rounded-lg border border-white/25 bg-black/25 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Dr. Vaidya's 4-Pillar Trust Bar */}
      <section className="bg-[#FFFFFF] border-b border-[#E2E7E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#E7F0EB] text-[#164A36] flex items-center justify-center shrink-0">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#1C2420]">
                {ui.home.pillars[0].title}
              </h2>
              <p className="text-xs text-[#4F5E56] mt-1 leading-relaxed">
                {ui.home.pillars[0].desc}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#E7F0EB] text-[#164A36] flex items-center justify-center shrink-0">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#1C2420]">
                {ui.home.pillars[1].title}
              </h2>
              <p className="text-xs text-[#4F5E56] mt-1 leading-relaxed">
                {ui.home.pillars[1].desc}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#FFF3EC] text-[#D9531E] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#1C2420]">
                {ui.home.pillars[2].title}
              </h2>
              <p className="text-xs text-[#4F5E56] mt-1 leading-relaxed">
                {ui.home.pillars[2].desc}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#E7F0EB] text-[#164A36] flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#1C2420]">
                {ui.home.pillars[3].title}
              </h2>
              <p className="text-xs text-[#4F5E56] mt-1 leading-relaxed">
                {ui.home.pillars[3].desc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Signature Circular Category Quick-Bar & Shop by Health Concern */}
      <section
        id="shop-by-concern"
        className="bg-[#F7F8F5] border-b border-[#E2E7E3] py-14 sm:py-16 scroll-mt-24"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Quick Circular Category Tiles (Dr. Vaidya's signature top icon-rail) */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#164A36]">
                  {ui.home.discoveryKicker}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C2420] mt-1">
                  {ui.home.exploreApothecary}
                </h2>
              </div>
              <Link
                to="/shop"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#D9531E] hover:underline whitespace-nowrap"
              >
                {ui.home.viewAll} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-8 gap-4">
              {localizedCategories.slice(0, 8).map((cat) => (
                <Link
                  key={cat.id}
                  to={`/category/${cat.slug}`}
                  className="group flex flex-col items-center text-center gap-2.5"
                >
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full p-1 bg-white border-2 border-[#E2E7E3] group-hover:border-[#D9531E] transition-colors shadow-xs overflow-hidden">
                    <div className="w-full h-full rounded-full overflow-hidden bg-[#F7F8F5]">
                      <SafeEditorialImage
                        src={cat.imageUrl}
                        alt={cat.name}
                        fallbackTitle={cat.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                      />
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-[#1C2420] group-hover:text-[#164A36] leading-tight line-clamp-2 max-w-[110px]">
                    {cat.name}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          {/* Shop by Health Concern Cards */}
          <div className="pt-8 border-t border-[#E2E7E3]">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D9531E]">
                  {lang === 'hi' ? 'लक्षित आयुर्वेदिक समाधान' : 'Targeted Ayurvedic Solutions'}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C2420] mt-1">
                  {discoveryMode === 'concern' ? ui.home.byConcernHeading : ui.home.byCategoryHeading}
                </h2>
              </div>

              <div className="inline-flex items-center gap-1 p-1 bg-[#FFFFFF] rounded-xl border border-[#E2E7E3]">
                <button
                  type="button"
                  onClick={() => setDiscoveryMode('concern')}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    discoveryMode === 'concern'
                      ? 'bg-[#164A36] text-[#FFFFFF]'
                      : 'text-[#4F5E56] hover:text-[#1C2420]'
                  }`}
                >
                  {ui.home.byConcernBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setDiscoveryMode('category')}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    discoveryMode === 'category'
                      ? 'bg-[#164A36] text-[#FFFFFF]'
                      : 'text-[#4F5E56] hover:text-[#1C2420]'
                  }`}
                >
                  {ui.home.allCategoriesBtn} ({localizedCategories.length})
                </button>
              </div>
            </div>

            {discoveryMode === 'concern' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {localizedConcerns.map((item) => (
                  <Link
                    key={item.id}
                    to={item.to}
                    className="group bg-[#FFFFFF] border border-[#E2E7E3] rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-0.5 hover:border-[#164A36]/40 hover:shadow-md"
                  >
                    <div className="aspect-[4/3] bg-[#E7F0EB] overflow-hidden border-b border-[#E2E7E3]">
                      <SafeEditorialImage
                        src={item.imageUrl}
                        alt={item.title}
                        fallbackTitle={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5 flex flex-col flex-1 justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#164A36]">
                          {item.concern}
                        </p>
                        <h3 className="font-display text-xl font-semibold text-[#1C2420] mt-1 group-hover:text-[#164A36]">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#4F5E56] mt-1.5 leading-relaxed">
                          {item.subtitle}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9531E] pt-2.5 border-t border-[#F2F5F2]">
                        {item.ctaLabel}
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                {localizedCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    className="group bg-[#FFFFFF] border border-[#E2E7E3] rounded-2xl overflow-hidden hover:shadow-md hover:border-[#164A36]/40 transition-all"
                  >
                    <div className="aspect-[4/3] bg-[#F7F8F5] overflow-hidden">
                      <SafeEditorialImage
                        src={cat.imageUrl}
                        alt={cat.name}
                        fallbackTitle={cat.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-display text-lg font-semibold text-[#1C2420] group-hover:text-[#164A36]">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-[#6E8078] mt-0.5 tabular-nums">
                        {cat.productCount ?? 0} {ui.home.formulationsUnit}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. Bestsellers & Trending Formulations Product Shelf */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D9531E]">
              {ui.home.harvestKicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C2420] mt-1">
              {ui.home.harvestHeading}
            </h2>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F7F8F5] rounded-xl border border-[#E2E7E3]">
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
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  activeShelf === tab.id
                    ? 'bg-[#164A36] text-[#FFFFFF] shadow-xs'
                    : 'text-[#4F5E56] hover:text-[#1C2420]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loadingStore ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-96 rounded-2xl bg-[#F2F5F2] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {shelfProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        <div className="mt-10 flex justify-center">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#164A36] text-[#164A36] bg-[#FFFFFF] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#164A36] hover:text-[#FFFFFF] transition-colors"
          >
            {ui.home.exploreComplete} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 5. Curated Wellness Combos Section (₹2,500 4-in-1 Bundle Showcase) */}
      <WellnessCombosSection />

      {/* 6. Ayurvedic Expert Consultation & Spotlight Banner */}
      <HeaderProductSlideshow />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="bg-[#E7F0EB] border border-[#CFE0D6] rounded-2xl p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <div className="w-12 h-12 rounded-xl bg-[#164A36] text-white flex items-center justify-center shrink-0">
              <Stethoscope className="w-6 h-6 text-[#EFA124]" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#164A36]">
                {lang === 'hi' ? 'निःशुल्क आयुर्वेदिक परामर्श' : 'Free Ayurvedic Wellness Guidance'}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#1C2420] mt-1">
                {lang === 'hi'
                  ? 'अपनी दिनचर्या के लिए सही मात्रा और उत्पाद चुनें'
                  : 'Not sure which Himalayan formulation fits your routine?'}
              </h3>
              <p className="text-sm text-[#4F5E56] mt-1.5 leading-relaxed">
                {lang === 'hi'
                  ? 'केसर, शिलाजीत, कहवा या शहद की सही खुराक और संयोजन के लिए पाम्पोर में हमारी हर्बल टीम से सीधे बात करें।'
                  : 'Connect with our Pampore botanical specialists for dosage schedules, daily pairing tips, and lab batch reports.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={buildWhatsAppLink(
                settings.whatsappNumber,
                'Namaste Kashmir Ayurveda! Please guide me on the best formulation and dosage for my routine.'
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#164A36] text-white text-sm font-semibold hover:bg-[#1E5E45] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 text-[#EFA124]" />
              {lang === 'hi' ? 'व्हाट्सएप सलाह' : 'Consult on WhatsApp'}
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white border border-[#164A36]/30 text-[#164A36] text-sm font-semibold hover:bg-[#F7F8F5] transition-colors whitespace-nowrap"
            >
              {lang === 'hi' ? 'संदेश भेजें' : 'Ask Our Team'}
            </Link>
          </div>
        </div>
      </section>

      {offerBanner && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="bg-[#164A36] text-[#FFFFFF] rounded-2xl overflow-hidden border border-[#1E5E45] grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-sm">
            <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#EFA124]">
                {ui.home.offerKicker}
              </p>
              <h3 className="font-display text-3xl sm:text-4xl font-semibold text-white [text-wrap:balance]">
                {lang === 'hi'
                  ? 'शरद फसल विशेष रिचुअल सेट — ₹530 की बचत करें'
                  : offerBanner.title}
              </h3>
              <p className="text-sm sm:text-base text-[#F7F8F5]/85 max-w-xl leading-relaxed">
                {lang === 'hi'
                  ? 'पाम्पोर ग्रेड-A1 केसर के साथ रॉयल कहवा और कच्चा व्हाइट सुलई शहद हमारे प्रीमियम लिनेन गिफ्ट बॉक्स में पाएँ।'
                  : offerBanner.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  to={offerBanner.ctaLink || '/shop?tag=offer'}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#D9531E] text-[#FFFFFF] text-sm font-bold hover:bg-[#C04415] transition-colors"
                >
                  {lang === 'hi' ? 'रिचुअल बॉक्स देखें' : offerBanner.ctaText || 'Claim Ritual Offer'}{' '}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <span className="inline-flex items-center gap-1.5 text-xs text-[#F7F8F5]/85">
                  <ShieldCheck className="w-4 h-4 text-[#EFA124]" />
                  {ui.home.offerGiftWrap}
                </span>
              </div>
            </div>
            <div className="lg:col-span-5 min-h-[260px] bg-[#113829] border-t lg:border-t-0 lg:border-l border-[#24664D]">
              <SafeEditorialImage
                src={offerBanner.imageUrl}
                alt={offerBanner.title}
                fallbackTitle={offerBanner.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>
      )}

      {/* 6. Why Kashmir Ayurveda: Pampore Provenance & Transparency */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="relative rounded-2xl overflow-hidden border border-[#E2E7E3] min-h-[280px] bg-[#F7F8F5]">
              <SafeEditorialImage
                src={settings.storyImageUrl}
                alt="Saffron crocus harvest in Pampore, Kashmir"
                fallbackTitle="Pampore Valley Harvest"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#113829]/92 to-transparent text-white">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#EFA124] font-semibold">
                  {ui.home.pamporeLabel}
                </p>
                <p className="font-display text-lg font-medium">{ui.home.pamporeTitle}</p>
              </div>
            </div>
            <div className="relative rounded-2xl overflow-hidden border border-[#E2E7E3] min-h-[280px] bg-[#E7F0EB]">
              <SafeEditorialImage
                src="/src/assets/images/real_ladakh_seabuckthorn_1795109970332.jpg"
                alt="Wild Sea Buckthorn and Himalayan highlands in Leh-Ladakh"
                fallbackTitle="Leh-Ladakh Highlands"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#113829]/92 to-transparent text-white">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#EFA124] font-semibold">
                  {ui.home.ladakhLabel}
                </p>
                <p className="font-display text-lg font-medium">{ui.home.ladakhTitle}</p>
              </div>
            </div>
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#164A36]">
                {ui.home.provenanceKicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C2420] mt-1 [text-wrap:balance]">
                {lang === 'hi'
                  ? 'पाम्पोर की करेवा पहाड़ियों से जुड़ा शुद्ध सफर'
                  : settings.storyTitle}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#4F5E56] leading-relaxed">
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
                <div key={item.title} className="bg-[#F7F8F5] p-4 rounded-xl border border-[#E2E7E3]">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#164A36] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-semibold text-[#1C2420]">{item.title}</h3>
                      <p className="text-xs text-[#4F5E56] mt-1 leading-relaxed">{item.detail}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Verified Customer Testimonials */}
      <section className="bg-[#F7F8F5] border-y border-[#E2E7E3] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D9531E]">
                {ui.home.patronsKicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C2420] mt-1">
                {ui.home.patronsHeading}
              </h2>
            </div>
            <p className="text-xs text-[#4F5E56] tabular-nums">
              {ui.home.patronsRatingPrefix}{' '}
              <span className="font-semibold text-[#1C2420]">4.9 / 5</span>{' '}
              {ui.home.patronsRatingSuffix}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.slice(0, 3).map((rev) => (
              <div
                key={rev.id}
                className="p-6 rounded-2xl bg-[#FFFFFF] border border-[#E2E7E3] flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#EFA124] mb-3">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-[#EFA124]" />
                    ))}
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#1C2420]">
                    {rev.title}
                  </h3>
                  <p className="text-sm text-[#4F5E56] mt-2 leading-relaxed">{rev.comment}</p>
                </div>
                <div className="pt-3 border-t border-[#F2F5F2] text-xs text-[#6E8078]">
                  <span className="font-semibold text-[#1C2420]">{rev.customerName}</span>
                  {rev.productName ? ` · ${rev.productName}` : ''}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Seasonal Weather Ribbon & 12-Month Harvest Calendar */}
      <div className="bg-[#FFFFFF] border-b border-[#E2E7E3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <div className="rounded-xl overflow-hidden border border-[#E2E7E3]">
            <SeasonalManager />
          </div>
        </div>
        <KashmirSeasonShowcase />
      </div>

      {/* 9. Artisans, Harvest Reels, Pan-India Express Delivery & Daily Journal */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
        <Artisans />

        <div className="pt-8 border-t border-[#E2E7E3]">
          <ValleyVideoGallery />
        </div>

        <div className="pt-8 border-t border-[#E2E7E3] space-y-12">
          <KashmirDelivery3DBanner />
          <IndiaDeliveryMap />
        </div>

        <div className="pt-8 border-t border-[#E2E7E3]">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <Instagram className="w-5 h-5 text-[#164A36]" />
              <span className="font-display text-2xl font-semibold text-[#1C2420]">
                {ui.home.dailyRituals} {settings.instagramHandle}
              </span>
            </div>
            <Link to="/blog" className="text-sm font-semibold text-[#D9531E] hover:underline">
              {ui.home.readJournal}
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              {
                src: '/src/assets/images/concern_radiance_saffron_1795108849306.jpg',
                alt: 'Saffron radiance elixir ritual',
                to: '/category/natural-oils',
              },
              {
                src: '/src/assets/images/concern_calm_kahwa_1795108849354.jpg',
                alt: 'Kashmiri saffron Kahwa ritual',
                to: '/category/kashmiri-kahwa',
              },
              {
                src: '/src/assets/images/concern_immunity_elixir_1795108849330.jpg',
                alt: 'Raw White Sulai honey and sea buckthorn',
                to: '/category/natural-honey',
              },
              {
                src: '/src/assets/images/concern_vitality_shilajit_1795108849060.jpg',
                alt: 'Pure Himalayan Shilajit morning ritual',
                to: '/category/himalayan-shilajit',
              },
            ].map((item, idx) => (
              <Link
                key={idx}
                to={item.to}
                className="aspect-square rounded-2xl overflow-hidden bg-[#F7F8F5] border border-[#E2E7E3] group"
              >
                <SafeEditorialImage
                  src={item.src}
                  alt={item.alt}
                  fallbackTitle="Kashmir Ayurveda Ritual"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
