import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  translateBlog,
  translateCategory,
  translateProduct,
  UI_STRINGS,
  type Language,
} from '../lib/translations';
import type { BlogPost, Category, Product } from '../types';

export type { Language };

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  ui: (typeof UI_STRINGS)[Language];
  tProduct: (product: Product) => Product;
  tCategory: (category: Category) => Category;
  tBlog: (blog: BlogPost) => BlogPost;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('ka_lang');
      return saved === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('ka_lang', lang);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'en' ? 'hi' : 'en'));
  }, []);

  const tProduct = useCallback((product: Product) => translateProduct(product, lang), [lang]);
  const tCategory = useCallback((category: Category) => translateCategory(category, lang), [lang]);
  const tBlog = useCallback((blog: BlogPost) => translateBlog(blog, lang), [lang]);

  const ui = UI_STRINGS[lang];

  const contextValue = useMemo(
    () => ({
      lang,
      setLang,
      toggleLang,
      ui,
      tProduct,
      tCategory,
      tBlog,
    }),
    [lang, setLang, toggleLang, ui, tProduct, tCategory, tBlog]
  );

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider');
  return ctx;
}
