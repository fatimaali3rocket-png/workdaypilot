import type { CountryCode } from "@/types/calculator";
import type { PublicHoliday } from "@/types/holidays";

/**
 * Isolated public holiday lookup layer for MVP 1.0.
 *
 * Intentionally returns an empty list because MVP 1.0 does not ship unverified
 * or partial public holiday datasets. Future verified national, federal, state,
 * provincial, and regional datasets will plug in here without changing calculator UI.
 */
export function getVerifiedHolidaysForRange(
  _countryCode: CountryCode | undefined,
  _regionCode: string | undefined,
  _startDate: string,
  _endDate: string
): PublicHoliday[] {
  return [];
}

export function isHolidaySupportEnabled(): boolean {
  return false;
}
