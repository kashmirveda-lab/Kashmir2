import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import { DEFAULT_MONGRA_SAFFRON_FALLBACK } from './SaffronBannerShowcase';

export type HeroTheme = 'blush' | 'slate' | 'crimson' | 'ivory' | 'amber';

export interface ShowcaseHeroBadge {
  icon: 'sparkles' | 'flask' | 'shield' | 'award' | 'leaf';
  labelEn: string;
  labelHi: string;
}

export interface ShowcaseHeroSlide {
  id: string;
  categorySlug: string;
  tabEn: string;
  tabHi: string;
  theme: HeroTheme;
  domeColor: string;
  eyebrowEn: string;
  eyebrowHi: string;
  headlineTopEn: string;
  headlineTopHi: string;
  headlineAccentEn: string;
  headlineAccentHi: string;
  subtitleEn: string;
  subtitleHi: string;
  ctaTextEn: string;
  ctaTextHi: string;
  ctaLink: string;
  imageUrl: string;
  buyProductSlug?: string;
  defaultVariantWeight?: string;
  videoUrl?: string;
  sealTitle: string;
  sealSubEn: string;
  sealSubHi: string;
  labNoteEn?: string;
  labNoteHi?: string;
  badges?: ShowcaseHeroBadge[];
}

const DEFAULT_BADGES: ShowcaseHeroBadge[] = [
  { icon: 'sparkles', labelEn: '>250 Crocin\nPotency', labelHi: '>250 क्रोसिन\nक्षमता' },
  { icon: 'award', labelEn: 'GI-Tagged\nPampore', labelHi: 'GI-टैग\nपाम्पोर' },
  { icon: 'flask', labelEn: 'ISO-3632\nLab Tested', labelHi: 'ISO-3632\nलैब जाँच' },
  { icon: 'shield', labelEn: 'Zero Dye\n100% Pure', labelHi: 'शून्य रंग\n100% शुद्ध' },
];

export const CATEGORY_BANNER_SLIDES: ShowcaseHeroSlide[] = [
  // 1. KASHMIRI SAFFRON
  {
    id: 'saffron-mongra-flagship',
    categorySlug: 'kashmiri-saffron',
    tabEn: 'Kashmiri Saffron',
    tabHi: 'कश्मीरी केसर',
    theme: 'amber',
    domeColor: '#DF453A',
    eyebrowEn: 'GI-TAGGED PAMPORE HARVEST',
    eyebrowHi: 'GI-टैग पाम्पोर मोंगरा फसल',
    headlineTopEn: 'Pure Pampore',
    headlineTopHi: 'पाम्पोर मोंगरा',
    headlineAccentEn: 'Saffron.',
    headlineAccentHi: 'ग्रेड-A1 केसर।',
    subtitleEn: 'Handpicked crimson Grade-A1 Mongra strands with >250 Crocin potency. Radiant skin. Calm rest. Just 4 strands daily.',
    subtitleHi: 'गहरे लाल शुद्ध केसर रेशे (>250 क्रोसिन शक्ति)। दमकती त्वचा, गहरी नींद व दैनिक ऊर्जा के लिए।',
    ctaTextEn: 'SHOP NOW',
    ctaTextHi: 'अभी खरीदें',
    ctaLink: '/product/pampore-grade-a1-mongra-saffron',
    imageUrl: '/assets/cutouts/saffron-mongra-hero.png',
    buyProductSlug: 'pampore-grade-a1-mongra-saffron',
    defaultVariantWeight: '1g',
    sealTitle: '₹749',
    sealSubEn: '1G JAR · PURE',
    sealSubHi: '1G जार · शुद्ध',
    labNoteEn: 'Backed by ISO-3632 Spectrophotometry Lab Reports',
    labNoteHi: 'ISO-3632 लैब रिपोर्ट द्वारा प्रमाणित',
    badges: [
      { icon: 'sparkles', labelEn: '>250 Crocin\nStrength', labelHi: '>250 क्रोसिन\nक्षमता' },
      { icon: 'award', labelEn: 'GI-Tagged\nPampore', labelHi: 'GI-टैग\nपाम्पोर' },
      { icon: 'flask', labelEn: 'ISO-3632\nLab Tested', labelHi: 'ISO-3632\nलैब जाँच' },
      { icon: 'shield', labelEn: 'Zero Dye\nNo Fillers', labelHi: 'शून्य रंग\nबिना मिलावट' },
    ],
  },
  // 2. HIMALAYAN SHILAJIT
  {
    id: 'shilajit-gold-resin',
    categorySlug: 'himalayan-shilajit',
    tabEn: 'Himalayan Shilajit',
    tabHi: 'हिमालयी शिलाजीत',
    theme: 'slate',
    domeColor: '#DF453A',
    eyebrowEn: '16,000+ FT HIGH-ALTITUDE HARVEST',
    eyebrowHi: '16,000+ फीट हिमालयी गोल्ड',
    headlineTopEn: 'Vitality Like',
    headlineTopHi: 'शुद्ध हिमालयी',
    headlineAccentEn: 'Never Before.',
    headlineAccentHi: 'गोल्ड शिलाजीत।',
    subtitleEn: 'Wild-crafted Himalayan Shilajit resin purified with Triphala Kwath & 72%+ Fulvic Acid. Deep stamina. Faster recovery. One pure drop daily.',
    subtitleHi: '16,000+ फीट हिमालय से त्रिफला क्वाथ शोधित शुद्ध शिलाजीत रेज़िन (72%+ फुल्विक एसिड)। प्राकृतिक शक्ति व स्फूर्ति।',
    ctaTextEn: 'SHOP NOW',
    ctaTextHi: 'अभी खरीदें',
    ctaLink: '/product/pure-himalayan-gold-grade-shilajit-resin',
    imageUrl: '/assets/cutouts/shilajit-hero.png',
    buyProductSlug: 'pure-himalayan-gold-grade-shilajit-resin',
    defaultVariantWeight: '20g',
    sealTitle: '₹1,490',
    sealSubEn: '72%+ FULVIC',
    sealSubHi: '72%+ फुल्विक',
    labNoteEn: 'Backed by NABL ICP-MS Heavy-Metal Lab Testing',
    labNoteHi: 'NABL भारी-धातु सुरक्षा लैब द्वारा प्रमाणित',
    badges: [
      { icon: 'sparkles', labelEn: '72%+ Fulvic\nAcid Active', labelHi: '72%+ फुल्विक\nएसिड' },
      { icon: 'leaf', labelEn: '84+ Ionic\nTrace Minerals', labelHi: '84+ प्राकृतिक\nखनिज' },
      { icon: 'flask', labelEn: 'NABL Heavy\nMetal Safe', labelHi: 'NABL भारी\nधातु जाँच' },
      { icon: 'shield', labelEn: 'Triphala\nShodhana', labelHi: 'त्रिफला क्वाथ\nशोधित' },
    ],
  },
  // 3. ROYAL SAFFRON RESERVE
  {
    id: 'saffron-royal-reserve',
    categorySlug: 'kashmiri-saffron',
    tabEn: 'Kashmiri Saffron',
    tabHi: 'कश्मीरी केसर',
    theme: 'crimson',
    domeColor: '#DF453A',
    eyebrowEn: 'PURE GRADE-A1 RESERVE · ZERO DYE',
    eyebrowHi: 'रॉयल रिज़र्व गोल्ड टिन',
    headlineTopEn: 'Royal Reserve',
    headlineTopHi: 'रॉयल रिज़र्व',
    headlineAccentEn: 'Gold Tin Saffron.',
    headlineAccentHi: 'गोल्ड टिन केसर।',
    subtitleEn: 'Airtight golden collector tin packed with dawn-picked Pampore saffron strands. Rich safranal aroma & pure festive gifting.',
    subtitleHi: 'एयरटाइट गोल्ड टिन में पाम्पोर के शुद्ध केसर रेशे। दैनिक केसर दूध, मातृ देखभाल और उपहार हेतु।',
    ctaTextEn: 'SHOP NOW',
    ctaTextHi: 'अभी खरीदें',
    ctaLink: '/product/premium-kashmiri-saffron-reserve',
    imageUrl: '/assets/cutouts/saffron-royal-hero.png',
    buyProductSlug: 'premium-kashmiri-saffron-reserve',
    defaultVariantWeight: '0.5g',
    sealTitle: '₹499',
    sealSubEn: '>260 CROCIN',
    sealSubHi: '>260 क्रोसिन',
    labNoteEn: 'Backed by ISO-3632 Reserve Purity Testing',
    labNoteHi: 'ISO-3632 रिज़र्व ग्रेड द्वारा प्रमाणित',
    badges: [
      { icon: 'sparkles', labelEn: '>260 Crocin\nReserve Grade', labelHi: '>260 क्रोसिन\nरिज़र्व ग्रेड' },
      { icon: 'award', labelEn: 'Dawn Picked\nGundbal', labelHi: 'भोर कटाई\nगुंदबल' },
      { icon: 'flask', labelEn: 'Zero Style\n100% Tips', labelHi: '100% लाल\nशुद्ध सिरे' },
      { icon: 'shield', labelEn: 'Airtight\nGift Tin', labelHi: 'एयरटाइट\nगोल्ड टिन' },
    ],
  },
  // 4. LACHHA CULINARY SAFFRON
  {
    id: 'saffron-lacha-culinary',
    categorySlug: 'kashmiri-saffron',
    tabEn: 'Kashmiri Saffron',
    tabHi: 'कश्मीरी केसर',
    theme: 'ivory',
    domeColor: '#DF453A',
    eyebrowEn: 'WHOLE UNCUT FILAMENTS',
    eyebrowHi: 'साबुत पम्पोर लच्छा केसर',
    headlineTopEn: 'Authentic Pampore',
    headlineTopHi: 'साबुत पम्पोर',
    headlineAccentEn: 'Lacha Saffron.',
    headlineAccentHi: 'लच्छा केसर।',
    subtitleEn: 'Whole stigma & golden floral strands for royal biryani, kheer, mithai & Kashmiri Kahwa.',
    subtitleHi: 'शाही बिरयानी, खीर, हलवा और कश्मीरी कहवा के लिए साबुत रेशे।',
    ctaTextEn: 'SHOP NOW',
    ctaTextHi: 'अभी खरीदें',
    ctaLink: '/product/authentic-pampore-lacha-kashmiri-saffron',
    imageUrl: '/assets/cutouts/saffron-royal-hero.png',
    buyProductSlug: 'authentic-pampore-lacha-kashmiri-saffron',
    defaultVariantWeight: '2g',
    sealTitle: 'FARM',
    sealSubEn: 'DIRECT',
    sealSubHi: 'फार्म डायरेक्ट',
    labNoteEn: 'Direct From 3rd-Generation Pampore Farmers',
    labNoteHi: 'पाम्पोर के किसानों से सीधा संग्रह',
    badges: DEFAULT_BADGES,
  },
  // 5. DRY FRUITS & NUTS
  {
    id: 'dryfruits-mamra-walnuts',
    categorySlug: 'dry-fruits-nuts',
    tabEn: 'Dry Fruits & Nuts',
    tabHi: 'ड्राई फ्रूट्स',
    theme: 'ivory',
    domeColor: '#DF453A',
    eyebrowEn: 'PULWAMA & SHOPIAN ORCHARDS',
    eyebrowHi: 'पुलवामा व शोपियाँ बाग़ान फसल',
    headlineTopEn: 'Nutrition Like',
    headlineTopHi: 'कश्मीरी मामरा',
    headlineAccentEn: 'Never Before.',
    headlineAccentHi: 'बादाम व अखरोट।',
    subtitleEn: 'Unbleached Pulwama Mamra almonds (~50% natural almond oil) & snow-white Kagzi walnut kernels.',
    subtitleHi: 'बिना पॉलिश उच्च-तेल देसी मामरा बादाम और सफेद कागज़ी अखरोट गिरी।',
    ctaTextEn: 'SHOP NOW',
    ctaTextHi: 'अभी खरीदें',
    ctaLink: '/product/kashmiri-heritage-mamra-almonds',
    imageUrl: '/assets/cutouts/dryfruits-hero.png',
    buyProductSlug: 'kashmiri-heritage-mamra-almonds',
    sealTitle: '50% OIL',
    sealSubEn: 'UNBLEACHED',
    sealSubHi: 'बिना ब्लीच',
    labNoteEn: 'Unbleached Sun-Dried Kashmiri Orchard Harvest',
    labNoteHi: 'बिना ब्लीच धूप में सुखाई शुद्ध उपज',
    badges: [
      { icon: 'sparkles', labelEn: '~50% Natural\nAlmond Oil', labelHi: '~50% प्राकृतिक\nबादाम तेल' },
      { icon: 'leaf', labelEn: 'Sun-Dried\nZero Bleach', labelHi: 'धूप में सूखा\nबिना ब्लीच' },
      { icon: 'award', labelEn: 'Pulwama\nOrchards', labelHi: 'पुलवामा\nबाग़ान उपज' },
      { icon: 'shield', labelEn: 'Vacuum Fresh\nPacked', labelHi: 'वैक्यूम फ्रेश\nपैकिंग' },
    ],
  },
  // 6. NATURAL HONEY
  {
    id: 'honey-white-sulai',
    categorySlug: 'natural-honey',
    tabEn: 'Natural Honey',
    tabHi: 'प्राकृतिक शहद',
    theme: 'amber',
    domeColor: '#DF453A',
    eyebrowEn: 'MONO-FLORAL SPRING HARVEST',
    eyebrowHi: 'कश्मीर घाटी की बहार फसल',
    headlineTopEn: 'Purity Like',
    headlineTopHi: 'कश्मीरी शुद्ध',
    headlineAccentEn: 'Never Before.',
    headlineAccentHi: 'अकाशिया शहद।',
    subtitleEn: 'Crystal-clear, slow-crystallizing Robinia blossom honey from Kashmir meadows. Unheated, raw & zero sugar syrup.',
    subtitleHi: 'कश्मीर की अकाशिया पहाड़ी वादियों से बिना गरम किए निकाला गया 100% शुद्ध कच्चा शहद।',
    ctaTextEn: 'SHOP NOW',
    ctaTextHi: 'अभी खरीदें',
    ctaLink: '/product/kashmir-valley-raw-acacia-honey',
    imageUrl: '/assets/cutouts/acacia-honey-hero.png',
    buyProductSlug: 'kashmir-valley-raw-acacia-honey',
    sealTitle: '₹690',
    sealSubEn: 'RAW 450G',
    sealSubHi: 'शुद्ध 450g',
    labNoteEn: 'Backed by NMR Purity & Zero Sugar Testing',
    labNoteHi: 'NMR व शून्य चीनी मिलावट प्रमाणित',
    badges: [
      { icon: 'sparkles', labelEn: 'Slow\nCrystallizing', labelHi: 'प्राकृतिक\nतरल बनावट' },
      { icon: 'flask', labelEn: 'NMR & FSSAI\nVerified', labelHi: 'NMR व FSSAI\nप्रमाणित' },
      { icon: 'leaf', labelEn: 'Robinia Acacia\nBlossoms', labelHi: 'अकाशिया\nफूलों का मकरंद' },
      { icon: 'shield', labelEn: 'Zero Sugar\nSyrup', labelHi: 'शून्य चीनी\nमिलावट' },
    ],
  },
  // 7. SEA BUCKTHORN
  {
    id: 'seabuckthorn-juice-omega7',
    categorySlug: 'sea-buckthorn',
    tabEn: 'Sea Buckthorn',
    tabHi: 'सी बकथॉर्न',
    theme: 'blush',
    domeColor: '#DF453A',
    eyebrowEn: 'WILD LEH-LADAKH BERRY HARVEST',
    eyebrowHi: 'लेह-लद्दाख वन्य बेरी अर्क',
    headlineTopEn: 'Immunity Like',
    headlineTopHi: 'लद्दाख ओमेगा-7',
    headlineAccentEn: 'Never Before.',
    headlineAccentHi: 'सी बकथॉर्न।',
    subtitleEn: 'Cold-extracted wild Ladakh Omega-7 & Vitamin C juice. Radiant skin, gut support & daily cellular defence.',
    subtitleHi: 'दुर्लभ ओमेगा-7, विटामिन C व एंटीऑक्सीडेंट्स से भरपूर कोल्ड-प्रेस्ड लद्दाख बेरी अर्क।',
    ctaTextEn: 'SHOP NOW',
    ctaTextHi: 'अभी खरीदें',
    ctaLink: '/product/kashmir-ayurveda-sea-buckthorn-juice-500ml',
    imageUrl: '/assets/cutouts/seabuckthorn-hero.png',
    buyProductSlug: 'kashmir-ayurveda-sea-buckthorn-juice-500ml',
    sealTitle: 'OMEGA-7',
    sealSubEn: 'LADAKH',
    sealSubHi: 'लद्दाख',
    labNoteEn: 'Wild-Harvested Above 12,000 ft · Zero Added Sugar',
    labNoteHi: '12,000+ फीट लद्दाख से संकलित · बिना चीनी',
    badges: [
      { icon: 'sparkles', labelEn: 'Rare Plant\nOmega-7', labelHi: 'दुर्लभ प्लांट\nओमेगा-7' },
      { icon: 'leaf', labelEn: '12,000+ ft\nWild Berries', labelHi: '12,000+ फीट\nलद्दाख बेरी' },
      { icon: 'flask', labelEn: 'Cold Pressed\n500ml Pulp', labelHi: 'कोल्ड प्रेस्ड\n500ml अर्क' },
      { icon: 'shield', labelEn: '0g Added\nSugar', labelHi: 'शून्य अतिरिक्त\nचीनी' },
    ],
  },
  // 8. KASHMIRI KAHWA
  {
    id: 'kahwa-sugarfree-tin',
    categorySlug: 'kashmiri-kahwa',
    tabEn: 'Kashmiri Kahwa',
    tabHi: 'कश्मीरी कहवा',
    theme: 'ivory',
    domeColor: '#DF453A',
    eyebrowEn: 'SUGAR FREE · 100G COLLECTOR TIN',
    eyebrowHi: 'शुगर फ्री · 100 ग्राम कलेक्टर टिन',
    headlineTopEn: 'Aroma Like',
    headlineTopHi: 'सुगंधित और हल्का',
    headlineAccentEn: 'Never Before.',
    headlineAccentHi: 'कश्मीरी कहवा।',
    subtitleEn: 'Single-origin green tea blended with Pampore saffron, cardamom, cinnamon & almond slivers. 50 soothing cups.',
    subtitleHi: 'पाम्पोर केसर, हरी इलायची, दालचीनी व बादाम कतरन युक्त शुगर-फ्री चाय।',
    ctaTextEn: 'SHOP NOW',
    ctaTextHi: 'अभी खरीदें',
    ctaLink: '/product/kashmir-ayurveda-kashmiri-kehwa-tea-sugar-free-100g',
    imageUrl: '/assets/cutouts/kahwa-tin-hero.png',
    buyProductSlug: 'kashmir-ayurveda-kashmiri-kehwa-tea-sugar-free-100g',
    sealTitle: '0g SUGAR',
    sealSubEn: '50 CUPS',
    sealSubHi: '50 कप',
    labNoteEn: 'Zero Refined Sugar · 100% Natural Whole Spices',
    labNoteHi: '100% शुगर-फ्री व प्राकृतिक मसालों से निर्मित',
    badges: [
      { icon: 'sparkles', labelEn: 'Pampore\nSaffron Rich', labelHi: 'पाम्पोर\nकेसर युक्त' },
      { icon: 'leaf', labelEn: 'Green Tea\n& Whole Spices', labelHi: 'ग्रीन टी व\nपहाड़ी मसाले' },
      { icon: 'award', labelEn: '50 Aromatic\nServings', labelHi: '50 सुगंधित\nकप' },
      { icon: 'shield', labelEn: '0g Added\nSugar', labelHi: '100% शुगर\nफ्री' },
    ],
  },
  // 9. NATURAL OILS
  {
    id: 'oils-wood-pressed',
    categorySlug: 'natural-oils',
    tabEn: 'Natural Oils',
    tabHi: 'शुद्ध तेल',
    theme: 'amber',
    domeColor: '#DF453A',
    eyebrowEn: 'WOOD PRESSED (<35°C) · ZERO MINERAL OIL',
    eyebrowHi: 'लकड़ी के कोल्हू (<35°C) का शुद्ध तेल',
    headlineTopEn: 'Skin Like',
    headlineTopHi: 'कश्मीरी बादाम',
    headlineAccentEn: 'Never Before.',
    headlineAccentHi: 'व शुद्ध तेल।',
    subtitleEn: 'Cold wood-pressed Sweet Almond, Walnut & Kashmiri Rose Water infused with Vitamin E. Deep nourishment. Luminous glow.',
    subtitleHi: 'शुद्ध बादाम रोगन, कागज़ी अखरोट तेल और गुलाब जल से त्वचा व बालों को गहरा पोषण।',
    ctaTextEn: 'SHOP NOW',
    ctaTextHi: 'अभी खरीदें',
    ctaLink: '/product/kashmiri-cold-pressed-badam-almond-oil',
    imageUrl: '/assets/cutouts/almond-oil-hero.png',
    buyProductSlug: 'kashmiri-cold-pressed-badam-almond-oil',
    sealTitle: '<35°C',
    sealSubEn: 'WOOD PRESSED',
    sealSubHi: 'कोल्ड प्रेस्ड',
    labNoteEn: '100% Hexane-Free · Cold Wood-Pressed Below 35°C',
    labNoteHi: '<35°C कोल्ड-प्रेस्ड व मिनरल-ऑयल मुक्त',
    badges: [
      { icon: 'sparkles', labelEn: '<35°C Wood\nPressed Oil', labelHi: '<35°C कच्ची\nघानी तेल' },
      { icon: 'flask', labelEn: 'Hexane-Free\nUnrefined', labelHi: 'हेक्सेन-मुक्त\nअनरिफाइंड' },
      { icon: 'leaf', labelEn: 'Vitamin E\n& Plant Omega', labelHi: 'विटामिन E व\nओमेगा युक्त' },
      { icon: 'shield', labelEn: 'Zero Mineral\nOil', labelHi: 'मिनरल ऑयल\nरहित' },
    ],
  },
  // 10. KASHMIRI ROSE WATER
  {
    id: 'oils-rose-water',
    categorySlug: 'natural-oils',
    tabEn: 'Rose Water',
    tabHi: 'गुलाब जल',
    theme: 'blush',
    domeColor: '#DF453A',
    eyebrowEn: 'STEAM-DISTILLED DAMASK ROSES',
    eyebrowHi: 'ताज़े कश्मीरी गुलाब से निर्मित',
    headlineTopEn: 'Freshness Like',
    headlineTopHi: 'शुद्ध कश्मीरी',
    headlineAccentEn: 'Never Before.',
    headlineAccentHi: 'गुलाब जल।',
    subtitleEn: 'Pure steam-distilled Kashmiri Rose Water mist. Refreshes, soothes & balances skin pH with zero alcohol.',
    subtitleHi: 'अल्कोहल-मुक्त 100% शुद्ध गुलाब जल मिस्ट—त्वचा को ठंडक, ताज़गी और निखार दे।',
    ctaTextEn: 'SHOP NOW',
    ctaTextHi: 'अभी खरीदें',
    ctaLink: '/product/kashmir-ayurveda-pure-rose-water-100ml',
    imageUrl: '/assets/cutouts/rose-water-hero.png',
    buyProductSlug: 'kashmir-ayurveda-pure-rose-water-100ml',
    sealTitle: '100%',
    sealSubEn: 'PURE HYDROSOL',
    sealSubHi: 'शुद्ध अर्क',
    labNoteEn: 'Copper-Deg Steam Distilled · Alcohol & Paraben Free',
    labNoteHi: 'पारंपरिक भाप आसवन · अल्कोहल व पैराबेन मुक्त',
    badges: DEFAULT_BADGES,
  },
  // 11. HERBS & BOTANICALS
  {
    id: 'herbs-ashwagandha-lavender',
    categorySlug: 'herbs-botanicals',
    tabEn: 'Herbs & Botanicals',
    tabHi: 'जड़ी-बूटियाँ',
    theme: 'ivory',
    domeColor: '#DF453A',
    eyebrowEn: 'WILDCRAFTED HIMALAYAN ADAPTOGENS',
    eyebrowHi: 'हिमालयी जड़ी-बूटियाँ व अर्क',
    headlineTopEn: 'Calm Like',
    headlineTopHi: 'तनाव-मुक्ति व',
    headlineAccentEn: 'Never Before.',
    headlineAccentHi: 'गहरी नींद।',
    subtitleEn: 'Pure Pampore Lavender essential oil & wildcrafted valley adaptogens for restful sleep & calm nights.',
    subtitleHi: 'गहरी नींद और तनाव मुक्ति के लिए पाम्पोर लैवेंडर ऑयल व हिमालयी जड़ी-बूटियाँ।',
    ctaTextEn: 'SHOP NOW',
    ctaTextHi: 'अभी खरीदें',
    ctaLink: '/category/herbs-botanicals',
    imageUrl: '/assets/cutouts/lavender-oil-hero.png',
    sealTitle: 'PURE',
    sealSubEn: 'WILDCRAFTED',
    sealSubHi: 'शुद्ध अर्क',
    labNoteEn: '100% Pure Steam-Distilled Pampore Botanicals',
    labNoteHi: 'पाम्पोर की शुद्ध वनस्पतियों से निर्मित',
    badges: DEFAULT_BADGES,
  },
  // 12. CURATED STACKS
  {
    id: 'wellness-ritual-combos',
    categorySlug: 'combos',
    tabEn: 'Value Stacks',
    tabHi: 'कॉम्बो पैक',
    theme: 'slate',
    domeColor: '#DF453A',
    eyebrowEn: '4-IN-1 HIMALAYAN VALUE BUNDLE',
    eyebrowHi: 'कश्मीरी आयुर्वेद वैल्यू कॉम्बो',
    headlineTopEn: 'Complete Daily',
    headlineTopHi: 'संपूर्ण दैनिक',
    headlineAccentEn: 'Vitality Stack.',
    headlineAccentHi: 'वेलनेस कॉम्बो।',
    subtitleEn: 'Pair Saffron, Gold Shilajit, Dry Fruits & Sea Buckthorn · Save up to 37% on curated rituals.',
    subtitleHi: 'मोंगरा केसर, शिलाजीत, ड्राई फ्रूट्स व सी बकथॉर्न पैक पर 37% तक बचत।',
    ctaTextEn: 'SHOP NOW',
    ctaTextHi: 'अभी खरीदें',
    ctaLink: '/product/himalayan-shilajit-4-in-1-wellness-combo',
    imageUrl: '/assets/cutouts/shilajit-hero.png',
    buyProductSlug: 'himalayan-shilajit-4-in-1-wellness-combo',
    sealTitle: 'SAVE 37%',
    sealSubEn: 'COMBO DEAL',
    sealSubHi: 'कॉम्बो बचत',
    labNoteEn: 'Backed by ISO & NABL Certified Kashmir Ingredients',
    labNoteHi: 'ISO व NABL प्रमाणित 4-इन-1 वेलनेस पैक',
    badges: [
      { icon: 'sparkles', labelEn: '4 Pure Valley\nEssentials', labelHi: '4 शुद्ध हिमालयी\nउत्पाद पैक' },
      { icon: 'award', labelEn: 'Save Up To\n37% Bundle', labelHi: '37% तक\nसीधी बचत' },
      { icon: 'flask', labelEn: 'ISO & NABL\nLab Certified', labelHi: 'ISO व NABL\nप्रमाणित' },
      { icon: 'shield', labelEn: 'Free Express\nShipping', labelHi: 'मुफ़्त तेज़\nडिलीवरी' },
    ],
  },
];

// One flagship banner per distinct category for Homepage & /shop top slideshow
export const FLAGSHIP_CATEGORY_SLIDES: ShowcaseHeroSlide[] = [
  CATEGORY_BANNER_SLIDES.find((s) => s.id === 'shilajit-gold-resin')!,
  CATEGORY_BANNER_SLIDES.find((s) => s.id === 'saffron-mongra-flagship')!,
  CATEGORY_BANNER_SLIDES.find((s) => s.id === 'saffron-royal-reserve')!,
  CATEGORY_BANNER_SLIDES.find((s) => s.id === 'dryfruits-mamra-walnuts')!,
  CATEGORY_BANNER_SLIDES.find((s) => s.id === 'honey-white-sulai')!,
  CATEGORY_BANNER_SLIDES.find((s) => s.id === 'seabuckthorn-juice-omega7')!,
  CATEGORY_BANNER_SLIDES.find((s) => s.id === 'kahwa-sugarfree-tin')!,
  CATEGORY_BANNER_SLIDES.find((s) => s.id === 'oils-wood-pressed')!,
  CATEGORY_BANNER_SLIDES.find((s) => s.id === 'oils-rose-water')!,
];

export function CategoryHeroSlideshow({
  categorySlug,
  extraSlides = [],
  onSelectCategory,
  compact = false,
}: {
  categorySlug?: string;
  extraSlides?: ShowcaseHeroSlide[];
  onOpenQuiz?: () => void;
  onSelectCategory?: (slug: string) => void;
  compact?: boolean;
}) {
  const navigate = useNavigate();
  const { products, addToCart } = useStore();
  const { lang, tProduct } = useLanguage();
  const [idx, setIdx] = useState(0);
  const touchStartXRef = useRef<number | null>(null);

  const normalizedSlug = categorySlug && categorySlug !== 'all' ? categorySlug : '';

  const categoryMatches = normalizedSlug
    ? CATEGORY_BANNER_SLIDES.filter((s) => s.categorySlug === normalizedSlug)
    : [];

  const slides: ShowcaseHeroSlide[] =
    categoryMatches.length > 0
      ? [...categoryMatches, ...extraSlides]
      : [...FLAGSHIP_CATEGORY_SLIDES, ...extraSlides];

  useEffect(() => {
    setIdx(0);
  }, [normalizedSlug]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % slides.length);
    }, 8500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const active = slides[idx % Math.max(1, slides.length)] || slides[0];

  const resolveSlideBuyProduct = (slide: ShowcaseHeroSlide) => {
    const slug = slide.buyProductSlug;
    if (!slug) return null;
    const raw =
      products.find((p) => p.slug === slug) ||
      (slug === 'pampore-grade-a1-mongra-saffron' ? DEFAULT_MONGRA_SAFFRON_FALLBACK : null);
    if (!raw) return null;
    const localized = tProduct(raw);
    const weightHint = slide.defaultVariantWeight || '1g';
    const matchedVariant =
      localized.variants.find((v) =>
        new RegExp(`\\b${weightHint}\\b`, 'i').test(v.weight || v.label)
      ) || localized.variants[0];
    return {
      product: localized,
      variantLabel: matchedVariant?.label || localized.weight || '',
      price: matchedVariant?.sellingPrice || localized.sellingPrice,
    };
  };

  const handleSlideAction = (slide: ShowcaseHeroSlide) => {
    const target = resolveSlideBuyProduct(slide);
    if (target) {
      addToCart(target.product, target.variantLabel, 1, false);
      navigate('/checkout');
      return;
    }
    navigate(slide.ctaLink);
  };

  const quickSwitcherTabs = FLAGSHIP_CATEGORY_SLIDES.filter(
    (s) => s.id !== 'saffron-royal-reserve'
  );

  const activeTrustNote =
    lang === 'hi'
      ? active.labNoteHi || `${active.sealTitle} · ${active.sealSubHi}`
      : active.labNoteEn || `Backed by Kashmir Purity · ${active.sealSubEn}`;

  return (
    <section
      aria-label={
        lang === 'hi'
          ? 'कश्मीर आयुर्वेद मुख्य हीरो बैनर'
          : 'Kashmir Ayurveda Flagship Banner Slideshow'
      }
      onTouchStart={(e) => {
        touchStartXRef.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartXRef.current === null) return;
        const deltaX =
          (e.changedTouches[0]?.clientX ?? touchStartXRef.current) - touchStartXRef.current;
        touchStartXRef.current = null;
        if (Math.abs(deltaX) < 38) return;
        setIdx((prev) =>
          deltaX < 0 ? (prev + 1) % slides.length : (prev - 1 + slides.length) % slides.length
        );
      }}
      className="relative overflow-hidden bg-gradient-to-b from-[#FFFFFF] via-[#FCF9F4] to-[#F7F1E7] text-[#222222]"
    >
      {/* Clean Editorial Off-White Studio Hero Poster */}
      <div
        className={`relative w-full max-w-6xl mx-auto px-4 sm:px-8 flex flex-col items-center justify-between text-center ${
          compact ? 'pt-5 sm:pt-7' : 'pt-6 sm:pt-9 lg:pt-10'
        }`}
      >
        {/* Desktop Left/Right Arrows */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setIdx((prev) => (prev - 1 + slides.length) % slides.length)}
              aria-label="Previous slide"
              className="hidden md:flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white hover:bg-[#FAF6F0] text-[#222222] border border-[#E6DDD1] items-center justify-center shadow-xs cursor-pointer transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setIdx((prev) => (prev + 1) % slides.length)}
              aria-label="Next slide"
              className="hidden md:flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white hover:bg-[#FAF6F0] text-[#222222] border border-[#E6DDD1] items-center justify-center shadow-xs cursor-pointer transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {/* 1. Centered Crimson Headline & Crisp Balanced Subtitle */}
        <div className="max-w-xl mx-auto space-y-2.5 sm:space-y-3">
          <h1 className="font-display text-[1.9rem] sm:text-[2.75rem] lg:text-[3.2rem] font-normal tracking-[-0.015em] leading-[1.12] text-[#B90E2E] [text-wrap:balance]">
            {lang === 'hi' ? active.headlineTopHi : active.headlineTopEn}{' '}
            {lang === 'hi' ? active.headlineAccentHi : active.headlineAccentEn}
          </h1>

          <p className="text-[13.5px] sm:text-[15.5px] text-[#3F3A36] max-w-[335px] sm:max-w-lg mx-auto leading-[1.52] font-normal line-clamp-3">
            {lang === 'hi' ? active.subtitleHi : active.subtitleEn}
          </p>
        </div>

        {/* 2. Centered Crimson Pill CTA & Single Trust Verification Line */}
        <div className="mt-5 sm:mt-6 flex flex-col items-center gap-3.5 sm:gap-4">
          <button
            type="button"
            onClick={() => handleSlideAction(active)}
            className="inline-flex items-center justify-center px-9 sm:px-11 py-3 sm:py-3.5 rounded-full bg-[#B90E2E] hover:bg-[#8E0921] text-white text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.09em] shadow-sm transition-all active:scale-95 cursor-pointer"
          >
            {lang === 'hi' ? active.ctaTextHi : active.ctaTextEn}
          </button>

          <div className="inline-flex items-center justify-center gap-2 text-[12.5px] sm:text-[14px] font-medium text-[#2A2623]">
            <span className="w-5 h-5 sm:w-[22px] sm:h-[22px] rounded-full bg-[#B90E2E] text-white inline-flex items-center justify-center shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 stroke-[2.2]" />
            </span>
            <span>{activeTrustNote}</span>
          </div>
        </div>

        {/* 3. Bottom-Anchored Sculpted Semi-Circular Arch Behind Floating Transparent Product Cutout */}
        <div
          className={`relative mt-5 sm:mt-7 w-[290px] sm:w-[375px] lg:w-[420px] mx-auto flex items-end justify-center ${
            compact ? 'h-[205px] sm:h-[250px]' : 'h-[225px] sm:h-[280px] lg:h-[310px]'
          }`}
        >
          {/* Semi-Circular Coral-Crimson Arch Backdrop Flush with Bottom Marquee */}
          <div
            aria-hidden="true"
            style={{ backgroundColor: active.domeColor || '#DF453A' }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[72%] rounded-t-full transition-colors duration-500"
          />

          <Link
            to={active.ctaLink}
            aria-label={`${active.headlineTopEn} ${active.headlineAccentEn}`}
            className="group relative z-10 flex items-end justify-center w-full h-full px-5 sm:px-8"
          >
            {active.videoUrl ? (
              <video
                key={active.videoUrl}
                src={active.videoUrl}
                poster={active.imageUrl}
                autoPlay
                muted
                loop
                playsInline
                className="w-full h-full object-cover object-center rounded-t-full"
              />
            ) : (
              <img
                key={active.id}
                src={active.imageUrl}
                alt={`${active.headlineTopEn} ${active.headlineAccentEn}`}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                referrerPolicy="no-referrer"
                className="max-h-full max-w-full w-auto object-contain object-bottom drop-shadow-[0_14px_24px_rgba(45,10,12,0.22)] transition-transform duration-700 group-hover:scale-[1.03]"
              />
            )}
          </Link>
        </div>

        {/* Subtle Bottom-Right Dot Controls Anchored Cleanly to Hero Canvas */}
        {slides.length > 1 && (
          <div
            aria-label="Slide switcher"
            className="absolute right-3 sm:right-6 bottom-2.5 sm:bottom-4 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-xs border border-[#E6DDD1] shadow-xs"
          >
            {slides.map((s, sIdx) => {
              const isCurrent = sIdx === idx % slides.length;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setIdx(sIdx)}
                  aria-label={`Slide ${sIdx + 1}: ${s.headlineTopEn} ${s.headlineAccentEn}`}
                  className={`rounded-full transition-all cursor-pointer ${
                    isCurrent
                      ? 'w-3.5 h-1.5 bg-[#B90E2E]'
                      : 'w-1.5 h-1.5 bg-[#CBBFB0] hover:bg-[#8E0921]'
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Category Switcher Bar Shown Underneath Hero Only When Filtering /shop */}
      {onSelectCategory && (
        <div className="bg-white border-t border-[#EFE9E0] py-2 px-3 sm:px-6">
          <div className="max-w-7xl mx-auto flex items-center justify-start sm:justify-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => onSelectCategory('all')}
              className={`px-3 py-1 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                !normalizedSlug
                  ? 'bg-[#B90E2E] text-white border-[#B90E2E] font-semibold'
                  : 'bg-[#FAF6F0] text-[#4A4541] border-[#EFE9E0] hover:border-[#B90E2E]'
              }`}
            >
              {lang === 'hi' ? 'सभी श्रेणियाँ' : 'All Products'}
            </button>
            {quickSwitcherTabs.map((tabItem) => {
              const isActiveTab = normalizedSlug === tabItem.categorySlug;
              return (
                <button
                  key={tabItem.id}
                  type="button"
                  onClick={() =>
                    onSelectCategory(tabItem.categorySlug === 'combos' ? 'all' : tabItem.categorySlug)
                  }
                  className={`px-3 py-1 rounded-full text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                    isActiveTab
                      ? 'bg-[#B90E2E] text-white border-[#B90E2E] font-semibold'
                      : 'bg-[#FAF6F0] text-[#4A4541] border-[#EFE9E0] hover:border-[#B90E2E]'
                  }`}
                >
                  {lang === 'hi' ? tabItem.tabHi : tabItem.tabEn}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
