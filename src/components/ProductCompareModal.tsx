import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Scale, ShoppingCart, Star, Trash2, X } from 'lucide-react';
import { formatINR } from '../lib/api';
import { useLanguage } from '../context/LanguageContext';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types';

export function ProductCompareBar({
  products,
  onRemove,
  onClear,
  onCompare,
}: {
  products: Product[];
  onRemove: (productId: string) => void;
  onClear: () => void;
  onCompare: () => void;
}) {
  const { lang, tProduct } = useLanguage();

  if (products.length === 0) return null;

  const emptySlots = Math.max(0, 3 - products.length);
  const canCompare = products.length >= 2;

  return (
    <div
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-5xl bg-white/95 backdrop-blur-md border-2 border-[#B90E2E]/40 rounded-2xl shadow-[0_18px_40px_-14px_rgba(22,60,37,0.28)] px-4 py-3 sm:px-5 sm:py-3.5"
      role="region"
      aria-label={lang === 'hi' ? 'उत्पाद तुलना पट्टी' : 'Product comparison tray'}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1">
          {products.map((prod) => {
            const loc = tProduct(prod);
            const price = prod.variants[0]?.sellingPrice ?? prod.sellingPrice;
            return (
              <div
                key={prod.id}
                className="flex items-center gap-2.5 bg-[#FAF6F0] border border-[#EFE9E0] rounded-xl p-2 pr-2.5"
              >
                <img
                  src={prod.images[0]}
                  alt={loc.name}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-lg object-cover bg-white shrink-0 border border-[#EFE9E0]"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#222222] truncate">{loc.name}</p>
                  <p className="text-[11px] font-bold text-[#B90E2E] tabular-nums">
                    {formatINR(price)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(prod.id)}
                  aria-label={`Remove ${loc.name} from compare`}
                  className="w-6 h-6 rounded-full hover:bg-[#EFE9E0]/70 flex items-center justify-center text-[#5E5752] hover:text-[#222222] shrink-0 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}

          {Array.from({ length: emptySlots }).map((_, idx) => (
            <div
              key={`empty-${idx}`}
              className="hidden sm:flex items-center justify-center border border-dashed border-[#EFE9E0] rounded-xl px-3 py-2 text-[11px] text-[#5E5752] bg-[#FAF6F0]"
            >
              {lang === 'hi' ? 'तुलना के लिए उत्पाद चुनें' : 'Select another product'}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-2.5 shrink-0 border-t lg:border-t-0 pt-2.5 lg:pt-0 border-[#FCEEEF]">
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#FCEEEF] text-[#8E0921] tabular-nums">
            {products.length} / 3
          </span>

          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-[#EFE9E0] text-xs font-medium text-[#5E5752] hover:text-red-700 hover:border-red-200 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {lang === 'hi' ? 'साफ़ करें' : 'Clear'}
          </button>

          <button
            type="button"
            disabled={!canCompare}
            onClick={onCompare}
            title={
              canCompare
                ? undefined
                : lang === 'hi'
                ? 'तुलना करने के लिए कम से कम 2 उत्पाद चुनें'
                : 'Select at least 2 products to compare'
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#B90E2E] hover:bg-[#8E0921] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer disabled:cursor-not-allowed transition-colors"
          >
            <Scale className="w-3.5 h-3.5" />
            <span>
              {canCompare
                ? lang === 'hi'
                  ? 'तुलना देखें'
                  : 'Compare Side-by-Side'
                : lang === 'hi'
                ? '1 और चुनें'
                : 'Select 1 More'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface ComparisonRowData {
  id: string;
  label: string;
  values: Array<{
    display: string;
    isBest?: boolean;
    subtext?: string;
    bullets?: string[];
  }>;
  compareValues: string[];
}

export function ProductCompareModal({
  products,
  onClose,
  onRemove,
}: {
  products: Product[];
  onClose: () => void;
  onRemove: (productId: string) => void;
}) {
  const { lang, tProduct } = useLanguage();
  const { addToCart } = useStore();
  const [differencesOnly, setDifferencesOnly] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const localizedProducts = useMemo(() => products.map((p) => ({ raw: p, loc: tProduct(p) })), [products, tProduct]);

  const minPrice = useMemo(
    () =>
      Math.min(
        ...products.map((p) => p.variants[0]?.sellingPrice ?? p.sellingPrice)
      ),
    [products]
  );

  const maxRating = useMemo(
    () => Math.max(...products.map((p) => p.ratingAvg)),
    [products]
  );

  const rows: ComparisonRowData[] = useMemo(() => {
    const list: ComparisonRowData[] = [];

    // 1. Price, MRP & Savings
    list.push({
      id: 'price',
      label: lang === 'hi' ? 'कीमत और बचत' : 'Price & Savings',
      values: localizedProducts.map(({ raw }) => {
        const price = raw.variants[0]?.sellingPrice ?? raw.sellingPrice;
        const mrp = raw.variants[0]?.mrp ?? raw.mrp;
        const pct = mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;
        return {
          display: formatINR(price),
          subtext: pct > 0 ? `MRP ${formatINR(mrp)} · ${pct}% OFF` : `MRP ${formatINR(mrp)}`,
          isBest: products.length > 1 && price === minPrice,
        };
      }),
      compareValues: localizedProducts.map(({ raw }) =>
        String(raw.variants[0]?.sellingPrice ?? raw.sellingPrice)
      ),
    });

    // 2. Rating & Reviews
    list.push({
      id: 'rating',
      label: lang === 'hi' ? 'ग्राहक रेटिंग' : 'Customer Rating',
      values: localizedProducts.map(({ raw }) => ({
        display: `${raw.ratingAvg.toFixed(1)} ★`,
        subtext:
          lang === 'hi'
            ? `${raw.reviewCount} सत्यापित समीक्षाएं`
            : `${raw.reviewCount} verified reviews`,
        isBest: products.length > 1 && raw.ratingAvg === maxRating,
      })),
      compareValues: localizedProducts.map(({ raw }) => raw.ratingAvg.toFixed(1)),
    });

    // 3. Weight & Pack Sizes
    list.push({
      id: 'weight',
      label: lang === 'hi' ? 'वज़न और पैक विकल्प' : 'Weight & Pack Sizes',
      values: localizedProducts.map(({ raw, loc }) => {
        const variantLabels =
          raw.variants?.length > 0 ? raw.variants.map((v) => v.label).join(', ') : loc.weight;
        return {
          display: loc.weight || '—',
          subtext: variantLabels && variantLabels !== loc.weight ? variantLabels : undefined,
        };
      }),
      compareValues: localizedProducts.map(
        ({ raw, loc }) =>
          `${loc.weight}|${(raw.variants || []).map((v) => v.label).join(',')}`
      ),
    });

    // 4. Stock Availability
    list.push({
      id: 'stock',
      label: lang === 'hi' ? 'स्टॉक उपलब्धता' : 'Availability',
      values: localizedProducts.map(({ raw }) => {
        if (raw.stockQuantity <= 0) {
          return { display: lang === 'hi' ? 'स्टॉक समाप्त' : 'Out of Stock' };
        }
        if (raw.stockQuantity <= raw.lowStockThreshold) {
          return {
            display: lang === 'hi' ? 'सीमित स्टॉक' : 'Low Stock',
            subtext: `${raw.stockQuantity} left`,
          };
        }
        return {
          display: lang === 'hi' ? 'उपलब्ध (In Stock)' : 'In Stock',
          subtext: lang === 'hi' ? 'तुरंत डिस्पैच के लिए तैयार' : 'Ready to dispatch from Pampore',
          isBest: true,
        };
      }),
      compareValues: localizedProducts.map(({ raw }) =>
        raw.stockQuantity <= 0 ? 'out' : raw.stockQuantity <= raw.lowStockThreshold ? 'low' : 'in'
      ),
    });

    // 5. Key Benefits
    list.push({
      id: 'benefits',
      label: lang === 'hi' ? 'मुख्य लाभ' : 'Key Benefits',
      values: localizedProducts.map(({ loc }) => ({
        display: loc.benefits && loc.benefits.length > 0 ? '' : '—',
        bullets: loc.benefits && loc.benefits.length > 0 ? loc.benefits : undefined,
      })),
      compareValues: localizedProducts.map(({ loc }) => (loc.benefits || []).join('|')),
    });

    // 6. Key Ingredients
    list.push({
      id: 'ingredients',
      label: lang === 'hi' ? 'मुख्य सामग्री' : 'Key Ingredients',
      values: localizedProducts.map(({ loc }) => ({
        display: loc.ingredients || '—',
      })),
      compareValues: localizedProducts.map(({ loc }) => loc.ingredients || ''),
    });

    // 7. Usage Instructions
    list.push({
      id: 'usage',
      label: lang === 'hi' ? 'सेवन / उपयोग विधि' : 'Usage Instructions',
      values: localizedProducts.map(({ loc }) => ({
        display: loc.usageInstructions || '—',
      })),
      compareValues: localizedProducts.map(({ loc }) => loc.usageInstructions || ''),
    });

    // 8. Dynamic Specifications keys merged cleanly
    const specKeys: string[] = [];
    localizedProducts.forEach(({ loc }) => {
      (loc.specifications || []).forEach((sp) => {
        if (sp.key && !specKeys.includes(sp.key)) specKeys.push(sp.key);
      });
    });

    specKeys.forEach((specKey) => {
      const vals = localizedProducts.map(({ loc }) => {
        const match = (loc.specifications || []).find((s) => s.key === specKey);
        return match?.value || '—';
      });
      list.push({
        id: `spec_${specKey}`,
        label: specKey,
        values: vals.map((v) => ({ display: v })),
        compareValues: vals,
      });
    });

    return list;
  }, [localizedProducts, lang, minPrice, maxRating, products.length]);

  const visibleRows = useMemo(() => {
    if (!differencesOnly) return rows;
    return rows.filter((r) => new Set(r.compareValues).size > 1);
  }, [rows, differencesOnly]);

  if (products.length < 2) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#8E0921]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'hi' ? 'उत्पाद तुलना तालिका' : 'Product Side-by-Side Comparison'}
    >
      <div className="bg-[#FFFFFF] border border-[#EFE9E0] rounded-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Top Header */}
        <div className="px-5 py-4 bg-[#FAF6F0] border-b border-[#EFE9E0] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#B90E2E] text-white flex items-center justify-center shrink-0">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#222222]">
                {lang === 'hi'
                  ? `उत्पाद तुलना (${products.length})`
                  : `Side-by-Side Formulation Comparison (${products.length})`}
              </h2>
              <p className="text-xs text-[#5E5752]">
                {lang === 'hi'
                  ? 'शुद्धता, वज़न, सामग्री और कीमत की तुलना करें'
                  : 'Compare potency, ingredients, pack variants, ratings, and value'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#EFE9E0] text-xs font-semibold text-[#222222] cursor-pointer">
              <input
                type="checkbox"
                checked={differencesOnly}
                onChange={(e) => setDifferencesOnly(e.target.checked)}
                className="accent-[#B90E2E]"
              />
              <span>
                {lang === 'hi' ? 'केवल अंतर दिखाएं' : 'Highlight Differences Only'}
              </span>
            </label>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close comparison modal"
              className="w-9 h-9 rounded-full border border-[#EFE9E0] bg-white hover:bg-[#FCEEEF] flex items-center justify-center text-[#222222] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="flex-1 overflow-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="bg-white border-b border-[#EFE9E0] align-top">
                <th className="w-44 sm:w-52 p-4 sm:p-5 bg-[#FAF6F0] border-r border-[#EFE9E0] text-xs font-semibold uppercase tracking-wider text-[#5E5752]">
                  {lang === 'hi' ? 'मुख्य विशेषताएं' : 'Formulation Specs'}
                </th>
                {localizedProducts.map(({ raw, loc }) => {
                  const defaultVariant = raw.variants[0];
                  const outOfStock = raw.stockQuantity <= 0;
                  return (
                    <th
                      key={raw.id}
                      className="p-4 sm:p-5 border-r last:border-r-0 border-[#EFE9E0] min-w-[200px] font-normal"
                    >
                      <div className="space-y-3">
                        <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#FAF6F0] border border-[#EFE9E0]">
                          <Link to={`/product/${raw.slug}`} onClick={onClose}>
                            <img
                              src={raw.images[0]}
                              alt={loc.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </Link>
                          <button
                            type="button"
                            onClick={() => onRemove(raw.id)}
                            aria-label={`Remove ${loc.name}`}
                            className="absolute top-2 right-2 w-7 h-7 rounded-full bg-white/95 border border-[#EFE9E0] flex items-center justify-center text-[#5E5752] hover:text-red-700 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B90E2E]">
                            {loc.categoryName || 'Kashmir Ayurveda'}
                          </p>
                          <Link
                            to={`/product/${raw.slug}`}
                            onClick={onClose}
                            className="font-display text-base font-bold text-[#222222] hover:text-[#B90E2E] line-clamp-2 mt-0.5 block"
                          >
                            {loc.name}
                          </Link>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            disabled={outOfStock}
                            onClick={() => addToCart(raw, defaultVariant?.label, 1, false)}
                            className="flex-1 py-2 px-3 rounded-full bg-[#B90E2E] hover:bg-[#8E0921] disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            {outOfStock
                              ? lang === 'hi'
                                ? 'स्टॉक समाप्त'
                                : 'Sold Out'
                              : lang === 'hi'
                              ? 'कार्ट में जोड़ें'
                              : 'Add to Cart'}
                          </button>
                          <Link
                            to={`/product/${raw.slug}`}
                            onClick={onClose}
                            aria-label={`View details for ${loc.name}`}
                            className="p-2 rounded-full border border-[#EFE9E0] hover:border-[#B90E2E] text-[#222222] hover:text-[#B90E2E]"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#EFE9E0] text-xs">
              {visibleRows.map((row, idx) => (
                <tr key={row.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#FAF6F0]/70'}>
                  <td className="p-4 bg-[#FAF6F0] border-r border-[#EFE9E0] font-semibold text-[#222222] align-top">
                    {row.label}
                  </td>
                  {row.values.map((cell, cIdx) => (
                    <td
                      key={`${row.id}-${cIdx}`}
                      className="p-4 border-r last:border-r-0 border-[#EFE9E0] align-top text-[#5E5752] leading-relaxed"
                    >
                      {cell.bullets ? (
                        <ul className="space-y-1.5">
                          {cell.bullets.map((b, bIdx) => (
                            <li key={bIdx} className="flex items-start gap-1.5">
                              <Check className="w-3.5 h-3.5 text-[#B90E2E] shrink-0 mt-0.5" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="space-y-1">
                          <span
                            className={`inline-flex items-center gap-1.5 font-semibold tabular-nums ${
                              cell.isBest ? 'text-[#B90E2E]' : 'text-[#222222]'
                            }`}
                          >
                            {row.id === 'rating' && (
                              <Star className="w-3.5 h-3.5 fill-[#E3A41B] text-[#E3A41B]" />
                            )}
                            {cell.display}
                            {cell.isBest && row.id === 'price' && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FCEEEF] text-[#8E0921] border border-[#F3D5DB]">
                                {lang === 'hi' ? 'सर्वोत्तम कीमत' : 'Best Value'}
                              </span>
                            )}
                            {cell.isBest && row.id === 'rating' && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FCEEEF] text-[#8E0921] border border-[#F3D5DB]">
                                {lang === 'hi' ? 'शीर्ष रेटेड' : 'Top Rated'}
                              </span>
                            )}
                          </span>
                          {cell.subtext && (
                            <p className="text-[11px] text-[#5E5752] tabular-nums">{cell.subtext}</p>
                          )}
                        </div>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
