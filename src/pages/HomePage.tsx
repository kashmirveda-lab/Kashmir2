import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  FlaskConical,
  Instagram,
  Leaf,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { ProductCard } from '../components/ProductCard';
import { Artisans } from '../components/Artisans';
import { ValleyVideoGallery } from '../components/ValleyVideoGallery';
import { IndiaDeliveryMap } from '../components/IndiaDeliveryMap';
import { KashmirSeasonShowcase } from '../components/KashmirSeasonShowcase';
import { KashmirDelivery3DBanner } from '../components/KashmirDelivery3DBanner';
import { HeaderProductSlideshow } from '../components/HeaderProductSlideshow';
import {
  ChinarGlyph,
  KhatambandFrieze,
  PinjrakariCorner,
  SozniPaisleyDivider,
} from '../components/KashmirMotifs';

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
      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#EBF1F5] to-[#E4F0F4]">
        <span className="font-display text-lg font-semibold text-[#0D3B49]">{fallbackTitle}</span>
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
  const { settings, categories, banners, products, reviews, loadingStore } = useStore();
  const { lang, ui, tCategory } = useLanguage();
  const [activeShelf, setActiveShelf] = useState<'bestseller' | 'featured' | 'new' | 'offer'>(
    'bestseller'
  );
  const [discoveryMode, setDiscoveryMode] = useState<'concern' | 'category'>('concern');

  const localizedCategories = categories.map(tCategory);

  const rawHeroBanner = banners.find((b) => b.placement === 'hero');
  const heroBanner = {
    title:
      lang === 'hi'
        ? 'पाम्पोर, कश्मीर और लद्दाख से शुद्ध हिमालयी उपज'
        : rawHeroBanner?.title || 'Pure Harvest from the Heart of Pampore',
    subtitle:
      lang === 'hi'
        ? 'GI-टैग ग्रेड-A1 मोंगरा केसर, सूर्य-शुद्ध हिमालयी शिलाजीत, कच्चा व्हाइट सुलई शहद और लद्दाख सी बकथॉर्न छोटे बैचों में।'
        : rawHeroBanner?.subtitle ||
          'GI-tagged Grade-A1 Mongra Saffron, Sun-Purified Himalayan Shilajit, and Raw Forest Honey crafted in small batches.',
    ctaText: lang === 'hi' ? 'संग्रह देखें' : rawHeroBanner?.ctaText || 'Explore Formulations',
    ctaLink: rawHeroBanner?.ctaLink || '/shop',
    imageUrl: rawHeroBanner?.imageUrl || '/src/assets/images/kashmir_snow_mountains_1795109569476.jpg',
  };

  const offerBanner = banners.find((b) => b.placement === 'offer');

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
    <div>
      {/* 1. Panoramic Kashmir Snow Mountains Hero Banner & Integrated Purity Standards */}
      <section className="ka-sozni-surface border-b border-[#D2DEE6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 lg:pt-8 lg:pb-12">
          <div className="relative rounded-2xl overflow-hidden bg-[#0D3B49] border-2 border-[#C97A16]/45 min-h-[440px] sm:min-h-[500px] lg:min-h-[540px] flex items-center shadow-[0_24px_48px_-24px_rgba(13,59,73,0.42)]">
            <SafeEditorialImage
              src={heroBanner.imageUrl}
              alt={heroBanner.title}
              fallbackTitle={settings.brandName}
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            {/* Measured dark forest & cedar scrim ensuring >= 4.5:1 text contrast over snow peaks */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#0D3B49]/92 via-[#0D3B49]/66 to-[#102B38]/20"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0D3B49]/85 to-transparent"
            />

            {/* Pinjrakari / Kashmiri Arch Corner Filigree */}
            <PinjrakariCorner position="top-left" className="hidden sm:block absolute top-3.5 left-3.5 text-[#E6AA3A] z-10" />
            <PinjrakariCorner position="top-right" className="hidden sm:block absolute top-3.5 right-3.5 text-[#E6AA3A] z-10" />
            <PinjrakariCorner position="bottom-left" className="hidden sm:block absolute bottom-3.5 left-3.5 text-[#E6AA3A] z-10" />
            <PinjrakariCorner position="bottom-right" className="hidden sm:block absolute bottom-3.5 right-3.5 text-[#E6AA3A] z-10" />

            <div className="relative z-10 w-full p-7 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 items-end gap-8">
              <div className="lg:col-span-7 space-y-5">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E6AA3A] flex items-center gap-2">
                  <ChinarGlyph className="w-3.5 h-3.5 text-[#E6AA3A] shrink-0" />
                  <span>{lang === 'hi' ? 'गुंदबल, पाम्पोर · कश्मीरी शाही विरासत' : settings.heroEyebrow}</span>
                </p>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold text-[#FFFFFF] leading-[1.06] [text-wrap:balance]">
                  {heroBanner.title}
                </h1>
                <p className="text-sm sm:text-base lg:text-[17px] text-[#F6F9FB]/90 leading-relaxed max-w-xl">
                  {heroBanner.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <Link
                    to={heroBanner.ctaLink || '/shop'}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#C97A16] text-[#0D3B49] text-sm font-bold hover:bg-[#E6AA3A] transition-colors whitespace-nowrap shadow-sm"
                  >
                    {heroBanner.ctaText}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/shop?tag=bestseller"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-[#E6AA3A]/45 bg-[#102B38]/65 backdrop-blur-sm text-[#F6F9FB] text-sm font-semibold hover:bg-[#1D4456] transition-colors whitespace-nowrap"
                  >
                    {ui.home.shopBestSellers}
                  </Link>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#F6F9FB]/85">
                  <span className="inline-flex items-center gap-1.5 font-medium text-white tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#E6AA3A] text-[#E6AA3A]" />
                    {ui.home.heroRating}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{ui.home.heroLabTested}</span>
                  <span aria-hidden="true">·</span>
                  <span>{ui.home.heroFreeShipping}</span>
                </div>
              </div>

              <div className="hidden lg:flex lg:col-span-5 justify-end">
                <div className="bg-[#102B38]/80 backdrop-blur-md border border-[#E6AA3A]/35 rounded-xl px-5 py-4 max-w-xs text-right">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#E6AA3A] font-semibold">
                    {ui.home.heroOriginKicker}
                  </p>
                  <p className="font-display text-lg font-medium text-[#FFFFFF] mt-0.5">
                    {ui.home.heroOriginTitle}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 3D Animated Courier Bike Delivery Banner Showcase */}
          <KashmirDelivery3DBanner />

          {/* Integrated 4-Pillar Trust & Purity Assurance Strip */}
          <div className="mt-10 pt-8 border-t border-[#D2DEE6] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-start gap-3">
              <FlaskConical className="w-5 h-5 text-[#A8253A] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#0F1F28]">
                  {ui.home.pillars[0].title}
                </h2>
                <p className="text-xs text-[#3E5360] mt-0.5">{ui.home.pillars[0].desc}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Leaf className="w-5 h-5 text-[#0D3B49] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#0F1F28]">
                  {ui.home.pillars[1].title}
                </h2>
                <p className="text-xs text-[#3E5360] mt-0.5">{ui.home.pillars[1].desc}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Award className="w-5 h-5 text-[#C97A16] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#0F1F28]">
                  {ui.home.pillars[2].title}
                </h2>
                <p className="text-xs text-[#3E5360] mt-0.5">{ui.home.pillars[2].desc}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Truck className="w-5 h-5 text-[#0D3B49] shrink-0 mt-0.5" />
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#0F1F28]">
                  {ui.home.pillars[3].title}
                </h2>
                <p className="text-xs text-[#3E5360] mt-0.5">{ui.home.pillars[3].desc}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Kashmir Weather & 12-Month Harvest Calendar + Automatic Seasonal Picks */}
      <div className="bg-[#F6F9FB] border-b border-[#D2DEE6]">
        <KashmirSeasonShowcase />
      </div>

      {/* Dedicated Product Showcase Slideshow Banner (Saffron, Walnuts, Kahwa Tea, Sea Buckthorn, Almond Oils, Shilajit & More) */}
      <HeaderProductSlideshow />

      {/* 2. Dual Discovery: Shop by Wellness Concern & Himalayan Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A8253A] flex items-center gap-1.5">
              <ChinarGlyph className="w-3.5 h-3.5 text-[#A8253A]" />
              <span>{ui.home.discoveryKicker}</span>
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F1F28] mt-1">
              {discoveryMode === 'concern' ? ui.home.byConcernHeading : ui.home.byCategoryHeading}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center gap-1 p-1 bg-[#FFFFFF] rounded-lg border border-[#D2DEE6]">
              <button
                type="button"
                onClick={() => setDiscoveryMode('concern')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  discoveryMode === 'concern'
                    ? 'bg-[#0D3B49] text-[#F6F9FB]'
                    : 'text-[#3E5360] hover:text-[#0F1F28]'
                }`}
              >
                {ui.home.byConcernBtn}
              </button>
              <button
                type="button"
                onClick={() => setDiscoveryMode('category')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  discoveryMode === 'category'
                    ? 'bg-[#0D3B49] text-[#F6F9FB]'
                    : 'text-[#3E5360] hover:text-[#0F1F28]'
                }`}
              >
                {ui.home.allCategoriesBtn} ({localizedCategories.length})
              </button>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D3B49] hover:underline whitespace-nowrap"
            >
              {ui.home.viewAll} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {discoveryMode === 'concern' ? (
          <div className="space-y-10">
            {/* Primary 4 Luxury Concern Ritual Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {localizedConcerns.map((item) => (
                <Link
                  key={item.id}
                  to={item.to}
                  className="group bg-[#FFFFFF] border border-[#D2DEE6] rounded-xl overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C97A16]/75 hover:shadow-md"
                >
                  <div className="aspect-[4/3] bg-[#EBF1F5] overflow-hidden border-b border-[#D2DEE6]">
                    <SafeEditorialImage
                      src={item.imageUrl}
                      alt={item.title}
                      fallbackTitle={item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex flex-col flex-1 justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A8253A]">
                        {item.concern}
                      </p>
                      <h3 className="font-display text-xl font-semibold text-[#0F1F28] mt-1 group-hover:text-[#0D3B49]">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#3E5360] mt-1.5 leading-relaxed">
                        {item.subtitle}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D3B49] pt-2 border-t border-[#EBF1F5]">
                      {item.ctaLabel}
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Compact Apothecary Category Row Below Concerns */}
            <div className="pt-4">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display text-2xl font-semibold text-[#0F1F28]">
                  {ui.home.exploreApothecary}
                </h3>
                <button
                  type="button"
                  onClick={() => setDiscoveryMode('category')}
                  className="text-xs font-semibold text-[#A8253A] hover:underline cursor-pointer"
                >
                  {ui.home.expandAll}
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3.5">
                {localizedCategories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    className="group bg-[#FFFFFF] border border-[#D2DEE6] rounded-xl p-2.5 text-center hover:border-[#C97A16] transition-colors"
                  >
                    <div className="aspect-square rounded-lg overflow-hidden bg-[#EBF1F5] mb-2.5">
                      <SafeEditorialImage
                        src={cat.imageUrl}
                        alt={cat.name}
                        fallbackTitle={cat.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <p className="text-xs font-semibold text-[#0F1F28] leading-tight line-clamp-2">
                      {cat.name}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
            {localizedCategories.map((cat) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="group bg-[#FFFFFF] border border-[#D2DEE6] rounded-xl overflow-hidden hover:shadow-md hover:border-[#C97A16] transition-all"
              >
                <div className="aspect-[4/3] bg-[#EBF1F5] overflow-hidden">
                  <SafeEditorialImage
                    src={cat.imageUrl}
                    alt={cat.name}
                    fallbackTitle={cat.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-display text-lg font-semibold text-[#0F1F28] group-hover:text-[#0D3B49]">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#647987] mt-0.5 tabular-nums">
                    {cat.productCount ?? 0} {ui.home.formulationsUnit}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Kashmiri Ornamental Chinar & Paisley Chapter Divider */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SozniPaisleyDivider
          label={lang === 'hi' ? 'पाम्पोर शाही संग्रह' : 'Pampore Heritage Collection'}
        />
      </div>

      {/* 3. Curated Harvest Collection + Special Offer Showcase */}
      <section className="ka-sozni-surface border-y border-[#D2DEE6] py-16 mt-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A8253A]">
                  {ui.home.harvestKicker}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F1F28] mt-1">
                  {ui.home.harvestHeading}
                </h2>
              </div>

              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#FFFFFF] rounded-lg border border-[#D2DEE6]">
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
                    className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      activeShelf === tab.id
                        ? 'bg-[#0D3B49] text-[#F6F9FB] shadow-sm'
                        : 'text-[#3E5360] hover:text-[#0F1F28]'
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
                  <div key={n} className="h-96 rounded-xl bg-[#D2DEE6] animate-pulse" />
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
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#102B38] text-[#102B38] bg-[#FFFFFF] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#0D3B49] hover:border-[#0D3B49] hover:text-[#F6F9FB] transition-colors"
              >
                {ui.home.exploreComplete} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Integrated Editorial Ritual Offer Banner — Kashmiri Heritage Cedar & Brass Vault */}
          {offerBanner && (
            <div className="relative bg-[#0D3B49] text-[#F6F9FB] rounded-2xl overflow-hidden border-2 border-[#C97A16]/55 grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-lg">
              <div className="lg:col-span-7 relative p-8 sm:p-12 flex flex-col justify-center space-y-5">
                <PinjrakariCorner position="top-left" className="hidden sm:block absolute top-3 left-3 text-[#E6AA3A]/75" />
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E6AA3A] flex items-center gap-2">
                  <ChinarGlyph className="w-3.5 h-3.5 text-[#E6AA3A]" />
                  <span>{ui.home.offerKicker}</span>
                </p>
                <h3 className="font-display text-3xl sm:text-4xl font-semibold text-white [text-wrap:balance]">
                  {lang === 'hi'
                    ? 'शरद फसल विशेष रिचुअल सेट — ₹530 की बचत करें'
                    : offerBanner.title}
                </h3>
                <p className="text-sm sm:text-base text-[#F6F9FB]/85 max-w-xl leading-relaxed">
                  {lang === 'hi'
                    ? 'पाम्पोर ग्रेड-A1 केसर के साथ रॉयल कहवा और कच्चा व्हाइट सुलई शहद हमारे प्रीमियम लिनेन गिफ्ट बॉक्स में पाएँ।'
                    : offerBanner.subtitle}
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <Link
                    to={offerBanner.ctaLink || '/shop?tag=offer'}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#C97A16] text-[#0D3B49] text-sm font-bold hover:bg-[#E6AA3A] transition-colors"
                  >
                    {lang === 'hi' ? 'रिचुअल बॉक्स देखें' : offerBanner.ctaText || 'Claim Ritual Offer'}{' '}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#F6F9FB]/80">
                    <ShieldCheck className="w-4 h-4 text-[#E6AA3A]" />
                    {ui.home.offerGiftWrap}
                  </span>
                </div>
              </div>
              <div className="lg:col-span-5 min-h-[260px] bg-[#0D3B49] border-t lg:border-t-0 lg:border-l border-[#E6AA3A]/30">
                <SafeEditorialImage
                  src={offerBanner.imageUrl}
                  alt={offerBanner.title}
                  fallbackTitle={offerBanner.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-12">
                <KhatambandFrieze tone="dark" className="bg-[#102B38]" />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. Pampore Provenance, Verified Patron Reviews & Community Rituals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        {/* Story & Provenance (Kashmir + Ladakh Dual Visual) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="relative rounded-2xl overflow-hidden border-2 border-[#D2DEE6] min-h-[280px] bg-[#EBF1F5]">
              <SafeEditorialImage
                src={settings.storyImageUrl}
                alt="Saffron crocus harvest in Pampore, Kashmir"
                fallbackTitle="Pampore Valley Harvest"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#0D3B49]/90 to-transparent text-white">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#E6AA3A] font-semibold">
                  {ui.home.pamporeLabel}
                </p>
                <p className="font-display text-lg font-medium">{ui.home.pamporeTitle}</p>
              </div>
            </div>
            <div className="relative rounded-2xl overflow-hidden border-2 border-[#D2DEE6] min-h-[280px] bg-[#E4F0F4]">
              <SafeEditorialImage
                src="/src/assets/images/real_ladakh_seabuckthorn_1795109970332.jpg"
                alt="Wild Sea Buckthorn and Himalayan highlands in Leh-Ladakh"
                fallbackTitle="Leh-Ladakh Highlands"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#0D3B49]/90 to-transparent text-white">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[#E6AA3A] font-semibold">
                  {ui.home.ladakhLabel}
                </p>
                <p className="font-display text-lg font-medium">{ui.home.ladakhTitle}</p>
              </div>
            </div>
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A8253A] flex items-center gap-1.5">
                <ChinarGlyph className="w-3.5 h-3.5 text-[#A8253A]" />
                <span>{ui.home.provenanceKicker}</span>
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F1F28] mt-1 [text-wrap:balance]">
                {lang === 'hi'
                  ? 'पाम्पोर की करेवा पहाड़ियों से जुड़ा शुद्ध सफर'
                  : settings.storyTitle}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#3E5360] leading-relaxed">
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
                <div key={item.title} className="bg-[#FFFFFF] p-4 rounded-xl border border-[#D2DEE6]">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0D3B49] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-sm font-semibold text-[#0F1F28]">{item.title}</h3>
                      <p className="text-xs text-[#3E5360] mt-1 leading-relaxed">{item.detail}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <SozniPaisleyDivider />

        {/* Hands Behind the Harvest: Kashmiri Farmers & Ladakh Wildcrafters */}
        <div>
          <Artisans />
        </div>

        <SozniPaisleyDivider />

        {/* Orchard Video & Live Field Harvest Reels */}
        <div>
          <ValleyVideoGallery />
        </div>

        <SozniPaisleyDivider />

        {/* Pan-India Express & Postal Delivery Route Map */}
        <div>
          <IndiaDeliveryMap />
        </div>

        <SozniPaisleyDivider />

        {/* Verified Patron Reviews */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A8253A]">
                {ui.home.patronsKicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F1F28] mt-1">
                {ui.home.patronsHeading}
              </h2>
            </div>
            <p className="text-xs text-[#3E5360] tabular-nums">
              {ui.home.patronsRatingPrefix}{' '}
              <span className="font-semibold text-[#0F1F28]">4.9 / 5</span>{' '}
              {ui.home.patronsRatingSuffix}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.slice(0, 3).map((rev) => (
              <div
                key={rev.id}
                className="p-6 rounded-xl bg-[#FFFFFF] border border-[#D2DEE6] flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#C97A16] mb-3">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-[#C97A16]" />
                    ))}
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#0F1F28]">
                    {rev.title}
                  </h3>
                  <p className="text-sm text-[#3E5360] mt-2 leading-relaxed">{rev.comment}</p>
                </div>
                <div className="pt-3 border-t border-[#EBF1F5] text-xs text-[#647987]">
                  <span className="font-semibold text-[#0F1F28]">{rev.customerName}</span>
                  {rev.productName ? ` · ${rev.productName}` : ''}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Community Rituals & Ayurveda Journal */}
        <div className="pt-8 border-t border-[#D2DEE6]">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <Instagram className="w-5 h-5 text-[#A8253A]" />
              <span className="font-display text-2xl font-semibold text-[#0F1F28]">
                {ui.home.dailyRituals} {settings.instagramHandle}
              </span>
            </div>
            <Link to="/blog" className="text-sm font-semibold text-[#0D3B49] hover:underline">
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
                className="aspect-square rounded-xl overflow-hidden bg-[#EBF1F5] border border-[#D2DEE6] group"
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
