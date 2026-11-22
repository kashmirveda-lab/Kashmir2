import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CloudRain,
  MapPin,
  PackageCheck,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Snowflake,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { KhatambandFrieze } from './KashmirMotifs';
import {
  deliveryAudioEngine,
  NARRATION_EN,
  NARRATION_HI,
  type DeliveryFilmSceneType,
} from '../lib/deliveryAudioEngine';

interface FilmScene {
  id: DeliveryFilmSceneType;
  imageUrl: string;
  altEn: string;
  altHi: string;
  labelEn: string;
  labelHi: string;
  regionEn: string;
  regionHi: string;
  weatherEn: string;
  weatherHi: string;
  titleEn: string;
  titleHi: string;
  captionEn: string;
  captionHi: string;
  initialScale: number;
  targetScale: number;
  initialX: string;
  targetX: string;
  initialY: string;
  targetY: string;
}

interface StateWeatherTag {
  stateEn: string;
  stateHi: string;
  weatherEn: string;
  weatherHi: string;
  sceneIndex: number;
}

const BRAND_LOGO_URL = '/assets/aistudio/WhatsApp_Image_2026-11-19_at_7.53.57_PM_a9ed166b.jpeg';
const SCENE_DURATION_MS = 6000;

const PAN_INDIA_STATES: StateWeatherTag[] = [
  {
    stateEn: 'J&K & Himachal',
    stateHi: 'कश्मीर व हिमाचल',
    weatherEn: '-2°C Snow',
    weatherHi: 'बर्फ़बारी',
    sceneIndex: 0,
  },
  {
    stateEn: 'Uttarakhand & Ladakh',
    stateHi: 'लद्दाख व उत्तराखंड',
    weatherEn: 'Alpine Frost',
    weatherHi: 'सर्द हवाएँ',
    sceneIndex: 0,
  },
  {
    stateEn: 'Maharashtra & Kerala',
    stateHi: 'महाराष्ट्र व केरल',
    weatherEn: 'Monsoon Rain',
    weatherHi: 'मानसून बारिश',
    sceneIndex: 1,
  },
  {
    stateEn: 'Assam & North-East',
    stateHi: 'असम व पूर्वोत्तर',
    weatherEn: 'Heavy Rains',
    weatherHi: 'तेज़ बरसात',
    sceneIndex: 1,
  },
  {
    stateEn: 'Rajasthan & Gujarat',
    stateHi: 'राजस्थान व गुजरात',
    weatherEn: '41°C Sunny',
    weatherHi: 'चिलचिलाती धूप',
    sceneIndex: 2,
  },
  {
    stateEn: 'Delhi NCR, UP & Bengal',
    stateHi: 'दिल्ली, यूपी व बंगाल',
    weatherEn: 'City Express',
    weatherHi: 'हर मौसम एक्सप्रेस',
    sceneIndex: 2,
  },
  {
    stateEn: 'Karnataka & Telangana',
    stateHi: 'कर्नाटक व तेलंगाना',
    weatherEn: 'Pleasant Breeze',
    weatherHi: 'सुहावना मौसम',
    sceneIndex: 3,
  },
  {
    stateEn: 'Tamil Nadu · Kanyakumari',
    stateHi: 'कन्याकुमारी (तमिलनाडु)',
    weatherEn: 'Coastal Sun',
    weatherHi: 'समुद्री तट',
    sceneIndex: 3,
  },
];

const DELIVERY_SCENES: FilmScene[] = [
  {
    id: 'snow',
    imageUrl: '/src/assets/images/panindia_kashmir_snow_delivery_1795202401201.jpg',
    altEn: 'Kashmir Ayurveda courier rider carrying branded lotus box through snowy Himalayas',
    altHi: 'बर्फ़बारी के बीच कश्मीर आयुर्वेदा लोगो वाले बॉक्स के साथ आगे बढ़ता कूरियर राइडर',
    labelEn: '1. Kashmir · Snowfall',
    labelHi: '1. कश्मीर · बर्फ़बारी',
    regionEn: 'Jammu & Kashmir · Himachal · Ladakh',
    regionHi: 'जम्मू-कश्मीर · हिमाचल · लद्दाख',
    weatherEn: 'Sub-Zero Snowfall',
    weatherHi: 'बर्फ़बारी (-2°C)',
    titleEn: 'Safe Dispatch Through Himalayan Snow',
    titleHi: 'कश्मीर की बर्फ़बारी से सुरक्षित शुरुआत',
    captionEn:
      'From snow-covered valleys in Kashmir & Himachal, every insulated Kashmir Ayurveda box leaves sealed against sub-zero cold.',
    captionHi:
      'जम्मू-कश्मीर और हिमाचल की घनी बर्फ़बारी में भी हमारा इन्सुलेटेड पार्सल पूरी सुरक्षा के साथ रवाना होता है।',
    initialScale: 1.0,
    targetScale: 1.08,
    initialX: '-1.2%',
    targetX: '1.2%',
    initialY: '0%',
    targetY: '-0.8%',
  },
  {
    id: 'rain',
    imageUrl: '/src/assets/images/panindia_monsoon_rain_delivery_1795202401415.jpg',
    altEn: 'Kashmir Ayurveda courier rider delivering through heavy monsoon rain in India',
    altHi: 'तेज़ मानसून बारिश में कश्मीर आयुर्वेदा लोगो वाले वाटरप्रूफ बॉक्स के साथ डिलीवरी',
    labelEn: '2. Coastal · Monsoon',
    labelHi: '2. महाराष्ट्र/केरल · बारिश',
    regionEn: 'Maharashtra · Kerala · Assam · Goa',
    regionHi: 'महाराष्ट्र · केरल · असम · गोवा',
    weatherEn: 'Heavy Monsoon Rain',
    weatherHi: 'तेज़ मानसून बारिश',
    titleEn: 'Dry & Protected in Pouring Rain',
    titleHi: 'मूसलाधार बारिश में भी बिल्कुल सूखा व सुरक्षित',
    captionEn:
      'Through heavy monsoon showers in Maharashtra, Kerala, and the North-East, our waterproof courier carriers protect every formulation.',
    captionHi:
      'महाराष्ट्र, केरल और पूर्वोत्तर की तेज़ बारिश के बीच भी वाटरप्रूफ पैकिंग हर बोतल और केसर बॉक्स को सुरक्षित रखती है।',
    initialScale: 1.08,
    targetScale: 1.0,
    initialX: '1.2%',
    targetX: '-1.2%',
    initialY: '-0.6%',
    targetY: '0.6%',
  },
  {
    id: 'sun',
    imageUrl: '/src/assets/images/panindia_sun_rajasthan_packing_1795202401458.jpg',
    altEn: 'Kashmir Ayurveda branded sealed packing cartons ready for delivery in sunny Rajasthan',
    altHi: 'तेज़ धूप में भी सभी राज्यों के लिए तैयार कश्मीर आयुर्वेदा के सुरक्षित पार्सल बॉक्स',
    labelEn: '3. Plains · Bright Sun',
    labelHi: '3. राजस्थान/दिल्ली · तेज़ धूप',
    regionEn: 'Rajasthan · Gujarat · Delhi NCR · MP · UP',
    regionHi: 'राजस्थान · गुजरात · दिल्ली · एमपी · यूपी',
    weatherEn: 'Bright Sunny Heat (41°C)',
    weatherHi: 'तेज़ धूप व गर्मी (41°C)',
    titleEn: 'Heat-Shielded Express Packing Across Every State',
    titleHi: 'तेज़ धूप में भी हीट-प्रूफ सुरक्षित पैकिंग',
    captionEn:
      'Uniform Kashmir Ayurveda tamper-proof cartons shield saffron, shilajit & honey from heat across Rajasthan, Gujarat, Delhi & central plains.',
    captionHi:
      'राजस्थान, गुजरात, दिल्ली व पूरे मध्य भारत की तेज़ गर्मी में भी एक जैसी सुरक्षित ब्रांडेड पैकिंग ताज़गी बनाए रखती है।',
    initialScale: 1.0,
    targetScale: 1.07,
    initialX: '0%',
    targetX: '-1%',
    initialY: '0.6%',
    targetY: '-0.5%',
  },
  {
    id: 'home',
    imageUrl: '/src/assets/images/panindia_kanyakumari_home_delivery_1795202400765.jpg',
    altEn: 'Smiling Indian customer in casual shirt receiving branded Kashmir Ayurveda parcel at his sunlit Kanyakumari home',
    altHi: 'कन्याकुमारी में अपने घर के दरवाज़े पर कश्मीर आयुर्वेदा का पार्सल पाकर मुस्कुराता हुआ ग्राहक',
    labelEn: '4. Kanyakumari · Home',
    labelHi: '4. कन्याकुमारी · घर पर डिलीवरी',
    regionEn: 'Karnataka · Andhra · Tamil Nadu (Kanyakumari)',
    regionHi: 'कर्नाटक · आंध्र · तमिलनाडु (कन्याकुमारी)',
    weatherEn: 'Warm Coastal Breeze',
    weatherHi: 'तटीय धूप व हवा',
    titleEn: 'Delivered Safely From Kashmir to Kanyakumari',
    titleHi: 'कश्मीर से कन्याकुमारी तक हर घर में सुरक्षित प्रवेश',
    captionEn:
      'All 28 states & 8 union territories — every family from Kashmir to Kanyakumari welcomes their pure Kashmir Ayurveda box safely home.',
    captionHi:
      'भारत के सभी 28 राज्यों और 8 केंद्र शासित प्रदेशों में — कश्मीर से कन्याकुमारी तक हर ग्राहक अपने घर में सुरक्षित पार्सल प्राप्त करता है।',
    initialScale: 1.06,
    targetScale: 1.0,
    initialX: '-1%',
    targetX: '1%',
    initialY: '0%',
    targetY: '-0.6%',
  },
];

export function KashmirDelivery3DBanner() {
  const { lang } = useLanguage();
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const activeScene = DELIVERY_SCENES[sceneIdx] || DELIVERY_SCENES[0];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % DELIVERY_SCENES.length);
    }, SCENE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => {
    if (soundEnabled) {
      deliveryAudioEngine.setSceneMood(activeScene.id);
    }
  }, [activeScene.id, soundEnabled]);

  useEffect(() => {
    return () => {
      deliveryAudioEngine.dispose();
    };
  }, []);

  const handleToggleSound = () => {
    if (soundEnabled) {
      deliveryAudioEngine.disable();
      setSoundEnabled(false);
    } else {
      deliveryAudioEngine.enable(activeScene.id, lang, true);
      setSoundEnabled(true);
    }
  };

  const handleReplayAudioStory = () => {
    setSceneIdx(0);
    setIsPlaying(true);
    deliveryAudioEngine.enable('snow', lang, true);
    setSoundEnabled(true);
  };

  const handleSelectScene = (index: number) => {
    setSceneIdx(index);
    if (soundEnabled) {
      deliveryAudioEngine.setSceneMood(DELIVERY_SCENES[index].id);
    }
  };

  const renderWeatherIcon = (id: DeliveryFilmSceneType) => {
    switch (id) {
      case 'snow':
        return <Snowflake className="w-3.5 h-3.5 text-[#CFE8EE] shrink-0" />;
      case 'rain':
        return <CloudRain className="w-3.5 h-3.5 text-[#9CD9E6] shrink-0" />;
      case 'sun':
        return <Sun className="w-3.5 h-3.5 text-[#F2C56D] shrink-0" />;
      case 'home':
      default:
        return <PackageCheck className="w-3.5 h-3.5 text-[#E6AA3A] shrink-0" />;
    }
  };

  return (
    <div className="mt-5">
      <div className="relative rounded-2xl overflow-hidden border-2 border-[#C97A16]/45 bg-[#0D3B49] shadow-[0_20px_42px_-24px_rgba(13,59,73,0.38)]">
        {/* Main Real-Life Cinema Showcase Stage */}
        <div className="relative min-h-[420px] sm:min-h-[470px] lg:min-h-[500px] overflow-hidden bg-[#07242C] flex flex-col justify-between">
          {/* Child 1: Ken Burns Motion Image Background */}
          <div className="absolute inset-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeScene.id}
                initial={{ opacity: 0.25 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.2 }}
                transition={{ duration: 0.85, ease: 'easeInOut' }}
                className="absolute inset-0"
              >
                <motion.img
                  src={activeScene.imageUrl}
                  alt={lang === 'hi' ? activeScene.altHi : activeScene.altEn}
                  referrerPolicy="no-referrer"
                  initial={{
                    scale: activeScene.initialScale,
                    x: activeScene.initialX,
                    y: activeScene.initialY,
                  }}
                  animate={{
                    scale: isPlaying ? activeScene.targetScale : activeScene.initialScale,
                    x: isPlaying ? activeScene.targetX : activeScene.initialX,
                    y: isPlaying ? activeScene.targetY : activeScene.initialY,
                  }}
                  transition={{
                    duration: SCENE_DURATION_MS / 1000 + 0.8,
                    ease: 'linear',
                  }}
                  className="w-full h-full object-cover object-center select-none"
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Child 2: High-Contrast Atmospheric Scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#07242C]/96 via-[#07242C]/28 to-[#07242C]/50 pointer-events-none"
          />

          {/* Child 3 (Focused Bar): Official Website Logo + Pan-India Route & Audio Trigger */}
          <div className="relative z-10 p-3.5 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Brand Website Logo Crest Pill */}
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#E6AA3A]/50 bg-[#F6F9FB] px-2.5 py-1 shadow-sm">
                <img
                  src={BRAND_LOGO_URL}
                  alt="Kashmir Ayurveda Logo"
                  referrerPolicy="no-referrer"
                  className="h-7 sm:h-8 w-auto object-contain"
                />
              </div>

              {/* Active Indian Region & Weather Pill */}
              <div className="inline-flex items-center gap-2 rounded-lg border border-[#E6AA3A]/40 bg-[#07242C]/88 px-3 py-1.5 text-xs font-semibold text-[#F6F9FB]">
                {renderWeatherIcon(activeScene.id)}
                <span className="whitespace-nowrap">
                  {lang === 'hi' ? activeScene.regionHi : activeScene.regionEn}
                </span>
                <span className="text-white/35" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#E6AA3A] whitespace-nowrap">
                  {lang === 'hi' ? activeScene.weatherHi : activeScene.weatherEn}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggleSound}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap border ${
                soundEnabled
                  ? 'bg-[#C97A16] border-[#E6AA3A] text-[#07242C] hover:bg-[#E6AA3A]'
                  : 'bg-[#07242C]/90 border-white/25 text-[#F6F9FB] hover:border-[#E6AA3A]'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 shrink-0" />
              ) : (
                <VolumeX className="w-4 h-4 shrink-0 text-[#E6AA3A]" />
              )}
              <span>
                {soundEnabled
                  ? lang === 'hi'
                    ? 'आवाज़ चालू है (बंद करें)'
                    : 'Sound On (Mute)'
                  : lang === 'hi'
                    ? 'वॉइस और साउंड सुनें'
                    : 'Play Voice & Sound'}
              </span>
            </button>
          </div>

          {/* Child 4: Narrative Intention + Pan-India States Weather Grid + Scene Stepper */}
          <div className="relative z-10 p-4 sm:p-6 pt-10 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="max-w-3xl space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#E6AA3A]">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>
                    {lang === 'hi'
                      ? 'कश्मीर से कन्याकुमारी तक · पैन-इंडिया हर मौसम डिलीवरी'
                      : 'Kashmir to Kanyakumari · Pan-India All-Weather Delivery'}
                  </span>
                </div>

                <h3 className="font-display text-lg sm:text-2xl font-semibold text-white leading-snug">
                  {lang === 'hi' ? NARRATION_HI : NARRATION_EN}
                </h3>

                <p className="text-xs sm:text-sm text-[#F6F9FB]/85 leading-relaxed">
                  {lang === 'hi' ? activeScene.captionHi : activeScene.captionEn}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-start lg:self-end">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#F6F9FB] hover:bg-white text-[#07242C] px-3 py-2 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>
                    {isPlaying
                      ? lang === 'hi'
                        ? 'रोकें'
                        : 'Pause'
                      : lang === 'hi'
                        ? 'चलाएँ'
                        : 'Play'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleReplayAudioStory}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-[#07242C]/85 hover:border-[#E6AA3A] text-[#F6F9FB] px-3 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{lang === 'hi' ? 'शुरू से सुनें' : 'Replay Story'}</span>
                </button>
              </div>
            </div>

            {/* Pan-India State Weather Coverage Strip (All States · Interactive Filter) */}
            <div className="pt-2 border-t border-white/15">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D7ECEF] mb-2">
                <MapPin className="w-3 h-3 text-[#E6AA3A] shrink-0" />
                <span>
                  {lang === 'hi'
                    ? 'भारत के हर राज्य व हर मौसम में लाइव सुरक्षित डिलीवरी (राज्य चुनें):'
                    : 'Safe Doorstep Delivery Across Every Indian State & Weather (Select Region):'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PAN_INDIA_STATES.map((st) => {
                  const isMatch = st.sceneIndex === sceneIdx;
                  return (
                    <button
                      key={st.stateEn}
                      type="button"
                      onClick={() => handleSelectScene(st.sceneIndex)}
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer border ${
                        isMatch
                          ? 'bg-[#C97A16] border-[#E6AA3A] text-[#07242C] font-bold'
                          : 'bg-[#07242C]/80 border-white/15 text-[#F6F9FB]/85 hover:border-[#E6AA3A]/60'
                      }`}
                    >
                      <span>{lang === 'hi' ? st.stateHi : st.stateEn}</span>
                      <span className={isMatch ? 'text-[#07242C]/80' : 'text-[#E6AA3A]'}>
                        · {lang === 'hi' ? st.weatherHi : st.weatherEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4-Scene Story Stepper Tabs with Live Progress */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {DELIVERY_SCENES.map((sceneItem, idx) => {
                const isActive = idx === sceneIdx;
                return (
                  <button
                    key={sceneItem.id}
                    type="button"
                    onClick={() => handleSelectScene(idx)}
                    className={`relative overflow-hidden rounded-lg px-3 py-2 text-left transition-colors cursor-pointer border ${
                      isActive
                        ? 'bg-[#0D3B49] border-[#E6AA3A]/80 text-white'
                        : 'bg-[#07242C]/75 border-white/10 text-[#F6F9FB]/75 hover:text-white hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                      {renderWeatherIcon(sceneItem.id)}
                      <span className="truncate">
                        {lang === 'hi' ? sceneItem.labelHi : sceneItem.labelEn}
                      </span>
                    </div>
                    {isActive && (
                      <motion.div
                        key={`progress-${sceneItem.id}-${isPlaying ? 'run' : 'pause'}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: isPlaying ? 1 : 0.35 }}
                        transition={{
                          duration: isPlaying ? SCENE_DURATION_MS / 1000 : 0.3,
                          ease: 'linear',
                        }}
                        style={{ transformOrigin: 'left center' }}
                        className="absolute inset-x-0 bottom-0 h-0.5 bg-[#E6AA3A]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        <KhatambandFrieze tone="dark" className="bg-[#102B38]" />
      </div>
    </div>
  );
}
