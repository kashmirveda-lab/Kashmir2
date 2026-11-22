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
      className={`inline-flex items-center gap-1 p-1 rounded-lg border shrink-0 ${
        isDark
          ? 'bg-[#0D3B49] border-[#155464]'
          : 'bg-[#EBF1F5] border-[#D2DEE6]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`pl-1.5 pr-0.5 flex items-center ${
          isDark ? 'text-[#E6AA3A]' : 'text-[#3E5360]'
        }`}
      >
        <Languages className="w-3.5 h-3.5" />
      </span>

      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
          lang === 'en'
            ? isDark
              ? 'bg-[#C97A16] text-[#07242C]'
              : 'bg-[#0D3B49] text-[#F6F9FB] shadow-sm'
            : isDark
            ? 'text-[#F6F9FB]/75 hover:text-white'
            : 'text-[#3E5360] hover:text-[#0F1F28]'
        }`}
      >
        {variant === 'full' ? 'English' : 'EN'}
      </button>

      <button
        type="button"
        onClick={() => setLang('hi')}
        aria-pressed={lang === 'hi'}
        className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
          lang === 'hi'
            ? isDark
              ? 'bg-[#C97A16] text-[#07242C]'
              : 'bg-[#0D3B49] text-[#F6F9FB] shadow-sm'
            : isDark
            ? 'text-[#F6F9FB]/75 hover:text-white'
            : 'text-[#3E5360] hover:text-[#0F1F28]'
        }`}
      >
        हिन्दी
      </button>
    </div>
  );
}
