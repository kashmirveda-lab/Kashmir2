import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Search, SlidersHorizontal } from 'lucide-react';
import { api } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { CategoryHeroSlideshow } from '../components/CategoryHeroSlideshow';
import { CrimsonMarqueeTicker } from '../components/CrimsonMarqueeTicker';
import { SaffronBannerShowcase } from '../components/SaffronBannerShowcase';
import { ProductCard } from '../components/ProductCard';
import { ProductQuickViewModal } from '../components/ProductQuickViewModal';
import { ProductCompareBar, ProductCompareModal } from '../components/ProductCompareModal';
import { ShopSeoMeta } from '../components/SeoMetaManager';
import type { Product } from '../types';

interface CategoryEditorialGuide {
  headingEn: string;
  headingHi: string;
  bodyEn: string;
  bodyHi: string;
  highlightsEn: { label: string; detail: string }[];
  highlightsHi: { label: string; detail: string }[];
  guideSlug: string;
  guideLabelEn: string;
  guideLabelHi: string;
}

const CATEGORY_EDITORIAL_GUIDES: Record<string, CategoryEditorialGuide> = {
  'kashmiri-saffron': {
    headingEn: 'Premium Kashmiri Saffron & Authentic Pampore Kesar Collection (0.5g–10g Variants)',
    headingHi: 'प्रीमियम कश्मीरी केसर और ऑथेंटिक पम्पोर केसर संग्रह (0.5g–10g वेरिएंट्स)',
    bodyEn:
      'Explore all authentic Pampore Kashmiri saffron variants direct from Gundbal, Pampore: Grade-A1 Mongra Saffron (0.5g ₹419 · 1g ₹749 · 2g ₹1,390 · 5g ₹3,250 · 10g ₹6,290), Royal Reserve Gold Tin (>260 Crocin gifting edition), Whole Culinary Pampore Lacha Kesar (2g–10g for biryani, sweets & milk), and Maternal Care Kesar with Brass Spoon. Every jar is ISO-3632 purity-verified, slow-steeping golden-amber in warm milk without artificial dye.',
    bodyHi:
      'गुंदबल, पाम्पोर से सीधे प्राप्त ऑथेंटिक पम्पोर और प्रीमियम कश्मीरी केसर के सभी वेरिएंट्स देखें: ग्रेड-A1 मोंगरा केसर (0.5g ₹419 · 1g ₹749 · 2g ₹1,390 · 5g ₹3,250 · 10g ₹6,290), रॉयल रिज़र्व गोल्ड टिन, पाक-ग्रेड साबुत लच्छा केसर (2g–10g बिरयानी, खीर व दूध के लिए) और पीतल चम्मच सहित मातृ देखभाल केसर। हर बैच ISO-3632 प्रमाणित व बिना किसी मिलावट के है।',
    highlightsEn: [
      { label: '0.5g to 10g Mongra Packs', detail: '0.5g ₹419 · 1g ₹749 · 2g ₹1,390 · 5g ₹3,250 · 10g ₹6,290' },
      { label: '4 Specialized Saffron Editions', detail: 'Grade-A1 Mongra · Whole Lacha · Gold Reserve Tin · Maternal Care' },
      { label: 'How to Check & Store', detail: 'Slow golden release in milk/water; store in airtight tinted glass' },
    ],
    highlightsHi: [
      { label: '0.5g से 10g मोंगरा पैक कीमत', detail: '0.5g ₹419 · 1g ₹749 · 2g ₹1,390 · 5g ₹3,250 · 10g ₹6,290' },
      { label: 'पंपोर केसर के 4 विशेष वेरिएंट', detail: 'मोंगरा · साबुत लच्छा · रॉयल गोल्ड टिन · दूध व मातृ केसर' },
      { label: 'असली केसर की पहचान व उपयोग', detail: 'दूध व भोजन में उपयोग करें; एयरटाइट कांच के जार में रखें' },
    ],
    guideSlug: 'health-benefits-of-kashmiri-mongra-saffron-and-price-per-gram',
    guideLabelEn: 'Read: Types of Kashmiri Saffron, Purity Test & 1g–5g Rate Guide',
    guideLabelHi: 'पढ़ें: असली केसर की पहचान, फायदे और 1 ग्राम कीमत गाइड',
  },
  'natural-oils': {
    headingEn: 'Organic Essential Oils & Wood-Pressed Kashmiri Oils (Badam, Walnut, Apricot, Lavender)',
    headingHi: 'ऑर्गेनिक एसेंशियल ऑयल्स व लकड़ी के कोल्हू के शुद्ध कश्मीरी तेल',
    bodyEn:
      'Shop 100% pure organic essential oils and cold wood-pressed Kashmiri nut oils extracted below 35°C without hexane solvents or mineral oil. From steam-distilled Pampore Lavender Essential Oil for sleep & scalp therapy to unrefined Pulwama Badam Almond Oil, Anantnag Kagzi Walnut Oil, and Himalayan Khubani Apricot Kernel Oil, every glass bottle preserves full Vitamin E and plant Omega nourishment.',
    bodyHi:
      'कश्मीर के पारंपरिक लकड़ी के कोल्हू (35°C से कम तापमान) और भाप-आसवन द्वारा तैयार 100% शुद्ध ऑर्गेनिक एसेंशियल ऑयल्स और कश्मीरी तेल। पुलवामा का बादाम का तेल (बादाम रोगन), अनंतनाग का कागज़ी अखरोट का तेल, लद्दाख-हिमालयी खुबानी का तेल और पाम्पोर लैवेंडर का तेल बिना किसी केमिकल या मिनरल ऑयल के त्वचा, बालों और मालिश के लिए उपलब्ध हैं।',
    highlightsEn: [
      { label: 'Organic Essential Oils', detail: 'Copper steam-distilled Pampore & Bhaderwah Lavender' },
      { label: 'Cold Wood-Pressed (<35°C)', detail: 'Pulwama Mamra Badam, Kagzi Walnut & Wild Apricot oils' },
      { label: 'Zero Mineral Oil', detail: 'Hexane-free apothecary grade packed in amber glass' },
    ],
    highlightsHi: [
      { label: 'ऑर्गेनिक एसेंशियल ऑयल्स', detail: 'तांबे के पात्र में भाप-आसुत शुद्ध कश्मीरी लैवेंडर ऑयल' },
      { label: 'कच्ची घानी (<35°C)', detail: 'शुद्ध बादाम का तेल, अखरोट का तेल व जंगली खुबानी तेल' },
      { label: '100% मिनरल ऑयल मुक्त', detail: 'हेक्सेन-रहित शुद्ध गुणकारी अर्क एम्बर कांच की बोतल में' },
    ],
    guideSlug: 'organic-kashmiri-essential-oils-lavender-badam-walnut-guide',
    guideLabelEn: 'Read: Organic Essential Oils & Wood-Pressed Rituals Guide',
    guideLabelHi: 'पढ़ें: ऑर्गेनिक एसेंशियल व बादाम-अखरोट तेल गाइड',
  },
  'himalayan-shilajit': {
    headingEn: 'Pure Himalayan Shilajit Resin (प्योर शिलाजीत) — NABL Tested >72% Fulvic Acid',
    headingHi: 'शुद्ध हिमालयी गोल्ड-ग्रेड शिलाजीत (प्योर शिलाजीत) — NABL लैब परीक्षित',
    bodyEn:
      'Harvested above 16,000 ft in the Great Himalayan ranges and purified through classical Triphala Kwath Shodhana, our Pure Shilajit Resin dissolves cleanly in warm water or milk with zero heavy-metal contamination. Paired with Kashmiri Mongra saffron, it builds steady natural stamina, muscle recovery, and vitality.',
    bodyHi:
      '16,000+ फीट ऊँचाई से एकत्रित और पारंपरिक त्रिफला क्वाथ शोधन द्वारा शुद्ध किया गया प्योर शिलाजीत (Pure Shilajit)। प्रत्येक बैच भारी धातुओं के लिए NABL लैब-परीक्षित है और >72% फुल्विक एसिड व 84+ खनिजों के साथ दैनिक ऊर्जा व सहनशक्ति बढ़ाता है।',
    highlightsEn: [
      { label: 'Pure Shilajit Potency', detail: '>72% Fulvic Acid & 84+ trace ionic minerals' },
      { label: 'NABL Heavy-Metal Tested', detail: 'ICP-MS lab verified for complete daily safety' },
      { label: 'Triphala Shodhana', detail: 'Surya-Tapi sun-purified traditional resin paste' },
    ],
    highlightsHi: [
      { label: 'प्योर शिलाजीत शक्ति', detail: '>72% फुल्विक एसिड और 84+ प्राकृतिक खनिज' },
      { label: 'NABL लैब सुरक्षा', detail: 'भारी धातुओं के लिए प्रमाणित सुरक्षित बैच' },
      { label: 'सूर्य-तापी त्रिफला शोधन', detail: 'बिना किसी फिलर के शुद्ध रेज़िन' },
    ],
    guideSlug: 'pampore-kesar-vs-imported-saffron-purity-guide',
    guideLabelEn: 'Read: Purity Testing Standards Across Saffron & Shilajit',
    guideLabelHi: 'पढ़ें: कश्मीरी केसर व शिलाजीत शुद्धता परीक्षण गाइड',
  },
  all: {
    headingEn: 'Kashmir Ayurveda Online Store — Buy Pure Kashmiri Mongra Saffron, Pampore Kesar & Shilajit',
    headingHi: 'कश्मीर आयुर्वेद ऑनलाइन स्टोर — असली कश्मीरी मोंगरा केसर, शिलाजीत व तेल खरीदें',
    bodyEn:
      'Welcome to Kashmir Ayurveda Online Store, your trusted destination for Kashmiri saffron online shopping direct from Kashmir. Buy Kashmir Ayurveda 1g, 2g, and 5g Mongra Saffron (best quality Mongra saffron in India), compare transparent pure saffron price per gram, explore benefits of Kashmiri saffron in milk and cooking, or order Ladakh Sea Buckthorn Juice, Pure Shilajit, and cold-pressed Badam, Walnut, Apricot & Lavender oils.',
    bodyHi:
      'कश्मीर का असली केसर और हिमालयी आयुर्वेद ऑनलाइन खरीदें। यहाँ आपको प्रीमियम कश्मीरी मोंगरा केसर (1 ग्राम केसर की कीमत ₹749, 2 ग्राम ₹1,390, 5 ग्राम ₹3,250), शुद्ध प्योर शिलाजीत, लद्दाख सीबकथॉर्न जूस और कोल्ड-प्रेस्ड बादाम, अखरोट, खुबानी व लैवेंडर तेल पंपोर से सीधे प्राप्त होते हैं।',
    highlightsEn: [
      { label: 'Order Kashmiri Saffron Online', detail: '1g (₹749), 2g (₹1,390) & 5g (₹3,250) sealed Pampore jars' },
      { label: 'Best Place to Buy Original Kesar', detail: 'Direct GI-tagged Pampore Mongra harvest · Express Pan-India' },
      { label: 'Shilajit & Cold-Pressed Oils', detail: 'NABL heavy-metal tested resin & unrefined Kashmiri oils' },
    ],
    highlightsHi: [
      { label: 'मोंगरा केसर ऑनलाइन खरीदें', detail: '1 ग्राम (₹749), 2 ग्राम (₹1,390) व 5 ग्राम (₹3,250) पैक' },
      { label: 'पंपोर का असली केसर', detail: 'GI-टैग व ISO-3632 प्रमाणित · पूरे भारत में डिलीवरी' },
      { label: 'शिलाजीत व प्राकृतिक तेल', detail: 'NABL लैब परीक्षित शिलाजीत व कोल्ड-प्रेस्ड तेल' },
    ],
    guideSlug: 'health-benefits-of-kashmiri-mongra-saffron-and-price-per-gram',
    guideLabelEn: 'Read: Complete Guide to Kashmiri Kesar Price, Uses & Purity',
    guideLabelHi: 'पढ़ें: कश्मीरी केसर की कीमत, पहचान व उपयोग गाइड',
  },
};

export function ShopPage() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, notify } = useStore();
  const { lang, ui, tCategory } = useLanguage();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(slug || searchParams.get('category') || 'all');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '10000');
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');
  const [tag, setTag] = useState(searchParams.get('tag') || '');
  const [compareProducts, setCompareProducts] = useState<Product[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const searchString = searchParams.toString();

  const toggleCompareProduct = (product: Product) => {
    setCompareProducts((prev) => {
      if (prev.some((p) => p.id === product.id)) {
        return prev.filter((p) => p.id !== product.id);
      }
      if (prev.length >= 3) {
        notify(
          lang === 'hi'
            ? 'आप एक बार में अधिकतम 3 उत्पादों की तुलना कर सकते हैं।'
            : 'You can compare up to 3 products at a time.',
          'info'
        );
        return prev;
      }
      return [...prev, product];
    });
  };

  const removeCompareProduct = (productId: string) => {
    setCompareProducts((prev) => {
      const next = prev.filter((p) => p.id !== productId);
      if (next.length < 2) setCompareOpen(false);
      return next;
    });
  };

  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const nextCat = slug || params.get('category') || 'all';
    const nextSearch = params.get('search') || '';
    const nextTag = params.get('tag') || '';
    setSelectedCategory((prev) => (prev === nextCat ? prev : nextCat));
    setSearch((prev) => (prev === nextSearch ? prev : nextSearch));
    setTag((prev) => (prev === nextTag ? prev : nextTag));
  }, [slug, searchString]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params: Record<string, string> = {};
    if (selectedCategory && selectedCategory !== 'all') params.category = selectedCategory;
    if (search.trim()) params.search = search.trim();
    if (maxPrice) params.maxPrice = maxPrice;
    if (sort) params.sort = sort;
    if (tag) params.tag = tag;

    api
      .getProducts(params)
      .then((res) => {
        if (active) setProducts(res.products);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory, search, maxPrice, sort, tag]);

  const localizedCategories = categories.map(tCategory);
  const activeCategoryObj = localizedCategories.find((c) => c.slug === selectedCategory);

  return (
    <div className={compareProducts.length > 0 ? 'pb-32' : ''}>
      <ShopSeoMeta category={activeCategoryObj} products={products} />

      {/* Category-Specific Visual Hero Banner Slideshow */}
      <CategoryHeroSlideshow
        categorySlug={selectedCategory}
        compact
        onSelectCategory={(nextSlug) => {
          setSelectedCategory(nextSlug);
          if (nextSlug === 'all') {
            navigate('/shop');
          } else {
            navigate(`/category/${nextSlug}`);
          }
        }}
      />

      <CrimsonMarqueeTicker />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">

      {/* Filters Toolbar */}
      <div className="bg-[#FFFFFF] border border-[#EFE9E0] rounded-2xl p-3 sm:p-4 mb-5 sm:mb-7 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 shadow-xs">
        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
            <Search className="w-4 h-4 text-[#5E5752] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={ui.shop.filterPlaceholder}
              className="w-full min-h-[42px] pl-9 pr-3 py-2 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E]"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Category filter"
            className="min-h-[42px] px-3 py-2 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E]"
          >
            <option value="all">{ui.shop.allCategories}</option>
            {localizedCategories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            aria-label="Collection filter"
            className="min-h-[42px] px-3 py-2 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E]"
          >
            <option value="">{ui.shop.allCollections}</option>
            <option value="bestseller">{ui.shop.bestSellers}</option>
            <option value="featured">{ui.shop.featured}</option>
            <option value="new">{ui.shop.newArrivals}</option>
            <option value="offer">{ui.shop.specialOffers}</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4">
          <label className="flex items-center gap-2 text-xs font-semibold text-[#5E5752]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#222222]" />
            <span>{ui.shop.upTo} ₹{Number(maxPrice).toLocaleString('en-IN')}</span>
            <input
              type="range"
              min={500}
              max={10000}
              step={250}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-24 accent-[#B90E2E]"
            />
          </label>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="min-h-[42px] px-3 py-2 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E]"
          >
            <option value="featured">{ui.shop.sortFeatured}</option>
            <option value="price_asc">{ui.shop.sortPriceAsc}</option>
            <option value="price_desc">{ui.shop.sortPriceDesc}</option>
            <option value="rating">{ui.shop.sortRating}</option>
            <option value="newest">{ui.shop.sortNewest}</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-7">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-80 sm:h-96 bg-[#FCEEEF] rounded-xl animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#EFE9E0] rounded-xl p-12 text-center">
          <p className="font-display text-2xl font-bold text-[#222222]">{ui.shop.noResults}</p>
          <p className="text-sm text-[#5E5752] mt-1">{ui.shop.noResultsHint}</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedCategory('all');
              setMaxPrice('10000');
              setTag('');
              setSearchParams({});
            }}
            className="mt-5 px-6 py-2.5 bg-[#B90E2E] hover:bg-[#8E0921] text-white text-xs font-semibold rounded-full cursor-pointer transition-colors"
          >
            {ui.shop.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-7">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              compareSelected={compareProducts.some((p) => p.id === product.id)}
              onToggleCompare={toggleCompareProduct}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      )}

      {(selectedCategory === 'kashmiri-saffron' ||
        /saffron|kesar|केसर|सैफ्रन/i.test(search)) && (
        <SaffronBannerShowcase
          compact
          className="mt-10 rounded-3xl border border-[#EFE9E0]"
        />
      )}

      {/* Category & Buying Guide Editorial SEO Content */}
      {(() => {
        const editorial =
          CATEGORY_EDITORIAL_GUIDES[selectedCategory] || CATEGORY_EDITORIAL_GUIDES.all;
        const highlights = lang === 'hi' ? editorial.highlightsHi : editorial.highlightsEn;
        return (
          <section className="cv-auto mt-14 pt-10 border-t border-[#EFE9E0]">
            <div className="bg-[#FFFFFF] border border-[#EFE9E0] rounded-xl p-6 sm:p-8 space-y-6">
              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B90E2E]">
                  {lang === 'hi'
                    ? 'पाम्पोर व लद्दाख प्रामाणिक मार्गदर्शिका'
                    : 'Pampore Provenance & Purity Guide'}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#222222] [text-wrap:balance]">
                  {lang === 'hi' ? editorial.headingHi : editorial.headingEn}
                </h2>
                <p className="text-sm text-[#5E5752] leading-relaxed max-w-4xl">
                  {lang === 'hi' ? editorial.bodyHi : editorial.bodyEn}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {highlights.map((h) => (
                  <div
                    key={h.label}
                    className="p-4 rounded-lg bg-[#FAF6F0] border border-[#EFE9E0] space-y-1"
                  >
                    <h3 className="text-sm font-semibold text-[#222222]">{h.label}</h3>
                    <p className="text-xs text-[#5E5752] leading-relaxed">{h.detail}</p>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#EFE9E0]">
                <Link
                  to={`/blog/${editorial.guideSlug}`}
                  className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#B90E2E] hover:underline"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>{lang === 'hi' ? editorial.guideLabelHi : editorial.guideLabelEn}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </Link>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#5E5752]">
                  <Link
                    to="/product/pampore-grade-a1-mongra-saffron"
                    className="hover:text-[#B90E2E] hover:underline"
                  >
                    {lang === 'hi' ? 'मोंगरा केसर (₹695/g)' : 'Mongra Saffron (₹695/g)'}
                  </Link>
                  <span aria-hidden="true">·</span>
                  <Link
                    to="/product/pure-himalayan-gold-grade-shilajit-resin"
                    className="hover:text-[#B90E2E] hover:underline"
                  >
                    {lang === 'hi' ? 'प्योर शिलाजीत' : 'Pure Shilajit'}
                  </Link>
                  <span aria-hidden="true">·</span>
                  <Link to="/category/natural-oils" className="hover:text-[#B90E2E] hover:underline">
                    {lang === 'hi' ? 'ऑर्गेनिक एसेंशियल ऑयल्स' : 'Organic Essential Oils'}
                  </Link>
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      <ProductCompareBar
        products={compareProducts}
        onRemove={removeCompareProduct}
        onClear={() => {
          setCompareProducts([]);
          setCompareOpen(false);
        }}
        onCompare={() => setCompareOpen(true)}
      />

      {compareOpen && (
        <ProductCompareModal
          products={compareProducts}
          onClose={() => setCompareOpen(false)}
          onRemove={removeCompareProduct}
        />
      )}

      {quickViewProduct && (
        <ProductQuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
      </div>
    </div>
  );
}
