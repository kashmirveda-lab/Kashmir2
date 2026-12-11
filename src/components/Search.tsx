import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Film,
  FolderOpen,
  Search as SearchIcon,
  X,
} from 'lucide-react';
import { formatINR } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';

interface SearchProps {
  variant?: 'header' | 'header-mobile' | 'mobile';
  onNavigate?: () => void;
}

const SEARCH_ALIASES: Array<[string, string[]]> = [
  ['केसर', ['saffron', 'mongra', 'kesar', 'pampore']],
  ['सैफरन', ['saffron', 'mongra', 'kesar', 'pampore']],
  ['कश्मीरी केसर', ['saffron', 'mongra', 'pampore', 'kesar']],
  ['असली कश्मीरी केसर', ['saffron', 'mongra', 'pampore', 'kesar']],
  ['शुद्ध कश्मीरी केसर', ['saffron', 'mongra', 'pampore', 'kesar']],
  ['कश्मीरी मोंगरा केसर', ['saffron', 'mongra', 'pampore', 'kesar']],
  ['असली केसर', ['saffron', 'mongra', 'pampore', 'kesar']],
  ['शुद्ध केसर', ['saffron', 'mongra', 'pampore', 'kesar']],
  ['प्रीमियम कश्मीरी केसर', ['saffron', 'mongra', 'pampore', 'lacha', 'organic']],
  ['ऑर्गेनिक केसर', ['organic', 'saffron', 'kesar', 'mongra', 'lacha']],
  ['ऑर्गेनिक कश्मीरी केसर', ['organic', 'saffron', 'kesar', 'pampore', 'mongra']],
  ['पंपोर का असली केसर', ['pampore', 'saffron', 'mongra', 'lacha']],
  ['ऑथेंटिक पम्पोर केसर', ['authentic pampore', 'pampore', 'saffron', 'mongra', 'lacha']],
  ['लच्छा केसर', ['lacha', 'pampore', 'saffron', 'kesar']],
  ['रॉयल रिज़र्व केसर', ['royal reserve', 'mongra', 'saffron', 'gold tin']],
  ['1 ग्राम केसर', ['saffron', 'mongra', '1g', 'kesar']],
  ['कश्मीरी सैफरन', ['saffron', 'mongra', 'pampore']],
  ['ओरिजिनल केसर', ['saffron', 'mongra', 'pampore']],
  ['मोंगरा केसर', ['saffron', 'mongra', 'pampore']],
  ['पाम्पोर केसर', ['saffron', 'mongra', 'pampore', 'lacha']],
  ['सीबकथॉर्न', ['buckthorn', 'sea buckthorn']],
  ['सी बकथॉर्न', ['buckthorn', 'sea buckthorn']],
  ['बादाम', ['badam', 'almond', 'mamra', 'rogan']],
  ['बादाम का तेल', ['badam', 'almond', 'rogan']],
  ['अखरोट', ['akhrot', 'walnut', 'kagzi']],
  ['अखरोट का तेल', ['akhrot', 'walnut']],
  ['खुबानी', ['khubani', 'apricot', 'chulli']],
  ['खुबानी का तेल', ['khubani', 'apricot']],
  ['लैवेंडर', ['lavender']],
  ['लैवेंडर का तेल', ['lavender', 'essential oil']],
  ['लैवेंडर बड्स', ['lavender buds', 'lavender']],
  ['शिलाजीत', ['shilajit']],
  ['प्योर शिलाजीत', ['shilajit', 'resin']],
  ['एसेंशियल ऑयल', ['essential oil', 'lavender', 'oil']],
  ['ऑर्गेनिक एसेंशियल ऑयल्स', ['essential oil', 'lavender', 'badam', 'walnut', 'apricot']],
  ['शहद', ['honey', 'sulai', 'acacia']],
  ['कहवा', ['kahwa', 'kehwa']],
  ['अश्वगंधा', ['ashwagandha']],
  ['तेल', ['oil', 'rogan', 'essential oil']],
];

function expandSearchQueryTokens(raw: string): string[] {
  const q = raw.trim().toLowerCase();
  if (!q) return [];
  const terms = new Set<string>([q]);
  for (const [alias, targets] of SEARCH_ALIASES) {
    if (q.includes(alias)) {
      targets.forEach((t) => terms.add(t));
    }
  }
  return Array.from(terms);
}

export function Search({ variant = 'header', onNavigate }: SearchProps) {
  const { products, categories } = useStore();
  const { lang, ui, tProduct, tCategory } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>('all');
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const localizedCategories = useMemo(
    () => categories.map((raw) => ({ raw, localized: tCategory(raw) })),
    [categories, tCategory]
  );

  const localizedProducts = useMemo(
    () =>
      products
        .filter((p) => p.isActive)
        .map((raw) => ({
          raw,
          localized: tProduct(raw),
          categoryLocalized:
            localizedCategories.find((c) => c.raw.id === raw.categoryId)?.localized.name ||
            raw.categoryName ||
            '',
          categorySlug:
            localizedCategories.find((c) => c.raw.id === raw.categoryId)?.raw.slug ||
            raw.categorySlug ||
            '',
        })),
    [products, tProduct, localizedCategories]
  );

  // Close header search panel automatically when route changes
  useEffect(() => {
    setOpen(false);
    setActiveIndex(-1);
  }, [location.pathname, location.search]);

  // Global keyboard shortcut (`/` or `Cmd/Ctrl + K`) to focus header search & Escape to close
  useEffect(() => {
    if (variant !== 'header') return;

    const handleGlobalKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTypingField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !isTypingField)) {
        e.preventDefault();
        setOpen(true);
        setTimeout(() => inputRef.current?.focus(), 20);
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        setOpen(false);
        inputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [variant, open]);

  // Outside click closes header popover
  useEffect(() => {
    if (!open || variant === 'mobile') return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open, variant]);

  const normalizedQuery = query.trim().toLowerCase();

  const expandedTerms = useMemo(() => expandSearchQueryTokens(normalizedQuery), [normalizedQuery]);

  const matchingCategories = useMemo(() => {
    if (!normalizedQuery) {
      return localizedCategories.slice(0, 6);
    }
    return localizedCategories
      .filter(({ raw, localized }) => {
        const haystack = [
          raw.name,
          raw.description,
          raw.seoTitle || '',
          raw.seoDescription || '',
          localized.name,
          localized.description,
        ]
          .join(' ')
          .toLowerCase();
        return expandedTerms.some((term) => haystack.includes(term));
      })
      .slice(0, 4);
  }, [localizedCategories, normalizedQuery, expandedTerms]);

  const matchingProducts = useMemo(() => {
    const scoped =
      selectedCategorySlug === 'all'
        ? localizedProducts
        : localizedProducts.filter((item) => item.categorySlug === selectedCategorySlug);

    if (!normalizedQuery) {
      return scoped.filter((item) => item.raw.isFeatured || item.raw.isBestSeller).slice(0, 6);
    }

    return scoped
      .filter(({ raw, localized, categoryLocalized }) => {
        const haystack = [
          raw.name,
          raw.shortDescription,
          raw.description,
          raw.ingredients,
          raw.sku,
          raw.seoTitle || '',
          raw.seoDescription || '',
          raw.categoryName || '',
          localized.name,
          localized.shortDescription,
          localized.description,
          localized.ingredients,
          categoryLocalized,
        ]
          .join(' ')
          .toLowerCase();
        return expandedTerms.some((term) => haystack.includes(term));
      })
      .slice(0, 6);
  }, [localizedProducts, selectedCategorySlug, normalizedQuery, expandedTerms]);

  type NavItem = { kind: 'category' | 'product'; to: string };
  const selectableLinks: NavItem[] = useMemo(() => {
    const cats: NavItem[] = normalizedQuery
      ? matchingCategories.map((c) => ({ kind: 'category', to: `/category/${c.raw.slug}` }))
      : [];
    const prods: NavItem[] = matchingProducts.map((p) => ({
      kind: 'product',
      to: `/product/${p.raw.slug}`,
    }));
    return [...cats, ...prods];
  }, [matchingCategories, matchingProducts, normalizedQuery]);

  const navigateAndClose = (to: string) => {
    setOpen(false);
    setActiveIndex(-1);
    onNavigate?.();
    navigate(to);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeIndex >= 0 && selectableLinks[activeIndex]) {
      navigateAndClose(selectableLinks[activeIndex].to);
      return;
    }
    const clean = query.trim();
    if (!clean && selectedCategorySlug === 'all') {
      navigateAndClose('/shop');
      return;
    }
    if (selectedCategorySlug !== 'all') {
      const target = clean
        ? `/category/${selectedCategorySlug}?search=${encodeURIComponent(clean)}`
        : `/category/${selectedCategorySlug}`;
      navigateAndClose(target);
      return;
    }
    navigateAndClose(`/shop?search=${encodeURIComponent(clean)}`);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (selectableLinks.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % selectableLinks.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? selectableLinks.length - 1 : prev - 1));
    }
  };

  const productCountForCategory = (catId: string) =>
    products.filter((p) => p.isActive && p.categoryId === catId).length;

  const copy =
    lang === 'hi'
      ? {
          openLabel: 'उत्पाद या श्रेणी खोजें',
          allCategories: 'सभी श्रेणियाँ',
          matchingCategories: 'श्रेणियाँ',
          popularCategories: 'लोकप्रिय श्रेणियाँ',
          matchingProducts: 'उत्पाद',
          featuredProducts: 'चयनित उत्पाद',
          itemsSuffix: 'उत्पाद',
          noResults: 'कोई मिलता-जुलता उत्पाद या श्रेणी नहीं मिली।',
          tryOther: 'कश्मीरी केसर, सीबकथॉर्न, बादाम तेल, अखरोट तेल, खुबानी तेल या लैवेंडर खोजें।',
          viewAllPrefix: 'सभी परिणाम देखें',
          clearLabel: 'खोज साफ़ करें',
          closeLabel: 'खोज बंद करें',
          shortcutHint: 'खोलने के लिए / दबाएँ',
        }
      : {
          openLabel: 'Search Kashmiri botanicals or wellness items',
          allCategories: 'All Categories',
          matchingCategories: 'Categories',
          popularCategories: 'Browse Categories',
          matchingProducts: 'Products',
          featuredProducts: 'Popular Formulations',
          itemsSuffix: 'items',
          noResults: 'No matching products or categories found.',
          tryOther: 'Try Kashmiri Saffron, Sea Buckthorn, Badam Oil, Walnut Oil, Apricot Oil or Lavender.',
          viewAllPrefix: 'View all results in Shop',
          clearLabel: 'Clear search',
          closeLabel: 'Close search',
          shortcutHint: 'Press / to search',
        };

  if (variant === 'mobile') {
    return (
      <div className="space-y-3">
        <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
          <SearchIcon className="w-4 h-4 text-[#8C837D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(-1);
            }}
            placeholder={ui.nav.searchPlaceholder}
            aria-label={copy.openLabel}
            className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-[#EFE9E0] rounded-full text-[#222222] placeholder:text-[#8C837D] focus:outline-none focus:border-[#B90E2E]"
          />
          <button
            type="submit"
            className="px-4 py-2.5 bg-[#B90E2E] text-white text-xs font-semibold rounded-full shrink-0 cursor-pointer hover:bg-[#9A0A25]"
          >
            {ui.nav.searchBtn}
          </button>
        </form>

        {normalizedQuery && (
          <div className="space-y-2 max-h-64 overflow-y-auto pt-1">
            {matchingCategories.length > 0 && (
              <div className="space-y-1">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#5E5752] px-1">
                  {copy.matchingCategories}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {matchingCategories.map(({ raw, localized }) => (
                    <Link
                      key={raw.id}
                      to={`/category/${raw.slug}`}
                      onClick={() => onNavigate?.()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#EFE9E0] rounded-full text-xs font-medium text-[#222222] hover:border-[#B90E2E]"
                    >
                      <FolderOpen className="w-3 h-3 text-[#B90E2E]" />
                      <span>{localized.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {matchingProducts.length > 0 ? (
              <div className="space-y-1">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#5E5752] px-1">
                  {copy.matchingProducts}
                </p>
                {matchingProducts.map(({ raw, localized }) => (
                  <Link
                    key={raw.id}
                    to={`/product/${raw.slug}`}
                    onClick={() => onNavigate?.()}
                    className="flex items-center justify-between gap-3 p-2 rounded-2xl bg-white border border-[#EFE9E0] hover:border-[#B90E2E]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={raw.images[0]}
                        alt={localized.name}
                        loading="lazy"
                        decoding="async"
                        className="w-9 h-9 rounded-xl object-cover bg-[#FAF6F0] shrink-0"
                      />
                      <span className="text-xs font-medium text-[#222222] truncate">
                        {localized.name}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-[#B90E2E] tabular-nums shrink-0">
                      {formatINR(raw.sellingPrice)}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              matchingCategories.length === 0 && (
                <p className="text-xs text-[#5E5752] px-1 py-2">{copy.noResults}</p>
              )
            )}
          </div>
        )}
      </div>
    );
  }

  let runningIndex = 0;

  return (
    <div ref={containerRef} className={`relative ${variant === 'header-mobile' ? 'w-full' : 'flex items-center'}`}>
      <form
        onSubmit={handleSubmit}
        className={`flex items-center gap-2 border rounded-full transition-all ${
          open
            ? 'bg-white border-[#B90E2E] ring-2 ring-[#B90E2E]/15'
            : 'bg-white border-[#F3D5DB] hover:border-[#B90E2E]/50'
        } ${
          variant === 'header-mobile'
            ? 'w-full px-3.5 py-1.5'
            : 'w-44 lg:w-52 xl:w-60 px-3.5 py-1.5'
        }`}
      >
        <SearchIcon className="w-4 h-4 text-[#B90E2E] shrink-0" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(-1);
            if (!open) setOpen(true);
          }}
          onKeyDown={handleInputKeyDown}
          placeholder={ui.nav.searchPlaceholder}
          aria-label={copy.openLabel}
          title={copy.shortcutHint}
          className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-[#222222] placeholder:text-[#8C837D] focus:outline-none py-0.5"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setActiveIndex(-1);
              inputRef.current?.focus();
            }}
            aria-label={copy.clearLabel}
            className="p-0.5 text-[#8C837D] hover:text-[#B90E2E] cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          variant === 'header' && (
            <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-[#8C837D] bg-[#FAF6F0] border border-[#EFE9E0] rounded">
              /
            </kbd>
          )
        )}
        <button
          type="submit"
          aria-label={ui.nav.searchBtn}
          className="px-3 py-1 bg-[#B90E2E] text-white text-[11px] font-semibold rounded-full hover:bg-[#9A0A25] transition-colors shrink-0 cursor-pointer"
        >
          {ui.nav.searchBtn}
        </button>
      </form>

      {open && (
        <div
          id={variant === 'header-mobile' ? 'mobile-header-search-panel' : 'header-search-panel'}
          role="dialog"
          aria-label={copy.openLabel}
          className={`fixed inset-x-0 z-50 border-t border-b border-[#EFE9E0] bg-[#FAF6F0] shadow-xl ${
            variant === 'header-mobile' ? 'top-[122px] sm:top-[82px]' : 'top-[72px] sm:top-[82px]'
          }`}
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-4">
            {/* Category Scope Switcher & Close */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategorySlug('all');
                    setActiveIndex(-1);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer ${
                    selectedCategorySlug === 'all'
                      ? 'bg-[#B90E2E] text-white border-[#B90E2E]'
                      : 'bg-white text-[#5E5752] border-[#EFE9E0] hover:border-[#B90E2E] hover:text-[#B90E2E]'
                  }`}
                >
                  {copy.allCategories}
                </button>
                {localizedCategories.map(({ raw, localized }) => (
                  <button
                    key={raw.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategorySlug(raw.slug);
                      setActiveIndex(-1);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer ${
                      selectedCategorySlug === raw.slug
                        ? 'bg-[#B90E2E] text-white border-[#B90E2E]'
                        : 'bg-white text-[#5E5752] border-[#EFE9E0] hover:border-[#B90E2E] hover:text-[#B90E2E]'
                    }`}
                  >
                    {localized.name}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={copy.closeLabel}
                className="p-1.5 rounded-full bg-white border border-[#EFE9E0] text-[#5E5752] hover:text-[#B90E2E] shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Instant Search Results Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-1 max-h-[58vh] overflow-y-auto">
              {/* Left Column: Matching / Popular Categories */}
              <div className="md:col-span-4 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B90E2E]">
                  {normalizedQuery ? copy.matchingCategories : copy.popularCategories}
                </p>

                {matchingCategories.length === 0 ? (
                  <p className="text-xs text-[#5E5752] py-2">{copy.noResults}</p>
                ) : (
                  <div className="space-y-1.5">
                    {matchingCategories.map(({ raw, localized }) => {
                      const idx = normalizedQuery ? runningIndex++ : -1;
                      const isHighlighted = idx >= 0 && idx === activeIndex;
                      return (
                        <Link
                          key={raw.id}
                          to={`/category/${raw.slug}`}
                          onClick={() => setOpen(false)}
                          className={`flex items-center justify-between gap-3 p-2.5 rounded-2xl border transition-colors ${
                            isHighlighted
                              ? 'bg-[#FCEEEF] border-[#B90E2E]'
                              : 'bg-white border-[#EFE9E0] hover:border-[#B90E2E]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FolderOpen className="w-4 h-4 text-[#B90E2E] shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-[#222222] truncate">
                                {localized.name}
                              </p>
                              <p className="text-[11px] text-[#5E5752] tabular-nums">
                                {productCountForCategory(raw.id)} {copy.itemsSuffix}
                              </p>
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-[#8C837D] shrink-0" />
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right Column: Matching Products */}
              <div className="md:col-span-8 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#222222]">
                    {normalizedQuery ? copy.matchingProducts : copy.featuredProducts}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const clean = query.trim();
                      if (selectedCategorySlug !== 'all') {
                        navigateAndClose(
                          clean
                            ? `/category/${selectedCategorySlug}?search=${encodeURIComponent(clean)}`
                            : `/category/${selectedCategorySlug}`
                        );
                      } else {
                        navigateAndClose(clean ? `/shop?search=${encodeURIComponent(clean)}` : '/shop');
                      }
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#B90E2E] hover:underline cursor-pointer"
                  >
                    <span>{copy.viewAllPrefix}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {matchingProducts.length === 0 ? (
                  <div className="bg-white border border-[#EFE9E0] rounded-2xl p-6 text-center space-y-1">
                    <p className="text-sm font-medium text-[#222222]">{copy.noResults}</p>
                    <p className="text-xs text-[#5E5752]">{copy.tryOther}</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {matchingProducts.map(({ raw, localized, categoryLocalized }) => {
                      const idx = runningIndex++;
                      const isHighlighted = idx === activeIndex;
                      return (
                        <Link
                          key={raw.id}
                          to={`/product/${raw.slug}`}
                          onClick={() => setOpen(false)}
                          className={`flex items-center gap-3 p-2.5 rounded-2xl border transition-colors ${
                            isHighlighted
                              ? 'bg-[#FCEEEF] border-[#B90E2E]'
                              : 'bg-white border-[#EFE9E0] hover:border-[#B90E2E]'
                          }`}
                        >
                          <img
                            src={raw.images[0]}
                            alt={localized.name}
                            loading="lazy"
                            decoding="async"
                            className="w-12 h-12 rounded-xl object-cover bg-[#FAF6F0] shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium text-[#222222] truncate">
                              {localized.name}
                            </p>
                            <div className="flex items-center gap-1.5 text-[11px] text-[#5E5752] truncate mt-0.5">
                              <span className="truncate">{categoryLocalized}</span>
                              {localized.weight && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="truncate">{localized.weight}</span>
                                </>
                              )}
                              {(raw.videos?.length ?? 0) > 0 && (
                                <Film className="w-3 h-3 text-[#B90E2E] shrink-0" />
                              )}
                            </div>
                          </div>
                          <span className="text-xs font-bold text-[#B90E2E] tabular-nums shrink-0">
                            {formatINR(raw.sellingPrice)}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
