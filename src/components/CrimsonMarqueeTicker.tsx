import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';

interface TickerEntry {
  key: string;
  text: string;
  to: string;
}

const FALLBACK_PRODUCT_DETAILS: {
  slug: string;
  en: string;
  hi: string;
}[] = [
  {
    slug: 'pampore-grade-a1-mongra-saffron',
    en: 'Pampore Grade-A1 Mongra Saffron — >250 Crocin · ISO-3632 Lab Tested · From ₹419',
    hi: 'पाम्पोर ग्रेड-A1 मोंगरा केसर — >250 क्रोसिन · ISO-3632 प्रमाणित · ₹419 से',
  },
  {
    slug: 'pure-himalayan-gold-grade-shilajit-resin',
    en: 'Himalayan Gold Shilajit Resin — 16,000+ ft · 72%+ Fulvic Acid · NABL Safe · ₹1,490',
    hi: 'हिमालयी गोल्ड शिलाजीत रेज़िन — 72%+ फुल्विक एसिड · NABL लैब सुरक्षित · ₹1,490',
  },
  {
    slug: 'kashmir-ayurveda-sea-buckthorn-juice-500ml',
    en: 'Ladakh Wild Sea Buckthorn Juice — Rare Omega-7 & Vitamin C · 0g Sugar · ₹960',
    hi: 'लद्दाख सी बकथॉर्न जूस (500ml) — ओमेगा-7 व विटामिन C · शुगर फ्री · ₹960',
  },
  {
    slug: 'kashmiri-white-sulai-raw-forest-honey',
    en: 'Kashmiri White Sulai Raw Honey — Unheated · NMR Pure · Zero Added Sugar · ₹490',
    hi: 'कश्मीरी व्हाइट सुलई कच्चा शहद — बिना गरम किया · NMR शुद्ध · ₹490',
  },
  {
    slug: 'kashmiri-heritage-mamra-almonds',
    en: 'Kashmiri Heritage Mamra Almonds — ~50% Natural Almond Oil · Unbleached · ₹580',
    hi: 'कश्मीरी मामरा बादाम — ~50% प्राकृतिक तेल · बिना ब्लीच · ₹580',
  },
  {
    slug: 'kashmir-ayurveda-kashmiri-kehwa-tea-sugar-free-100g',
    en: 'Sugar-Free Kashmiri Kehwa Tea (100g) — Pampore Saffron & Green Cardamom · ₹560',
    hi: 'शुगर-फ्री कश्मीरी कहवा चाय (100g) — पाम्पोर केसर व इलायची युक्त · ₹560',
  },
  {
    slug: 'kashmiri-sweet-almond-saffron-facial-oil',
    en: 'Wood-Pressed (<35°C) Mamra Badam & Saffron Facial Elixir — Cold Pressed · ₹790',
    hi: 'लकड़ी के कोल्हू (<35°C) का बादाम व केसर फेशियल ऑयल · ₹790',
  },
  {
    slug: 'premium-kashmiri-saffron-reserve',
    en: 'Premium Kashmiri Saffron Reserve — 100% Pure Organic Superfood · From ₹499',
    hi: 'प्रीमियम कश्मीरी केसर रिज़र्व — 100% शुद्ध ऑर्गेनिक सुपरफूड · ₹499 से',
  },
  {
    slug: 'authentic-pampore-lacha-kashmiri-saffron',
    en: 'Authentic Pampore Lacha Saffron — Uncut Culinary Filaments · From ₹1,149',
    hi: 'साबुत पाम्पोर लच्छा केसर — बिरयानी व खीर हेतु शुद्ध रेशे · ₹1,149 से',
  },
  {
    slug: 'kashmiri-snow-white-kagzi-walnut-kernels',
    en: 'Snow-White Kagzi Walnut Kernels — Anantnag Orchards · High Omega-3 · ₹820',
    hi: 'सफेद कश्मीरी कागज़ी अखरोट गिरी — अनंतनाग बाग़ान उपज · ₹820',
  },
];

export function CrimsonMarqueeTicker() {
  const { products } = useStore();
  const { lang, tProduct } = useLanguage();

  const items = useMemo<TickerEntry[]>(() => {
    const activeProducts = products.filter((p) => p.isActive !== false);
    if (activeProducts.length > 0) {
      const productEntries = activeProducts.map((raw) => {
        const lp = tProduct(raw);
        const firstSpec =
          lp.specifications && lp.specifications.length > 0
            ? `${lp.specifications[0].key}: ${lp.specifications[0].value}`
            : lp.categoryName || '';
        const packInfo = lp.weight ? ` (${lp.weight})` : '';
        const specText = firstSpec ? ` · ${firstSpec}` : '';
        const priceText = `₹${lp.sellingPrice.toLocaleString('en-IN')}`;
        return {
          key: lp.id,
          to: `/product/${lp.slug}`,
          text: `${lp.name}${packInfo}${specText} · ${priceText}`,
        };
      });

      const trustItem: TickerEntry = {
        key: 'trust-summary',
        to: '/about',
        text:
          lang === 'hi'
            ? '✓ GI-टैग पाम्पोर व लद्दाख स्रोत · ISO-3632 व NABL लैब प्रमाणित · प्रीपेड पर 5% अतिरिक्त छूट'
            : '✓ GI-Tagged Pampore & Ladakh Origin · ISO-3632 & NABL Lab Verified · Extra 5% Off Prepaid',
      };

      return [trustItem, ...productEntries];
    }

    return FALLBACK_PRODUCT_DETAILS.map((item) => ({
      key: item.slug,
      to: `/product/${item.slug}`,
      text: lang === 'hi' ? item.hi : item.en,
    }));
  }, [products, lang, tProduct]);

  return (
    <div
      aria-label={
        lang === 'hi'
          ? 'सभी उत्पादों का विवरण व शुद्धता स्लाइडर'
          : 'All Products Highlights & Lab Purity Slider'
      }
      className="bg-[#B90E2E] text-white h-8 sm:h-9 flex items-center overflow-hidden border-y border-[#8E0921]"
    >
      <div className="animate-ka-marquee-products items-center">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center shrink-0">
            {items.map((entry) => (
              <Link
                key={`${dup}-${entry.key}`}
                to={entry.to}
                className="inline-flex items-center gap-5 px-4 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] whitespace-nowrap hover:text-[#FCEEEF] transition-colors"
              >
                <span>{entry.text}</span>
                <span aria-hidden="true" className="text-white/80 text-xs">
                  •
                </span>
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
