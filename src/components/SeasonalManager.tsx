import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CloudRain,
  Flower2,
  MountainSnow,
  Snowflake,
  Sparkles,
  Sun,
  Thermometer,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  getKashmirSeasonForMonth,
  toLocalDateString,
  type KashmirWeatherType,
} from '../lib/kashmirSeasonsAndFestivals';

interface SeasonalVisualTheme {
  id: 'winter' | 'spring' | 'summer' | 'monsoon' | 'autumn';
  heroImage: string;
  accentThumb: string;
  imageAltEn: string;
  imageAltHi: string;
  gradientScrim: string;
  borderClass: string;
  accentTextClass: string;
  ctaBgClass: string;
  themeLabelEn: string;
  themeLabelHi: string;
  dailyDispatchesEn: string[];
  dailyDispatchesHi: string[];
}

const SEASONAL_THEMES: Record<SeasonalVisualTheme['id'], SeasonalVisualTheme> = {
  winter: {
    id: 'winter',
    heroImage: '/src/assets/images/kashmir_snow_mountains_1795109569476.jpg',
    accentThumb: '/src/assets/images/concern_calm_kahwa_1795108849354.jpg',
    imageAltEn: 'Snow-covered Himalayan peaks and winter valley in Kashmir',
    imageAltHi: 'कश्मीर की बर्फ से ढकी हिमालयी चोटियाँ और बर्फीली घाटी',
    gradientScrim: 'from-[#8E0921]/95 via-[#8E0921]/88 to-[#8E0921]/80',
    borderClass: 'border-[#D44760]',
    accentTextClass: 'text-[#CFE8EE]',
    ctaBgClass: 'bg-[#FCEEEF] text-[#8E0921] hover:bg-white',
    themeLabelEn: 'Snowy Valley Winter',
    themeLabelHi: 'बर्फीला कश्मीरी शीत ऋतु',
    dailyDispatchesEn: [
      'Snowflakes settle across Pampore Karewas — fortify daily warmth with Mongra Saffron & Gold Shilajit.',
      'Sub-zero frost sweeps Gulmarg & Pulwama; Kashmiri homes steep steaming Saffron Kahwa with Raw Sulai Honey.',
      'Winter Chillai winds call for deep immunity rituals — soak saffron strands in warm Mamra almond milk.',
    ],
    dailyDispatchesHi: [
      'पाम्पोर व गुलमर्ग की पहाड़ियों पर बर्फबारी — मोंगरा केसर और गोल्ड शिलाजीत से सर्दी में भीतर से गर्म रहें।',
      'कड़ाके की ठंड में कश्मीरी घरों में व्हाइट सुलई शहद व केसर कहवा से दैनिक रोग-प्रतिरोधक शक्ति बढ़ाई जाती है।',
      'बर्फीली हवाओं के बीच मामरा बादाम व शुद्ध केसर युक्त गुनगुना दूध शरीर को ऊर्जा और गर्माहट देता है।',
    ],
  },
  spring: {
    id: 'spring',
    heroImage: '/src/assets/images/story_pampore_valley_1795009090173.jpg',
    accentThumb: '/src/assets/images/cat_oils_1795009092912.jpg',
    imageAltEn: 'Blooming Chinar leaves and spring orchards across Kashmir valley',
    imageAltHi: 'कश्मीर घाटी में खिले चिनार के पत्ते और बसंत के बाग़ान',
    gradientScrim: 'from-[#8E0921]/95 via-[#8E0921]/88 to-[#B90E2E]/80',
    borderClass: 'border-[#D44760]',
    accentTextClass: 'text-[#F7D7DF]',
    ctaBgClass: 'bg-[#FAF6F0] text-[#8E0921] hover:bg-[#FCEEEF]',
    themeLabelEn: 'Blooming Chinar & Spring',
    themeLabelHi: 'खिला चिनार और बसंत बहार',
    dailyDispatchesEn: [
      'Fresh green Chinar buds & Badamwari almond blossoms unfold — celebrate spring renewal with cold-pressed oils.',
      'Cool alpine breezes drift across Srinagar orchards while bees gather pure spring valley nectar.',
      'Seasonal balance starts today — gently cleanse with raw forest honey & aromatic Kashmiri Kahwa.',
    ],
    dailyDispatchesHi: [
      'ताज़ा चिनार की कोपलें और बादामवारी के गुलाबी फूल खिल उठे हैं — कोल्ड-प्रेस्ड बादाम तेल से बसंत का स्वागत करें।',
      'श्रीनगर व पुलवामा की सुहावनी हवा में मधुमक्खियाँ ताज़ा जंगली पराग व कच्चा शहद संकलित कर रही हैं।',
      'ऋतु परिवर्तन में कफ संतुलन हेतु कच्चा सुलई शहद और मसालेदार कश्मीरी कहवा सर्वोत्तम है।',
    ],
  },
  summer: {
    id: 'summer',
    heroImage: '/src/assets/images/real_ladakh_seabuckthorn_1795109970332.jpg',
    accentThumb: '/src/assets/images/concern_immunity_elixir_1795108849330.jpg',
    imageAltEn: 'Sunlit Himalayan meadows and Ladakh mountain passes',
    imageAltHi: 'धूप से जगमगाती हिमालयी चरागाहें और लद्दाख की पहाड़ियाँ',
    gradientScrim: 'from-[#8E0921]/94 via-[#8E0921]/86 to-[#B90E2E]/78',
    borderClass: 'border-[#D44760]',
    accentTextClass: 'text-[#F2C56D]',
    ctaBgClass: 'bg-[#E3A41B] text-[#8E0921] hover:bg-[#F2C56D]',
    themeLabelEn: 'Sunlit Alpine Summer',
    themeLabelHi: 'सुनहरी हिमालयी ग्रीष्म ऋतु',
    dailyDispatchesEn: [
      'High Himalayan passes open under crisp mountain sun — ideal for Ladakh Sea Buckthorn Omega-7 hydration.',
      'Sunlight gently cures mineral-rich Himalayan Shilajit resin with Triphala decoction on mountain stones.',
      'Cool summer rituals: Morning soaked Mamra almonds paired with saffron & chilled wild berry juice.',
    ],
    dailyDispatchesHi: [
      'ऊँचे हिमालयी दर्रे साफ धूप में खुल चुके हैं — लद्दाख सी बकथॉर्न ओमेगा-7 से दिनभर तरोताज़ा रहें।',
      'पहाड़ी धूप में त्रिफला क्वाथ द्वारा स्वर्ण-ग्रेड शिलाजीत का पारंपरिक सूर्य-शोधन किया जा रहा है।',
      'गर्मियों की ठंडक: रात भर भिगोए मामरा बादाम और सी बकथॉर्न जूस से शरीर को शीतल पोषण दें।',
    ],
  },
  monsoon: {
    id: 'monsoon',
    heroImage: '/src/assets/images/cat_herbs_1795009092952.jpg',
    accentThumb: '/src/assets/images/concern_vitality_shilajit_1795108849060.jpg',
    imageAltEn: 'Rain-washed Himalayan herbs and misty conifer valleys',
    imageAltHi: 'बारिश में धुली हिमालयी जड़ी-बूटियाँ और धुंध भरी वादियाँ',
    gradientScrim: 'from-[#8E0921]/95 via-[#8E0921]/88 to-[#B90E2E]/80',
    borderClass: 'border-[#D44760]',
    accentTextClass: 'text-[#D7ECEF]',
    ctaBgClass: 'bg-[#FAF6F0] text-[#8E0921] hover:bg-[#FCEEEF]',
    themeLabelEn: 'Misty Highland Monsoon',
    themeLabelHi: 'धुंध भरी पहाड़ी वर्षा ऋतु',
    dailyDispatchesEn: [
      'Gentle valley mists nourish wild Himalayan Ashwagandha & forest berries — reinforce monsoon immunity daily.',
      'Rain-washed air sweeps pine ridges while raw forest bees build crisp aromatic comb honey.',
      'Protect digestion during humid weeks with warm spiced Kashmiri Kahwa & raw Sulai honey.',
    ],
    dailyDispatchesHi: [
      'पहाड़ी धुंध व हल्की फुहारें जंगली अश्वगंधा व बेरी को पोषण दे रही हैं — दैनिक इम्युनिटी मजबूत रखें।',
      'बारिश के मौसम में ऊँचे चीड़ के जंगलों में मधुमक्खियाँ शुद्ध कच्चा पहाड़ी शहद तैयार कर रही हैं।',
      'मानसून पाचन व ऊर्जा के लिए गरमागरम केसर कहवा और शुद्ध कश्मीरी शहद का सेवन करें।',
    ],
  },
  autumn: {
    id: 'autumn',
    heroImage: '/src/assets/images/hero_kashmir_saffron_1795009089993.jpg',
    accentThumb: '/src/assets/images/cat_saffron_1795009090608.jpg',
    imageAltEn: 'Golden autumn Chinar groves and violet saffron fields of Pampore',
    imageAltHi: 'पाम्पोर के केसर के खेत और सुनहरे चिनार वृक्षों की शरद ऋतु',
    gradientScrim: 'from-[#8E0921]/95 via-[#9F0B25]/88 to-[#8E0921]/82',
    borderClass: 'border-[#D44760]',
    accentTextClass: 'text-[#E3A41B]',
    ctaBgClass: 'bg-[#FAF6F0] text-[#8E0921] hover:bg-[#FCEEEF]',
    themeLabelEn: 'Golden Chinar & Saffron Harvest',
    themeLabelHi: 'सुनहरा चिनार व पाम्पोर केसर फसल',
    dailyDispatchesEn: [
      'Crimson Chinar canopies glow across the valley while pre-dawn harvesters pick fresh Pampore Mongra saffron.',
      'Golden Harud sunshine cures newly harvested crimson saffron threads & fresh-crop Pulwama walnuts.',
      'Autumn radiance ritual: Pair fresh Grade-A1 Mongra Saffron with raw White Sulai honey.',
    ],
    dailyDispatchesHi: [
      'लाल-सुनहरे चिनार के बीच पाम्पोर में सूर्योदय से पहले हाथ से ताज़ा ग्रेड-A1 मोंगरा केसर चुना जा रहा है।',
      'शरद की सुनहरी धूप में ताज़ी केसर फसल, कागज़ी अखरोट और व्हाइट सुलई शहद तैयार हो रहे हैं।',
      'बदलते मौसम में त्वचा व स्वास्थ्य के लिए ताज़ा मोंगरा केसर और व्हाइट सुलई शहद अपनाएँ।',
    ],
  },
};

function getThemeIdForMonth(monthIndex: number): SeasonalVisualTheme['id'] {
  if (monthIndex === 10 || monthIndex === 11 || monthIndex === 0 || monthIndex === 1) {
    return 'winter';
  }
  if (monthIndex === 2 || monthIndex === 3) {
    return 'spring';
  }
  if (monthIndex === 4 || monthIndex === 5) {
    return 'summer';
  }
  if (monthIndex === 6 || monthIndex === 7) {
    return 'monsoon';
  }
  return 'autumn';
}

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / 86400000);
}

function renderWeatherIcon(type: KashmirWeatherType, className = 'w-4 h-4') {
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

export function SeasonalManager() {
  const { lang } = useLanguage();
  const [dateKey, setDateKey] = useState<string>(() => toLocalDateString(new Date()));

  const dismissStorageKey = `ka_seasonal_banner_dismissed_${dateKey}`;
  const [dismissedToday, setDismissedToday] = useState<boolean>(() => {
    if (typeof sessionStorage === 'undefined') return false;
    try {
      return sessionStorage.getItem(`ka_seasonal_banner_dismissed_${toLocalDateString(new Date())}`) === '1';
    } catch {
      return false;
    }
  });

  // Automatically detect calendar rollover every day (at midnight + on tab focus/visibility return)
  useEffect(() => {
    const syncDateKey = () => {
      const latest = toLocalDateString(new Date());
      setDateKey((prev) => (prev === latest ? prev : latest));
    };

    const scheduleMidnightRefresh = () => {
      const now = new Date();
      const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 2);
      const msUntilMidnight = Math.max(5000, nextMidnight.getTime() - now.getTime());
      return window.setTimeout(() => {
        syncDateKey();
      }, msUntilMidnight);
    };

    const handleVisibilityOrFocus = () => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        syncDateKey();
      }
    };

    const timerId = scheduleMidnightRefresh();
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      window.clearTimeout(timerId);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [dateKey]);

  const currentDate = useMemo(() => new Date(`${dateKey}T12:00:00`), [dateKey]);
  const monthIndex = currentDate.getMonth();
  const season = useMemo(() => getKashmirSeasonForMonth(monthIndex), [monthIndex]);
  const theme = SEASONAL_THEMES[getThemeIdForMonth(monthIndex)];

  const dailyDispatchIndex = useMemo(() => {
    const doy = getDayOfYear(currentDate);
    return doy % theme.dailyDispatchesEn.length;
  }, [currentDate, theme.dailyDispatchesEn.length]);

  const formattedToday = useMemo(
    () =>
      currentDate.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    [currentDate, lang]
  );

  const primaryCategorySlug = season.recommendedCategories[0] || 'kashmiri-saffron';

  const handleDismiss = () => {
    setDismissedToday(true);
    try {
      sessionStorage.setItem(dismissStorageKey, '1');
    } catch {
      // Ignore storage error
    }
  };

  if (dismissedToday) return null;

  const dailyMessage =
    lang === 'hi'
      ? theme.dailyDispatchesHi[dailyDispatchIndex]
      : theme.dailyDispatchesEn[dailyDispatchIndex];

  const compactTemp = season.temperatureC.split(' to ')[0].trim();

  return (
    <section
      aria-label={lang === 'hi' ? 'दैनिक कश्मीर मौसम बैनर' : 'Daily Kashmir Seasonal Weather Banner'}
      data-season-theme={theme.id}
      data-season-month={season.monthName}
      className={`relative overflow-hidden border-b ${theme.borderClass} bg-[#8E0921] text-[#FAF6F0] no-print`}
    >
      {/* Background seasonal Kashmir photograph + high-contrast gradient scrim */}
      <img
        src={theme.heroImage}
        alt={lang === 'hi' ? theme.imageAltHi : theme.imageAltEn}
        className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
      />
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-gradient-to-r ${theme.gradientScrim}`}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-2.5 flex items-center justify-between gap-2.5 sm:gap-4">
        {/* Left: Compact Weather Icon / Thumb + Concise Single-Line Kashmir Climate Status */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          <div className="hidden md:block w-10 h-10 rounded-lg overflow-hidden border border-white/20 shrink-0 bg-[#B90E2E]">
            <img
              src={theme.accentThumb}
              alt={lang === 'hi' ? season.seasonNameHi : season.seasonName}
              className="w-full h-full object-cover"
            />
          </div>

          <div
            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0 ${theme.accentTextClass}`}
          >
            {renderWeatherIcon(season.weatherType, 'w-3.5 h-3.5 sm:w-4 sm:h-4')}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-semibold leading-tight">
              <span className={`truncate ${theme.accentTextClass}`}>
                {lang === 'hi' ? theme.themeLabelHi : theme.themeLabelEn}
              </span>
              <span className="text-white/35 shrink-0" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-0.5 font-mono text-[#E3A41B] tabular-nums shrink-0">
                <Thermometer className="w-3 h-3 shrink-0" />
                <span className="sm:hidden">{compactTemp}</span>
                <span className="hidden sm:inline">{season.temperatureC}</span>
              </span>
              <span className="text-white/35 hidden md:inline shrink-0" aria-hidden="true">
                ·
              </span>
              <span className="text-white/90 tabular-nums hidden md:inline shrink-0">
                {lang === 'hi' ? season.monthNameHi : season.monthName} ({formattedToday})
              </span>
            </div>

            <p className="text-[11px] sm:text-xs text-white/85 leading-snug truncate mt-0.5">
              {dailyMessage}
            </p>
          </div>
        </div>

        {/* Right: Sleek Inline CTA + Dismiss */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Link
            to={`/category/${primaryCategorySlug}`}
            className={`inline-flex items-center gap-1 px-3 py-1 sm:px-4 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${theme.ctaBgClass}`}
          >
            <span className="sm:hidden">{lang === 'hi' ? 'संग्रह' : 'Explore'}</span>
            <span className="hidden sm:inline">
              {lang === 'hi'
                ? `${season.monthNameHi} विशेष संग्रह`
                : `Shop ${season.shortLabel} Rituals`}
            </span>
            <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </Link>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label={lang === 'hi' ? 'मौसम बैनर छिपाएँ' : 'Dismiss seasonal weather banner'}
            className="p-1 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
