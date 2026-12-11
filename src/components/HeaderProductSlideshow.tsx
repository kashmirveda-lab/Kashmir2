import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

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
    id: 'shilajit-combo',
    tabEn: '₹2,500 Combo',
    tabHi: '₹2,500 कॉम्बो',
    eyebrowEn: '4-Product Power Pack · Save ₹1,499',
    eyebrowHi: '4-प्रोडक्ट महाबचत कॉम्बो · ₹1,499 बचाएँ',
    titleEn: 'Shilajit 4-in-1 Wellness Combo (₹2,500)',
    titleHi: 'शिलाजीत 4-इन-1 वेलनेस कॉम्बो (₹2,500)',
    detailEn: 'Pure Shilajit Resin + Mongra Saffron + Mix Dry Fruit + Ladakh Sea Buckthorn Juice.',
    detailHi: 'शुद्ध शिलाजीत रेज़िन + मोंगरा केसर + मिक्स ड्राई फ्रूट + लद्दाख सी बकथॉर्न जूस।',
    to: '/product/himalayan-shilajit-4-in-1-wellness-combo',
    imageUrl: '/src/assets/images/shilajit_4product_combo_1796051069077.jpg',
  },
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
    tabEn: 'Mix Dry Fruit',
    tabHi: 'मिक्स ड्राई फ्रूट',
    eyebrowEn: 'Pulwama Orchard Crop · Hand-Cracked',
    eyebrowHi: 'पुलवामा बाग़ान · हाथ से छीले',
    titleEn: 'Kashmiri Mix Dry Fruit (Mamra & Walnuts)',
    titleHi: 'कश्मीरी मिक्स ड्राई फ्रूट (मामरा व अखरोट)',
    detailEn: 'Heirloom Mamra almonds & unbleached snow-white Kagzi walnut halves.',
    detailHi: 'बिना ब्लीच की ताज़ा सफ़ेद अखरोट की गिरी व उच्च-तेल युक्त मामरा बादाम।',
    to: '/product/kashmiri-premium-mix-dry-fruit',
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
    imageUrl: '/src/assets/images/kahwa_spices_real_1796051070292.jpg',
  },
  {
    id: 'seabuckthorn',
    tabEn: 'Sea Buckthorn',
    tabHi: 'सी बकथॉर्न',
    eyebrowEn: 'Leh-Ladakh Wild · Zero Added Sugar',
    eyebrowHi: 'लेह-लद्दाख जंगली उपज · बिना चीनी',
    titleEn: 'Ladakh Sea Buckthorn Juice (500 ML)',
    titleHi: 'लद्दाख सी बकथॉर्न जूस (500 ML)',
    detailEn: 'Cold-extracted 500ml Omega-7 juice & sun-dried golden berries.',
    detailHi: 'कोल्ड-एक्सट्रैक्टेड 500ml ओमेगा-7 जूस और धूप में सूखी जंगली बेरी।',
    to: '/product/kashmir-ayurveda-sea-buckthorn-juice-500ml',
    imageUrl: '/assets/aistudio/WhatsApp_Image_2026-11-19_at_11.54.26_PM_8829d52b.jpeg',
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
    imageUrl: '/assets/aistudio/file_00000000c5588208b02cce5a84f9af0c_f13fb1c5.png',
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
    imageUrl: '/src/assets/images/sweet_almond_oil_studio_1796992678636.jpg',
  },
  {
    id: 'more',
    tabEn: 'Honey & More',
    tabHi: 'शहद व अन्य',
    eyebrowEn: 'Acacia & Sulai Honey · Herbs & Ritual Boxes',
    eyebrowHi: 'कश्मीरी अकाशिया व सुलई शहद · जड़ी-बूटियाँ',
    titleEn: 'Raw Acacia Honey, Herbs & More',
    titleHi: 'कश्मीरी अकाशिया शहद, जड़ी-बूटियाँ व अन्य',
    detailEn: 'Unheated valley honeys, pure cow ghee, rose water & gift hampers.',
    detailHi: 'कच्चा कश्मीरी शहद, शुद्ध देसी गाय का घी, गुलाब जल और उपहार संग्रह देखें।',
    to: '/shop',
    imageUrl: '/src/assets/images/acacia_honey_jar_studio_1796992678801.jpg',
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
          : 'Kashmir Ayurveda Featured Botanicals Spotlight'
      }
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 no-print"
    >
      <div className="rounded-2xl bg-[#FFFFFF] border border-[#EFE9E0] shadow-sm overflow-hidden">
        <div className="p-6 sm:p-8 lg:p-10">
          {/* Main Active Spotlight Content */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 sm:gap-8">
            {/* Left: Studio Product Photo + Clean Typography */}
            <Link
              to={current.to}
              className="flex items-center gap-5 sm:gap-6 min-w-0 flex-1 group"
            >
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-xl overflow-hidden border border-[#EFE9E0] bg-[#FAF6F0] shrink-0">
                <img
                  key={current.id}
                  src={current.imageUrl}
                  alt={lang === 'hi' ? current.titleHi : current.titleEn}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B90E2E] truncate">
                  {lang === 'hi' ? current.eyebrowHi : current.eyebrowEn}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#222222] leading-tight mt-1 group-hover:text-[#B90E2E] transition-colors">
                  {lang === 'hi' ? current.titleHi : current.titleEn}
                </h2>
                <p className="text-xs sm:text-sm text-[#5E5752] mt-1.5 line-clamp-2 max-w-2xl leading-relaxed">
                  {lang === 'hi' ? current.detailHi : current.detailEn}
                </p>
              </div>
            </Link>

            {/* Right: Clean Primary Button + Slide Controls */}
            <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
              <Link
                to={current.to}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#B90E2E] text-[#FFFFFF] hover:bg-[#8E0921] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>{lang === 'hi' ? 'अभी देखें' : 'Explore Product'}</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </Link>

              <div className="flex items-center gap-0.5 bg-[#FAF6F0] border border-[#EFE9E0] rounded-full p-0.5">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous product slide"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#5E5752] hover:text-[#B90E2E] hover:bg-white transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
                  className="flex w-8 h-8 rounded-full items-center justify-center text-[#222222] hover:bg-white transition-colors cursor-pointer"
                >
                  {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next product slide"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#5E5752] hover:text-[#B90E2E] hover:bg-white transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick-Select Product Tabs + View Full Catalog */}
          <div className="mt-6 pt-4 border-t border-[#EFE9E0] flex items-center justify-between gap-3">
            <div className="hidden md:flex items-center gap-1.5 flex-wrap">
              {HEADER_SLIDES.map((slide, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#B90E2E] text-[#FFFFFF] font-semibold'
                        : 'text-[#5E5752] bg-[#FAF6F0] hover:text-[#B90E2E] hover:bg-[#FCEEEF]'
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
                      active ? 'w-6 bg-[#B90E2E]' : 'w-2 bg-[#EFE9E0]'
                    }`}
                  />
                );
              })}
              <span className="text-[11px] font-medium text-[#222222] ml-2 truncate">
                {lang === 'hi' ? current.tabHi : current.tabEn} ({activeIndex + 1}/{HEADER_SLIDES.length})
              </span>
            </div>

            <Link
              to="/shop"
              className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-[#B90E2E] hover:underline whitespace-nowrap shrink-0"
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
