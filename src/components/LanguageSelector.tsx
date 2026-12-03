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
          : 'bg-[#EEF4F3] border-[#DCE5E8]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`pl-1.5 pr-0.5 flex items-center ${
          isDark ? 'text-[#7DD3C0]' : 'text-[#475569]'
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
              ? 'bg-[#F6F8F9] text-[#0F172A]'
              : 'bg-[#00796B] text-[#F6F8F9]'
            : isDark
            ? 'text-[#EEF4F3]/75 hover:text-white'
            : 'text-[#475569] hover:text-[#00796B]'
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
              ? 'bg-[#F6F8F9] text-[#0F172A]'
              : 'bg-[#00796B] text-[#F6F8F9]'
            : isDark
            ? 'text-[#EEF4F3]/75 hover:text-white'
            : 'text-[#475569] hover:text-[#00796B]'
        }`}
      >
        हिन्दी
      </button>
    </div>
  );
}
