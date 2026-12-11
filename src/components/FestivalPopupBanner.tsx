import { useMemo, useState } from 'react';
import { Calendar, Check, Copy, Sparkles, Tag, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/api';
import { getAllFestivalsForYear } from '../lib/kashmirSeasonsAndFestivals';

export function FestivalPopupBanner() {
  const {
    activeFestivalCampaign,
    activePromoCode,
    promoDiscountAmount,
    promoRemainingForMin,
    promoIsAutoFestival,
    restoreAutoFestivalPromo,
    cartSubtotal,
    notify,
  } = useStore();
  const { lang } = useLanguage();

  const festival = activeFestivalCampaign?.festival || null;
  const dismissKey = festival ? `ka_fest_dismiss_${festival.code}` : '';

  const [dismissed, setDismissed] = useState<boolean>(() => {
    if (!dismissKey || typeof sessionStorage === 'undefined') return false;
    try {
      return sessionStorage.getItem(dismissKey) === '1';
    } catch {
      return false;
    }
  });
  const [copied, setCopied] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);

  const yearFestivals = useMemo(
    () => getAllFestivalsForYear(new Date().getFullYear()),
    []
  );

  if (!festival) return null;

  const festName = lang === 'hi' ? festival.nameHi : festival.nameEn;
  const festGreeting = lang === 'hi' ? festival.greetingHi : festival.greetingEn;

  const getHeadlinePrefix = () => {
    if (activeFestivalCampaign?.status === 'today') {
      return lang === 'hi' ? `आज ${festName} है` : `Today is ${festName}`;
    }
    if (activeFestivalCampaign?.status === 'upcoming') {
      const days = festival.daysUntil ?? 0;
      if (days === 1) {
        return lang === 'hi' ? `कल ${festName} है` : `Tomorrow is ${festName}`;
      }
      return lang === 'hi'
        ? `${festName} विशेष उत्सव (${days} दिन शेष)`
        : `${festName} Festive Week`;
    }
    if (activeFestivalCampaign?.status === 'ongoing') {
      return lang === 'hi' ? `${festName} उत्सव जारी है` : `${festName} Celebration Continues`;
    }
    return lang === 'hi' ? `आगामी पर्व: ${festName}` : `Upcoming Festival: ${festName}`;
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(festival.code).then(
      () => {
        setCopied(true);
        restoreAutoFestivalPromo();
        notify(
          lang === 'hi'
            ? `कोड ${festival.code} कॉपी और स्वतः लागू हो गया!`
            : `Code ${festival.code} copied & active in your bag!`
        );
        window.setTimeout(() => setCopied(false), 2200);
      },
      () => {
        restoreAutoFestivalPromo();
      }
    );
  };

  const handleDismiss = () => {
    setDismissed(true);
    if (dismissKey) {
      try {
        sessionStorage.setItem(dismissKey, '1');
      } catch {
        // Ignore storage failure
      }
    }
  };

  const isCodeApplied = activePromoCode === festival.code && promoIsAutoFestival;

  return (
    <>
      {!dismissed && (
        <div
          role="region"
          aria-label={lang === 'hi' ? 'भारतीय त्यौहार विशेष छूट पॉपअप' : 'India Festival Offer Pop-up'}
          className="bg-[#8E0921] text-white border-b border-[#B90E2E] no-print"
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-1.5 sm:py-2 flex items-center justify-between gap-2 sm:gap-4 text-[11px] sm:text-xs">
            {/* Left: Compact Festival Badge & Offer */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1 overflow-hidden">
              <span className="inline-flex items-center gap-1 font-semibold text-[#FCEEEF] truncate">
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                <span className="truncate">{getHeadlinePrefix()}</span>
              </span>
              <span className="text-white/40 hidden lg:inline" aria-hidden="true">
                ·
              </span>
              <p className="text-white/90 truncate max-w-md hidden lg:block">
                {festGreeting}
              </p>
              <span className="text-white/40 hidden sm:inline shrink-0" aria-hidden="true">
                ·
              </span>
              <span className="font-semibold text-white tabular-nums whitespace-nowrap shrink-0 hidden sm:inline">
                {lang === 'hi'
                  ? `${festival.discountPercent}% स्वतः छूट (₹${festival.minOrderAmount}+ पर)`
                  : `${festival.discountPercent}% OFF Auto-Applied on ₹${festival.minOrderAmount}+`}
              </span>
              <span className="font-semibold text-white tabular-nums whitespace-nowrap shrink-0 sm:hidden">
                {festival.discountPercent}% OFF
              </span>
            </div>

            {/* Right: Auto-Generated Code, Tap-to-Copy, Calendar & Dismiss */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 bg-[#B90E2E] hover:bg-[#9A0A25] border border-white/35 rounded-full px-2.5 py-0.5 sm:px-3 sm:py-1 cursor-pointer transition-colors"
                title={lang === 'hi' ? 'कोड कॉपी करें' : 'Copy promo code'}
              >
                <Tag className="w-3 h-3 text-[#FCEEEF] shrink-0 hidden sm:block" />
                <span className="font-mono font-bold tracking-wider text-white text-[10px] sm:text-xs">
                  {festival.code}
                </span>
                {copied ? (
                  <Check className="w-3 h-3 text-[#DFF5E6] shrink-0" />
                ) : isCodeApplied && cartSubtotal > 0 && promoDiscountAmount > 0 ? (
                  <span className="text-[10px] sm:text-[11px] font-medium text-[#DFF5E6] tabular-nums whitespace-nowrap hidden sm:inline">
                    -{formatINR(promoDiscountAmount)}
                  </span>
                ) : isCodeApplied && promoRemainingForMin > 0 && cartSubtotal > 0 ? (
                  <span className="text-[11px] text-[#FCEEEF] tabular-nums whitespace-nowrap hidden md:inline">
                    {lang === 'hi'
                      ? `+₹${promoRemainingForMin} और जोड़ें`
                      : `Add ${formatINR(promoRemainingForMin)}`}
                  </span>
                ) : (
                  <Copy className="w-3 h-3 text-white/80 shrink-0 sm:hidden" />
                )}
              </button>

              <button
                type="button"
                onClick={handleCopyCode}
                className="hidden sm:inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-[#B90E2E] font-semibold hover:bg-[#FCEEEF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? (lang === 'hi' ? 'लागू!' : 'Copied!') : lang === 'hi' ? 'लागू करें' : 'Copy Code'}</span>
              </button>

              <button
                type="button"
                onClick={() => setCalendarOpen(true)}
                aria-label={lang === 'hi' ? 'सभी त्यौहार कैलेंडर' : 'All Festivals Calendar'}
                className="inline-flex items-center gap-1 text-white/90 hover:text-white underline-offset-2 sm:underline whitespace-nowrap shrink-0 cursor-pointer p-1 sm:p-0"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span className="hidden md:inline">
                  {lang === 'hi' ? 'सभी त्यौहार' : 'All Festivals'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleDismiss}
                aria-label={lang === 'hi' ? 'पॉपअप बंद करें' : 'Dismiss festival offer'}
                className="p-1 text-white/75 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compact Modal Showing Pan-India Year Festival Auto-Codes */}
      {calendarOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#222222]/60 backdrop-blur-xs no-print"
          onClick={() => setCalendarOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="festival-calendar-title"
            className="w-full max-w-2xl max-h-[82vh] overflow-hidden bg-[#FAF6F0] border border-[#EFE9E0] rounded-3xl shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#B90E2E] text-white flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/80">
                  {lang === 'hi' ? 'अखिल भारतीय उत्सव कैलेंडर' : 'Pan-India Festival Calendar'}
                </p>
                <h2 id="festival-calendar-title" className="font-display text-2xl font-semibold">
                  {lang === 'hi'
                    ? 'त्यौहारों पर स्वतः कोड व छूट प्रणाली'
                    : 'Automatic Festival Codes & Discounts'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCalendarOpen(false)}
                aria-label="Close festival calendar"
                className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-3">
              <p className="text-xs text-[#5E5752] leading-relaxed">
                {lang === 'hi'
                  ? `हर प्रमुख भारतीय पर्व (होली, ईद, दीपावली, गुरु नानक जयंती, क्रिसमस आदि) पर वेबसाइट स्वतः एक नया प्रोमो कोड जनरेट करती है और आपके बैग में छूट अपने-आप लागू हो जाती है। वर्तमान सक्रिय कोड: ${festival.code} (${festival.discountPercent}% छूट)।`
                  : `For every major festival across India (Holi, Eid, Diwali, Chhath Puja, Gurpurab, Christmas & more), our store automatically generates a dedicated festival code and applies the discount directly at checkout. Currently active: ${festival.code} (${festival.discountPercent}% OFF).`}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                {yearFestivals.map((item) => {
                  const isCurrent = item.code === festival.code;
                  const formattedDate = new Date(`${item.date}T12:00:00`).toLocaleDateString(
                    lang === 'hi' ? 'hi-IN' : 'en-IN',
                    { day: 'numeric', month: 'short' }
                  );
                  return (
                    <div
                      key={`${item.id}-${item.year}`}
                      className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
                        isCurrent
                          ? 'bg-[#B90E2E] text-white border-[#B90E2E]'
                          : 'bg-white text-[#222222] border-[#EFE9E0]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">
                          {lang === 'hi' ? item.nameHi : item.nameEn}
                        </p>
                        <p
                          className={`text-[11px] mt-0.5 tabular-nums ${
                            isCurrent ? 'text-white/85' : 'text-[#5E5752]'
                          }`}
                        >
                          {formattedDate} · {item.discountPercent}% OFF
                        </p>
                      </div>
                      <span
                        className={`font-mono text-xs font-bold px-2.5 py-1 rounded-full border shrink-0 ${
                          isCurrent
                            ? 'bg-white text-[#B90E2E] border-white'
                            : 'bg-[#FAF6F0] text-[#222222] border-[#EFE9E0]'
                        }`}
                      >
                        {item.code}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
