import { lazy, Suspense, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Leaf,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { CategoryHeroSlideshow, type ShowcaseHeroSlide } from '../components/CategoryHeroSlideshow';
import { CrimsonMarqueeTicker } from '../components/CrimsonMarqueeTicker';
import { SaffronBannerShowcase } from '../components/SaffronBannerShowcase';
import { ProductCard } from '../components/ProductCard';
import { ProductQuickViewModal } from '../components/ProductQuickViewModal';
import { WellnessMatchQuizModal } from '../components/WellnessMatchQuizModal';
import { HomeSeoMeta } from '../components/SeoMetaManager';
import { VideoMediaPlayer } from '../components/VideoMediaPlayer';
import type { Product } from '../types';

const WellnessCombosSection = lazy(() =>
  import('../components/WellnessCombosSection').then((m) => ({
    default: m.WellnessCombosSection,
  }))
);
const ValleyVideoGallery = lazy(() =>
  import('../components/ValleyVideoGallery').then((m) => ({
    default: m.ValleyVideoGallery,
  }))
);

function SectionSkeleton({ height = 'h-72' }: { height?: string }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className={`${height} rounded-3xl bg-[#EFE9E0] animate-pulse`} />
    </div>
  );
}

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
      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#FCEEEF]">
        <span className="font-display text-lg font-medium text-[#222222]">{fallbackTitle}</span>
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

const CONCERN_RING_COLORS = [
  'bg-[#B90E2E]',
  'bg-[#6897AE]',
  'bg-[#E3A41B]',
  'bg-[#F0CFD4]',
  'bg-[#1B8A4B]',
  'bg-[#C2512D]',
  'bg-[#8E0921]',
];

export function HomePage() {
  const { settings, categories, banners, products, reviews, blogs, videos, loadingStore } =
    useStore();
  const { lang, ui, tCategory, tProduct } = useLanguage();

  const [activeShelf, setActiveShelf] = useState<'bestseller' | 'featured' | 'new' | 'offer'>(
    'bestseller'
  );
  const [reviewIdx, setReviewIdx] = useState(0);
  const [compareTab, setCompareTab] = useState<'mongra' | 'lacha'>('mongra');
  const [openMetricId, setOpenMetricId] = useState<string | null>(null);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [quizOpen, setQuizOpen] = useState(false);
  const [brandFilmOpen, setBrandFilmOpen] = useState(false);

  const bestSellerTrackRef = useRef<HTMLDivElement>(null);
  const blogTrackRef = useRef<HTMLDivElement>(null);

  const localizedCategories = categories.map(tCategory);
  const heroBanners = banners.filter((b) => b.placement === 'hero' && b.isActive);
  const rawHeroBanner = heroBanners[0];
  const heroAdminVideos = videos.filter((v) => v.placement === 'hero' && v.isActive);

  const extraSlides: ShowcaseHeroSlide[] = [
    ...heroBanners.slice(1).map((b) => ({
      id: b.id,
      categorySlug: 'kashmiri-saffron',
      tabEn: b.title || 'Featured',
      tabHi: b.title || 'विशेष',
      theme: 'ivory' as const,
      domeColor: '#EBE5C0',
      eyebrowEn: 'Kashmir Ayurveda Exclusive',
      eyebrowHi: 'कश्मीर आयुर्वेद विशेष',
      headlineTopEn: b.title || 'Pure Himalayan',
      headlineTopHi: b.title || 'शुद्ध हिमालयी',
      headlineAccentEn: 'Wellness.',
      headlineAccentHi: 'आयुर्वेद।',
      subtitleEn: b.subtitle || 'Pure Pampore & Ladakh formulations crafted in small batches.',
      subtitleHi: b.subtitle || 'पाम्पोर व लद्दाख से छोटे बैच में निर्मित शुद्ध आयुर्वेदिक उत्पाद।',
      ctaTextEn: b.ctaText || 'SHOP NOW',
      ctaTextHi: b.ctaText || 'अभी खरीदें',
      ctaLink: b.ctaLink || '/shop',
      imageUrl: b.imageUrl || '/src/assets/images/hero_pedestal_saffron_1796875671387.jpg',
      videoUrl: b.videoUrl || '',
      sealTitle: 'PAMPORE',
      sealSubEn: 'PURE',
      sealSubHi: 'शुद्ध',
    })),
    ...heroAdminVideos.slice(rawHeroBanner?.videoUrl ? 0 : 1).map((v) => ({
      id: v.id,
      categorySlug: 'combos',
      tabEn: v.title || 'Harvest Film',
      tabHi: v.title || 'ताज़ा फसल',
      theme: 'ivory' as const,
      domeColor: '#E94D43',
      eyebrowEn: v.region || 'Fresh Harvest',
      eyebrowHi: v.region || 'ताज़ा फसल',
      headlineTopEn: v.title || 'Direct From',
      headlineTopHi: v.title || 'कश्मीर घाटी से',
      headlineAccentEn: 'Kashmir Valley.',
      headlineAccentHi: 'सीधे आपके घर।',
      subtitleEn: v.caption || 'Small-batch Himalayan formulations harvested at peak potency.',
      subtitleHi: v.caption || 'कश्मीर व लद्दाख से ताज़ा फसल सीधे आपके घर।',
      ctaTextEn: v.productLabel || 'SHOP NOW',
      ctaTextHi: v.productLabel || 'अभी खरीदें',
      ctaLink: v.productLink || '/shop',
      imageUrl: v.posterUrl || '/src/assets/images/hero_pedestal_saffron_1796875671387.jpg',
      videoUrl: v.videoUrl,
      sealTitle: 'FRESH',
      sealSubEn: 'BATCH',
      sealSubHi: 'ताज़ा बैच',
    })),
  ];

  const shelfProducts = products
    .filter((p) => {
      if (p.isActive === false) return false;
      if (activeShelf === 'bestseller') return p.isBestSeller;
      if (activeShelf === 'featured') return p.isFeatured;
      if (activeShelf === 'new') return p.isNewArrival;
      return p.isSpecialOffer;
    })
    .slice(0, 8);

  const activeReviews = reviews.length > 0 ? reviews : [];
  const featuredReview = activeReviews[reviewIdx % Math.max(1, activeReviews.length)];
  const publishedBlogs = blogs.filter((b) => b.isPublished !== false);

  const scrollTrack = (ref: React.RefObject<HTMLDivElement | null>, dir: -1 | 1) => {
    if (!ref.current) return;
    ref.current.scrollBy({
      left: dir * Math.max(260, ref.current.clientWidth * 0.78),
      behavior: 'smooth',
    });
  };

  const labMetrics =
    lang === 'hi'
      ? [
          {
            id: 'crocin',
            label: 'क्रोसिन रंग व शक्ति स्तर (ISO-3632 ग्रेड A1)',
            metric: '250+',
            unit: 'Crocin',
            detail:
              'ISO-3632 स्पेक्ट्रोफोटोमेट्री परीक्षण में पाम्पोर मोंगरा केसर 250 से अधिक क्रोसिन क्षमता देता है (न्यूनतम मानक 190 होता है)।',
          },
          {
            id: 'fulvic',
            label: 'शुद्ध हिमालयी शिलाजीत में फुल्विक एसिड',
            metric: '72%',
            unit: 'Fulvic Acid',
            detail:
              '16,000+ फीट हिमालयी चट्टानों से एकत्रित व त्रिफला क्वाथ शोधन द्वारा शुद्ध, हर बैच NABL भारी-धातु जांच प्रमाणित।',
          },
          {
            id: 'origin',
            label: 'एकल-उत्पत्ति पाम्पोर व लद्दाख फसल',
            metric: '100%',
            unit: 'Traceable',
            detail:
              'कोई आयातित या मिश्रित केसर नहीं—प्रत्येक जार पर बैच कोड व फसल माह अंकित रहता है।',
          },
          {
            id: 'purity',
            label: 'कृत्रिम रंग, चीनी या केमिकल मिलावट',
            metric: '0%',
            unit: 'Zero Fillers',
            detail:
              '100% प्राकृतिक रेशे, कच्चा बिना गरम किया शहद और <35°C कोल्ड-प्रेस्ड तेल।',
          },
        ]
      : [
          {
            id: 'crocin',
            label: 'Peak Crocin Potency (ISO-3632 Grade A1)',
            metric: '250+',
            unit: 'Crocin',
            detail:
              'Independent ISO-3632 spectrophotometry confirms >250 crocin strength for deep golden colour & antioxidant bio-activity (well above the 190 Class-I threshold).',
          },
          {
            id: 'fulvic',
            label: 'Bioactive Fulvic Acid in Shilajit Resin',
            metric: '72%',
            unit: 'Fulvic Acid',
            detail:
              'Wild-crafted above 16,000 ft and purified gently with Triphala Kwath; every jar passes ICP-MS heavy-metal safety checks.',
          },
          {
            id: 'origin',
            label: 'Single-Origin Pampore & Ladakh Sourcing',
            metric: '100%',
            unit: 'Traceable',
            detail:
              'Zero imported Irani/Spanish blending. Direct farm-gate collection from Karewa growers in Gundbal, Pampore.',
          },
          {
            id: 'purity',
            label: 'Added Dyes, Refined Sugar & Fillers',
            metric: '0%',
            unit: 'Zero Additives',
            detail:
              'No synthetic colourings, corn syrup, or mineral oil dilution across our saffron, honey, and oil range.',
          },
        ];

  const comparisonRows =
    lang === 'hi'
      ? [
          { label: 'GI-टैग एकल-उत्पत्ति पाम्पोर फसल', ka: true, other: false },
          { label: 'ISO-3632 क्रोसिन व NABL भारी-धातु लैब रिपोर्ट', ka: true, other: false },
          { label: 'कृत्रिम रंग या पीले डंठल की शून्य मिलावट', ka: true, other: false },
          { label: '<35°C कोल्ड-प्रेस्ड तेल व कच्चा बिना उबला शहद', ka: true, other: false },
          { label: 'किसानों से सीधा व्यापार (कोई बिचौलिया नहीं)', ka: true, other: false },
          { label: '7-दिन आसान रिटर्न व प्रीपेड 5% तत्काल छूट', ka: true, other: false },
        ]
      : [
          { label: 'Single-Origin GI-Tagged Pampore Harvest', ka: true, other: false },
          { label: 'ISO-3632 Crocin & NABL Heavy-Metal Lab Tested', ka: true, other: false },
          { label: '100% Deep-Red Stigma Tips · Zero Dyed Fillers', ka: true, other: false },
          { label: 'Cold Wood-Pressed Oils (<35°C) & Unheated Raw Honey', ka: true, other: false },
          { label: 'Direct Farm-Gate Sourcing From 3rd-Gen Growers', ka: true, other: false },
          { label: '5% Instant Prepaid Discount & 7-Day Returns', ka: true, other: false },
        ];

  const homeFaqs =
    lang === 'hi'
      ? [
          {
            q: 'पम्पोर मोंगरा केसर और सामान्य लच्छा केसर में क्या अंतर है?',
            a: 'मोंगरा केसर में केवल फूल का सबसे शुद्ध गहरा लाल ऊपरी सिरा (stigma) होता है जिसमें क्रोसिन और सुगंध सर्वाधिक होती है। लच्छा केसर में लाल सिरे के साथ हल्का सुनहरा डंठल भी जुड़ा रहता है, जो रोज़ाना बिरयानी, खीर व दूध के लिए किफायती विकल्प है।',
          },
          {
            q: 'क्या आपका शिलाजीत रेज़िन लैब द्वारा प्रमाणित और भारी धातुओं से सुरक्षित है?',
            a: 'हाँ। हमारे हिमालयी गोल्ड शिलाजीत रेज़िन का प्रत्येक बैच 72%+ फुल्विक एसिड के साथ-साथ सीसा, पारा, आर्सेनिक और कैडमियम जैसी भारी धातुओं के लिए स्वतंत्र NABL मान्यता प्राप्त लैब में जांचा जाता है।',
          },
          {
            q: 'कश्मीर आयुर्वेद के उत्पादों का सही उपयोग कैसे करें?',
            a: 'दूध, कहवा या गुनगुने पानी में 4–5 केसर के रेशे 10 मिनट भिगोएँ; शिलाजीत की एक मटर के दाने बराबर मात्रा (250mg) सुबह गुनगुने दूध या पानी में घोलें; सफेद सुलई शहद को हल्के गुनगुने पेय में मिलाएँ (उबालें नहीं)।',
          },
          {
            q: 'डिलीवरी कितने दिनों में होती है और क्या कैश ऑन डिलीवरी (COD) उपलब्ध है?',
            a: 'सभी ऑर्डर हमारे पाम्पोर, कश्मीर हब से 24 घंटे में डिस्पैच होते हैं और पूरे भारत में 2–5 कार्यदिवसों में पहुँचते हैं। ₹1,499+ पर फ्री शिपिंग, प्रीपेड पर 5% अतिरिक्त छूट और COD दोनों उपलब्ध हैं।',
          },
        ]
      : [
          {
            q: 'What makes Pampore Grade-A1 Mongra Saffron better than Lacha or imported saffron?',
            a: 'Grade-A1 Mongra consists solely of the deep crimson stigma tips hand-separated at dawn in Pampore, giving >250 Crocin potency with zero yellow floral style weight. Lacha keeps the natural filament attached, making it an aromatic everyday culinary choice.',
          },
          {
            q: 'Is your Himalayan Gold Shilajit Resin lab-tested for heavy metals?',
            a: 'Yes. Every batch of our 16,000+ ft wild-harvested Shilajit Resin undergoes ICP-MS heavy-metal screening (lead, arsenic, mercury, cadmium) at an NABL-accredited facility and verifies 72%+ bioactive Fulvic Acid.',
          },
          {
            q: 'How can I verify real Kashmir Ayurveda saffron at home?',
            a: 'Steep 4–5 crimson strands in warm water or milk for 10 minutes. Genuine Pampore saffron releases a luminous golden-amber tint gradually while the strands remain deep red and intact—never bleeding bright red dye immediately.',
          },
          {
            q: 'Do you offer Cash on Delivery, prepaid savings, and pan-India shipping?',
            a: 'Yes! Orders ship directly from Pampore within 24 hours across all Indian pin codes (2–5 business days). Enjoy FREE shipping on ₹1,499+, 5% extra instant discount on prepaid UPI/card checkout, and COD.',
          },
        ];

  const mongraChecks =
    lang === 'hi'
      ? [
          { icon: Sparkles, text: 'केवल 100% गहरा लाल स्टिग्मा · 250+ क्रोसिन शक्ति' },
          { icon: Award, text: 'मातृ देखभाल, केसर दूध और त्वचा निखार हेतु श्रेष्ठ' },
          { icon: FlaskConical, text: 'ISO-3632 लैब प्रमाणित · कोई पीला डंठल नहीं' },
          { icon: ShieldCheck, text: 'लंबे 1.5–2cm केसर रेशे — तेज़ सैफरनाल सुगंध' },
        ]
      : [
          { icon: Sparkles, text: '100% Pure Crimson Stigma Tips · >250 Crocin Strength' },
          { icon: Award, text: 'Ideal for Daily Kesar Milk, Radiance & Maternal Care' },
          { icon: FlaskConical, text: 'ISO-3632 Spectrophotometry Lab Verified · Zero Dye' },
          { icon: ShieldCheck, text: '4–5 Threads Per Serving · 200+ Cups Per 1g Jar' },
        ];

  const lachaChecks =
    lang === 'hi'
      ? [
          { icon: Sparkles, text: 'लाल सिरा + सुनहरा प्राकृतिक डंठल (साबुत रेशा)' },
          { icon: Award, text: 'बिरयानी, खीर, हलवा और उत्सव मिठाइयों के लिए सर्वोत्तम' },
          { icon: FlaskConical, text: 'पाम्पोर फसल की प्राकृतिक खुशबू व शुद्ध स्वाद' },
          { icon: ShieldCheck, text: 'बड़े परिवार और नियमित पाक उपयोग के लिए किफायती' },
        ]
      : [
          { icon: Sparkles, text: 'Whole Crimson Stigma + Natural Golden Style Filaments' },
          { icon: Award, text: 'Preferred for Royal Biryani, Kheer, Halwa & Sweets' },
          { icon: FlaskConical, text: 'Authentic Pampore Floral Aroma · Zero Artificial Color' },
          { icon: ShieldCheck, text: 'Greater Daily Value in 2g, 5g & 10g Culinary Tins' },
        ];

  return (
    <div className="bg-[#FAF6F0] text-[#222222] overflow-x-hidden">
      <HomeSeoMeta products={products} />
      <ProductQuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
      <WellnessMatchQuizModal open={quizOpen} onClose={() => setQuizOpen(false)} />

      {/* 1. Multi-Category Studio Hero Slideshow (Saffron, Shilajit, Dry Fruits, Honey, Sea Buckthorn, Kahwa, Oils & Combos) */}
      <CategoryHeroSlideshow
        extraSlides={extraSlides}
        onOpenQuiz={() => setQuizOpen(true)}
      />

      {/* 2. Full-Width Sliding Crimson Product Highlights Marquee */}
      <CrimsonMarqueeTicker />

      {/* 3. Best Sellers 2-Column Mobile / 4-Column Desktop Grid */}
      <section className="pt-4 pb-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4">
            <div className="flex items-baseline justify-between sm:block gap-2">
              <div>
                <p className="hidden sm:block text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B90E2E]">
                  {lang === 'hi' ? 'कश्मीर का सर्वश्रेष्ठ संग्रह' : 'PURE HIMALAYAN SIGNATURES'}
                </p>
                <h2 className="font-display text-xl sm:text-[34px] font-normal tracking-tight text-[#222222] sm:mt-1">
                  {lang === 'hi' ? 'सबसे लोकप्रिय उत्पाद' : 'Best Sellers'}
                </h2>
              </div>
              <Link
                to="/shop"
                className="sm:hidden text-xs font-semibold text-[#B90E2E] hover:underline whitespace-nowrap"
              >
                {lang === 'hi' ? 'सभी देखें →' : 'View All →'}
              </Link>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5">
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
                  className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    activeShelf === tab.id
                      ? 'bg-[#B90E2E] text-white shadow-xs'
                      : 'bg-white text-[#5E5752] border border-[#E6DDD1] hover:border-[#B90E2E] hover:text-[#B90E2E]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
              <Link
                to="/shop"
                className="hidden sm:inline-block px-4 py-2 rounded-full text-xs font-semibold bg-[#222222] text-white hover:bg-black whitespace-nowrap"
              >
                {lang === 'hi' ? 'सभी देखें' : 'View All'}
              </Link>
            </div>
          </div>

          {loadingStore ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-[320px] sm:h-[420px] rounded-2xl bg-[#EFE9E0] animate-pulse" />
              ))}
            </div>
          ) : (
            <div
              ref={bestSellerTrackRef}
              className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5"
            >
              {shelfProducts.map((product) => (
                <ProductCard key={product.id} product={product} onQuickView={setQuickViewProduct} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. SHOP BY CONCERN Medallions */}
      <section className="py-10 sm:py-14 bg-[#FAF6F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center">
            <h2 className="font-display text-xs sm:text-sm font-medium uppercase tracking-[0.28em] text-[#B90E2E]">
              {lang === 'hi' ? 'आवश्यकता अनुसार चुनें' : 'S H O P   B Y   C O N C E R N'}
            </h2>
          </div>

          <div className="flex sm:grid sm:grid-cols-3 lg:grid-cols-7 gap-5 sm:gap-6 overflow-x-auto snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {localizedCategories.map((cat, idx) => (
              <Link
                key={cat.id}
                to={`/category/${cat.slug}`}
                className="group w-[132px] sm:w-auto shrink-0 snap-center flex flex-col items-center text-center space-y-3"
              >
                <div className="relative">
                  <div
                    className={`w-[120px] h-[120px] sm:w-[130px] sm:h-[130px] rounded-full p-2.5 ${
                      CONCERN_RING_COLORS[idx % CONCERN_RING_COLORS.length]
                    } shadow-xs transition-transform duration-300 group-hover:scale-105 flex items-center justify-center`}
                  >
                    <div className="w-full h-full rounded-full overflow-hidden bg-white shadow-sm">
                      <SafeEditorialImage
                        src={cat.imageUrl}
                        alt={cat.name}
                        fallbackTitle={cat.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  <span
                    aria-hidden="true"
                    className="absolute bottom-0.5 right-0.5 w-8 h-8 rounded-full bg-white text-[#B90E2E] border border-[#EFE9E0] shadow-md flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>

                <span className="text-xs sm:text-[13px] font-normal text-[#222222] group-hover:text-[#B90E2E] leading-snug line-clamp-2">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. AS FEATURED ON + Quote Carousel */}
      <section className="py-10 sm:py-14 bg-[#FAF6F0]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-center">
          <div className="space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#B90E2E]">
              {lang === 'hi' ? 'विश्वास और प्रमाणपत्र' : 'A S   F E A T U R E D   O N'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-12 text-[#8C837D]">
              <span className="font-display font-bold text-base sm:text-lg tracking-tight opacity-85">
                Pampore GI Certified
              </span>
              <span className="font-display font-bold text-base sm:text-lg tracking-tight opacity-85">
                ISO-3632 Grade A1
              </span>
              <span className="font-display font-bold text-base sm:text-lg tracking-tight opacity-85">
                NABL Lab Tested
              </span>
              <span className="font-display font-bold text-base sm:text-lg tracking-tight opacity-85">
                FSSAI Registered
              </span>
              <span className="font-display font-bold text-base sm:text-lg tracking-tight opacity-85">
                100K+ Families
              </span>
            </div>
          </div>

          <div className="border-t border-dashed border-[#8C837D]/45 pt-9">
            {featuredReview && (
              <div className="relative max-w-3xl mx-auto px-10 sm:px-14 space-y-4">
                {activeReviews.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setReviewIdx(
                          (prev) => (prev - 1 + activeReviews.length) % activeReviews.length
                        )
                      }
                      aria-label="Previous customer quote"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#FCEEEF] hover:bg-[#B90E2E] text-[#B90E2E] hover:text-white flex items-center justify-center transition-colors cursor-pointer shadow-xs"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewIdx((prev) => (prev + 1) % activeReviews.length)}
                      aria-label="Next customer quote"
                      className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#FCEEEF] hover:bg-[#B90E2E] text-[#B90E2E] hover:text-white flex items-center justify-center transition-colors cursor-pointer shadow-xs"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

                <blockquote className="font-display text-lg sm:text-[22px] font-normal text-[#3A3837] leading-relaxed">
                  {featuredReview.comment}
                </blockquote>
                <div className="flex items-center justify-center gap-1.5 pt-1">
                  {Array.from({ length: featuredReview.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-[#B90E2E] text-[#B90E2E]" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm font-medium text-[#B90E2E]">
                  {featuredReview.customerName}
                  {featuredReview.productName ? `, ${featuredReview.productName}` : ''}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 6. Loved by over 100k+ customers Reels */}
      <section className="py-10 sm:py-14 bg-white border-y border-[#EFE9E0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Suspense fallback={<SectionSkeleton height="h-80" />}>
            <ValleyVideoGallery />
          </Suspense>
        </div>
      </section>

      {/* 7. Featured Stacks (Bundles Carousel + Spotlight) */}
      <Suspense fallback={<SectionSkeleton height="h-80" />}>
        <WellnessCombosSection onQuickView={setQuickViewProduct} />
      </Suspense>

      {/* 7.5. Kashmiri Saffron 3-Poster Campaign Showcase with Instant Buy & Cart */}
      <SaffronBannerShowcase />

      {/* 8. Split-Circle Compare (Mongra Saffron vs Lacha Saffron) */}
      <section className="py-12 sm:py-16 bg-[#FAF6F0]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
          <div className="space-y-7">
            {/* True Split Circle Dual Product Showcase */}
            <div className="flex flex-col items-center gap-6">
              <div className="w-[290px] h-[290px] sm:w-[340px] sm:h-[340px] rounded-full overflow-hidden grid grid-cols-2 shadow-sm border border-[#EFE9E0]">
                <button
                  type="button"
                  onClick={() => setCompareTab('mongra')}
                  aria-label="Select Grade-A1 Mongra Saffron"
                  className={`relative h-full bg-[#B90E2E] flex items-center justify-center p-4 cursor-pointer transition-opacity ${
                    compareTab === 'mongra' ? 'opacity-100' : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  <img
                    src="/src/assets/images/cat_saffron_1795009090608.jpg"
                    alt="Pampore Grade-A1 Mongra Saffron"
                    loading="lazy"
                    className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover shadow-lg border-2 border-white/80"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => setCompareTab('lacha')}
                  aria-label="Select Whole Pampore Lacha Saffron"
                  className={`relative h-full bg-[#F5EDE1] flex items-center justify-center p-4 cursor-pointer border-l-2 border-white transition-opacity ${
                    compareTab === 'lacha' ? 'opacity-100' : 'opacity-80 hover:opacity-100'
                  }`}
                >
                  <img
                    src="/src/assets/images/hero_pedestal_saffron_1796875671387.jpg"
                    alt="Whole Cut Pampore Lacha Saffron"
                    loading="lazy"
                    className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover shadow-lg border-2 border-white"
                  />
                </button>
              </div>

              {/* Clean Editorial Tab Labels */}
              <div className="grid grid-cols-2 gap-8 sm:gap-14 w-full max-w-md text-left">
                <button
                  type="button"
                  onClick={() => setCompareTab('mongra')}
                  className={`pb-2 transition-colors cursor-pointer text-left border-b-[3px] ${
                    compareTab === 'mongra'
                      ? 'border-[#B90E2E]'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <span className="block text-xs font-medium text-[#B90E2E]">
                    {lang === 'hi' ? 'ग्रेड A1 केसर' : 'Pampore Saffron'}
                  </span>
                  <span
                    className={`block font-display text-2xl sm:text-3xl font-normal mt-0.5 ${
                      compareTab === 'mongra' ? 'text-[#B90E2E]' : 'text-[#4A4541]'
                    }`}
                  >
                    {lang === 'hi' ? 'मोंगरा' : 'Mongra'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setCompareTab('lacha')}
                  className={`pb-2 transition-colors cursor-pointer text-left border-b-[3px] ${
                    compareTab === 'lacha'
                      ? 'border-[#B90E2E]'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <span className="block text-xs font-medium text-[#4A4541]">
                    {lang === 'hi' ? 'पाक केसर' : 'Pampore Saffron'}
                  </span>
                  <span
                    className={`block font-display text-2xl sm:text-3xl font-normal mt-0.5 ${
                      compareTab === 'lacha' ? 'text-[#B90E2E]' : 'text-[#4A4541]'
                    }`}
                  >
                    {lang === 'hi' ? 'लच्छा' : 'Lacha'}
                  </span>
                </button>
              </div>
            </div>

            <p className="text-sm sm:text-base text-[#4A4541] leading-relaxed font-normal">
              {compareTab === 'mongra'
                ? lang === 'hi'
                  ? 'ग्रेड-A1 पाम्पोर मोंगरा केवल गहरे लाल शुद्ध सिरे (stigma tips) हैं—शून्य पीला डंठल और 250+ क्रोसिन शक्ति, जो दैनिक केसर दूध, गर्भावस्था देखभाल व त्वचा निखार के लिए सर्वोत्तम है।'
                  : 'Grade-A1 Mongra is 100% pure deep-crimson stigma tips hand-separated at dawn in Pampore. With >250 Crocin potency and zero yellow style stem, just 4–5 strands deliver luminous golden colour, calm sleep, and daily glow.'
                : lang === 'hi'
                ? 'पाम्पोर साबुत लच्छा केसर में लाल सिरे के साथ प्राकृतिक सुनहरा रेशा जुड़ा रहता है, जो शाही बिरयानी, खीर, हलवा और बड़े परिवार के दैनिक उपयोग के लिए श्रेष्ठ स्वाद देता है।'
                : 'Whole Pampore Lacha retains the natural golden filament beneath the crimson stigma tip, providing generous aromatic strands preferred for authentic Kashmiri biryani, festive sweets, and larger culinary batches.'}
            </p>

            {/* Dashed Benefit List */}
            <div className="divide-y divide-dashed divide-[#C7B8AC] border-y border-dashed border-[#C7B8AC]">
              {(compareTab === 'mongra' ? mongraChecks : lachaChecks).map((row) => {
                const Icon = row.icon;
                return (
                  <div key={row.text} className="py-3.5 flex items-center gap-3.5">
                    <div className="w-9 h-9 rounded-full border border-[#DFD5C8] bg-white flex items-center justify-center shrink-0 text-[#4A4541]">
                      <Icon className="w-4 h-4 stroke-[1.6]" />
                    </div>
                    <p className="text-xs sm:text-sm font-normal text-[#4A4541]">{row.text}</p>
                  </div>
                );
              })}
            </div>

            <div>
              <Link
                to={
                  compareTab === 'mongra'
                    ? '/product/pampore-grade-a1-mongra-saffron'
                    : '/product/authentic-pampore-lacha-kashmiri-saffron'
                }
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#3A3837] hover:bg-[#222222] text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
              >
                <span>{lang === 'hi' ? 'अभी खरीदें' : 'SHOP NOW'}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Dark Crimson Lab & Clinical Purity Block */}
      <section className="py-6 sm:py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto rounded-[28px] bg-[#B90E2E] text-white px-5 py-10 sm:px-10 sm:py-14 space-y-8 shadow-lg">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <h2 className="font-display text-2xl sm:text-4xl font-normal leading-tight">
              {lang === 'hi'
                ? 'पाम्पोर व हिमालयी शुद्धता की स्वतंत्र लैब जांच'
                : 'Pure Himalayan Botanicals Backed by Lab Studies'}
            </h2>
            <p className="text-xs sm:text-sm text-white/90 font-medium">
              {lang === 'hi'
                ? 'ISO-3632 व NABL प्रमाणित प्रत्येक बैच पर 100% पारदर्शी रिपोर्ट'
                : 'Verified Across Every Single Harvest Batch'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {labMetrics.map((item) => {
              const isExpanded = openMetricId === item.id;
              return (
                <div
                  key={item.id}
                  className="rounded-[24px] bg-[#A10924] p-6 sm:p-8 flex flex-col justify-between gap-4 border border-white/10"
                >
                  <div>
                    <h3 className="text-lg sm:text-xl font-normal text-white leading-snug">
                      {item.label}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setOpenMetricId(isExpanded ? null : item.id)}
                      className="mt-2 text-xs font-normal text-white underline underline-offset-4 hover:text-[#FCEEEF] cursor-pointer"
                    >
                      {isExpanded
                        ? lang === 'hi'
                          ? 'कम दिखाएँ'
                          : 'Show less'
                        : lang === 'hi'
                        ? 'और पढ़ें'
                        : 'Read more'}
                    </button>
                    {isExpanded && (
                      <p className="mt-3 text-xs text-white/85 leading-relaxed bg-black/15 rounded-xl p-3">
                        {item.detail}
                      </p>
                    )}
                  </div>

                  <div className="border-b border-dotted border-white/65" />

                  <div className="space-y-1">
                    <div className="flex justify-end">
                      <ArrowUpRight className="w-8 h-8 text-white stroke-[1.75]" />
                    </div>
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-display text-5xl sm:text-6xl font-normal tracking-tight tabular-nums">
                        {item.metric}
                      </span>
                      <span className="text-xs font-medium text-white/85 uppercase tracking-wider">
                        {item.unit}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. Editorial Purity Narrative + "Not sure where to start?" Quiz CTA */}
      <section className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-10">
          <div className="space-y-4 text-center sm:text-left">
            <h2 className="font-display text-xl sm:text-[26px] font-normal text-[#4A4541] leading-relaxed">
              {lang === 'hi' ? (
                <>
                  वर्षों के शोध के बाद हमने मिलावटी बाजार से अलग{' '}
                  <strong className="font-semibold text-[#B90E2E]">
                    संपूर्ण हिमालयी आयुर्वेद: शुद्ध, लैब-परीक्षित उत्पाद
                  </strong>{' '}
                  बनाए जो आपके शरीर और दिनचर्या के साथ तालमेल में काम करते हैं।
                </>
              ) : (
                <>
                  After years of sourcing research, we built{' '}
                  <strong className="font-semibold text-[#B90E2E]">
                    Complete Himalayan Solutions: clean, lab-verified botanicals
                  </strong>{' '}
                  designed to work in synergy with your body—direct from Gundbal, Pampore &amp; Ladakh.
                </>
              )}
            </h2>
          </div>

          <div className="rounded-[26px] bg-gradient-to-br from-[#8E0921] via-[#B90E2E] to-[#C81234] text-white p-7 sm:p-10 shadow-lg space-y-5 text-center sm:text-left">
            <div className="space-y-1.5">
              <h3 className="font-display text-2xl sm:text-3xl font-normal">
                {lang === 'hi' ? 'समझ नहीं आ रहा कहाँ से शुरू करें' : 'Not sure where to start'}
              </h3>
              <p className="text-xs sm:text-sm text-white/90 leading-relaxed max-w-xl">
                {lang === 'hi'
                  ? 'चार आसान प्रश्न। हम आपको आपकी जरूरत के अनुसार सबसे उपयुक्त कश्मीरी उत्पाद चुनकर देते हैं।'
                  : 'Four quick questions. We match you with the pure Himalayan products that fit what you want to work on.'}
              </p>
            </div>
            <div className="space-y-2.5 max-w-sm mx-auto sm:mx-0">
              <button
                type="button"
                onClick={() => setQuizOpen(true)}
                className="w-full py-3.5 px-6 rounded-full bg-white text-[#B90E2E] hover:bg-[#FCEEEF] text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
              >
                <span>{lang === 'hi' ? 'मेरा मैच खोजें' : 'Find my match'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-center text-xs text-white/85">
                {lang === 'hi' ? '1 मिनट से भी कम समय लगता है' : 'Takes under a minute'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 11. Kashmir Ayurveda vs Others Comparison Table */}
      <section className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="grid grid-cols-12 items-end px-2 text-xs sm:text-sm font-semibold">
            <div className="col-span-6" />
            <div className="col-span-3 text-center text-[#B90E2E] font-bold">
              kashmirayurveda.
            </div>
            <div className="col-span-3 text-center text-[#222222] font-normal">
              {lang === 'hi' ? 'अन्य' : 'Others'}
            </div>
          </div>

          <div className="rounded-[22px] border border-[#C7B8AC] overflow-hidden bg-[#FAF6F0]">
            <div className="divide-y divide-[#C7B8AC]">
              {comparisonRows.map((row) => (
                <div key={row.label} className="grid grid-cols-12 items-center text-xs sm:text-sm">
                  <div className="col-span-6 p-4 sm:p-5 font-normal text-[#222222] border-r border-[#C7B8AC]">
                    {row.label}
                  </div>
                  <div className="col-span-3 p-4 flex justify-center border-r border-[#C7B8AC]">
                    <span className="w-7 h-7 rounded-full border border-[#1B8A4B] text-[#1B8A4B] flex items-center justify-center">
                      <Check className="w-4 h-4 stroke-[2]" />
                    </span>
                  </div>
                  <div className="col-span-3 p-4 flex justify-center">
                    <span className="w-7 h-7 rounded-full border border-[#B90E2E] text-[#B90E2E] flex items-center justify-center">
                      <X className="w-4 h-4 stroke-[2]" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 12. Sustainability & Origin Pledge + "What Makes Us Better" */}
      <section className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6">
            <div className="rounded-l-2xl rounded-r-full overflow-hidden bg-[#FCEEEF] shadow-xs">
              <img
                src="/src/assets/images/artisan_pampore_saffron_farmer_1795110367950.jpg"
                alt="Pampore Kashmir Saffron Grower Harvest"
                loading="lazy"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#B90E2E] leading-tight">
              {lang === 'hi' ? 'शुद्धता और स्थिरता संकल्प' : 'Sustainability pledge'}
            </h2>
            <p className="text-sm sm:text-base text-[#4A4541] leading-relaxed font-normal">
              {lang === 'hi'
                ? 'कश्मीर आयुर्वेद में स्थिरता केवल दिखावा नहीं, बल्कि हमारी नींव है। हर अक्टूबर में हमारे पाम्पोर किसान सूर्योदय से पहले हाथ से केसर के फूल तोड़ते हैं और हम पुनः उपयोग योग्य कांच के जार व प्राकृतिक प्रसंस्करण चुनते हैं।'
                : 'At Kashmir Ayurveda, sustainability isn’t a checkbox—it’s built into our harvest blueprint. From glass apothecary jars and dawn hand-harvesting in Pampore to direct seasonal support for Ladakh wildcrafters, we protect both farmers and the valley.'}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/about"
                className="px-6 py-3 rounded-full bg-[#B90E2E] hover:bg-[#8E0921] text-white text-xs font-semibold uppercase tracking-wider"
              >
                {lang === 'hi' ? 'हमारी कहानी पढ़ें' : 'Our Origin Story'}
              </Link>
              <button
                type="button"
                onClick={() => setBrandFilmOpen(true)}
                className="px-6 py-3 rounded-full border border-[#DFD5C8] bg-white hover:border-[#B90E2E] text-[#222222] text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                {lang === 'hi' ? 'पाम्पोर फिल्म देखें' : 'Watch Harvest Film'}
              </button>
            </div>
          </div>
        </div>

        {/* Crimson What Makes Us Better Block */}
        <div className="max-w-5xl mx-auto rounded-[28px] bg-[#B90E2E] text-white p-6 sm:p-10 space-y-7">
          <div className="space-y-1">
            <h2 className="font-display text-3xl sm:text-4xl font-normal">
              {lang === 'hi' ? 'हमें क्या अलग बनाता है' : 'What Makes Us Better'}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {[
              {
                icon: FlaskConical,
                titleEn: 'Science & Lab-Verified Formulations',
                titleHi: 'लैब-प्रमाणित शुद्धता',
                descEn:
                  'Single-origin Pampore & Ladakh botanicals verified via ISO-3632 Crocin testing and NABL heavy-metal checks.',
                descHi: 'ISO-3632 क्रोसिन और NABL भारी-धातु जांच द्वारा हर बैच सत्यापित।',
                to: '/about',
              },
              {
                icon: Award,
                titleEn: 'Direct Karewa Farm Sourcing',
                titleHi: 'सीधा किसान-केंद्रित स्रोत',
                descEn:
                  'Zero wholesale auction blending—handpicked at dawn by 3rd-generation Pampore saffron growers.',
                descHi: 'तीसरी पीढ़ी के पाम्पोर किसानों व लद्दाख संग्रहकर्ताओं से सीधा संकलन।',
                to: '/kashmiri-saffron',
              },
              {
                icon: Leaf,
                titleEn: 'Fresh Unrefined Small Batches',
                titleHi: 'ताज़ा कोल्ड-प्रोसेस्ड बैच',
                descEn:
                  'Wood-pressed oils below 35°C, raw unheated White Sulai honey, and zero dyes or preservatives.',
                descHi: '35°C से कम कोल्ड-प्रेस्ड तेल, कच्चा शहद व शून्य कृत्रिम रंग।',
                to: '/shop',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.titleEn}
                  className="rounded-[24px] bg-[#9E0822] border border-white/10 p-6 sm:p-7 space-y-3"
                >
                  <Icon className="w-8 h-8 text-white stroke-[1.6]" />
                  <h3 className="font-display text-xl font-medium leading-snug">
                    {lang === 'hi' ? card.titleHi : card.titleEn}
                  </h3>
                  <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-normal">
                    {lang === 'hi' ? card.descHi : card.descEn}{' '}
                    <Link to={card.to} className="underline underline-offset-4 hover:text-white">
                      {lang === 'hi' ? 'और पढ़ें' : 'Read more'}
                    </Link>
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 13. FAQ White Accordion Cards + Wellness Journal */}
      <section className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 bg-[#FAF6F0]">
        <div className="max-w-3xl mx-auto space-y-7">
          <div className="space-y-1">
            <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#4A4541]">
              {lang === 'hi' ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently Asked Questions'}
            </h2>
          </div>

          <div className="space-y-3.5">
            {homeFaqs.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={faq.q}
                  className="rounded-2xl bg-white border border-[#EFE9E0] shadow-[0_4px_18px_-6px_rgba(34,34,34,0.06)] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full px-5 sm:px-6 py-4.5 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-normal text-sm sm:text-base text-[#222222]">
                      {faq.q}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-full border-[1.5px] flex items-center justify-center shrink-0 transition-colors ${
                        isOpen
                          ? 'bg-[#B90E2E] border-[#B90E2E] text-white'
                          : 'bg-white border-[#B90E2E] text-[#B90E2E]'
                      }`}
                    >
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 text-xs sm:text-sm text-[#5E5752] leading-relaxed border-t border-[#EFE9E0] pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Wellness Journal Carousel */}
      {publishedBlogs.length > 0 && (
        <section className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8 bg-[#FAF6F0]">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B90E2E]">
                  {lang === 'hi' ? 'स्वास्थ्य व शुद्धता लेख' : 'AYURVEDIC JOURNAL'}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#222222] mt-1">
                  {lang === 'hi' ? 'आयुर्वेद व शुद्धता ब्लॉग' : 'From Our Wellness Journal'}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollTrack(blogTrackRef, -1)}
                  aria-label="Previous blog articles"
                  className="w-9 h-9 rounded-full bg-white border border-[#E6DDD1] hover:border-[#B90E2E] text-[#222222] flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTrack(blogTrackRef, 1)}
                  aria-label="Next blog articles"
                  className="w-9 h-9 rounded-full bg-white border border-[#E6DDD1] hover:border-[#B90E2E] text-[#222222] flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <Link
                  to="/blog"
                  className="px-4 py-2 rounded-full bg-[#B90E2E] text-white text-xs font-semibold hover:bg-[#8E0921]"
                >
                  {lang === 'hi' ? 'सभी देखें' : 'View All'}
                </Link>
              </div>
            </div>

            <div
              ref={blogTrackRef}
              className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {publishedBlogs.slice(0, 6).map((post) => (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  className="group w-[82%] sm:w-[350px] shrink-0 snap-start bg-white rounded-[22px] border border-[#EFE9E0] overflow-hidden shadow-xs hover:shadow-md transition-all"
                >
                  <div className="aspect-[16/10] bg-[#FCEEEF] overflow-hidden">
                    <SafeEditorialImage
                      src={post.imageUrl}
                      alt={post.title}
                      fallbackTitle={post.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B90E2E]">
                      {new Date(post.publishedAt || Date.now()).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: '2-digit',
                        year: 'numeric',
                      })}
                    </p>
                    <h3 className="font-display font-semibold text-base text-[#222222] group-hover:text-[#B90E2E] leading-snug line-clamp-2">
                      {post.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Search-Indexable Botanical Directory (Collapsed Cleanly for SEO Internal Linking) */}
      <section className="cv-auto bg-white border-t border-[#EFE9E0] py-7">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <details className="group">
            <summary className="list-none flex items-center justify-between gap-4 cursor-pointer select-none py-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B90E2E]">
                  {lang === 'hi'
                    ? 'पंपोर का असली केसर व शुद्ध उत्पाद डायरेक्टरी'
                    : 'Kashmir Ayurveda Saffron Rate & Full Product Directory'}
                </p>
                <h2 className="font-sans font-medium text-sm sm:text-base text-[#222222] mt-0.5">
                  {lang === 'hi'
                    ? 'असली कश्मीरी केसर, मोंगरा केसर, शिलाजीत और ऑर्गेनिक तेल'
                    : 'Buy Pure Kashmiri Mongra Saffron Online (1g ₹749 · 2g ₹1,390 · 5g ₹3,250) & Botanicals'}
                </h2>
              </div>
              <ChevronDown className="w-4 h-4 text-[#5E5752] shrink-0 transition-transform group-open:rotate-180" />
            </summary>

            <article className="mt-4 space-y-4 pt-4 border-t border-[#EFE9E0]">
              <p className="text-xs sm:text-sm text-[#5E5752] leading-relaxed max-w-4xl">
                {lang === 'hi'
                  ? 'कश्मीर आयुर्वेद सीधे पंपोर, कश्मीर से शुद्ध कश्मीरी मोंगरा केसर (1g ₹749, 2g ₹1,390, 5g ₹3,250), NABL-परीक्षित शिलाजीत रेज़िन, लद्दाख सी बकथॉर्न जूस और कोल्ड-प्रेस्ड तेल उपलब्ध कराता है।'
                  : 'Kashmir Ayurveda delivers GI-tagged Pampore Mongra Saffron across India (1g ₹749, 2g ₹1,390, 5g ₹3,250) alongside NABL-tested Shilajit Resin, Ladakh Sea Buckthorn Juice, Raw Sulai Honey, and wood-pressed Kashmiri oils.'}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {products
                  .filter((p) => p.isActive !== false)
                  .map((rawProd) => {
                    const lp = tProduct(rawProd);
                    return (
                      <Link
                        key={rawProd.id}
                        to={`/product/${rawProd.slug}`}
                        className="px-3.5 py-2.5 rounded-xl bg-[#FAF6F0] hover:bg-[#FCEEEF] text-xs text-[#222222] transition-colors flex items-center justify-between gap-2"
                      >
                        <span className="truncate font-medium">{lp.name}</span>
                        <span className="text-[11px] font-bold text-[#B90E2E] shrink-0 tabular-nums">
                          ₹{rawProd.sellingPrice.toLocaleString('en-IN')}
                        </span>
                      </Link>
                    );
                  })}
              </div>
            </article>
          </details>
        </div>
      </section>

      {/* Harvest Film Modal */}
      {brandFilmOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 no-print"
          onClick={() => setBrandFilmOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Kashmir Ayurveda Harvest Film"
        >
          <div
            className="w-full max-w-2xl bg-white rounded-3xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 flex items-center justify-between border-b border-[#EFE9E0]">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#B90E2E]">
                {lang === 'hi' ? 'पंपोर केसर तुड़ाई व शुद्धता' : 'Pampore Saffron Harvest Film'}
              </p>
              <button
                type="button"
                onClick={() => setBrandFilmOpen(false)}
                aria-label="Close video"
                className="w-8 h-8 rounded-full bg-[#FCEEEF] text-[#B90E2E] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              <VideoMediaPlayer
                src="/assets/aistudio/WhatsApp_Video_2026-11-19_at_11.54.23_PM_33078a3d.mp4"
                poster="/src/assets/images/artisan_pampore_saffron_farmer_1795110367950.jpg"
                title="Dawn Saffron Harvest — Pampore, Kashmir"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
