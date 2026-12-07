import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, ChevronDown, ShieldCheck, ShoppingBag, Sparkles, Truck, RotateCcw } from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { KashmiriSaffronSeoMeta } from '../components/SeoMetaManager';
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
    <div className="bg-[#faf5e9] text-[#2b2b2b] min-h-screen">
      <KashmiriSaffronSeoMeta />

      {/* Hero Section (Deep Green + Cream + Saffron Orange + Gold) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-12 sm:pb-16">
        <nav className="text-xs text-[#1f3d2b]/75 mb-6 flex items-center gap-2">
          <Link to="/" className="hover:text-[#e8772e] font-medium">
            {lang === 'hi' ? 'होम' : 'Home'}
          </Link>
          <span>/</span>
          <Link to="/category/kashmiri-saffron" className="hover:text-[#e8772e] font-medium">
            {lang === 'hi' ? 'कश्मीरी केसर' : 'Kashmiri Saffron'}
          </Link>
          <span>/</span>
          <span className="text-[#1f3d2b] font-semibold">
            {lang === 'hi' ? 'पम्पोर शुद्ध केसर' : 'Pure Pampore Saffron'}
          </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border-2 border-[#c9a24b]/60 shadow-[0_14px_34px_-12px_rgba(31,61,43,0.28)] bg-white">
              <img
                src="/src/assets/images/cat_saffron_1795009090608.jpg"
                alt="Pure Kashmiri Saffron Threads Kashmir Ayurveda"
                loading="eager"
                fetchPriority="high"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#1f3d2b] bg-white border border-[#c9a24b] px-3 py-1 rounded-md">
              {lang === 'hi'
                ? 'गुंदबल, पाम्पोर · 100% शुद्ध ऑर्गेनिक सुपरफूड'
                : 'Gundbal, Pampore · 100% Pure Organic Superfood'}
            </span>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#1f3d2b] leading-[1.18] [text-wrap:balance]">
              {lang === 'hi'
                ? '100% असली कश्मीरी केसर ऑनलाइन खरीदें | पाम्पोर केसर'
                : 'Buy Kashmiri Saffron(Kesar) Online at Best Price'}
            </h1>

            <p className="text-sm sm:text-base text-[#2b2b2b]/85 leading-relaxed">
              {lang === 'hi'
                ? 'कश्मीर आयुर्वेद से 100% असली कश्मीरी केसर खरीदें (₹499.00 से · नियमित कीमत ₹599.00)। गुंदबल, पाम्पोर से हाथ से चुना 100% शुद्ध ऑर्गेनिक सुपरफूड—बिरयानी, खीर, गुनगुने दूध, कहवा और त्वचा निखार के लिए सर्वोत्तम। फ्री डिलीवरी · 7-दिन रिटर्न।'
                : 'Buy 100% original Kashmiri Saffron directly from Gundbal, Pampore, Kashmir. Our GI-tagged threads are a 100% Pure Organic Superfood harvested at dawn with zero yellow fillers—crafted for biryani, kheer, warm milk, Kahwa tea, and radiant skincare.'}
            </p>

            {/* Price & Weight Selector */}
            <div className="bg-white border border-[#c9a24b]/60 rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs uppercase tracking-wider font-semibold text-[#1f3d2b]/75">
                    {lang === 'hi' ? 'सेल कीमत (Sale Price) · फ्री डिलीवरी · 7-दिन रिटर्न' : 'Sale price · Free delivery · 7-day returns'}
                  </p>
                  <div className="flex flex-wrap items-baseline gap-2.5 mt-0.5 tabular-nums">
                    <span className="text-2xl sm:text-3xl font-bold text-[#e8772e]">
                      From Rs. {activePack.price.toFixed(2)}
                    </span>
                    <span className="text-sm text-[#2b2b2b]/60 line-through">
                      Regular price Rs. {activePack.mrp.toFixed(2)}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#1f3d2b] bg-[#faf5e9] border border-[#c9a24b]/70 px-2.5 py-1 rounded">
                  {lang === 'hi' ? `${activePack.weight} पैक · 1g ₹749` : `${activePack.weight} · 1g @ Rs. 749`}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {RETAIL_PACKS.map((pack, idx) => (
                  <button
                    key={pack.weight}
                    type="button"
                    onClick={() => setSelectedPackIdx(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      selectedPackIdx === idx
                        ? 'bg-[#1f3d2b] text-[#faf5e9] border-[#1f3d2b]'
                        : 'bg-[#faf5e9] text-[#1f3d2b] border-[#c9a24b]/70 hover:border-[#e8772e]'
                    }`}
                  >
                    {pack.weight} · Rs. {pack.price.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-semibold text-[#1f3d2b]">
              <div className="bg-white border border-[#c9a24b] rounded-md px-3 py-2 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#e8772e] shrink-0" />
                <span>{lang === 'hi' ? '100% शुद्ध ऑर्गेनिक' : '100% Pure Organic Superfood'}</span>
              </div>
              <div className="bg-white border border-[#c9a24b] rounded-md px-3 py-2 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#e8772e] shrink-0" />
                <span>{lang === 'hi' ? '100% असली GI टैग' : '100% Original · GI Tagged'}</span>
              </div>
              <div className="bg-white border border-[#c9a24b] rounded-md px-3 py-2 flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#e8772e] shrink-0" />
                <span>{lang === 'hi' ? 'फ्री डिलीवरी' : 'Free delivery'}</span>
              </div>
              <div className="bg-white border border-[#c9a24b] rounded-md px-3 py-2 flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5 text-[#e8772e] shrink-0" />
                <span>{lang === 'hi' ? '7-दिन रिटर्न' : '7-day returns'}</span>
              </div>
            </div>

            {/* Primary Buy Now & Add to Bag CTA */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleAction(true)}
                className="min-h-[48px] px-8 py-3 rounded-lg bg-[#e8772e] hover:bg-[#cf641f] text-white font-semibold text-sm sm:text-base shadow-sm transition-colors cursor-pointer"
              >
                {lang === 'hi' ? `अभी खरीदें — ${formatINR(activePack.price)}` : `Buy Now — ${formatINR(activePack.price)}`}
              </button>
              <button
                type="button"
                onClick={() => handleAction(false)}
                className="min-h-[48px] px-6 py-3 rounded-lg bg-[#1f3d2b] hover:bg-[#162d1f] text-[#faf5e9] font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{lang === 'hi' ? 'बैग में जोड़ें' : 'Add to Bag'}</span>
              </button>
              <Link
                to="/product/pampore-grade-a1-mongra-saffron"
                className="text-xs sm:text-sm font-semibold text-[#1f3d2b] underline underline-offset-4 hover:text-[#e8772e]"
              >
                {lang === 'hi' ? 'लैब रिपोर्ट व विवरण देखें →' : 'View Full Specifications →'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Kashmir Ayurveda Saffron + Uses Grid */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="border-b-2 border-[#c9a24b] pb-3 mb-5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1f3d2b]">
            {lang === 'hi'
              ? 'कश्मीर आयुर्वेद का पम्पोर केसर क्यों चुनें?'
              : 'Why Choose Kashmir Ayurveda Kashmiri Saffron?'}
          </h2>
        </div>
        <p className="text-sm sm:text-base text-[#2b2b2b]/85 leading-relaxed mb-6">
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
              className="bg-white rounded-xl p-5 border border-[#c9a24b]/40 border-t-4 border-t-[#e8772e] text-center shadow-sm"
            >
              <Sparkles className="w-5 h-5 text-[#e8772e] mx-auto mb-2" />
              <h3 className="font-display text-base font-bold text-[#1f3d2b]">
                {lang === 'hi' ? use.titleHi : use.titleEn}
              </h3>
              <p className="text-xs text-[#2b2b2b]/75 mt-1">
                {lang === 'hi' ? use.descHi : use.descEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 1 Kg & Gram Pure Saffron Price Table */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="border-b-2 border-[#c9a24b] pb-3 mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1f3d2b]">
              {lang === 'hi'
                ? 'कश्मीरी केसर की कीमत — 1 किलो (Kg) व ग्राम के हिसाब से रेट'
                : 'Pure Saffron Price List — 1 Kg Bulk & Gram Retail Rates'}
            </h2>
            <p className="text-xs sm:text-sm text-[#2b2b2b]/75 mt-1">
              {lang === 'hi'
                ? 'फार्म-डायरेक्ट पाम्पोर कटाई · खुदरा जार और 1 किलोग्राम थोक दरें'
                : 'Transparent farm-direct Pampore rates across Mongra, Organic & Premium grades.'}
            </p>
          </div>
          <Link
            to="/wholesale"
            className="text-xs font-semibold px-4 py-2 rounded-lg bg-[#1f3d2b] text-[#faf5e9] hover:bg-[#162d1f] transition-colors"
          >
            {lang === 'hi' ? '1 kg थोक ऑर्डर पूछताछ →' : 'Bulk 1 Kg Enquiry →'}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {KG_AND_RETAIL_RATES.map((item) => (
            <div
              key={item.gradeEn}
              className="bg-white rounded-xl p-5 border border-[#c9a24b]/60 border-l-4 border-l-[#1f3d2b] flex flex-col justify-between gap-3 shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-lg font-bold text-[#1f3d2b]">
                    {lang === 'hi' ? item.gradeHi : item.gradeEn}
                  </h3>
                  <span className="shrink-0 text-sm sm:text-base font-bold text-[#e8772e] bg-[#faf5e9] border border-[#c9a24b] px-3 py-1 rounded-md tabular-nums">
                    {item.kgPrice}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#2b2b2b]/80 mt-2 leading-relaxed">
                  {lang === 'hi' ? item.noteHi : item.noteEn}
                </p>
              </div>
              <div className="pt-3 border-t border-[#faf5e9] flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#1f3d2b] tabular-nums">{item.retailRange}</span>
                <Link
                  to={item.to}
                  className="font-semibold text-[#e8772e] hover:underline shrink-0"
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
        <div className="bg-[#1f3d2b] text-[#faf5e9] rounded-2xl p-6 sm:p-8 border border-[#c9a24b]/50 space-y-4">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#faf5e9]">
            {lang === 'hi'
              ? 'असली कश्मीरी केसर की पहचान कैसे करें?'
              : 'How to Identify Real Kashmiri Saffron'}
          </h2>
          <p className="text-sm sm:text-base text-[#faf5e9]/90 leading-relaxed">
            {lang === 'hi'
              ? 'असली पाम्पोर कश्मीरी केसर के रेशे गहरे लाल रंग के होते हैं जिनका ऊपरी सिरा हल्का नारंगी-तुरही के आकार का होता है। गुनगुने पानी या दूध में 3–4 रेशे डालने पर असली केसर 10–15 मिनट में धीरे-धीरे सुनहरा रंग छोड़ता है और रेशा खुद लाल बना रहता है। नकली केसर पानी को तुरंत लाल कर देता है और रेशे सफेद पड़ जाते हैं।'
              : 'Real Pampore Kashmiri saffron threads are deep red with a slightly lighter trumpet-shaped orange tip. Steep a few threads in warm water or milk: genuine threads release golden-amber colour slowly over 10–15 minutes while the filament itself stays red. Fake dyed saffron colours water instantly and turns white.'}
          </p>
        </div>
      </section>

      {/* FAQ Section (<details> accordion) */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
        <div className="border-b-2 border-[#c9a24b] pb-3 mb-6">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1f3d2b]">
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
              className="group bg-white rounded-xl px-5 py-4 border border-[#c9a24b]/40 border-l-4 border-l-[#c9a24b] shadow-sm"
            >
              <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-display text-base sm:text-lg font-bold text-[#1f3d2b]">
                <span>
                  {lang === 'hi' ? `${item.qHi} (${item.qEn})` : `${item.qEn} — ${item.qHi}`}
                </span>
                <ChevronDown className="w-4 h-4 text-[#e8772e] shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm text-[#2b2b2b]/85 leading-relaxed">
                {lang === 'hi' ? item.aHi : item.aEn}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
