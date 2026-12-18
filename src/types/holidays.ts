import type { CountryCode } from "./calculator";

export type HolidaySupportStatus = "unavailable" | "planned";

export type HolidayScope = "federal" | "national" | "state" | "province" | "territory" | "regional";

export type LiveHolidayCountryCode = "us" | "uk" | "ca" | "au";

export type HolidayDataSourceId = "nager" | "gov-uk" | "canada-holidays";

export interface PublicHoliday {
  date: string; // YYYY-MM-DD
  name: string;
  scope: HolidayScope;
  regionCode?: string;
  observedDate?: string;
  verified: boolean;
}

export interface RegionOption {
  code: string;
  name: string;
  note: string;
}

export interface CountryHolidayProfile {
  countryCode: CountryCode;
  name: string;
  shortLabel: string;
  holidaySupportStatus: HolidaySupportStatus;
  scopeDescription: string;
  disclaimer: string;
  regions: RegionOption[];
}

export interface HolidaySubdivisionOption {
  code: string; // App region code (e.g. "federal", "US-CA", "eng-wales", "ON", "AU-NSW")
  name: string;
  isNationalOnly?: boolean;
  apiSubdivisionCodes?: string[]; // Matching codes in upstream APIs
}

export interface LiveHolidayCountryConfig {
  countryCode: LiveHolidayCountryCode;
  apiCountryCode: "US" | "GB" | "CA" | "AU";
  name: string;
  shortLabel: string;
  subdivisionLabel: string;
  primarySourceLabel: string;
  subdivisions: HolidaySubdivisionOption[];
}

export interface NormalizedHoliday {
  date: string; // YYYY-MM-DD effective calendar date
  actualDate?: string; // Original holiday date if observed/substitute differs
  name: string;
  countryCode: LiveHolidayCountryCode;
  isNational: boolean;
  subdivisionCodes: string[];
  holidayTypes: string[];
  source: HolidayDataSourceId;
  notes?: string;
}

export interface CustomHolidayItem {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
}

export interface HolidayFetchMetadata {
  sourcesUsed: HolidayDataSourceId[];
  sourceLabel: string;
  fetchedAtISO: string;
  upstreamLastModified?: string;
  cached: boolean;
  yearsFetched: number[];
  fallbackNote?: string;
}

export type HolidayFetchErrorCode =
  | "UNSUPPORTED_YEAR"
  | "RANGE_TOO_LARGE"
  | "API_ERROR"
  | "EMPTY_UNEXPECTED"
  | "INVALID_RANGE";

export type HolidayLookupOutcome =
  | {
      ok: true;
      holidays: NormalizedHoliday[];
      metadata: HolidayFetchMetadata;
    }
  | {
      ok: false;
      errorCode: HolidayFetchErrorCode;
      message: string;
      unavailableYears?: number[];
    };

export interface EvaluatedHolidayItem {
  date: string;
  actualDate?: string;
  name: string;
  kind: "public" | "custom";
  source?: HolidayDataSourceId;
  notes?: string;
  status:
    | "excluded"
    | "on-weekend"
    | "matches-public-holiday";
}
