import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { api } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { useLanguage } from '../context/LanguageContext';
import { ProductCard } from '../components/ProductCard';
import { ChinarGlyph, SozniPaisleyDivider } from '../components/KashmirMotifs';
import type { Product } from '../types';

export function ShopPage() {
  const { slug } = useParams<{ slug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useStore();
  const { ui, tCategory } = useLanguage();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(slug || searchParams.get('category') || 'all');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '5000');
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');
  const [tag, setTag] = useState(searchParams.get('tag') || '');

  const searchString = searchParams.toString();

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="pb-6 mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A8253A] flex items-center gap-1.5">
          <ChinarGlyph className="w-3.5 h-3.5 text-[#A8253A]" />
          <span>{ui.shop.kicker}</span>
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#0F1F28] mt-1">
          {activeCategoryObj ? activeCategoryObj.name : ui.shop.titleAll}
        </h1>
        <p className="text-sm sm:text-base text-[#3E5360] mt-2 max-w-2xl">
          {activeCategoryObj ? activeCategoryObj.description : ui.shop.subtitleAll}
        </p>
        <SozniPaisleyDivider className="mt-6" />
      </div>

      {/* Filters Toolbar */}
      <div className="bg-[#FFFFFF] border border-[#D2DEE6] rounded-xl p-4 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-xs">
            <Search className="w-4 h-4 text-[#647987] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={ui.shop.filterPlaceholder}
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg focus:outline-none focus:border-[#0D3B49]"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Category filter"
            className="px-3 py-2 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg focus:outline-none focus:border-[#0D3B49]"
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
            className="px-3 py-2 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg focus:outline-none focus:border-[#0D3B49]"
          >
            <option value="">{ui.shop.allCollections}</option>
            <option value="bestseller">{ui.shop.bestSellers}</option>
            <option value="featured">{ui.shop.featured}</option>
            <option value="new">{ui.shop.newArrivals}</option>
            <option value="offer">{ui.shop.specialOffers}</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-xs font-medium text-[#3E5360]">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{ui.shop.upTo} ₹{Number(maxPrice).toLocaleString('en-IN')}</span>
            <input
              type="range"
              min={500}
              max={5000}
              step={250}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-24 accent-[#0D3B49]"
            />
          </label>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="px-3 py-2 text-sm bg-[#F6F9FB] border border-[#D2DEE6] rounded-lg focus:outline-none focus:border-[#0D3B49]"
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-96 bg-[#D2DEE6] rounded-xl animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#D2DEE6] rounded-xl p-12 text-center">
          <p className="font-display text-2xl text-[#0F1F28]">{ui.shop.noResults}</p>
          <p className="text-sm text-[#3E5360] mt-1">{ui.shop.noResultsHint}</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedCategory('all');
              setMaxPrice('5000');
              setTag('');
              setSearchParams({});
            }}
            className="mt-4 px-5 py-2.5 bg-[#0D3B49] text-white text-xs font-semibold rounded-lg cursor-pointer"
          >
            {ui.shop.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
