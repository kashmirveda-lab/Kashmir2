import { Languages } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function LanguageSelector({
  variant = 'compact',
  tone = 'light',
}: {
  variant?: 'compact' | 'full';
  tone?: 'light' | 'dark';
}) {
  const { lang, setLang } = useLanguage();

  const isDark = tone === 'dark';

  return (
    <div
      role="group"
      aria-label="Language selector"
      className={`inline-flex items-center gap-1 p-1 rounded-full border shrink-0 ${
        isDark
          ? 'bg-[#8E0921] border-white/25'
          : 'bg-white border-[#EFE9E0]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`pl-1.5 pr-0.5 flex items-center ${
          isDark ? 'text-white/85' : 'text-[#5E5752]'
        }`}
      >
        <Languages className="w-3.5 h-3.5" />
      </span>

      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`px-2.5 py-1 text-xs font-medium rounded-full transition-colors cursor-pointer whitespace-nowrap ${
          lang === 'en'
            ? isDark
              ? 'bg-white text-[#B90E2E]'
              : 'bg-[#B90E2E] text-white'
            : isDark
            ? 'text-white/85 hover:text-white'
            : 'text-[#5E5752] hover:text-[#B90E2E]'
        }`}
      >
        {variant === 'full' ? 'English' : 'EN'}
      </button>

      <button
        type="button"
        onClick={() => setLang('hi')}
        aria-pressed={lang === 'hi'}
        className={`px-2.5 py-1 text-xs font-medium rounded-full transition-colors cursor-pointer whitespace-nowrap ${
          lang === 'hi'
            ? isDark
              ? 'bg-white text-[#B90E2E]'
              : 'bg-[#B90E2E] text-white'
            : isDark
            ? 'text-white/85 hover:text-white'
            : 'text-[#5E5752] hover:text-[#B90E2E]'
        }`}
      >
        हिन्दी
      </button>
    </div>
  );
}
