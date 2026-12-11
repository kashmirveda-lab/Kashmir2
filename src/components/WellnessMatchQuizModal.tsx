import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, RotateCcw, ShoppingCart, Sparkles, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { formatINR } from '../lib/api';

interface WellnessMatchQuizModalProps {
  open: boolean;
  onClose: () => void;
}

export function WellnessMatchQuizModal({ open, onClose }: WellnessMatchQuizModalProps) {
  const { products, addToCart } = useStore();
  const { lang, tProduct } = useLanguage();

  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<string>('glow');
  const [routine, setRoutine] = useState<string>('morning');
  const [format, setFormat] = useState<string>('any');
  const [budget, setBudget] = useState<string>('all');
  const [addedId, setAddedId] = useState<string | null>(null);

  const questions = useMemo(
    () => [
      {
        id: 'goal',
        title:
          lang === 'hi'
            ? 'आपका मुख्य स्वास्थ्य लक्ष्य क्या है?'
            : 'What is your primary wellness focus?',
        options: [
          {
            value: 'glow',
            label: lang === 'hi' ? 'त्वचा की चमक और केसर' : 'Skin Glow & Saffron Radiance',
            hint: lang === 'hi' ? 'मोंगरा केसर, बादाम तेल व काहवा' : 'Mongra Saffron, Almond Oil & Kehwa',
          },
          {
            value: 'stamina',
            label: lang === 'hi' ? 'शक्ति, सहनशक्ति और शिलाजीत' : 'Daily Energy & Himalayan Shilajit',
            hint: lang === 'hi' ? 'शुद्ध शिलाजीत रेज़िन व मामरा बादाम' : 'Sun-purified Shilajit Resin & Mamra Almonds',
          },
          {
            value: 'calm',
            label: lang === 'hi' ? 'गहरी नींद और तनाव मुक्ति' : 'Restful Sleep & Calm Rituals',
            hint: lang === 'hi' ? 'लैवेंडर तेल, केसर दूध व हर्बल काहवा' : 'Pampore Lavender, Saffron Milk & Kehwa',
          },
          {
            value: 'immunity',
            label: lang === 'hi' ? 'इम्यूनिटी और दैनिक पोषण' : 'Daily Immunity & Nutrition',
            hint: lang === 'hi' ? 'लेह सी बकथॉर्न, सुलई शहद व अखरोट' : 'Sea Buckthorn Juice, Sulai Honey & Walnuts',
          },
        ],
      },
      {
        id: 'routine',
        title:
          lang === 'hi'
            ? 'आप इसे किस समय लेना पसंद करेंगे?'
            : 'When do you prefer your daily ritual?',
        options: [
          {
            value: 'morning',
            label: lang === 'hi' ? 'सुबह खाली पेट या नाश्ते में' : 'Morning empty stomach / breakfast',
            hint: lang === 'hi' ? 'ऊर्जा और पाचन के लिए' : 'Clean energy & daily vitamin absorption',
          },
          {
            value: 'evening',
            label: lang === 'hi' ? 'शाम या सोने से पहले' : 'Evening unwind / bedtime',
            hint: lang === 'hi' ? 'त्वचा मरम्मत और गहरी नींद' : 'Warm saffron milk & aromatic calm',
          },
          {
            value: 'both',
            label: lang === 'hi' ? 'सुबह व शाम संपूर्ण रूटीन' : 'Both morning & evening complete stack',
            hint: lang === 'hi' ? 'तेज़ और संतुलित परिणाम' : 'Complete AM-to-PM Himalayan regimen',
          },
        ],
      },
      {
        id: 'format',
        title:
          lang === 'hi'
            ? 'आप कौन सा रूप पसंद करते हैं?'
            : 'Which format fits easily into your routine?',
        options: [
          {
            value: 'any',
            label: lang === 'hi' ? 'सर्वोत्तम विशेषज्ञ सुझाव' : 'Surprise me with top-rated picks',
            hint: lang === 'hi' ? 'हमारे सबसे लोकप्रिय उत्पाद' : 'Highest-rated customer favorites',
          },
          {
            value: 'saffron',
            label: lang === 'hi' ? 'शुद्ध केसर धागे / काहवा' : 'Pure Saffron Strands / Kashmiri Kehwa',
            hint: lang === 'hi' ? 'ग्रेड-A1 पंपोर केसर' : 'GI-tagged Pampore Grade-A1 harvest',
          },
          {
            value: 'resin',
            label: lang === 'hi' ? 'शिलाजीत रेज़िन / जूस' : 'Shilajit Resin / Cold-Pressed Juice',
            hint: lang === 'hi' ? 'गाढ़ा शुद्ध सत्व' : 'Potent concentrated extracts',
          },
          {
            value: 'oil',
            label: lang === 'hi' ? 'कोल्ड-प्रेस्ड तेल व शहद' : 'Cold-Pressed Oils & Raw Honey',
            hint: lang === 'hi' ? 'त्वचा, बाल और पोषण' : 'Topical & culinary nourishment',
          },
        ],
      },
      {
        id: 'budget',
        title:
          lang === 'hi'
            ? 'आपका पसंदीदा पैक साइज़ क्या है?'
            : 'Preferred pack size & budget?',
        options: [
          {
            value: 'starter',
            label: lang === 'hi' ? 'शुरुआती पैक (₹1,000 के अंदर)' : 'Starter Trial (Under ₹1,000)',
            hint: lang === 'hi' ? 'पहली बार आज़माने के लिए उत्तम' : 'Ideal first-order introduction',
          },
          {
            value: 'standard',
            label: lang === 'hi' ? 'मासिक नियमित पैक (₹1,000 – ₹2,000)' : '1-Month Ritual (₹1,000 – ₹2,000)',
            hint: lang === 'hi' ? 'सर्वोत्तम दैनिक मूल्य' : 'Best cost-per-day value',
          },
          {
            value: 'all',
            label: lang === 'hi' ? 'पूर्ण कॉम्बो व रिज़र्व पैक' : 'Complete Combos & Value Packs',
            hint: lang === 'hi' ? 'अधिकतम छूट (37% तक बचत)' : 'Maximum savings up to 37% off',
          },
        ],
      },
    ],
    [lang]
  );

  const recommendedProducts = useMemo(() => {
    const active = products.filter((p) => p.isActive !== false);
    const keywordsByGoal: Record<string, string[]> = {
      glow: ['saffron', 'mongra', 'badam', 'kehwa', 'apricot'],
      stamina: ['shilajit', 'mamra', 'almond', 'combo', 'walnut'],
      calm: ['lavender', 'saffron', 'kehwa', 'chamomile', 'honey'],
      immunity: ['buckthorn', 'honey', 'sulai', 'saffron', 'combo'],
    };

    const goalTerms = keywordsByGoal[goal] || keywordsByGoal.glow;
    const formatTerms: Record<string, string[]> = {
      any: [],
      saffron: ['saffron', 'mongra', 'lacha', 'kehwa'],
      resin: ['shilajit', 'buckthorn', 'juice'],
      oil: ['oil', 'badam', 'walnut', 'lavender', 'apricot', 'honey'],
    };

    const scored = active.map((p) => {
      const hay = `${p.name} ${p.slug} ${p.categoryName || ''} ${p.shortDescription}`.toLowerCase();
      let score = p.isBestSeller ? 3 : 1;
      for (const kw of goalTerms) {
        if (hay.includes(kw)) score += 6;
      }
      for (const fw of formatTerms[format] || []) {
        if (hay.includes(fw)) score += 5;
      }
      if (routine === 'both' && (hay.includes('combo') || p.isSpecialOffer)) score += 4;
      if (budget === 'starter' && p.sellingPrice <= 1050) score += 3;
      if (budget === 'standard' && p.sellingPrice > 800 && p.sellingPrice <= 2100) score += 3;
      if (budget === 'all' && (p.isSpecialOffer || p.discountPercent >= 15)) score += 3;
      return { product: p, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 3).map((item) => item.product);
  }, [products, goal, routine, format, budget]);

  if (!open) return null;

  const isResultStep = step >= questions.length;
  const currentQ = questions[Math.min(step, questions.length - 1)];

  const selectedValue =
    step === 0 ? goal : step === 1 ? routine : step === 2 ? format : budget;

  const handleSelectOption = (val: string) => {
    if (step === 0) setGoal(val);
    else if (step === 1) setRoutine(val);
    else if (step === 2) setFormat(val);
    else setBudget(val);
    setStep((prev) => prev + 1);
  };

  const resetQuiz = () => {
    setStep(0);
    setGoal('glow');
    setRoutine('morning');
    setFormat('any');
    setBudget('all');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#222222]/60 backdrop-blur-xs no-print"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="wellness-quiz-title"
    >
      <div
        className="w-full max-w-xl bg-[#FAF6F0] border border-[#EFE9E0] rounded-[26px] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Crimson Gradient Banner */}
        <div className="bg-gradient-to-br from-[#8E0921] via-[#B90E2E] to-[#D1193B] text-white px-6 py-5 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/85">
              <Sparkles className="w-3.5 h-3.5" />
              {lang === 'hi' ? 'पर्सनल आयुर्वेद मैच' : 'KASHMIR AYURVEDA MATCH'}
            </p>
            <h2 id="wellness-quiz-title" className="text-xl sm:text-2xl font-semibold leading-tight">
              {isResultStep
                ? lang === 'hi'
                  ? 'आपके लिए चुने गए शुद्ध उत्पाद'
                  : 'Your Personalized Ritual Picks'
                : currentQ.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wellness quiz"
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Bar */}
        {!isResultStep && (
          <div className="px-6 pt-4 pb-1 flex items-center justify-between gap-3">
            <div className="flex-1 h-1.5 bg-[#EFE9E0] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#B90E2E] transition-all duration-300 rounded-full"
                style={{ width: `${((step + 1) / questions.length) * 100}%` }}
              />
            </div>
            <span className="text-xs font-medium text-[#5E5752] tabular-nums">
              {step + 1} / {questions.length}
            </span>
          </div>
        )}

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-3">
          {!isResultStep ? (
            <div className="space-y-2.5">
              {currentQ.options.map((opt) => {
                const isSelected = selectedValue === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelectOption(opt.value)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? 'bg-[#FCEEEF] border-[#B90E2E] shadow-xs'
                        : 'bg-white border-[#EFE9E0] hover:border-[#B90E2E]/50'
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-sm font-semibold text-[#222222]">{opt.label}</p>
                      <p className="text-xs text-[#5E5752]">{opt.hint}</p>
                    </div>
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'bg-[#B90E2E] text-white'
                          : 'bg-[#FAF6F0] text-[#5E5752]'
                      }`}
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                );
              })}

              {step > 0 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  className="mt-2 text-xs font-medium text-[#5E5752] hover:text-[#B90E2E] cursor-pointer"
                >
                  ← {lang === 'hi' ? 'पिछला प्रश्न' : 'Previous question'}
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3.5">
              {recommendedProducts.map((item) => {
                const loc = tProduct(item);
                const variant = item.variants[0];
                const price = variant ? variant.sellingPrice : item.sellingPrice;
                const mrp = variant ? variant.mrp : item.mrp;
                const isAdded = addedId === item.id;

                return (
                  <div
                    key={item.id}
                    className="bg-white border border-[#EFE9E0] rounded-2xl p-3.5 flex items-center gap-3.5 shadow-[0_4px_20px_-6px_rgba(28,25,23,0.07)]"
                  >
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={onClose}
                      className="w-20 h-20 rounded-xl bg-[#FAF6F0] overflow-hidden shrink-0 border border-[#EFE9E0]"
                    >
                      <img
                        src={item.images[0]}
                        alt={loc.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 space-y-1">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={onClose}
                        className="text-sm font-semibold text-[#222222] hover:text-[#B90E2E] line-clamp-1"
                      >
                        {loc.name}
                      </Link>
                      <p className="text-xs text-[#5E5752] line-clamp-1">
                        {loc.shortDescription}
                      </p>
                      <div className="flex items-baseline gap-2 pt-0.5 tabular-nums">
                        <span className="text-sm font-bold text-[#222222]">
                          {formatINR(price)}
                        </span>
                        {mrp > price && (
                          <span className="text-xs text-[#8C837D] line-through">
                            {formatINR(mrp)}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        addToCart(item, variant?.label, 1, false);
                        setAddedId(item.id);
                        window.setTimeout(() => setAddedId(null), 1500);
                      }}
                      className="px-3.5 py-2 rounded-full bg-[#B90E2E] hover:bg-[#9A0A25] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>{lang === 'hi' ? 'जोड़ा' : 'Added'}</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>{lang === 'hi' ? 'जोड़ें' : 'Add'}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E5752] hover:text-[#222222] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{lang === 'hi' ? 'क्विज़ फिर से शुरू करें' : 'Retake Quiz'}</span>
                </button>
                <Link
                  to="/shop"
                  onClick={onClose}
                  className="px-5 py-2 rounded-full bg-[#333333] hover:bg-[#222222] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>{lang === 'hi' ? 'सभी उत्पाद देखें' : 'Browse Full Store'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
