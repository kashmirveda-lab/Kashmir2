import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { api } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { ProductCard } from '../components/ProductCard';
import { ProductCompareBar, ProductCompareModal } from '../components/ProductCompareModal';
import { ShopSeoMeta } from '../components/SeoMetaManager';
import type { Product } from '../types';

export function ShopPage() {
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, notify } = useStore();
  const { lang, ui, tCategory } = useLanguage();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(slug || searchParams.get('category') || 'all');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '5000');
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');
  const [tag, setTag] = useState(searchParams.get('tag') || '');
  const [compareProducts, setCompareProducts] = useState<Product[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const searchString = searchParams.toString();

  const toggleCompareProduct = (product: Product) => {
    setCompareProducts((prev) => {
      if (prev.some((p) => p.id === product.id)) {
        return prev.filter((p) => p.id !== product.id);
      }
      if (prev.length >= 3) {
        notify(
          lang === 'hi'
            ? 'आप एक बार में अधिकतम 3 उत्पादों की तुलना कर सकते हैं।'
            : 'You can compare up to 3 products at a time.',
          'info'
        );
        return prev;
      }
      return [...prev, product];
    });
  };

  const removeCompareProduct = (productId: string) => {
    setCompareProducts((prev) => {
      const next = prev.filter((p) => p.id !== productId);
      if (next.length < 2) setCompareOpen(false);
      return next;
    });
  };

  useEffect(() => {
    const params = new URLSearchParams(searchString);
    const nextCat = slug || params.get('category') || 'all';
    const nextSearch = params.get('search') || '';
    const nextTag = params.get('tag') || '';
    setSelectedCategory((prev) => (prev === nextCat ? prev : nextCat));
    setSearch((prev) => (prev === nextSearch ? prev : nextSearch));
    setTag((prev) => (prev === nextTag ? prev : nextTag));
  }, [slug, searchString]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params: Record<string, string> = {};
    if (selectedCategory && selectedCategory !== 'all') params.category = selectedCategory;
    if (search.trim()) params.search = search.trim();
    if (maxPrice) params.maxPrice = maxPrice;
    if (sort) params.sort = sort;
    if (tag) params.tag = tag;

    api
      .getProducts(params)
      .then((res) => {
        if (active) setProducts(res.products);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCategory, search, maxPrice, sort, tag]);

  const localizedCategories = categories.map(tCategory);
  const activeCategoryObj = localizedCategories.find((c) => c.slug === selectedCategory);

  return (
    <div
      className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 ${
        compareProducts.length > 0 ? 'pb-32' : ''
      }`}
    >
      <ShopSeoMeta category={activeCategoryObj} products={products} />
      <div className="pb-8 mb-8 border-b border-[#DCE5E8]">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0F172A]">
          {ui.shop.kicker}
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#0F172A] mt-2">
          {activeCategoryObj ? activeCategoryObj.name : ui.shop.titleAll}
        </h1>
        <p className="text-sm sm:text-base text-[#475569] mt-2.5 max-w-2xl leading-relaxed">
          {activeCategoryObj ? activeCategoryObj.description : ui.shop.subtitleAll}
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-[#DCE5E8] rounded-xl p-4 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-xs">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={ui.shop.filterPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#F6F8F9] border border-[#DCE5E8] rounded-lg focus:outline-none focus:border-[#00796B]"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Category filter"
            className="px-3 py-2 text-sm bg-[#F6F8F9] border border-[#DCE5E8] rounded-lg focus:outline-none focus:border-[#00796B]"
          >
            <option value="all">{ui.shop.allCategories}</option>
            {localizedCategories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            aria-label="Collection filter"
            className="px-3 py-2 text-sm bg-[#F6F8F9] border border-[#DCE5E8] rounded-lg focus:outline-none focus:border-[#00796B]"
          >
            <option value="">{ui.shop.allCollections}</option>
            <option value="bestseller">{ui.shop.bestSellers}</option>
            <option value="featured">{ui.shop.featured}</option>
            <option value="new">{ui.shop.newArrivals}</option>
            <option value="offer">{ui.shop.specialOffers}</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-xs font-semibold text-[#475569]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#0F172A]" />
            <span>{ui.shop.upTo} ₹{Number(maxPrice).toLocaleString('en-IN')}</span>
            <input
              type="range"
              min={500}
              max={5000}
              step={250}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-24 accent-[#00796B]"
            />
          </label>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="px-3 py-2 text-sm bg-[#F6F8F9] border border-[#DCE5E8] rounded-lg focus:outline-none focus:border-[#00796B]"
          >
            <option value="featured">{ui.shop.sortFeatured}</option>
            <option value="price_asc">{ui.shop.sortPriceAsc}</option>
            <option value="price_desc">{ui.shop.sortPriceDesc}</option>
            <option value="rating">{ui.shop.sortRating}</option>
            <option value="newest">{ui.shop.sortNewest}</option>
          </select>
        </div>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-96 bg-[#EEF4F3] rounded-xl animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white border border-[#DCE5E8] rounded-xl p-12 text-center">
          <p className="font-display text-2xl font-bold text-[#0F172A]">{ui.shop.noResults}</p>
          <p className="text-sm text-[#475569] mt-1">{ui.shop.noResultsHint}</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedCategory('all');
              setMaxPrice('5000');
              setTag('');
              setSearchParams({});
            }}
            className="mt-5 px-5 py-2.5 bg-[#00796B] hover:bg-[#005B4F] text-white text-xs font-semibold rounded-lg cursor-pointer transition-colors"
          >
            {ui.shop.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              compareSelected={compareProducts.some((p) => p.id === product.id)}
              onToggleCompare={toggleCompareProduct}
            />
          ))}
        </div>
      )}

      <ProductCompareBar
        products={compareProducts}
        onRemove={removeCompareProduct}
        onClear={() => {
          setCompareProducts([]);
          setCompareOpen(false);
        }}
        onCompare={() => setCompareOpen(true)}
      />

      {compareOpen && (
        <ProductCompareModal
          products={compareProducts}
          onClose={() => setCompareOpen(false)}
          onRemove={removeCompareProduct}
        />
      )}
    </div>
  );
}
