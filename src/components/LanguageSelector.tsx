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
          ? 'bg-[#25312B] border-[#36453E]'
          : 'bg-[#F2EFE9] border-[#E6E2DA]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`pl-1.5 pr-0.5 flex items-center ${
          isDark ? 'text-[#DFC69E]' : 'text-[#5E5D57]'
        }`}
      >
        <Languages className="w-3.5 h-3.5" />
      </span>

      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
          lang === 'en'
            ? isDark
              ? 'bg-[#FAF9F6] text-[#1C1E1B]'
              : 'bg-[#243D32] text-[#FAF9F6]'
            : isDark
            ? 'text-[#F2EFE9]/75 hover:text-white'
            : 'text-[#5E5D57] hover:text-[#1C1E1B]'
        }`}
      >
        {variant === 'full' ? 'English' : 'EN'}
      </button>

      <button
        type="button"
        onClick={() => setLang('hi')}
        aria-pressed={lang === 'hi'}
        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
          lang === 'hi'
            ? isDark
              ? 'bg-[#FAF9F6] text-[#1C1E1B]'
              : 'bg-[#243D32] text-[#FAF9F6]'
            : isDark
            ? 'text-[#F2EFE9]/75 hover:text-white'
            : 'text-[#5E5D57] hover:text-[#1C1E1B]'
        }`}
      >
        हिन्दी
      </button>
    </div>
  );
}
