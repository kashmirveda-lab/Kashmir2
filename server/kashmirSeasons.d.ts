import type { Coupon } from '../types';

export type KashmirWeatherType =
  | 'snow'
  | 'frost'
  | 'blossom'
  | 'meadow'
  | 'monsoon'
  | 'harvest';

export interface KashmirMonthlySeason {
  monthIndex: number;
  shortLabel: string;
  shortLabelHi: string;
  monthName: string;
  monthNameHi: string;
  seasonName: string;
  seasonNameHi: string;
  weatherBadge: string;
  weatherBadgeHi: string;
  weatherType: KashmirWeatherType;
  temperatureC: string;
  precipitationNote: string;
  precipitationNoteHi: string;
  whatHappensInKashmir: string;
  whatHappensInKashmirHi: string;
  ayurvedicRitualTip: string;
  ayurvedicRitualTipHi: string;
  recommendedCategories: string[];
  recommendedKeywords: string[];
}

export interface IndiaFestivalInstance {
  id: string;
  year: number;
  date: string;
  nameEn: string;
  nameHi: string;
  code: string;
  discountPercent: number;
  maxDiscount: number;
  minOrderAmount: number;
  greetingEn: string;
  greetingHi: string;
  daysUntil?: number;
}

export interface ActiveFestivalCampaign {
  status: 'today' | 'ongoing' | 'upcoming' | 'preview';
  isExactToday: boolean;
  festival: IndiaFestivalInstance & { daysUntil: number };
}

export interface AutoFestivalCouponResolution {
  found: boolean;
  valid: boolean;
  error?: string;
  discountAmount?: number;
  festival?: IndiaFestivalInstance | null;
  coupon?: Coupon;
}

export interface SeasonalContextSnapshot {
  dateYmd: string;
  monthIndex: number;
  kashmirSeason: KashmirMonthlySeason;
  allMonths: KashmirMonthlySeason[];
  festivalCampaign: ActiveFestivalCampaign | null;
  yearFestivals: IndiaFestivalInstance[];
}

export declare const KASHMIR_MONTHLY_SEASONS: KashmirMonthlySeason[];
export declare function toLocalDateString(date?: Date): string;
export declare function getKashmirSeasonForMonth(monthIndex: number): KashmirMonthlySeason;
export declare function getCurrentKashmirSeason(date?: Date): KashmirMonthlySeason;
export declare function getAllFestivalsForYear(year: number): IndiaFestivalInstance[];
export declare function getActiveFestivalCampaign(date?: Date): ActiveFestivalCampaign | null;
export declare function resolveAutoFestivalCoupon(
  rawCode: string,
  subtotal?: number,
  date?: Date
): AutoFestivalCouponResolution | null;
export declare function getSeasonalContextSnapshot(date?: Date): SeasonalContextSnapshot;
