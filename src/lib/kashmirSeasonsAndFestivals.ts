import {
  KASHMIR_MONTHLY_SEASONS,
  getActiveFestivalCampaign,
  getAllFestivalsForYear,
  getCurrentKashmirSeason,
  getKashmirSeasonForMonth,
  getSeasonalContextSnapshot,
  resolveAutoFestivalCoupon,
  toLocalDateString,
  type ActiveFestivalCampaign,
  type AutoFestivalCouponResolution,
  type IndiaFestivalInstance,
  type KashmirMonthlySeason,
  type KashmirWeatherType,
  type SeasonalContextSnapshot,
} from '../../server/kashmirSeasons.js';
import type { Product } from '../types';

export {
  KASHMIR_MONTHLY_SEASONS,
  getActiveFestivalCampaign,
  getAllFestivalsForYear,
  getCurrentKashmirSeason,
  getKashmirSeasonForMonth,
  getSeasonalContextSnapshot,
  resolveAutoFestivalCoupon,
  toLocalDateString,
};

export type {
  ActiveFestivalCampaign,
  AutoFestivalCouponResolution,
  IndiaFestivalInstance,
  KashmirMonthlySeason,
  KashmirWeatherType,
  SeasonalContextSnapshot,
};

/**
 * Dynamically ranks and selects products matching a specific Kashmir month's weather & harvest.
 */
export function matchSeasonalProducts(
  products: Product[],
  season: KashmirMonthlySeason,
  limit = 4
): Product[] {
  if (!products.length) return [];

  const categoryPriority = season.recommendedCategories || [];
  const keywordPriority = season.recommendedKeywords || [];

  const scored = products
    .filter((p) => p.isActive !== false)
    .map((product) => {
      let score = 0;
      const catSlug = (product.categorySlug || '').toLowerCase();
      const catIdx = categoryPriority.indexOf(catSlug);
      if (catIdx >= 0) {
        score += 40 - catIdx * 8;
      }

      const haystack = `${product.name} ${product.shortDescription} ${product.categoryName || ''}`.toLowerCase();
      keywordPriority.forEach((kw, idx) => {
        if (haystack.includes(kw.toLowerCase())) {
          score += 18 - idx * 3;
        }
      });

      if (product.isBestSeller) score += 4;
      if (product.isFeatured) score += 2;

      return { product, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map((entry) => entry.product);
}
