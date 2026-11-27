import type { CountryHolidayProfile } from "@/types/holidays";
import type { CountryCode } from "@/types/calculator";

export const COUNTRY_PROFILES: Record<CountryCode, CountryHolidayProfile> = {
  neutral: {
    countryCode: "neutral",
    name: "Standard (No Public Holidays)",
    shortLabel: "Standard",
    holidaySupportStatus: "unavailable",
    scopeDescription: "Uses standard weekday and custom weekend rules without country-specific holiday deductions.",
    disclaimer: "No public holidays are deducted in Standard mode. You can customize non-working weekdays below.",
    regions: [],
  },
  us: {
    countryCode: "us",
    name: "United States",
    shortLabel: "US",
    holidaySupportStatus: "unavailable",
    scopeDescription: "Architecture prepared for US federal holidays and state-level holiday variations.",
    disclaimer:
      "Public holiday exclusion is unavailable in MVP 1.0 until verified US federal and state holiday datasets are added. Calculations currently use your selected working weekdays only.",
    regions: [
      { code: "federal", name: "Federal (All States)", note: "Future federal holiday baseline" },
      { code: "CA", name: "California", note: "Future state-specific holiday extension" },
      { code: "NY", name: "New York", note: "Future state-specific holiday extension" },
      { code: "TX", name: "Texas", note: "Future state-specific holiday extension" },
    ],
  },
  uk: {
    countryCode: "uk",
    name: "United Kingdom",
    shortLabel: "UK",
    holidaySupportStatus: "unavailable",
    scopeDescription: "Architecture prepared for UK bank holidays across England & Wales, Scotland, and Northern Ireland.",
    disclaimer:
      "Public holiday exclusion is unavailable in MVP 1.0 until verified UK regional bank holiday datasets are added. Regional bank holidays differ across England & Wales, Scotland, and Northern Ireland.",
    regions: [
      { code: "eng-wales", name: "England & Wales", note: "Future regional bank holiday dataset" },
      { code: "scotland", name: "Scotland", note: "Future regional bank holiday dataset" },
      { code: "northern-ireland", name: "Northern Ireland", note: "Future regional bank holiday dataset" },
    ],
  },
  ca: {
    countryCode: "ca",
    name: "Canada",
    shortLabel: "CA",
    holidaySupportStatus: "unavailable",
    scopeDescription: "Architecture prepared for Canadian federal statutory holidays and provincial/territorial holidays.",
    disclaimer:
      "Public holiday exclusion is unavailable in MVP 1.0 until verified federal and provincial holiday datasets are added. Statutory holidays vary by province and territory.",
    regions: [
      { code: "federal", name: "Federal (Federally Regulated)", note: "Future federal statutory holiday dataset" },
      { code: "ON", name: "Ontario", note: "Future provincial holiday dataset" },
      { code: "BC", name: "British Columbia", note: "Future provincial holiday dataset" },
      { code: "QC", name: "Quebec", note: "Future provincial holiday dataset" },
      { code: "AB", name: "Alberta", note: "Future provincial holiday dataset" },
    ],
  },
  au: {
    countryCode: "au",
    name: "Australia",
    shortLabel: "AU",
    holidaySupportStatus: "unavailable",
    scopeDescription: "Architecture prepared for Australian national public holidays and state/territory gazetted holidays.",
    disclaimer:
      "Public holiday exclusion is unavailable in MVP 1.0 until verified national and state/territory datasets are added. Several public holidays are state- or territory-specific.",
    regions: [
      { code: "national", name: "National Baseline", note: "Future national holiday baseline" },
      { code: "NSW", name: "New South Wales", note: "Future state holiday dataset" },
      { code: "VIC", name: "Victoria", note: "Future state holiday dataset" },
      { code: "QLD", name: "Queensland", note: "Future state holiday dataset" },
      { code: "WA", name: "Western Australia", note: "Future state holiday dataset" },
    ],
  },
};

export const COUNTRY_OPTIONS: CountryHolidayProfile[] = [
  COUNTRY_PROFILES.neutral,
  COUNTRY_PROFILES.us,
  COUNTRY_PROFILES.uk,
  COUNTRY_PROFILES.ca,
  COUNTRY_PROFILES.au,
];

export function getCountryProfile(code?: CountryCode): CountryHolidayProfile {
  return COUNTRY_PROFILES[code ?? "neutral"] ?? COUNTRY_PROFILES.neutral;
}
