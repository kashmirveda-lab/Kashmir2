import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Leaf, Plus, ShoppingCart } from 'lucide-react';
import { formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import type { Product } from '../types';

interface PairingRule {
  categorySlug: string;
  keywordHints?: string[];
  reasonEn: string;
  reasonHi: string;
}

interface PairedItem {
  product: Product;
  reason: string;
}

function getPairingRules(current: Product): PairingRule[] {
  const cat = (current.categorySlug || '').toLowerCase();
  const text = `${current.name} ${current.slug} ${current.categoryName || ''}`.toLowerCase();

  if (cat.includes('kahwa') || text.includes('kahwa') || text.includes('kehwa') || text.includes('tea')) {
    return [
      {
        categorySlug: 'natural-honey',
        keywordHints: ['sulai', 'honey', 'acacia'],
        reasonEn: 'Unheated floral sweetness to stir into warm Kashmiri Kehwa',
        reasonHi: 'गरम कश्मीरी कहवा में बिना रिफाइंड चीनी के प्राकृतिक मिठास के लिए',
      },
      {
        categorySlug: 'kashmiri-saffron',
        keywordHints: ['saffron', 'mongra'],
        reasonEn: 'Add 2 crimson strands per cup for richer crocin aroma',
        reasonHi: 'हर कप में गहरी खुशबू और केसरिया रंग के लिए 2 शुद्ध रेशे मिलाएँ',
      },
      {
        categorySlug: 'dry-fruits-nuts',
        keywordHints: ['almond', 'mamra', 'walnut'],
        reasonEn: 'Traditional slivered almond & walnut crunch served with Kahwa',
        reasonHi: 'कहवा के साथ परोसने के लिए पारंपरिक कश्मीरी बादाम और अखरोट',
      },
    ];
  }

  if (cat.includes('saffron') || text.includes('saffron') || text.includes('mongra')) {
    return [
      {
        categorySlug: 'natural-honey',
        reasonEn: 'Infuse saffron threads in raw White Sulai honey for daily glow',
        reasonHi: 'त्वचा व इम्युनिटी के लिए कच्चे व्हाइट सुलई शहद में केसर भिगोएँ',
      },
      {
        categorySlug: 'kashmiri-kahwa',
        reasonEn: 'Brew aromatic saffron green tea infusions in the afternoon',
        reasonHi: 'दोपहर में हल्की व ताज़गी भरी केसरिया कश्मीरी कहवा चाय का आनंद लें',
      },
      {
        categorySlug: 'dry-fruits-nuts',
        reasonEn: 'Classic overnight soaked Mamra almonds with warm saffron milk',
        reasonHi: 'रात भर भिगोए मामरा बादाम और गुनगुने केसर दूध का शाही मेल',
      },
    ];
  }

  if (cat.includes('shilajit') || text.includes('shilajit')) {
    return [
      {
        categorySlug: 'natural-honey',
        reasonEn: 'Traditional Ayurvedic carrier to balance mineral bitterness',
        reasonHi: 'शिलाजीत के खनिज गुणों के बेहतर अवशोषण के लिए पारंपरिक अनुपान',
      },
      {
        categorySlug: 'herbs-botanicals',
        reasonEn: 'Pair morning Shilajit stamina with calm evening Ashwagandha',
        reasonHi: 'सुबह की ऊर्जा के साथ शाम के विश्राम के लिए अश्वगंधा का संतुलन',
      },
      {
        categorySlug: 'dry-fruits-nuts',
        reasonEn: 'Rich natural fats from Mamra almonds & walnuts boost recovery',
        reasonHi: 'मामरा बादाम व अखरोट के साथ दैनिक शक्ति और रिकवरी बढ़ाएँ',
      },
    ];
  }

  if (cat.includes('honey') || text.includes('honey')) {
    return [
      {
        categorySlug: 'kashmiri-kahwa',
        keywordHints: ['sugar-free', 'kehwa', 'kahwa'],
        reasonEn: 'Ideal natural sweetener for Sugar-Free Kashmiri Kehwa tea',
        reasonHi: 'शुगर-फ्री कश्मीरी कहवा चाय के लिए सर्वोत्तम प्राकृतिक मिठास',
      },
      {
        categorySlug: 'kashmiri-saffron',
        reasonEn: 'Blend with GI-tagged Mongra saffron for a morning vitality tonic',
        reasonHi: 'सुबह की ताज़गी व रोग-प्रतिरोधक शक्ति के लिए मोंगरा केसर के साथ लें',
      },
      {
        categorySlug: 'sea-buckthorn',
        reasonEn: 'Balances tart Ladakh Sea Buckthorn berries & Vitamin C juice',
        reasonHi: 'लद्दाख सी बकथॉर्न के खट्टे स्वाद को मधुर व संतुलित बनाता है',
      },
    ];
  }

  if (cat.includes('sea-buckthorn') || text.includes('sea-buckthorn') || text.includes('buckthorn')) {
    return [
      {
        categorySlug: 'natural-honey',
        reasonEn: 'Softens tart wild berries with raw enzymes & floral warmth',
        reasonHi: 'जंगली बेरी के खट्टे स्वाद में कच्चे पहाड़ी शहद की प्राकृतिक मिठास',
      },
      {
        categorySlug: 'kashmiri-kahwa',
        reasonEn: 'Warm afternoon spiced green tea alongside morning Omega-7 juice',
        reasonHi: 'सुबह ओमेगा-7 जूस के साथ शाम को गरम कश्मीरी कहवा पिएँ',
      },
      {
        categorySlug: 'kashmiri-saffron',
        reasonEn: 'Antioxidant-rich Himalayan immunity & cellular radiance duo',
        reasonHi: 'रोग-प्रतिरोधक क्षमता और प्राकृतिक निखार के लिए हिमालयी जोड़ी',
      },
    ];
  }

  if (text.includes('lavender')) {
    return [
      {
        categorySlug: 'natural-oils',
        keywordHints: ['badam', 'almond', 'khubani', 'apricot'],
        reasonEn: 'Pure cold-pressed Badam or Apricot oil base for safe skin & scalp dilution',
        reasonHi: 'त्वचा व स्कैल्प पर सुरक्षित उपयोग के लिए शुद्ध बादाम या खुबानी कैरियर ऑयल',
      },
      {
        categorySlug: 'herbs-botanicals',
        keywordHints: ['lavender', 'ashwagandha'],
        reasonEn: 'Whole sun-dried Kashmir Lavender buds & calming bedtime botanicals',
        reasonHi: 'आरामदायक नींद व अरोमाथेरेपी के लिए शुद्ध लैवेंडर बड्स व अश्वगंधा',
      },
      {
        categorySlug: 'natural-honey',
        keywordHints: ['acacia', 'sulai'],
        reasonEn: 'Stir raw Kashmiri honey into soothing evening lavender floral tisanes',
        reasonHi: 'शाम की लैवेंडर हर्बल चाय में शुद्ध कश्मीरी शहद की हल्की मिठास',
      },
    ];
  }

  if (cat.includes('oil') || text.includes('oil')) {
    return [
      {
        categorySlug: 'kashmiri-saffron',
        reasonEn: 'Nourish skin radiance from within alongside cold-pressed oils',
        reasonHi: 'बाहरी तेल मालिश के साथ भीतर से निखार के लिए शुद्ध मोंगरा केसर',
      },
      {
        categorySlug: 'dry-fruits-nuts',
        reasonEn: 'Inner omega-rich nutrition pairing with wood-pressed almond care',
        reasonHi: 'कोल्ड-प्रेस्ड तेल के साथ उच्च-गुणवत्ता वाले मामरा बादाम पोषण',
      },
      {
        categorySlug: 'kashmiri-kahwa',
        reasonEn: 'Evening antioxidant tea ritual to pair with Abhyanga self-care',
        reasonHi: 'अभ्यंग देखभाल के साथ शाम की शांतिपूर्ण कश्मीरी कहवा चाय',
      },
    ];
  }

  if (cat.includes('dry-fruits') || text.includes('almond') || text.includes('walnut')) {
    return [
      {
        categorySlug: 'kashmiri-saffron',
        reasonEn: 'Classic Ayurvedic almond-saffron morning brain & glow tonic',
        reasonHi: 'सुबह के पोषण व मस्तिष्क स्वास्थ्य के लिए केसर-बादाम का पारंपरिक मेल',
      },
      {
        categorySlug: 'natural-honey',
        reasonEn: 'Drizzle raw Sulai honey over crisp unbleached Kagzi walnuts',
        reasonHi: 'ताज़े कश्मीरी अखरोट पर कच्चे सुलई शहद की स्वादिष्ट कोटिंग',
      },
      {
        categorySlug: 'kashmiri-kahwa',
        reasonEn: 'Steep warm Kashmiri Kahwa to serve alongside crunchy dry fruits',
        reasonHi: 'मेवे के साथ गरमागरम केसरिया कश्मीरी कहवा परोसें',
      },
    ];
  }

  return [
    {
      categorySlug: 'natural-honey',
      reasonEn: 'Unheated raw forest honey for gentle daily herbal absorption',
      reasonHi: 'जड़ी-बूटियों के साथ सेवन के लिए शुद्ध कच्चा पहाड़ी शहद',
    },
    {
      categorySlug: 'kashmiri-kahwa',
      reasonEn: 'Soothing spiced Kashmiri tea to complement your daily ritual',
      reasonHi: 'दैनिक दिनचर्या को संतुलित करने के लिए सुगंधित कश्मीरी कहवा',
    },
    {
      categorySlug: 'kashmiri-saffron',
      reasonEn: 'Small-batch Pampore saffron strands for restorative wellness',
      reasonHi: 'पाम्पोर की शुद्ध केसर फसल के साथ संपूर्ण आयुर्वेदिक पोषण',
    },
  ];
}

export function BotanicalPairings({ currentProduct }: { currentProduct: Product }) {
  const { products, addToCart } = useStore();
  const { lang, tProduct } = useLanguage();
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});
  const [bundleAdded, setBundleAdded] = useState(false);

  const pairings = useMemo<PairedItem[]>(() => {
    const activePool = products.filter(
      (p) => p.isActive && p.id !== currentProduct.id && p.stockQuantity > 0
    );
    if (activePool.length === 0) return [];

    const rules = getPairingRules(currentProduct);
    const selected: PairedItem[] = [];
    const usedIds = new Set<string>();

    for (const rule of rules) {
      const candidates = activePool.filter(
        (p) => !usedIds.has(p.id) && (p.categorySlug || '') === rule.categorySlug
      );

      let match: Product | undefined;
      if (candidates.length > 0 && rule.keywordHints?.length) {
        match = candidates.find((c) => {
          const hay = `${c.name} ${c.slug}`.toLowerCase();
          return rule.keywordHints!.some((kw) => hay.includes(kw));
        });
      }
      if (!match && candidates.length > 0) {
        match =
          candidates.find((c) => c.isBestSeller) ||
          candidates.find((c) => c.isFeatured) ||
          candidates[0];
      }

      if (match) {
        usedIds.add(match.id);
        selected.push({
          product: match,
          reason: lang === 'hi' ? rule.reasonHi : rule.reasonEn,
        });
      }
    }

    // Backfill to up to 3 items from complementary categories if catalog has fewer matches
    if (selected.length < 3) {
      const fallbackPool = activePool.filter(
        (p) => !usedIds.has(p.id) && p.categoryId !== currentProduct.categoryId
      );
      const secondaryPool = fallbackPool.length > 0 ? fallbackPool : activePool.filter((p) => !usedIds.has(p.id));
      for (const candidate of secondaryPool) {
        if (selected.length >= 3) break;
        usedIds.add(candidate.id);
        selected.push({
          product: candidate,
          reason:
            lang === 'hi'
              ? 'दैनिक हिमालयी स्वास्थ्य दिनचर्या के लिए पूरक आयुर्वेदिक उत्पाद'
              : 'Complementary Himalayan formulation for your daily ritual',
        });
      }
    }

    return selected.slice(0, 3);
  }, [products, currentProduct, lang]);

  if (pairings.length === 0) return null;

  const totalPairPrice = pairings.reduce((sum, item) => sum + item.product.sellingPrice, 0);

  const handleAddSingle = (prod: Product) => {
    const localized = tProduct(prod);
    addToCart(localized, undefined, 1, false);
    setAddedIds((prev) => ({ ...prev, [prod.id]: true }));
    window.setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [prod.id]: false }));
    }, 1500);
  };

  const handleAddAllPairings = () => {
    pairings.forEach((item, index) => {
      const localized = tProduct(item.product);
      addToCart(localized, undefined, 1, index === pairings.length - 1);
    });
    setBundleAdded(true);
    window.setTimeout(() => setBundleAdded(false), 1800);
  };

  return (
    <section
      aria-labelledby="botanical-pairings-heading"
      className="mt-14 rounded-2xl bg-[#FCEEEF] border border-[#EFE9E0] p-6 sm:p-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#EFE9E0]">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#B90E2E] flex items-center gap-1.5">
            <Leaf className="w-3.5 h-3.5 text-[#B90E2E]" />
            <span>
              {lang === 'hi' ? 'आयुर्वेदिक पूरक जोड़ी' : 'Curated Daily Ritual'}
            </span>
          </p>
          <h2
            id="botanical-pairings-heading"
            className="font-display text-2xl sm:text-3xl font-medium text-[#222222] mt-1"
          >
            {lang === 'hi' ? 'बॉटेनिकल पेयरिंग्स (Botanical Pairings)' : 'Botanical Pairings'}
          </h2>
          <p className="text-xs sm:text-sm text-[#5E5752] mt-1">
            {lang === 'hi'
              ? 'बेहतर स्वाद, अवशोषण और संपूर्ण लाभ के लिए इस उत्पाद के साथ अनुशंसित जोड़ी।'
              : 'Complementary botanicals thoughtfully matched to elevate your ritual with this formulation.'}
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddAllPairings}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#B90E2E] text-[#FAF6F0] text-xs font-medium hover:bg-[#8E0921] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {bundleAdded ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#FAF6F0]" />
              <span>
                {lang === 'hi' ? 'सभी पेयरिंग कार्ट में जोड़े गए' : 'Pairings Added to Cart'}
              </span>
            </>
          ) : (
            <>
              <ShoppingCart className="w-3.5 h-3.5 text-[#FAF6F0]" />
              <span className="tabular-nums">
                {lang === 'hi'
                  ? `सभी ${pairings.length} जोड़ें · ${formatINR(totalPairPrice)}`
                  : `Add All ${pairings.length} Pairings · ${formatINR(totalPairPrice)}`}
              </span>
            </>
          )}
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
        {pairings.map(({ product: paired, reason }) => {
          const localized = tProduct(paired);
          const isAdded = Boolean(addedIds[paired.id]);
          const thumb = paired.images[0] || '';

          return (
            <article
              key={paired.id}
              className="bg-[#FFFFFF] border border-[#EFE9E0] rounded-2xl p-4 flex flex-col justify-between gap-4 transition-colors hover:border-[#F3D5DB]"
            >
              <div className="flex items-start gap-3.5">
                <Link
                  to={`/product/${paired.slug}`}
                  className="w-20 h-20 rounded-xl overflow-hidden bg-[#FAF6F0] border border-[#EFE9E0] shrink-0 block"
                >
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={localized.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] font-medium text-[#5E5752] p-2 text-center">
                      {localized.name}
                    </div>
                  )}
                </Link>

                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#5E5752] truncate">
                    {localized.categoryName || 'Botanicals'}
                    {localized.weight ? ` · ${localized.weight}` : ''}
                  </p>
                  <Link
                    to={`/product/${paired.slug}`}
                    className="block mt-1 font-display text-base font-medium text-[#222222] leading-snug line-clamp-2 hover:text-[#B90E2E] transition-colors"
                  >
                    {localized.name}
                  </Link>
                  <p className="text-xs text-[#5E5752] mt-1.5 leading-relaxed line-clamp-2">
                    {reason}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#FCEEEF] flex items-center justify-between gap-3">
                <div className="flex items-baseline gap-1.5 tabular-nums">
                  <span className="text-sm font-semibold text-[#222222]">
                    {formatINR(paired.sellingPrice)}
                  </span>
                  {paired.mrp > paired.sellingPrice && (
                    <span className="text-xs text-[#5E5752] line-through">
                      {formatINR(paired.mrp)}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/product/${paired.slug}`}
                    aria-label={`View ${localized.name}`}
                    className="p-2 rounded-full border border-[#EFE9E0] text-[#5E5752] hover:text-[#B90E2E] hover:border-[#B90E2E] transition-colors"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleAddSingle(paired)}
                    className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      isAdded
                        ? 'bg-[#B90E2E] text-[#FAF6F0]'
                        : 'bg-[#FAF6F0] border border-[#EFE9E0] text-[#222222] hover:bg-[#B90E2E] hover:text-[#FAF6F0]'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>{lang === 'hi' ? 'जोड़ा गया' : 'Added'}</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>{lang === 'hi' ? 'जोड़ें' : 'Add'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
