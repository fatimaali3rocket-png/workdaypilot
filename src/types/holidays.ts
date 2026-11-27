import type { CountryCode } from "./calculator";

export type HolidaySupportStatus = "unavailable" | "planned";

export type HolidayScope = "federal" | "national" | "state" | "province" | "territory" | "regional";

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
