import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, ShoppingBag, Sparkles } from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { KashmiriSaffronSeoMeta } from '../components/SeoMetaManager';
import { CrimsonMarqueeTicker } from '../components/CrimsonMarqueeTicker';
import { SaffronBannerShowcase } from '../components/SaffronBannerShowcase';
import type { Product } from '../types';

const RETAIL_PACKS = [
  { label: '0.5g Express Trial Vial', weight: '0.5g', price: 499, mrp: 599, slug: 'premium-kashmiri-saffron-reserve' },
  { label: '1g Apothecary Jar', weight: '1g', price: 749, mrp: 890, slug: 'pampore-grade-a1-mongra-saffron' },
  { label: '2g Apothecary Jar', weight: '2g', price: 1390, mrp: 1650, slug: 'pampore-grade-a1-mongra-saffron' },
  { label: '5g Collector Tin', weight: '5g', price: 3250, mrp: 3900, slug: 'pampore-grade-a1-mongra-saffron' },
  { label: '10g Family Reserve Tin', weight: '10g', price: 6290, mrp: 7500, slug: 'pampore-grade-a1-mongra-saffron' },
];

const KG_AND_RETAIL_RATES = [
  {
    gradeEn: 'Mogra Saffron (मोगरा सैफ्रन · Grade-A1)',
    gradeHi: 'मोगरा सैफ्रन (कश्मीरी मोंगरा ग्रेड-A1 शुद्ध)',
    kgPrice: '₹3,50,000 / kg',
    retailRange: '0.5g ₹419 · 1g ₹749 · 2g ₹1,390 · 5g ₹3,250 · 10g ₹6,290',
    noteEn: '100% pure deep crimson stigma tips with zero yellow style fillers (>240 Crocin).',
    noteHi: 'केवल 100% गहरे लाल शुद्ध सिरे, शून्य पीला डंठल (>240 क्रोसिन क्षमता)।',
    to: '/product/pampore-grade-a1-mongra-saffron',
  },
  {
    gradeEn: 'Premium Kashmiri Saffron (प्रीमियम कश्मीरी सैफ्रन)',
    gradeHi: 'प्रीमियम कश्मीरी सैफ्रन (100% शुद्ध ऑर्गेनिक व GI टैग)',
    kgPrice: '₹3,60,000 / kg',
    retailRange: '0.5g from ₹499 (Reg. ₹599) · 1g ₹789 · 2g ₹1,479 · 5g ₹3,450 · 10g ₹6,590',
    noteEn: 'Pesticide-free organic GI-tagged Pampore saffron for daily kesar milk, maternal care & glow.',
    noteHi: 'कीटनाशक-रहित GI-टैग शुद्ध ऑर्गेनिक पम्पोर केसर—दैनिक केसर दूध, मातृ देखभाल व त्वचा निखार हेतु।',
    to: '/product/premium-kashmiri-saffron-reserve',
  },
  {
    gradeEn: 'Kashmiri Lachha Saffron (कश्मीरी लच्छा सैफ्रन)',
    gradeHi: 'कश्मीरी लच्छा सैफ्रन (साबुत पम्पोर रेशे)',
    kgPrice: '₹1,30,000 / kg',
    retailRange: '2g ₹1,149 · 5g ₹2,750 · 10g ₹5,190',
    noteEn: 'Uncut crimson stigma + natural golden style filaments ideal for biryani, kheer & sweets.',
    noteHi: 'बिना कटे साबुत लाल व सुनहरे रेशे—बिरयानी, खीर, मिठाई और दैनिक दूध के लिए उत्तम।',
    to: '/product/authentic-pampore-lacha-kashmiri-saffron',
  },
];

const FAQ_ITEMS = [
  {
    qEn: 'What is Kashmiri saffron?',
    qHi: 'कश्मीरी केसर क्या है?',
    aEn: 'Kashmiri saffron (kesar) is GI-tagged saffron cultivated on the mineral-rich Karewa terraces of Pampore, Jammu & Kashmir. Renowned worldwide for its deep crimson colour, strong floral safranal aroma, and high crocin strength (>240), it is harvested hand-by-hand at dawn each autumn.',
    aHi: 'कश्मीरी केसर (Kashmiri Saffron) जम्मू-कश्मीर के पाम्पोर की करेवा मिट्टी में उगाया जाने वाला GI-टैग प्राप्त दुनिया का सबसे शुद्ध केसर है। यह अपने गहरे लाल रंग, तेज प्राकृतिक सुगंध और >240 क्रोसिन क्षमता के लिए प्रसिद्ध है।',
  },
  {
    qEn: 'What is the cost of 1 kg Kashmiri kesar?',
    qHi: '1 kg केसर की कीमत?',
    aEn: 'Our 1 kg Kashmiri saffron wholesale & bulk rates vary by grade: Kashmiri Premium Kesar (Whole Lacha) is ₹1,30,000 per kg, Kashmiri Mongra Kesar is ₹3,50,000 per kg, Royal Reserve Mongra Kesar is ₹3,50,000 per kg, and Certified Organic Kesar is ₹3,60,000 per kg. Retail trial packs start from Rs. 499.00 (Regular price Rs. 599.00) and 1g at Rs. 749.',
    aHi: '1 किलोग्राम शुद्ध कश्मीरी केसर की कीमत ग्रेड के अनुसार होती है: कश्मीरी प्रीमियम केसर (लच्छा) ₹1,30,000/किग्रा, कश्मीरी मोगरा केसर ₹3,50,000/किग्रा, मोगरा केसर (रॉयल रिज़र्व) ₹3,50,000/किग्रा और ऑर्गेनिक केसर ₹3,60,000/किग्रा है। छोटे पैक ₹499 (नियमित ₹599) व 1g ₹749 से शुरू होते हैं।',
  },
  {
    qEn: 'How to identify real Kashmiri saffron?',
    qHi: 'असली केसर की पहचान?',
    aEn: 'Real Kashmiri saffron threads are deep crimson-red with a trumpet-shaped slightly lighter orange tip. Soak 3–5 strands in lukewarm water or milk: authentic Pampore saffron releases golden-yellow colour slowly over 10–15 minutes while the strands stay red and intact. Fake dyed saffron bleeds bright red immediately and turns white.',
    aHi: 'असली कश्मीरी मोंगरा केसर के रेशे गहरे लाल होते हैं और उनका सिरा हल्का नारंगी होता है। 3–5 रेशों को गुनगुने पानी या दूध में भिगोने पर असली केसर 10–15 मिनट में धीरे-धीरे सुनहरा पीला रंग छोड़ता है और रेशा लाल ही रहता है। नकली केसर तुरंत लाल रंग छोड़ता है और रेशा सफेद पड़ जाता है।',
  },
  {
    qEn: 'Is Kashmiri saffron the best?',
    qHi: 'क्या कश्मीरी केसर सबसे अच्छा है?',
    aEn: 'Yes. GI-tagged Kashmiri Mongra saffron from Pampore grows at ~1,600 meters elevation in snow-fed Karewa soil, yielding thicker stigmas and higher crocin (colour), picrocrocin (flavour), and safranal (aroma) than commercial grades, making it preferred for Ayurvedic milk, cooking, and skincare.',
    aHi: 'हाँ। गुंदबल, पाम्पोर (कश्मीर) का GI-टैग कश्मीरी मोंगरा केसर 1,600 मीटर की ऊँचाई और खनिज-संपन्न मिट्टी में उगने के कारण विश्व के सर्वश्रेष्ठ केसर में गिना जाता है—इसमें रंग, सुगंध और औषधीय गुण सबसे अधिक होते हैं।',
  },
  {
    qEn: 'How much does 1 gram of saffron cost?',
    qHi: '1 gram की कीमत?',
    aEn: 'Our 100% Pure Organic Superfood Kashmiri Saffron starts from Rs. 499.00 (Regular price Rs. 599.00) for a 0.5g Express Trial Vial, and Rs. 749 for a 1g Apothecary Jar (2g Rs. 1,390, 5g Rs. 3,250, 10g Rs. 6,290). All orders include Free delivery and 7-day returns.',
    aHi: 'शुद्ध कश्मीरी केसर 0.5 ग्राम ट्रायल पैक ₹499 (नियमित ₹599) से शुरू होता है और 1 ग्राम जार ₹749 है (2 ग्राम ₹1,390, 5 ग्राम ₹3,250, 10 ग्राम ₹6,290)। फ्री डिलीवरी व 7-दिन रिटर्न उपलब्ध है।',
  },
  {
    qEn: 'How to use saffron?',
    qHi: 'केसर इस्तेमाल कैसे करें?',
    aEn: 'Lightly crush or steep 4 to 6 threads of Kashmiri saffron in 2 tablespoons of warm milk or water for 10 to 15 minutes until deeply golden, then stir into warm bedtime milk, Kashmiri Kahwa tea, biryani, kheer, or chilled desserts.',
    aHi: '4 से 6 केसर के रेशों को 2 बड़े चम्मच गुनगुने दूध या पानी में 10–15 मिनट तक भिगोएँ जब तक सुनहरा रंग न आ जाए। फिर इसे रात के गुनगुने दूध, कश्मीरी कहवा, बिरयानी, खीर या मिठाई में मिलाएँ।',
  },
];

export function KashmiriSaffronLandingPage() {
  const navigate = useNavigate();
  const { addToCart } = useStore();
  const { lang, tProduct } = useLanguage();
  const [mongraProduct, setMongraProduct] = useState<Product | null>(null);
  const [premiumProduct, setPremiumProduct] = useState<Product | null>(null);
  const [selectedPackIdx, setSelectedPackIdx] = useState(0); // default 0.5g From Rs. 499.00 (Regular Rs. 599.00)

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      api.getProductBySlug('pampore-grade-a1-mongra-saffron'),
      api.getProductBySlug('premium-kashmiri-saffron-reserve'),
    ]).then(([mongraRes, premiumRes]) => {
      if (!active) return;
      if (mongraRes.status === 'fulfilled') setMongraProduct(mongraRes.value.product);
      if (premiumRes.status === 'fulfilled') setPremiumProduct(premiumRes.value.product);
    });
    return () => {
      active = false;
    };
  }, []);

  const activePack = RETAIL_PACKS[selectedPackIdx] || RETAIL_PACKS[0];

  const handleAction = (goToCheckout: boolean) => {
    const isPremiumPack = activePack.slug === 'premium-kashmiri-saffron-reserve';
    const matchedLiveProduct = isPremiumPack ? premiumProduct : mongraProduct;

    const fallbackProduct: Product = matchedLiveProduct || {
      id: isPremiumPack ? 'prod_premium_kashmiri_saffron_jar' : 'prod_mongra_saffron',
      name: isPremiumPack
        ? 'Premium Kashmiri Saffron — 100% Pure Organic Kesar (0.5g–10g)'
        : 'Mogra Saffron — 100% Pure Kashmiri Mongra Kesar (0.5g–10g)',
      slug: activePack.slug,
      shortDescription:
        'Buy 100% original Kashmiri Saffron, From Rs. 499.00 · Regular price Rs. 599.00 · 100% Pure Organic Superfood from Pampore.',
      description: '100% pure handpicked Kashmiri saffron threads from Pampore, Kashmir.',
      mrp: activePack.mrp,
      sellingPrice: activePack.price,
      discountPercent: Math.round(((activePack.mrp - activePack.price) / activePack.mrp) * 100),
      sku: isPremiumPack ? 'KA-PKS-05G' : `KA-SAF-${activePack.weight.replace('.', '').toUpperCase()}`,
      stockQuantity: 45,
      lowStockThreshold: 5,
      categoryId: 'cat_saffron',
      categoryName: 'Kashmiri Saffron',
      categorySlug: 'kashmiri-saffron',
      weight: activePack.label,
      variants: RETAIL_PACKS.filter((p) => p.slug === activePack.slug).map((p) => ({
        label: p.label,
        weight: p.weight,
        mrp: p.mrp,
        sellingPrice: p.price,
        sku: isPremiumPack ? 'KA-PKS-05G' : `KA-SAF-${p.weight.replace('.', '').toUpperCase()}`,
        stock: 40,
      })),
      images: ['/src/assets/images/cat_saffron_1795009090608.jpg'],
      ingredients: '100% Pure Crocus sativus L.',
      usageInstructions: 'Steep 4-6 threads in warm milk or water for 10-15 minutes.',
      specifications: [{ key: 'Origin', value: 'Gundbal, Pampore, J&K' }],
      ratingAvg: 4.9,
      reviewCount: 42,
      seoTitle: 'Buy Kashmiri Saffron(Kesar) Online at best price | Kashmir Ayurveda',
      seoDescription:
        'Buy 100% original Kashmiri Saffron, From Rs. 499.00 · Regular price Rs. 599.00 · 100% Pure Organic Superfood. Free delivery · 7-day returns.',
      relatedIds: [],
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      isSpecialOffer: false,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    const localized = tProduct(fallbackProduct);
    addToCart(localized, activePack.label, 1, !goToCheckout);
    if (goToCheckout) {
      navigate('/checkout');
    }
  };

  return (
    <div className="bg-[#FAF6F0] text-[#222222] min-h-screen">
      <KashmiriSaffronSeoMeta />

      {/* Hero Section (Compact Full-Bleed Studio Poster Matching Homepage & Reference) */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#B99352]/40 via-[#EFE2C6] to-[#D9BC84] text-[#1E1C1B]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-8 w-[340px] h-[340px] sm:w-[500px] sm:h-[500px] rounded-full border-[26px] sm:border-[38px] border-white/25"
        />

        <div className="relative z-20 max-w-2xl mx-auto px-4 pt-4 sm:pt-6 pb-2 text-center space-y-2.5 sm:space-y-3">
          <nav className="text-[11px] text-[#3A3532] flex items-center justify-center gap-1.5">
            <Link to="/" className="hover:text-[#B90E2E] font-medium">
              {lang === 'hi' ? 'होम' : 'Home'}
            </Link>
            <span>/</span>
            <Link to="/category/kashmiri-saffron" className="hover:text-[#B90E2E] font-medium">
              {lang === 'hi' ? 'कश्मीरी केसर' : 'Kashmiri Saffron'}
            </Link>
            <span>/</span>
            <span className="text-[#1A1817] font-semibold">
              {lang === 'hi' ? 'पम्पोर शुद्ध केसर' : 'Pure Pampore Saffron'}
            </span>
          </nav>

          <h1 className="font-display text-[1.75rem] sm:text-[2.65rem] lg:text-[3rem] font-bold text-[#1A1817] leading-[1.08] tracking-[-0.02em] [text-wrap:balance]">
            {lang === 'hi' ? '100% असली ' : 'Pure Kashmiri '}
            <span className="text-[#B90E2E]">
              {lang === 'hi' ? 'कश्मीरी केसर' : 'Saffron'}
            </span>
          </h1>

          <p className="text-[12px] sm:text-[14px] text-[#2F2B28] max-w-lg mx-auto leading-snug font-medium">
            {lang === 'hi'
              ? 'गुंदबल, पाम्पोर से हाथ से चुना >250 क्रोसिन शुद्ध केसर · ₹499 से शुरू'
              : 'Handpicked Grade-A1 Pampore Saffron (>250 Crocin) · Glow, Warm Milk & Culinary Purity'}
          </p>

          {/* Compact Pack Size & Live Price Switcher */}
          <div className="space-y-2 pt-0.5">
            <div className="flex items-baseline justify-center gap-2 tabular-nums">
              <span className="text-lg sm:text-xl font-bold text-[#B90E2E]">
                From Rs. {activePack.price.toFixed(2)}
              </span>
              <span className="text-xs text-[#4A4541] line-through">
                Regular Rs. {activePack.mrp.toFixed(2)}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {RETAIL_PACKS.map((pack, idx) => (
                <button
                  key={pack.weight}
                  type="button"
                  onClick={() => setSelectedPackIdx(idx)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer tabular-nums ${
                    selectedPackIdx === idx
                      ? 'bg-[#B90E2E] text-white border-[#B90E2E] shadow-xs'
                      : 'bg-white/90 text-[#222222] border-[#EFE9E0] hover:border-[#B90E2E]'
                  }`}
                >
                  {pack.weight} · ₹{pack.price.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => handleAction(true)}
              className="min-h-[40px] px-6 py-2 rounded-full bg-[#B90E2E] hover:bg-[#8E0921] text-white font-bold text-xs uppercase tracking-[0.06em] shadow-md transition-transform active:scale-95 cursor-pointer"
            >
              {lang === 'hi'
                ? `अभी खरीदें — ${formatINR(activePack.price)}`
                : `SHOP NOW — ${formatINR(activePack.price)}`}
            </button>
            <button
              type="button"
              onClick={() => handleAction(false)}
              className="min-h-[40px] px-5 py-2 rounded-full border border-[#B90E2E] bg-white/95 hover:bg-[#FCEEEF] text-[#B90E2E] font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{lang === 'hi' ? 'बैग में जोड़ें' : 'Add to Bag'}</span>
            </button>
          </div>
        </div>

        {/* Lower Full-Bleed Studio Showcase Stage */}
        <div className="relative z-10 max-w-3xl mx-auto px-3 sm:px-6 pt-3 flex items-end justify-center">
          <div className="relative w-full h-[175px] sm:h-[235px] rounded-t-2xl overflow-hidden shadow-[0_-4px_26px_-8px_rgba(25,20,18,0.22)] border-t border-x border-white/50">
            <img
              src="/src/assets/images/hero_pedestal_saffron_1796875671387.jpg"
              alt="Pure Kashmiri Saffron Threads Kashmir Ayurveda"
              loading="eager"
              fetchPriority="high"
              className="w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/40 to-transparent"
            />
          </div>

          <div className="absolute right-5 sm:right-9 bottom-8 sm:bottom-10 z-20 w-[68px] h-[68px] sm:w-[82px] sm:h-[82px] rounded-full bg-[#8E0921]/92 text-white border-2 border-white/75 ring-4 ring-[#8E0921]/20 shadow-xl flex flex-col items-center justify-center text-center p-1">
            <span className="font-display text-sm sm:text-base font-bold leading-none tabular-nums">
              {formatINR(activePack.price)}
            </span>
            <span className="text-[7px] sm:text-[8px] font-semibold uppercase tracking-wider text-white/90 mt-1">
              ISO-3632
            </span>
          </div>

          <div
            aria-label="Pack preview dots"
            className="absolute right-5 sm:right-9 bottom-3 z-20 flex items-center gap-1.5"
          >
            {RETAIL_PACKS.slice(0, 3).map((pack, pIdx) => (
              <button
                key={pack.weight}
                type="button"
                onClick={() => setSelectedPackIdx(pIdx)}
                aria-label={`Select ${pack.weight}`}
                className={`h-2 rounded-full cursor-pointer transition-all ${
                  selectedPackIdx === pIdx
                    ? 'w-5 bg-white shadow-xs'
                    : 'w-2 bg-white/60 hover:bg-white/90'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Sliding Crimson All-Product Highlights Ticker */}
      <CrimsonMarqueeTicker />

      {/* Interactive 3-Poster Kashmiri Saffron Banner Showcase */}
      <SaffronBannerShowcase selectedVariantLabel={activePack.label} compact />

      {/* Why Choose Kashmir Ayurveda Saffron + Uses Grid */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="border-b border-[#EFE9E0] pb-3 mb-5">
          <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#222222]">
            {lang === 'hi'
              ? 'कश्मीर आयुर्वेद का पम्पोर केसर क्यों चुनें?'
              : 'Why Choose Kashmir Ayurveda Kashmiri Saffron?'}
          </h2>
        </div>
        <p className="text-sm sm:text-base text-[#5E5752] leading-relaxed mb-6">
          {lang === 'hi'
            ? 'हमारा GI टैग कश्मीरी केसर (GI Tagged Kashmiri Saffron) सीधे गुंदबल, पाम्पोर के हमारे अपने खेतों व किसान समूहों से आता है। फूलों के गहरे लाल स्टिग्मा को भोर में हाथ से तोड़कर छाया में सुखाया जाता है ताकि बिना किसी कृत्रिम रंग के लंबी और सुगंधित पंखुड़ियाँ मिलें। यह 0.5g, 1g, 2g, 5g व 10g के साथ थोक किलो पैक में भी उपलब्ध है।'
            : 'Our GI Tagged Kashmiri Saffron comes straight from our base in Gundbal, Pampore—the historic heart of Kashmir’s saffron valley. Stigmas are handpicked at dawn and shade-dried with zero added dye, delivering thick deep-red threads in 0.5g, 1g, 2g, 5g, and 10g jars as well as bulk 1 kg harvest lots.'}
        </p>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              titleEn: 'Biryani & Pulao',
              titleHi: 'बिरयानी व पुलाव',
              descEn: 'Rich royal aroma & golden rice hue',
              descHi: 'शाही खुशबू व सुनहरा रंग',
            },
            {
              titleEn: 'Kheer & Sweets',
              titleHi: 'खीर व मिठाइयाँ',
              descEn: 'Authentic mithai colour & taste',
              descHi: 'पारंपरिक मिठास और सुगंध',
            },
            {
              titleEn: 'Kesar Milk & Tea',
              titleHi: 'केसर दूध व कहवा',
              descEn: 'Calm sleep, immunity & warmth',
              descHi: 'गहरी नींद, ऊर्जा व रोग प्रतिरोधक क्षमता',
            },
            {
              titleEn: 'Skincare & Glow',
              titleHi: 'त्वचा निखार व आयुर्वेद',
              descEn: 'Antioxidant radiance & maternal care',
              descHi: 'प्राकृतिक निखार व मातृ पोषण',
            },
          ].map((use) => (
            <div
              key={use.titleEn}
              className="bg-[#FFFFFF] rounded-2xl p-5 border border-[#EFE9E0] text-center shadow-sm"
            >
              <Sparkles className="w-5 h-5 text-[#B90E2E] mx-auto mb-2" />
              <h3 className="font-display text-base font-bold text-[#222222]">
                {lang === 'hi' ? use.titleHi : use.titleEn}
              </h3>
              <p className="text-xs text-[#5E5752] mt-1">
                {lang === 'hi' ? use.descHi : use.descEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 1 Kg & Gram Pure Saffron Price Table */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="border-b border-[#EFE9E0] pb-3 mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#222222]">
              {lang === 'hi'
                ? 'कश्मीरी केसर की कीमत — 1 किलो (Kg) व ग्राम के हिसाब से रेट'
                : 'Pure Saffron Price List — 1 Kg Bulk & Gram Retail Rates'}
            </h2>
            <p className="text-xs sm:text-sm text-[#5E5752] mt-1">
              {lang === 'hi'
                ? 'फार्म-डायरेक्ट पाम्पोर कटाई · खुदरा जार और 1 किलोग्राम थोक दरें'
                : 'Transparent farm-direct Pampore rates across Mongra, Organic & Premium grades.'}
            </p>
          </div>
          <Link
            to="/wholesale"
            className="text-xs font-semibold px-4 py-2 rounded-full bg-[#B90E2E] text-[#FAF6F0] hover:bg-[#8E0921] transition-colors"
          >
            {lang === 'hi' ? '1 kg थोक ऑर्डर पूछताछ →' : 'Bulk 1 Kg Enquiry →'}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {KG_AND_RETAIL_RATES.map((item) => (
            <div
              key={item.gradeEn}
              className="bg-[#FFFFFF] rounded-2xl p-5 border border-[#EFE9E0] flex flex-col justify-between gap-3 shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-lg font-bold text-[#222222]">
                    {lang === 'hi' ? item.gradeHi : item.gradeEn}
                  </h3>
                  <span className="shrink-0 text-sm sm:text-base font-bold text-[#B90E2E] bg-[#FCEEEF] border border-[#F3D5DB] px-3 py-1 rounded-md tabular-nums">
                    {item.kgPrice}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#5E5752] mt-2 leading-relaxed">
                  {lang === 'hi' ? item.noteHi : item.noteEn}
                </p>
              </div>
              <div className="pt-3 border-t border-[#EFE9E0] flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#222222] tabular-nums">{item.retailRange}</span>
                <Link
                  to={item.to}
                  className="font-semibold text-[#B90E2E] hover:underline shrink-0"
                >
                  {lang === 'hi' ? 'खरीदें →' : 'Shop Grade →'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How to Identify Real Kashmiri Saffron */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-[#8E0921] text-[#FAF6F0] rounded-2xl p-6 sm:p-8 border border-[#D44760] space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#FAF6F0]">
            {lang === 'hi'
              ? 'असली कश्मीरी केसर की पहचान कैसे करें?'
              : 'How to Identify Real Kashmiri Saffron'}
          </h2>
          <p className="text-sm sm:text-base text-[#FAF6F0]/90 leading-relaxed">
            {lang === 'hi'
              ? 'असली पाम्पोर कश्मीरी केसर के रेशे गहरे लाल रंग के होते हैं जिनका ऊपरी सिरा हल्का नारंगी-तुरही के आकार का होता है। गुनगुने पानी या दूध में 3–4 रेशे डालने पर असली केसर 10–15 मिनट में धीरे-धीरे सुनहरा रंग छोड़ता है और रेशा खुद लाल बना रहता है। नकली केसर पानी को तुरंत लाल कर देता है और रेशे सफेद पड़ जाते हैं।'
              : 'Real Pampore Kashmiri saffron threads are deep red with a slightly lighter trumpet-shaped orange tip. Steep a few threads in warm water or milk: genuine threads release golden-amber colour slowly over 10–15 minutes while the filament itself stays red. Fake dyed saffron colours water instantly and turns white.'}
          </p>
        </div>
      </section>

      {/* FAQ Section (<details> accordion) */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
        <div className="border-b border-[#EFE9E0] pb-3 mb-6">
          <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#222222]">
            {lang === 'hi'
              ? 'अक्सर पूछे जाने वाले प्रश्न (Kashmiri Saffron FAQ)'
              : 'Frequently Asked Questions (Kashmiri Saffron FAQ)'}
          </h2>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => (
            <details
              key={idx}
              open={idx === 0 || idx === 1}
              className="group bg-[#FFFFFF] rounded-[20px] px-5 py-4 border border-[#EFE9E0] shadow-xs"
            >
              <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-display text-base sm:text-lg font-medium text-[#222222]">
                <span>
                  {lang === 'hi' ? `${item.qHi} (${item.qEn})` : `${item.qEn} — ${item.qHi}`}
                </span>
                <span className="w-7 h-7 rounded-full border-[1.5px] border-[#B90E2E] text-[#B90E2E] bg-white flex items-center justify-center shrink-0">
                  <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
                </span>
              </summary>
              <p className="mt-3 text-sm text-[#5E5752] leading-relaxed">
                {lang === 'hi' ? item.aHi : item.aEn}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
