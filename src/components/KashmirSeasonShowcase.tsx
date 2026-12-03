import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CloudRain,
  Flower2,
  Leaf,
  MountainSnow,
  Snowflake,
  Sparkles,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import {
  KASHMIR_MONTHLY_SEASONS,
  matchSeasonalProducts,
  type KashmirWeatherType,
} from '../lib/kashmirSeasonsAndFestivals';
import { ProductCard } from './ProductCard';
import { ChinarGlyph, PinjrakariCorner } from './KashmirMotifs';

function WeatherIcon({ type, className = 'w-5 h-5' }: { type: KashmirWeatherType; className?: string }) {
  switch (type) {
    case 'snow':
      return <Snowflake className={className} />;
    case 'frost':
      return <MountainSnow className={className} />;
    case 'blossom':
      return <Flower2 className={className} />;
    case 'monsoon':
      return <CloudRain className={className} />;
    case 'harvest':
      return <Sparkles className={className} />;
    case 'meadow':
    default:
      return <Sun className={className} />;
  }
}

function getSeasonSurfaceClasses(type: KashmirWeatherType): string {
  switch (type) {
    case 'snow':
    case 'frost':
      return 'from-[#0F172A]/94 via-[#0F172A]/84 to-[#0F172A]/74 border-[#1E5263]';
    case 'blossom':
      return 'from-[#0F172A]/94 via-[#0F172A]/84 to-[#0F172A]/74 border-[#215749]';
    case 'harvest':
      return 'from-[#102B38]/94 via-[#102B38]/84 to-[#0F172A]/74 border-[#1D4456]';
    case 'monsoon':
      return 'from-[#0F172A]/94 via-[#0F172A]/84 to-[#0F172A]/74 border-[#215749]';
    case 'meadow':
    default:
      return 'from-[#0F172A]/94 via-[#215749]/84 to-[#0F172A]/74 border-[#215749]';
  }
}

function getSeasonBackgroundImage(monthIndex: number): { src: string; altEn: string; altHi: string } {
  // Winter Snowfall (Nov, Dec, Jan, Feb)
  if (monthIndex === 10 || monthIndex === 11 || monthIndex === 0 || monthIndex === 1) {
    return {
      src: '/src/assets/images/kashmir_snow_mountains_1795109569476.jpg',
      altEn: 'Snow-capped mountains and winter weather in Kashmir',
      altHi: 'कश्मीर की बर्फ से ढकी पहाड़ियाँ और सर्दियों का मौसम',
    };
  }
  // Spring Blossom & Fresh Chinar (Mar, Apr)
  if (monthIndex === 2 || monthIndex === 3) {
    return {
      src: '/src/assets/images/story_pampore_valley_1795009090173.jpg',
      altEn: 'Spring orchards and blooming Kashmir valley',
      altHi: 'कश्मीर घाटी में खिलते बसंत और बागानों का दृश्य',
    };
  }
  // Summer Highland Meadows (May, Jun)
  if (monthIndex === 4 || monthIndex === 5) {
    return {
      src: '/src/assets/images/real_ladakh_seabuckthorn_1795109970332.jpg',
      altEn: 'Sunlit Himalayan meadows in summer',
      altHi: 'गर्मियों की धूप में चमकती हिमालयी वादियाँ',
    };
  }
  // Monsoon Herbs & Mist (Jul, Aug)
  if (monthIndex === 6 || monthIndex === 7) {
    return {
      src: '/src/assets/images/cat_herbs_1795009092952.jpg',
      altEn: 'Rain-nourished Himalayan herbs and monsoon mist in Kashmir',
      altHi: 'वर्षा ऋतु में हरी-भरी कश्मीरी जड़ी-बूटियाँ और पहाड़ी धुंध',
    };
  }
  // Autumn Saffron Bloom & Golden Chinar (Sep, Oct)
  return {
    src: '/src/assets/images/hero_kashmir_saffron_1795009089993.jpg',
    altEn: 'Autumn saffron harvest fields in Pampore, Kashmir',
    altHi: 'पाम्पोर, कश्मीर में शरद ऋतु की सुनहरी केसर फसल',
  };
}

export function KashmirSeasonShowcase() {
  const { products, currentKashmirSeason, activeFestivalCampaign, activePromoCode } = useStore();
  const { lang } = useLanguage();

  const liveMonthIndex = currentKashmirSeason.monthIndex;
  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number>(liveMonthIndex);

  const selectedSeason = KASHMIR_MONTHLY_SEASONS[selectedMonthIdx] || currentKashmirSeason;
  const isLiveMonth = selectedSeason.monthIndex === liveMonthIndex;

  const seasonalProducts = useMemo(
    () => matchSeasonalProducts(products, selectedSeason, 4),
    [products, selectedSeason]
  );

  const festival = activeFestivalCampaign?.festival || null;
  const seasonBg = getSeasonBackgroundImage(selectedSeason.monthIndex);

  return (
    <section
      aria-labelledby="kashmir-live-season-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14"
    >
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A8253A] flex items-center gap-1.5">
            <ChinarGlyph className="w-3.5 h-3.5 text-[#A8253A]" />
            <span>
              {lang === 'hi'
                ? 'कश्मीर लाइव मौसम एवं मासिक फसल कैलेंडर (जनवरी – दिसंबर)'
                : 'Live Kashmir Weather & 12-Month Harvest Calendar (Jan – Dec)'}
            </span>
          </p>
          <h2
            id="kashmir-live-season-heading"
            className="font-display text-3xl sm:text-4xl font-semibold text-[#0F172A] mt-1"
          >
            {lang === 'hi'
              ? `${selectedSeason.monthNameHi} में कश्मीर का मौसम और आयुर्वेद`
              : `Kashmir in ${selectedSeason.monthName}: Weather & Harvest Rituals`}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {!isLiveMonth && (
            <button
              type="button"
              onClick={() => setSelectedMonthIdx(liveMonthIndex)}
              className="px-3.5 py-2 rounded-lg border border-[#00796B] text-xs font-semibold text-[#0F172A] hover:bg-[#00796B] hover:text-[#F6F8F9] transition-colors whitespace-nowrap cursor-pointer"
            >
              {lang === 'hi'
                ? `वर्तमान माह पर लौटें (${currentKashmirSeason.monthNameHi})`
                : `Back to Live Month (${currentKashmirSeason.monthName})`}
            </button>
          )}
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] hover:underline whitespace-nowrap"
          >
            {lang === 'hi' ? 'सभी उत्पाद देखें' : 'Shop Full Collection'}{' '}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Interactive 12-Month Calendar Selector Bar */}
      <div
        role="tablist"
        aria-label={lang === 'hi' ? 'कश्मीर का 12 महीने का मौसम चुनें' : 'Select month for Kashmir weather and rituals'}
        className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-1.5 mb-6"
      >
        {KASHMIR_MONTHLY_SEASONS.map((m) => {
          const active = m.monthIndex === selectedSeason.monthIndex;
          const isCurrent = m.monthIndex === liveMonthIndex;
          return (
            <button
              key={m.monthIndex}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedMonthIdx(m.monthIndex)}
              className={`relative px-2 py-2.5 rounded-lg border text-center transition-colors cursor-pointer ${
                active
                  ? 'bg-[#00796B] text-[#F6F8F9] border-[#00796B] shadow-sm'
                  : 'bg-[#FFFFFF] text-[#0F172A] border-[#DCE5E8] hover:border-[#00796B]'
              }`}
            >
              <span className="block text-xs font-semibold">
                {lang === 'hi' ? m.shortLabelHi : m.shortLabel}
              </span>
              <span
                className={`block text-[10px] mt-0.5 tabular-nums truncate ${
                  active ? 'text-[#7DD3C0]' : 'text-[#64748B]'
                }`}
              >
                {m.temperatureC.split(' to ')[0]}
              </span>
              {isCurrent && (
                <span
                  title={lang === 'hi' ? 'वर्तमान महीना' : 'Live Current Month'}
                  className={`block text-[9px] font-bold uppercase tracking-wider mt-0.5 ${
                    active ? 'text-white' : 'text-[#00796B]'
                  }`}
                >
                  {lang === 'hi' ? 'अभी' : 'Now'}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Live Climate & Kashmiri Field-Work Feature Panel with Seasonal Background Image */}
      <div
        className={`relative overflow-hidden rounded-2xl border-2 bg-[#002B36] text-[#F6F8F9] p-6 sm:p-8 lg:p-10 mb-8 ${getSeasonSurfaceClasses(
          selectedSeason.weatherType
        )}`}
      >
        <PinjrakariCorner position="top-left" className="hidden sm:block absolute top-2.5 left-2.5 text-[#F59E0B]/65 z-10" />
        <PinjrakariCorner position="bottom-right" className="hidden sm:block absolute bottom-2.5 right-2.5 text-[#F59E0B]/65 z-10" />
        <img
          src={seasonBg.src}
          alt={lang === 'hi' ? seasonBg.altHi : seasonBg.altEn}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
        />
        <div
          aria-hidden="true"
          className={`absolute inset-0 bg-gradient-to-r ${getSeasonSurfaceClasses(
            selectedSeason.weatherType
          )}`}
        />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Weather & Terrain Status */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.14em] text-[#F59E0B]">
                <WeatherIcon type={selectedSeason.weatherType} className="w-4 h-4" />
                {isLiveMonth
                  ? lang === 'hi'
                    ? `लाइव मौसम · ${selectedSeason.monthNameHi}`
                    : `Live Kashmir Climate · ${selectedSeason.monthName}`
                  : lang === 'hi'
                  ? `मासिक मौसम पूर्वावलोकन · ${selectedSeason.monthNameHi}`
                  : `Seasonal Overview · ${selectedSeason.monthName}`}
              </span>
              <span className="text-white/35" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[#F6F8F9] tabular-nums">
                <Thermometer className="w-3.5 h-3.5 text-[#F59E0B]" />
                {selectedSeason.temperatureC}
              </span>
              <span className="text-white/35" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-1 text-[#F6F8F9]/85">
                <Wind className="w-3.5 h-3.5 text-[#F59E0B]" />
                {lang === 'hi' ? selectedSeason.weatherBadgeHi : selectedSeason.weatherBadge}
              </span>
            </div>

            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white">
              {lang === 'hi' ? selectedSeason.seasonNameHi : selectedSeason.seasonName}
            </h3>

            <p className="text-xs font-medium text-[#F59E0B]">
              {lang === 'hi' ? selectedSeason.precipitationNoteHi : selectedSeason.precipitationNote}
            </p>

            <p className="text-sm sm:text-base text-[#F6F8F9]/88 leading-relaxed">
              {lang === 'hi' ? selectedSeason.whatHappensInKashmirHi : selectedSeason.whatHappensInKashmir}
            </p>
          </div>

          {/* Ayurvedic Ritual Guidance + Active Pan-India Festival Code Tie-in */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-xl bg-[#002B36]/80 border border-white/15 p-5 space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7DD3C0] flex items-center gap-1.5">
                <Leaf className="w-3.5 h-3.5" />
                {lang === 'hi' ? 'इस मौसम का आयुर्वेदिक सुझाव' : 'Seasonal Ayurveda Prescription'}
              </p>
              <p className="text-sm text-[#F6F8F9] leading-relaxed">
                {lang === 'hi' ? selectedSeason.ayurvedicRitualTipHi : selectedSeason.ayurvedicRitualTip}
              </p>
            </div>

            {festival && (
              <div className="rounded-xl bg-[#003B46]/85 border border-[#7DD3C0]/35 p-5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7DD3C0]">
                    {lang === 'hi' ? 'सक्रिय भारतीय त्यौहार ऑफर' : 'Active Pan-India Festival Code'}
                  </p>
                  <p className="text-sm font-semibold text-white mt-0.5 truncate">
                    {lang === 'hi' ? festival.nameHi : festival.nameEn}
                  </p>
                  <p className="text-xs text-[#F6F8F9]/80 mt-0.5 tabular-nums">
                    {lang === 'hi'
                      ? `${festival.discountPercent}% छूट स्वतः लागू (कोड: ${activePromoCode || festival.code})`
                      : `${festival.discountPercent}% OFF Auto-Applied (${activePromoCode || festival.code})`}
                  </p>
                </div>
                <Link
                  to="/cart"
                  className="px-3.5 py-2 rounded-lg bg-[#00796B] text-white text-xs font-bold hover:bg-[#005B4F] transition-colors whitespace-nowrap shrink-0"
                >
                  {lang === 'hi' ? 'लागू ऑफर देखें' : 'View Offer'}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Auto-Updated Seasonal Recommended Products */}
      {seasonalProducts.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl font-semibold text-[#0F172A]">
              {lang === 'hi'
                ? `${selectedSeason.monthNameHi} के मौसम के लिए उपयुक्त उत्पाद`
                : `Automatically Curated for Kashmir’s ${selectedSeason.monthName} Climate`}
            </h3>
            <span className="text-xs text-[#64748B] tabular-nums">
              {seasonalProducts.length} {lang === 'hi' ? 'सिफारिशें' : 'seasonal picks'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {seasonalProducts.map((product) => (
              <ProductCard key={`${selectedSeason.monthIndex}-${product.id}`} product={product} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
