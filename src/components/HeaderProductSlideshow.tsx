import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { ChinarGlyph } from './KashmirMotifs';

interface HeaderSlide {
  id: string;
  tabEn: string;
  tabHi: string;
  eyebrowEn: string;
  eyebrowHi: string;
  titleEn: string;
  titleHi: string;
  detailEn: string;
  detailHi: string;
  to: string;
  imageUrl: string;
}

const HEADER_SLIDES: HeaderSlide[] = [
  {
    id: 'saffron',
    tabEn: 'Mongra Saffron',
    tabHi: 'मोंगरा केसर',
    eyebrowEn: 'GI-Tagged Pampore · Grade-A1 Harvest',
    eyebrowHi: 'पाम्पोर GI-टैग · ग्रेड-A1 फसल',
    titleEn: 'Kashmiri Mongra Saffron',
    titleHi: 'शुद्ध कश्मीरी मोंगरा केसर',
    detailEn: 'Hand-picked crimson stigmas rich in crocin aroma & purity.',
    detailHi: 'सूर्योदय से पहले हाथ से चुने गए गहरे लाल शुद्ध केसर के रेशे।',
    to: '/product/pampore-grade-a1-mongra-saffron',
    imageUrl: '/src/assets/images/cat_saffron_1795009090608.jpg',
  },
  {
    id: 'walnuts',
    tabEn: 'Kagzi Walnuts',
    tabHi: 'कागज़ी अखरोट',
    eyebrowEn: 'Pulwama Orchard Crop · Hand-Cracked',
    eyebrowHi: 'पुलवामा बाग़ान · हाथ से छीले',
    titleEn: 'Kashmiri Kagzi Walnuts',
    titleHi: 'कश्मीरी कागज़ी अखरोट की गिरी',
    detailEn: 'Unbleached snow-white halves abundant in natural omega fats.',
    detailHi: 'बिना ब्लीच की ताज़ा सफ़ेद अखरोट की गिरी — मस्तिष्क व हृदय हेतु उत्तम।',
    to: '/product/snow-white-kashmiri-kagzi-walnut-kernels',
    imageUrl: '/src/assets/images/cat_dryfruits_1795009092003.jpg',
  },
  {
    id: 'kahwa',
    tabEn: 'Kahwa Tea',
    tabHi: 'कहवा चाय',
    eyebrowEn: 'Sugar Free · 100g Collector Tin',
    eyebrowHi: 'शुगर फ्री · 100 ग्राम कलेक्टर टिन',
    titleEn: 'Kashmiri Kehwa Tea (Sugar Free)',
    titleHi: 'कश्मीरी कहवा चाय (शुगर फ्री)',
    detailEn: 'Green tea steeped with saffron, cardamom, cinnamon & almonds — zero added sugar.',
    detailHi: 'केसर, हरी इलायची, दालचीनी व बादाम से भरपूर — शून्य अतिरिक्त चीनी।',
    to: '/product/kashmir-ayurveda-kashmiri-kehwa-tea-sugar-free-100g',
    imageUrl: '/src/assets/images/kehwa_sugarfree_studio_front_1795979796809.jpg',
  },
  {
    id: 'seabuckthorn',
    tabEn: 'Sea Buckthorn',
    tabHi: 'सी बकथॉर्न',
    eyebrowEn: 'Leh-Ladakh Wild · Zero Added Sugar',
    eyebrowHi: 'लेह-लद्दाख जंगली उपज · बिना चीनी',
    titleEn: 'Ladakh Sea Buckthorn Juice & Berries',
    titleHi: 'लद्दाख सी बकथॉर्न जूस व बेरी',
    detailEn: 'Cold-extracted 500ml Omega-7 juice & sun-dried golden berries.',
    detailHi: 'कोल्ड-एक्सट्रैक्टेड 500ml ओमेगा-7 जूस और धूप में सूखी जंगली बेरी।',
    to: '/category/sea-buckthorn',
    imageUrl: '/src/assets/images/real_ladakh_seabuckthorn_1795109970332.jpg',
  },
  {
    id: 'oils',
    tabEn: 'Almond Oils',
    tabHi: 'बादाम तेल',
    eyebrowEn: 'Wooden Kolhu Pressed · Saffron Infused',
    eyebrowHi: 'लकड़ी की कोल्हू से शुद्ध निष्कर्षण',
    titleEn: 'Cold-Pressed Almond & Facial Oils',
    titleHi: 'शुद्ध कश्मीरी बादाम और केसर तेल',
    detailEn: 'Sweet Badam Rogan & Saffron Cedarwood Abhyanga skin elixirs.',
    detailHi: 'त्वचा व बालों के पोषण के लिए शुद्ध मीठा बादाम तेल व केसर एलेक्सिर।',
    to: '/category/natural-oils',
    imageUrl: '/src/assets/images/cat_oils_1795009092912.jpg',
  },
  {
    id: 'mamra',
    tabEn: 'Mamra & Nuts',
    tabHi: 'मामरा बादाम',
    eyebrowEn: 'High-Oil Heritage Dry Fruits',
    eyebrowHi: 'उच्च-तेल युक्त पहाड़ी मेवे',
    titleEn: 'Mamra Almonds & Walnut Kernels',
    titleHi: 'कश्मीरी मामरा बादाम व मेवे',
    detailEn: 'Crisp unroasted Kashmiri Mamra almonds & mountain-grown dry fruits.',
    detailHi: 'पारंपरिक कश्मीरी मामरा बादाम और चुनेंदा ताज़ा पहाड़ी सूखे मेवे।',
    to: '/category/dry-fruits-nuts',
    imageUrl: '/src/assets/images/concern_radiance_saffron_1795108849306.jpg',
  },
  {
    id: 'shilajit',
    tabEn: 'Shilajit Resin',
    tabHi: 'शिलाजीत',
    eyebrowEn: '16,000 ft Himalayan · >72% Fulvic Acid',
    eyebrowHi: '16,000 फीट हिमालयी · सूर्य-शोधित',
    titleEn: 'Pure Himalayan Shilajit Resin',
    titleHi: 'शुद्ध हिमालयी गोल्ड शिलाजीत',
    detailEn: 'Surya Tapi Triphala-purified resin for daily stamina, strength & recovery.',
    detailHi: 'त्रिफला क्वाथ से सूर्य-शोधित शुद्ध रेज़िन — शक्ति और स्फूर्ति के लिए।',
    to: '/product/pure-himalayan-gold-grade-shilajit-resin',
    imageUrl: '/src/assets/images/cat_shilajit_1795009091144.jpg',
  },
  {
    id: 'more',
    tabEn: 'Honey & More',
    tabHi: 'शहद व अन्य',
    eyebrowEn: 'White Sulai Honey · Herbs & Ritual Boxes',
    eyebrowHi: 'व्हाइट सुलई शहद · जड़ी-बूटियाँ व उपहार',
    titleEn: 'Raw Sulai Honey, Herbs & More',
    titleHi: 'सफ़ेद सुलई शहद, जड़ी-बूटियाँ व अन्य',
    detailEn: 'Unheated valley honeys, Himalayan Ashwagandha & gift hampers.',
    detailHi: 'कच्चा पहाड़ी शहद, हिमालयी अश्वगंधा और कश्मीरी उपहार संग्रह देखें।',
    to: '/shop',
    imageUrl: '/src/assets/images/cat_honey_1795009091555.jpg',
  },
];

export function HeaderProductSlideshow() {
  const { lang } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HEADER_SLIDES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const current = HEADER_SLIDES[activeIndex];
  const prevSlide = () =>
    setActiveIndex((prev) => (prev - 1 + HEADER_SLIDES.length) % HEADER_SLIDES.length);
  const nextSlide = () => setActiveIndex((prev) => (prev + 1) % HEADER_SLIDES.length);

  return (
    <section
      aria-label={
        lang === 'hi'
          ? 'कश्मीर आयुर्वेदा प्रमुख उत्पाद बैनर स्लाइडशो'
          : 'Kashmir Ayurveda Featured Botanicals Banner Slideshow'
      }
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-2 no-print"
    >
      <div className="relative rounded-2xl bg-gradient-to-r from-[#102B38] via-[#0D3B49] to-[#102B38] text-[#F6F9FB] border-2 border-[#C97A16]/55 shadow-[0_20px_44px_-22px_rgba(13,59,73,0.45)] overflow-hidden">
        {/* Background blurred ambiance from active product slide */}
        <img
          src={current.imageUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-20 scale-105 transition-all duration-700"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#102B38]/92 via-[#0D3B49]/82 to-[#102B38]/92"
        />

        <div className="relative z-10 p-5 sm:p-7 lg:p-8">
          {/* Main Active Banner Content */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
            {/* Left: Framed Product Photo + Heritage Copy */}
            <Link
              to={current.to}
              className="flex items-center gap-4 sm:gap-5 min-w-0 flex-1 group"
            >
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-xl overflow-hidden border-2 border-[#E6AA3A]/60 bg-[#102B38] shrink-0 shadow-lg">
                <img
                  key={current.id}
                  src={current.imageUrl}
                  alt={lang === 'hi' ? current.titleHi : current.titleEn}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-[#E6AA3A] flex items-center gap-1.5 truncate">
                  <ChinarGlyph className="w-3.5 h-3.5 text-[#E6AA3A] shrink-0" />
                  <span className="truncate">
                    {lang === 'hi' ? current.eyebrowHi : current.eyebrowEn}
                  </span>
                </p>
                <h2 className="font-display text-xl sm:text-2xl lg:text-3xl font-semibold text-[#FFFFFF] leading-tight mt-1 group-hover:text-[#F2C56D] transition-colors">
                  {lang === 'hi' ? current.titleHi : current.titleEn}
                </h2>
                <p className="text-xs sm:text-sm text-[#F6F9FB]/85 mt-1.5 line-clamp-2 max-w-2xl leading-relaxed">
                  {lang === 'hi' ? current.detailHi : current.detailEn}
                </p>
              </div>
            </Link>

            {/* Right: CTA + Slide Controls */}
            <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
              <Link
                to={current.to}
                className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-lg bg-[#C97A16] text-[#0F1F28] hover:bg-[#E6AA3A] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shadow-sm"
              >
                <span>{lang === 'hi' ? 'अभी देखें' : 'Explore Product'}</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </Link>

              <div className="flex items-center gap-0.5 bg-white/10 border border-white/15 rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous product slide"
                  className="w-8 h-8 rounded-md flex items-center justify-center text-[#F6F9FB]/85 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
                  className="flex w-8 h-8 rounded-md items-center justify-center text-[#E6AA3A] hover:bg-white/10 transition-colors cursor-pointer"
                >
                  {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next product slide"
                  className="w-8 h-8 rounded-md flex items-center justify-center text-[#F6F9FB]/85 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick-Select Product Tabs + Explore All Link */}
          <div className="mt-4 pt-3.5 border-t border-white/15 flex items-center justify-between gap-3">
            <div className="hidden md:flex items-center gap-1.5 flex-wrap">
              {HEADER_SLIDES.map((slide, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#C97A16] text-[#0F1F28] font-bold shadow-sm'
                        : 'text-[#F6F9FB]/80 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {lang === 'hi' ? slide.tabHi : slide.tabEn}
                  </button>
                );
              })}
            </div>

            <div className="flex md:hidden items-center gap-1.5 overflow-x-auto no-scrollbar">
              {HEADER_SLIDES.map((slide, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={lang === 'hi' ? slide.titleHi : slide.titleEn}
                    className={`h-2 rounded-full transition-all cursor-pointer shrink-0 ${
                      active ? 'w-6 bg-[#E6AA3A]' : 'w-2 bg-white/30'
                    }`}
                  />
                );
              })}
              <span className="text-[11px] font-medium text-[#E6AA3A] ml-2 truncate">
                {lang === 'hi' ? current.tabHi : current.tabEn} ({activeIndex + 1}/{HEADER_SLIDES.length})
              </span>
            </div>

            <Link
              to="/shop"
              className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-[#E6AA3A] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>{lang === 'hi' ? 'सभी उत्पाद देखें' : 'View Full Catalog'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
