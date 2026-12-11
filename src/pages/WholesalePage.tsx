import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  Minus,
  PackageCheck,
  PhoneCall,
  Plus,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { api, formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { WholesaleSeoMeta } from '../components/SeoMetaManager';
import type { Product } from '../types';

const ENQUIRY_TYPES = [
  { id: 'wholesale', labelEn: 'Wholesale Supply (MOQ 20g / 20 Bottles)', labelHi: 'थोक सप्लाई (MOQ 20g / 20 बोतल)' },
  { id: 'bulk', labelEn: '1 Kg+ Bulk Order', labelHi: '1 किलो+ थोक ऑर्डर' },
  { id: 'quotation', labelEn: 'Request Quotation', labelHi: 'कोटेशन मंगवाएँ' },
  { id: 'distributor', labelEn: 'Distributor Partnership', labelHi: 'डिस्ट्रीब्यूटर बनें' },
  { id: 'private_label', labelEn: 'Private Label / OEM', labelHi: 'प्राइवेट लेबल / OEM' },
];

interface SaffronWholesaleGrade {
  productId: string;
  slug: string;
  titleEn: string;
  titleHi: string;
  badgeEn: string;
  badgeHi: string;
  kgRate: string;
  bulk20gPrice: number;
  bottleUnitLabel: string;
  bottleUnitPrice: number;
  image: string;
  descEn: string;
  descHi: string;
}

const WHOLESALE_SAFFRON_GRADES: SaffronWholesaleGrade[] = [
  {
    productId: 'prod_mongra_saffron',
    slug: 'pampore-grade-a1-mongra-saffron',
    titleEn: 'Mogra Saffron (A-Grade Export Quality)',
    titleHi: 'मोगरा सैफ्रन (A-ग्रेड एक्सपोर्ट गुणवत्ता)',
    badgeEn: 'Flagship GI Pampore · >240 Crocin',
    badgeHi: 'GI टैग पाम्पोर · >240 क्रोसिन',
    kgRate: '₹3,50,000 / kg',
    bulk20gPrice: 6850,
    bottleUnitLabel: '1g Apothecary Jar',
    bottleUnitPrice: 749,
    image: '/src/assets/images/cat_saffron_1795009090608.jpg',
    descEn: '100% pure deep crimson stigma tips with zero yellow style fillers—handpicked in Gundbal, Pampore.',
    descHi: 'केवल 100% गहरे लाल शुद्ध सिरे, शून्य पीला डंठल—गुंदबल, पाम्पोर से हाथ से चुना गया।',
  },
  {
    productId: 'prod_premium_kashmiri_saffron_jar',
    slug: 'premium-kashmiri-saffron-reserve',
    titleEn: 'Premium Kashmiri Saffron (Certified Organic GI Grade)',
    titleHi: 'प्रीमियम कश्मीरी सैफ्रन (प्रमाणित ऑर्गेनिक GI ग्रेड)',
    badgeEn: 'Pesticide-Free · Milk & Retail Reserve',
    badgeHi: 'कीटनाशक-रहित · दूध व रिटेल ग्रेड',
    kgRate: '₹3,60,000 / kg',
    bulk20gPrice: 7100,
    bottleUnitLabel: '1g Reserve Glass Jar',
    bottleUnitPrice: 789,
    image: '/src/assets/images/hero_kashmir_saffron_1795009089993.jpg',
    descEn: 'Certified pesticide-free organic Pampore kesar packed for pharmacies, retail brands & Ayurvedic clinics.',
    descHi: 'फार्मेसी, क्लिनिक और दैनिक केसर दूध के लिए लैब-परीक्षित शुद्ध ऑर्गेनिक पम्पोर केसर।',
  },
  {
    productId: 'prod_pampore_lacha_saffron',
    slug: 'authentic-pampore-lacha-kashmiri-saffron',
    titleEn: 'Kashmiri Lachha Saffron (Whole Pampore Filaments)',
    titleHi: 'कश्मीरी लच्छा सैफ्रन (साबुत पम्पोर रेशे)',
    badgeEn: 'Culinary, Mithai & HoReCa Favourite',
    badgeHi: 'बिरयानी, मिठाई व होटल ग्रेड',
    kgRate: '₹1,30,000 / kg',
    bulk20gPrice: 2550,
    bottleUnitLabel: '2g Apothecary Jar',
    bottleUnitPrice: 1149,
    image: '/src/assets/images/pampore_lacha_saffron_1796579526362.jpg',
    descEn: 'Complete uncut stigma + natural golden style filaments preferred by restaurants, mithai makers & spice wholesalers.',
    descHi: 'होटल, कैटरर्स और मिठाई निर्माताओं के लिए साबुत लाल व सुनहरे डंठल वाला असली लच्छा केसर।',
  },
];

export function WholesalePage() {
  const navigate = useNavigate();
  const { user, signInWithGoogle, notify, settings, addToCart } = useStore();
  const { lang, tProduct } = useLanguage();

  const [catalogMap, setCatalogMap] = useState<Record<string, Product>>({});
  const [moqModeByProduct, setMoqModeByProduct] = useState<Record<string, '20g' | '20bottles'>>({});
  const [qtyByProduct, setQtyByProduct] = useState<Record<string, number>>({});

  const [form, setForm] = useState({
    enquiryType: 'wholesale',
    businessName: '',
    contactName: '',
    phone: '',
    email: '',
    requiredProducts: '',
    requiredQuantity: 'MOQ 20g / 20 Bottles',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [needsGoogle, setNeedsGoogle] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .getProducts({ limit: '50' })
      .then((res) => {
        if (!active) return;
        const next: Record<string, Product> = {};
        for (const p of res.products || []) {
          next[p.id] = p;
        }
        setCatalogMap(next);
      })
      .catch(() => {
        // Keep static wholesale catalog card pricing active even if network fails
      });
    return () => {
      active = false;
    };
  }, []);

  const getMode = (id: string): '20g' | '20bottles' => moqModeByProduct[id] || '20g';

  const getQty = (id: string, mode: '20g' | '20bottles') => {
    const raw = qtyByProduct[id];
    if (mode === '20g') return Math.max(1, raw ?? 1); // 1 pack = 20g MOQ
    return Math.max(20, raw ?? 20); // min 20 bottles MOQ
  };

  const handleModeSwitch = (id: string, mode: '20g' | '20bottles') => {
    setMoqModeByProduct((prev) => ({ ...prev, [id]: mode }));
    setQtyByProduct((prev) => ({
      ...prev,
      [id]: mode === '20g' ? 1 : 20,
    }));
  };

  const handleWholesaleBuy = (grade: SaffronWholesaleGrade) => {
    const mode = getMode(grade.productId);
    const qty = getQty(grade.productId, mode);

    if (mode === '20bottles' && qty < 20) {
      notify(
        lang === 'hi'
          ? 'होलसेल बोतल ऑर्डर के लिए न्यूनतम 20 बोतल (MOQ 20) आवश्यक हैं।'
          : 'Minimum Order Quantity (MOQ) is 20 bottles for retail jar wholesale.',
        'error'
      );
      return;
    }

    const dbProd = catalogMap[grade.productId];
    const targetVariantLabel =
      mode === '20g' ? '20g Bulk Wholesale Pack (MOQ)' : grade.bottleUnitLabel;

    const resolvedProduct: Product = dbProd || {
      id: grade.productId,
      name: grade.titleEn,
      slug: grade.slug,
      shortDescription: grade.descEn,
      description: grade.descEn,
      mrp: mode === '20g' ? Math.round(grade.bulk20gPrice * 1.18) : grade.bottleUnitPrice + 150,
      sellingPrice: mode === '20g' ? grade.bulk20gPrice : grade.bottleUnitPrice,
      discountPercent: 15,
      sku: `KA-WS-${grade.productId.slice(5, 9).toUpperCase()}`,
      stockQuantity: 50,
      lowStockThreshold: 5,
      categoryId: 'cat_saffron',
      categoryName: 'Kashmiri Saffron',
      categorySlug: 'kashmiri-saffron',
      weight: mode === '20g' ? '20g' : '1g',
      variants: [
        {
          label: '20g Bulk Wholesale Pack (MOQ)',
          weight: '20g',
          mrp: Math.round(grade.bulk20gPrice * 1.18),
          sellingPrice: grade.bulk20gPrice,
          sku: `KA-WS-20G`,
          stock: 40,
        },
        {
          label: grade.bottleUnitLabel,
          weight: '1g',
          mrp: grade.bottleUnitPrice + 150,
          sellingPrice: grade.bottleUnitPrice,
          sku: `KA-WS-JAR`,
          stock: 80,
        },
      ],
      images: [grade.image],
      ingredients: '100% Pure Saffron',
      usageInstructions: 'Wholesale B2B Supply',
      specifications: [{ key: 'Origin', value: 'Pampore, Kashmir' }],
      ratingAvg: 4.9,
      reviewCount: 25,
      seoTitle: grade.titleEn,
      seoDescription: grade.descEn,
      relatedIds: [],
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      isSpecialOffer: false,
      isActive: true,
      createdAt: new Date().toISOString(),
    };

    const localized = tProduct(resolvedProduct);
    addToCart(localized, targetVariantLabel, qty, false);
    notify(
      lang === 'hi'
        ? `${grade.titleHi} (${mode === '20g' ? `${qty * 20}g थोक` : `${qty} बोतल`}) कार्ट में जोड़ा गया।`
        : `Added ${grade.titleEn} (${mode === '20g' ? `${qty * 20}g MOQ` : `${qty} Bottles MOQ`}) to bag.`
    );
    navigate('/cart');
  };

  const handlePrefillEnquiry = (grade: SaffronWholesaleGrade) => {
    const mode = getMode(grade.productId);
    const qty = getQty(grade.productId, mode);
    const qtyText = mode === '20g' ? `${qty * 20}g Bulk Pack (MOQ 20g)` : `${qty} Bottles (${grade.bottleUnitLabel})`;
    setForm((prev) => ({
      ...prev,
      enquiryType: 'wholesale',
      requiredProducts: grade.titleEn,
      requiredQuantity: qtyText,
    }));
    document.getElementById('wholesale-enquiry-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setNeedsGoogle(false);
    try {
      const res = await api.submitWholesale(form);
      setSubmittedId(res.id);
      notify('Wholesale enquiry submitted! Our Pampore trade desk will respond shortly.');
      setForm({
        enquiryType: 'wholesale',
        businessName: '',
        contactName: '',
        phone: '',
        email: '',
        requiredProducts: '',
        requiredQuantity: 'MOQ 20g / 20 Bottles',
        message: '',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Submission failed';
      if (!user && msg.toLowerCase().includes('google')) {
        setNeedsGoogle(true);
      }
      notify(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const cleanPhoneHref = `tel:${(settings.phone || '+919055369177').replace(/\s+/g, '')}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14">
      <WholesaleSeoMeta />

      {/* Top B2B Saffron Wholesale Banner */}
      <section className="rounded-2xl bg-[#8E0921] text-[#FAF6F0] p-6 sm:p-10 border border-[#D44760] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#FCEEEF]">
            {lang === 'hi'
              ? 'पाम्पोर थोक सप्लाई · MOQ: 20 ग्राम या 20 बोतल'
              : 'Gundbal, Pampore Direct B2B Desk · MOQ: 20g or 20 Bottles'}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-tight text-[#FAF6F0]">
            {lang === 'hi'
              ? 'कश्मीरी केसर होलसेल व बल्क सप्लाई (3 शुद्ध सैफ्रन श्रेणियाँ)'
              : 'Wholesale Kashmiri Saffron Supplier — 3 Core Grades (MOQ 20g / 20 Bottles)'}
          </h1>
          <p className="text-sm sm:text-base text-[#FAF6F0]/85 leading-relaxed max-w-3xl">
            {lang === 'hi'
              ? 'मोगरा सैफ्रन, प्रीमियम कश्मीरी सैफ्रन और कश्मीरी लच्छा सैफ्रन सीधे पाम्पोर से थोक दामों पर प्राप्त करें। आप 20 ग्राम बल्क पैक या 20 बोतल/जार के न्यूनतम ऑर्डर (MOQ) से ऑनलाइन खरीद सकते हैं, कोटेशन मंगवा सकते हैं या सीधे कॉल कर सकते हैं।'
              : 'Source ISO-3632 certified Mogra Saffron, Premium Kashmiri Saffron, and Kashmiri Lachha Saffron directly from Pampore. Order with a flexible Minimum Order Quantity (MOQ) of 20g bulk packs or 20 retail jars/bottles, request custom B2B quotes, or call our trade desk directly.'}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={cleanPhoneHref}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E3A41B] hover:bg-[#D19312] text-[#222222] text-sm font-bold transition-colors shadow-sm"
            >
              <PhoneCall className="w-4 h-4" />
              <span>
                {lang === 'hi' ? `कॉल करें: ${settings.phone || '+91 9055369177'}` : `Call Trade Desk: ${settings.phone || '+91 9055369177'}`}
              </span>
            </a>
            <button
              type="button"
              onClick={() =>
                document.getElementById('wholesale-enquiry-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FFFFFF] text-[#8E0921] hover:bg-[#FCEEEF] text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>{lang === 'hi' ? 'थोक इंक्वायरी भेजें' : 'Submit Wholesale Enquiry'}</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 bg-[#9F0B25] border border-[#D44760] rounded-xl p-5 space-y-2.5 text-xs">
          <p className="font-semibold text-[#E3A41B] uppercase tracking-wider">
            {lang === 'hi' ? 'MOQ व थोक नियम' : 'Wholesale MOQ Terms'}
          </p>
          <ul className="space-y-2 text-[#FAF6F0]/90">
            <li className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-[#E3A41B] shrink-0 mt-0.5" />
              <span>
                {lang === 'hi'
                  ? 'न्यूनतम ऑर्डर (MOQ): 20 ग्राम बल्क पैक या 20 बोतल/जार'
                  : 'Minimum Order (MOQ): 20g Bulk Pouch OR 20 Bottles/Jars'}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <FileCheck2 className="w-4 h-4 text-[#E3A41B] shrink-0 mt-0.5" />
              <span>
                {lang === 'hi'
                  ? 'हर बैच के साथ ISO-3632 लैब रिपोर्ट व GST बिल'
                  : 'Batch-wise ISO-3632 COA Lab Report & GST Tax Invoice'}
              </span>
            </li>
            <li className="flex items-start gap-2">
              <PackageCheck className="w-4 h-4 text-[#E3A41B] shrink-0 mt-0.5" />
              <span>
                {lang === 'hi'
                  ? 'प्राइवेट लेबल (OEM), होरेका व एक्सपोर्ट पैकेजिंग उपलब्ध'
                  : 'Private Label / White-Label Jars & Export Air Dispatch'}
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* Core Saffron Grades with MOQ 20g / 20 Bottles Direct Buy, Enquiry & Call */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#EFE9E0] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#B90E2E]">
              {lang === 'hi' ? 'सैफ्रन होलसेल कैटलॉग (MOQ 20g / 20 बोतल)' : 'Complete Saffron Categories (MOQ 20g or 20 Bottles)'}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#222222] mt-1">
              {lang === 'hi'
                ? 'कश्मीरी केसर की सभी श्रेणियाँ — सीधे खरीदें, कॉल करें या इंक्वायरी भेजें'
                : 'All Kashmiri & Export Saffron Grades — Buy MOQ, Enquire or Call'}
            </h2>
          </div>
          <Link
            to="/category/kashmiri-saffron"
            className="text-xs font-semibold text-[#B90E2E] hover:underline"
          >
            {lang === 'hi' ? 'रिटेल सैफ्रन स्टोर देखें →' : 'View Retail Saffron Packs →'}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {WHOLESALE_SAFFRON_GRADES.map((grade) => {
            const mode = getMode(grade.productId);
            const qty = getQty(grade.productId, mode);
            const unitPrice = mode === '20g' ? grade.bulk20gPrice : grade.bottleUnitPrice;
            const totalMoqPrice = unitPrice * qty;

            return (
              <div
                key={grade.productId}
                className="bg-[#FFFFFF] rounded-2xl border border-[#EFE9E0] overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-[#FAF6F0] overflow-hidden">
                    <img
                      src={grade.image}
                      alt={lang === 'hi' ? grade.titleHi : grade.titleEn}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 text-[11px] font-semibold bg-[#8E0921]/90 text-[#FAF6F0] px-2.5 py-1 rounded">
                      {lang === 'hi' ? grade.badgeHi : grade.badgeEn}
                    </span>
                    <span className="absolute top-3 right-3 text-[11px] font-bold bg-[#FCEEEF] text-[#B90E2E] border border-[#F3D5DB] px-2.5 py-1 rounded tabular-nums">
                      {grade.kgRate}
                    </span>
                  </div>

                  <div className="p-5 space-y-3">
                    <Link
                      to={`/product/${grade.slug}`}
                      className="font-display text-lg font-semibold text-[#222222] hover:text-[#B90E2E] block leading-snug"
                    >
                      {lang === 'hi' ? grade.titleHi : grade.titleEn}
                    </Link>
                    <p className="text-xs text-[#5E5752] leading-relaxed">
                      {lang === 'hi' ? grade.descHi : grade.descEn}
                    </p>

                    {/* MOQ Type Switch: 20g Bulk vs 20 Bottles */}
                    <div className="pt-2 space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5E5752]">
                        {lang === 'hi' ? 'MOQ विकल्प चुनें:' : 'Select Wholesale MOQ Format:'}
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => handleModeSwitch(grade.productId, '20g')}
                          className={`px-2.5 py-2 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                            mode === '20g'
                              ? 'bg-[#B90E2E] text-[#FAF6F0] border-[#B90E2E]'
                              : 'bg-[#FAF6F0] text-[#222222] border-[#EFE9E0] hover:border-[#B90E2E]'
                          }`}
                        >
                          {lang === 'hi' ? '20g बल्क पैक (MOQ)' : '20g Bulk Pack (MOQ)'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleModeSwitch(grade.productId, '20bottles')}
                          className={`px-2.5 py-2 rounded-lg text-[11px] font-semibold border cursor-pointer transition-colors ${
                            mode === '20bottles'
                              ? 'bg-[#B90E2E] text-[#FAF6F0] border-[#B90E2E]'
                              : 'bg-[#FAF6F0] text-[#222222] border-[#EFE9E0] hover:border-[#B90E2E]'
                          }`}
                        >
                          {lang === 'hi' ? '20 बोतल केस (MOQ)' : '20 Bottles (MOQ)'}
                        </button>
                      </div>
                    </div>

                    {/* Quantity Stepper enforcing MOQ >= 20g (1 pack) or >= 20 bottles */}
                    <div className="flex items-center justify-between pt-2 border-t border-[#EFE9E0]">
                      <div>
                        <p className="text-base font-bold text-[#222222] tabular-nums">
                          {formatINR(totalMoqPrice)}
                        </p>
                        <p className="text-[11px] text-[#5E5752]">
                          {mode === '20g'
                            ? lang === 'hi'
                              ? `${qty * 20} ग्राम (${qty} × 20g पैक)`
                              : `${qty * 20}g Total (${qty} × 20g Pack)`
                            : lang === 'hi'
                            ? `${qty} बोतल × ${formatINR(unitPrice)}`
                            : `${qty} Bottles × ${formatINR(unitPrice)}`}
                        </p>
                      </div>

                      <div className="inline-flex items-center border border-[#EFE9E0] rounded-lg bg-[#FAF6F0]">
                        <button
                          type="button"
                          onClick={() =>
                            setQtyByProduct((prev) => ({
                              ...prev,
                              [grade.productId]: mode === '20g' ? Math.max(1, qty - 1) : Math.max(20, qty - 5),
                            }))
                          }
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#FFFFFF] rounded-l-lg cursor-pointer text-[#222222]"
                          aria-label="Decrease MOQ quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold tabular-nums text-[#222222]">
                          {mode === '20g' ? `${qty * 20}g` : `${qty}`}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setQtyByProduct((prev) => ({
                              ...prev,
                              [grade.productId]: mode === '20g' ? qty + 1 : qty + 5,
                            }))
                          }
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#FFFFFF] rounded-r-lg cursor-pointer text-[#222222]"
                          aria-label="Increase MOQ quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Buy MOQ + Enquire + Call Action Row */}
                <div className="p-4 pt-0 space-y-2">
                  <button
                    type="button"
                    onClick={() => handleWholesaleBuy(grade)}
                    className="w-full py-2.5 px-4 rounded-full bg-[#B90E2E] hover:bg-[#8E0921] text-[#FAF6F0] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>
                      {lang === 'hi'
                        ? `MOQ थोक खरीदें (${mode === '20g' ? `${qty * 20}g` : `${qty} बोतल`})`
                        : `Buy Wholesale MOQ (${mode === '20g' ? `${qty * 20}g` : `${qty} Bottles`})`}
                    </span>
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handlePrefillEnquiry(grade)}
                      className="py-2 px-3 rounded-full border border-[#B90E2E] text-[#B90E2E] hover:bg-[#FCEEEF] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {lang === 'hi' ? 'इंक्वायरी भेजें' : 'Enquire'}
                    </button>
                    <a
                      href={cleanPhoneHref}
                      className="py-2 px-3 rounded-full border border-[#EFE9E0] bg-[#FAF6F0] hover:bg-[#FCEEEF] text-[#222222] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <PhoneCall className="w-3.5 h-3.5 text-[#B90E2E]" />
                      <span>{lang === 'hi' ? 'कॉल करें' : 'Call Now'}</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Trade Enquiry Form + B2B Benefits */}
      <div id="wholesale-enquiry-form" className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start pt-4">
        <div className="lg:col-span-5 space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B90E2E]">
            B2B Trade &amp; Export Desk
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#222222] leading-tight">
            {lang === 'hi'
              ? 'होलसेल, प्राइवेट लेबल और बल्क पार्टनरशिप'
              : 'Wholesale, Bulk & Private Label Partnerships'}
          </h2>
          <p className="text-sm sm:text-base text-[#5E5752] leading-relaxed">
            {lang === 'hi'
              ? 'फार्मेसी, आयुर्वेदिक क्लिनिक, होटल, मिठाई निर्माताओं और एक्सपोर्ट पार्टनर्स के लिए गुंदबल, पाम्पोर से सीधे सप्लाई—न्यूनतम 20 ग्राम या 20 बोतल (MOQ) के साथ।'
              : 'Partner directly with our Gundbal, Pampore harvest facility for retail pharmacies, luxury hotels, Ayurvedic clinics, sweet makers, corporate gifting, and private-label formulations.'}
          </p>

          <div className="space-y-4 pt-2">
            {[
              {
                icon: FileCheck2,
                title: 'Batch-Wise Lab Certificates (COA)',
                desc: 'Every wholesale shipment includes ISO-3632 saffron reports, NABL heavy-metal clearance, and FSSAI documentation.',
              },
              {
                icon: PackageCheck,
                title: 'Flexible MOQ: 20g Bulk or 20 Bottles',
                desc: 'Order 20g bulk pouches, 20-jar retail cases, 1kg tins, or custom embossed private-label packaging.',
              },
              {
                icon: Building2,
                title: 'Regional Distributor Territories',
                desc: 'Protected retail margins and GST-compliant B2B tax invoicing across India and export hubs.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-5 rounded-2xl bg-[#FFFFFF] border border-[#EFE9E0] flex items-start gap-3.5"
              >
                <item.icon className="w-5 h-5 text-[#B90E2E] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-[#222222]">{item.title}</h3>
                  <p className="text-xs text-[#5E5752] mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-5 rounded-2xl bg-[#8E0921] text-[#FAF6F0] text-xs space-y-1.5">
            <p className="font-semibold text-[#FCEEEF]">Direct Pampore Trade Desk</p>
            <p>{settings.address}</p>
            <p className="font-mono">
              {settings.phone} · {settings.supportEmail}
            </p>
            <a
              href={cleanPhoneHref}
              className="inline-flex items-center gap-1.5 mt-2 px-4 py-1.5 rounded-full bg-[#FFFFFF] text-[#8E0921] font-semibold"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Call {settings.phone || '+91 9055369177'}</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#EFE9E0] rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-3xl font-semibold text-[#222222] mb-2">
            {lang === 'hi' ? 'होलसेल कोटेशन / इंक्वायरी भेजें' : 'Submit Wholesale Trade Enquiry'}
          </h2>
          <p className="text-xs text-[#5E5752] mb-6">
            {lang === 'hi'
              ? 'अपना सैफ्रन ग्रेड और मात्रा (न्यूनतम 20 ग्राम या 20 बोतल MOQ) चुनें—हमारी टीम 24 घंटे में संपर्क करेगी।'
              : 'Select your partnership type and share required saffron grades & quantity (MOQ: 20g or 20 Bottles).'}
          </p>

          {submittedId && (
            <div className="mb-6 p-4 rounded-xl bg-[#FCEEEF] border border-[#F3D5DB] flex items-start gap-3 text-sm text-[#222222]">
              <CheckCircle2 className="w-5 h-5 text-[#B90E2E] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Enquiry Logged Successfully</p>
                <p className="text-xs mt-0.5 text-[#5E5752]">
                  Reference <span className="font-mono text-[#222222]">{submittedId}</span> is now in our trade team queue. We respond with wholesale price tiers within 24 business hours.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#5E5752] mb-2">
                Enquiry Category *
              </label>
              <div className="flex flex-wrap gap-2">
                {ENQUIRY_TYPES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setForm({ ...form, enquiryType: t.id })}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      form.enquiryType === t.id
                        ? 'bg-[#B90E2E] text-[#FAF6F0] border-[#B90E2E]'
                        : 'bg-[#FAF6F0] text-[#222222] border-[#EFE9E0] hover:border-[#B90E2E]'
                    }`}
                  >
                    {lang === 'hi' ? t.labelHi : t.labelEn}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#5E5752] mb-1">
                  Business / Store Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.businessName}
                  onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                  placeholder="e.g. Veda Apothecary LLP"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5752] mb-1">
                  Contact Person Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.contactName}
                  onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5752] mb-1">
                  Phone / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5752] mb-1">
                  Business Email *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#5E5752] mb-1">
                  Required Products *
                </label>
                <input
                  type="text"
                  required
                  value={form.requiredProducts}
                  onChange={(e) => setForm({ ...form, requiredProducts: e.target.value })}
                  placeholder="e.g. Mogra Saffron, Premium Kashmiri Saffron, Kashmiri Lachha Saffron"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5752] mb-1">
                  Required Quantity (MOQ: 20g or 20 Bottles) *
                </label>
                <input
                  type="text"
                  required
                  value={form.requiredQuantity}
                  onChange={(e) => setForm({ ...form, requiredQuantity: e.target.value })}
                  placeholder="e.g. 20g Bulk / 20 Bottles / 1 kg"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5E5752] mb-1">
                Additional Requirements / Packaging Notes
              </label>
              <textarea
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Share target delivery city, private-label branding needs, or GST billing details..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF6F0] border border-[#EFE9E0] rounded-lg focus:outline-none focus:border-[#B90E2E] text-[#222222]"
              />
            </div>

            {needsGoogle && !user && (
              <div className="p-3 rounded-lg bg-[#FAF6F0] border border-[#EFE9E0] text-xs text-[#222222] flex flex-wrap items-center justify-between gap-2">
                <span>Sign in with Google to submit your B2B trade enquiry directly.</span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await signInWithGoogle();
                      setNeedsGoogle(false);
                      notify('Signed in! Click Request Wholesale Quotation to submit.');
                    } catch (err) {
                      notify(err instanceof Error ? err.message : 'Google sign-in failed', 'error');
                    }
                  }}
                  className="px-4 py-1.5 rounded-full bg-[#B90E2E] text-[#FAF6F0] font-medium cursor-pointer"
                >
                  Continue with Google
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#B90E2E] text-[#FAF6F0] text-sm font-semibold rounded-full hover:bg-[#8E0921] cursor-pointer transition-colors"
            >
              {submitting ? 'Submitting Enquiry...' : 'Request Wholesale Quotation'}
            </button>
          </form>
        </div>
      </div>

      {/* SEO Wholesale FAQ & Traceability Section */}
      <section className="pt-6 border-t border-[#EFE9E0] space-y-4">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#222222]">
          {lang === 'hi' ? 'होलसेल कश्मीरी केसर से जुड़े प्रमुख सवाल (FAQ)' : 'Wholesale Saffron Ordering FAQs'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              q: lang === 'hi' ? 'न्यूनतम ऑर्डर (MOQ) कितना है?' : 'What is the wholesale MOQ?',
              a:
                lang === 'hi'
                  ? 'आप 20 ग्राम बल्क पैक या 20 बोतल/जार (1g/2g) में से कोई भी विकल्प चुनकर सीधे खरीद या इंक्वायरी कर सकते हैं।'
                  : 'Minimum Order Quantity is 20g bulk pouch or 20 retail jars/bottles across Mogra Saffron, Premium Kashmiri Saffron, and Kashmiri Lachha Saffron.',
            },
            {
              q: lang === 'hi' ? 'मोगरा, प्रीमियम और लच्छा सैफ्रन में क्या अंतर है?' : 'Mogra vs Premium vs Lachha Saffron?',
              a:
                lang === 'hi'
                  ? 'मोगरा में केवल शुद्ध गहरे लाल सिरे होते हैं, प्रीमियम कश्मीरी सैफ्रन दैनिक उपयोग व ऑर्गेनिक ग्रेड है, और लच्छा साबुत लाल-सुनहरे रेशे हैं।'
                  : 'Mogra has 100% pure deep-red stigma tips; Premium Kashmiri Saffron is our certified organic all-purpose grade; Lachha keeps the whole crimson stigma + golden filament intact.',
            },
            {
              q: lang === 'hi' ? 'क्या थोक बिल व लैब रिपोर्ट मिलती है?' : 'Are COA reports & GST billing included?',
              a:
                lang === 'hi'
                  ? 'हाँ, प्रत्येक थोक ऑर्डर के साथ ISO-3632 लैब प्रमाणपत्र, FSSAI जानकारी और B2B GST इनवॉइस मिलता है।'
                  : 'Yes. Every B2B shipment includes batch ISO-3632 test reports, FSSAI verification, and B2B GST invoicing.',
            },
          ].map((faq, i) => (
            <details
              key={i}
              open
              className="bg-[#FFFFFF] rounded-2xl p-4 border border-[#EFE9E0] space-y-2"
            >
              <summary className="cursor-pointer list-none flex items-center justify-between gap-2 text-sm font-semibold text-[#222222]">
                <span>{faq.q}</span>
                <ChevronDown className="w-4 h-4 text-[#B90E2E] shrink-0" />
              </summary>
              <p className="text-xs text-[#5E5752] leading-relaxed">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
