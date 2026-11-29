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

  const matchingCategories = useMemo(() => {
    if (!normalizedQuery) {
      return localizedCategories.slice(0, 6);
    }
    return localizedCategories
      .filter(({ raw, localized }) => {
        const haystack = [raw.name, raw.description, localized.name, localized.description]
          .join(' ')
          .toLowerCase();
        return haystack.includes(normalizedQuery);
      })
      .slice(0, 4);
  }, [localizedCategories, normalizedQuery]);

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
          raw.ingredients,
          raw.sku,
          raw.categoryName || '',
          localized.name,
          localized.shortDescription,
          localized.ingredients,
          categoryLocalized,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(normalizedQuery);
      })
      .slice(0, 6);
  }, [localizedProducts, selectedCategorySlug, normalizedQuery]);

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
          tryOther: 'केसर, शिलाजीत, सी बकथॉर्न या शहद खोजने का प्रयास करें।',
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
          tryOther: 'Try searching for Saffron, Shilajit, Sea Buckthorn, or Honey.',
          viewAllPrefix: 'View all results in Shop',
          clearLabel: 'Clear search',
          closeLabel: 'Close search',
          shortcutHint: 'Press / to search',
        };

  if (variant === 'mobile') {
    return (
      <div className="space-y-3 pb-3 border-b border-[#EBF1F5]">
        <form onSubmit={handleSubmit} className="relative flex items-center gap-2">
          <SearchIcon className="w-4 h-4 text-[#647987] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(-1);
            }}
            placeholder={ui.nav.searchPlaceholder}
            aria-label={copy.openLabel}
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg text-[#0F1F28] placeholder:text-[#647987] focus:outline-none focus:border-[#0D3B49]"
          />
          <button
            type="submit"
            className="px-3.5 py-2 bg-[#0D3B49] text-[#F6F9FB] text-xs font-semibold rounded-lg shrink-0 cursor-pointer"
          >
            {ui.nav.searchBtn}
          </button>
        </form>

        {normalizedQuery && (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {matchingCategories.length > 0 && (
              <div className="space-y-1">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#647987] px-1">
                  {copy.matchingCategories}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {matchingCategories.map(({ raw, localized }) => (
                    <Link
                      key={raw.id}
                      to={`/category/${raw.slug}`}
                      onClick={() => onNavigate?.()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#F6F9FB] border border-[#D2DEE6] rounded-md text-xs font-medium text-[#0D3B49]"
                    >
                      <FolderOpen className="w-3 h-3 text-[#C97A16]" />
                      <span>{localized.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {matchingProducts.length > 0 ? (
              <div className="space-y-1">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#647987] px-1">
                  {copy.matchingProducts}
                </p>
                {matchingProducts.map(({ raw, localized }) => (
                  <Link
                    key={raw.id}
                    to={`/product/${raw.slug}`}
                    onClick={() => onNavigate?.()}
                    className="flex items-center justify-between gap-3 p-2 rounded-lg hover:bg-[#F6F9FB] border border-transparent hover:border-[#D2DEE6]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={raw.images[0]}
                        alt={localized.name}
                        className="w-9 h-9 rounded-md object-cover bg-[#EBF1F5] shrink-0"
                      />
                      <span className="text-xs font-semibold text-[#0F1F28] truncate">
                        {localized.name}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-[#0D3B49] tabular-nums shrink-0">
                      {formatINR(raw.sellingPrice)}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              matchingCategories.length === 0 && (
                <p className="text-xs text-[#647987] px-1 py-2">{copy.noResults}</p>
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
        className={`flex items-center gap-2 bg-white border rounded-xl transition-all ${
          open
            ? 'border-[#0D3B49] ring-2 ring-[#0D3B49]/15'
            : 'border-[#D2DEE6] hover:border-[#0D3B49]/60'
        } ${
          variant === 'header-mobile'
            ? 'w-full px-3 py-1.5'
            : 'w-48 lg:w-56 xl:w-64 px-3 py-1.5 shadow-xs'
        }`}
      >
        <SearchIcon className="w-4 h-4 text-[#0D3B49] shrink-0" />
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
          className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-[#0F1F28] placeholder:text-[#647987] focus:outline-none py-0.5"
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
            className="p-0.5 text-[#647987] hover:text-[#0F1F28] cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          variant === 'header' && (
            <kbd className="hidden xl:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-[#647987] bg-[#F6F9FB] border border-[#D2DEE6] rounded">
              /
            </kbd>
          )
        )}
        <button
          type="submit"
          aria-label={ui.nav.searchBtn}
          className="px-2.5 py-1 bg-[#0D3B49] text-[#F6F9FB] text-[11px] font-semibold rounded-lg hover:bg-[#155464] transition-colors shrink-0 cursor-pointer"
        >
          {ui.nav.searchBtn}
        </button>
      </form>

      {open && (
        <div
          id={variant === 'header-mobile' ? 'mobile-header-search-panel' : 'header-search-panel'}
          role="dialog"
          aria-label={copy.openLabel}
          className={`fixed inset-x-0 z-50 border-t border-b border-[#D2DEE6] bg-[#F6F9FB] shadow-xl ${
            variant === 'header-mobile' ? 'top-[126px] sm:top-[138px]' : 'top-[72px] sm:top-[84px]'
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
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                    selectedCategorySlug === 'all'
                      ? 'bg-[#0D3B49] text-[#F6F9FB] border-[#0D3B49]'
                      : 'bg-white text-[#3E5360] border-[#D2DEE6] hover:border-[#0D3B49] hover:text-[#0F1F28]'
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
                    className={`px-3 py-1.5 rounded-md text-xs font-medium border whitespace-nowrap transition-colors cursor-pointer ${
                      selectedCategorySlug === raw.slug
                        ? 'bg-[#0D3B49] text-[#F6F9FB] border-[#0D3B49]'
                        : 'bg-white text-[#3E5360] border-[#D2DEE6] hover:border-[#0D3B49] hover:text-[#0F1F28]'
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
                className="p-1.5 rounded-lg bg-white border border-[#D2DEE6] text-[#3E5360] hover:text-[#0F1F28] shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Instant Search Results Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-1 max-h-[58vh] overflow-y-auto">
              {/* Left Column: Matching / Popular Categories */}
              <div className="md:col-span-4 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C97A16]">
                  {normalizedQuery ? copy.matchingCategories : copy.popularCategories}
                </p>

                {matchingCategories.length === 0 ? (
                  <p className="text-xs text-[#647987] py-2">{copy.noResults}</p>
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
                          className={`flex items-center justify-between gap-3 p-2.5 rounded-lg border transition-colors ${
                            isHighlighted
                              ? 'bg-[#EBF1F5] border-[#0D3B49]'
                              : 'bg-white border-[#D2DEE6] hover:border-[#0D3B49]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FolderOpen className="w-4 h-4 text-[#C97A16] shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#0F1F28] truncate">
                                {localized.name}
                              </p>
                              <p className="text-[11px] text-[#647987] tabular-nums">
                                {productCountForCategory(raw.id)} {copy.itemsSuffix}
                              </p>
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-[#647987] shrink-0" />
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right Column: Matching Products */}
              <div className="md:col-span-8 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E5263]">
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
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D3B49] hover:underline cursor-pointer"
                  >
                    <span>{copy.viewAllPrefix}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {matchingProducts.length === 0 ? (
                  <div className="bg-white border border-[#D2DEE6] rounded-xl p-6 text-center space-y-1">
                    <p className="text-sm font-semibold text-[#0F1F28]">{copy.noResults}</p>
                    <p className="text-xs text-[#647987]">{copy.tryOther}</p>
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
                          className={`flex items-center gap-3 p-2.5 rounded-lg border transition-colors ${
                            isHighlighted
                              ? 'bg-[#EBF1F5] border-[#0D3B49]'
                              : 'bg-white border-[#D2DEE6] hover:border-[#0D3B49]'
                          }`}
                        >
                          <img
                            src={raw.images[0]}
                            alt={localized.name}
                            className="w-12 h-12 rounded-md object-cover bg-[#EBF1F5] shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-[#0F1F28] truncate">
                              {localized.name}
                            </p>
                            <div className="flex items-center gap-1.5 text-[11px] text-[#647987] truncate mt-0.5">
                              <span className="truncate">{categoryLocalized}</span>
                              {localized.weight && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="truncate">{localized.weight}</span>
                                </>
                              )}
                              {(raw.videos?.length ?? 0) > 0 && (
                                <Film className="w-3 h-3 text-[#C97A16] shrink-0" />
                              )}
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-[#0D3B49] tabular-nums shrink-0">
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
