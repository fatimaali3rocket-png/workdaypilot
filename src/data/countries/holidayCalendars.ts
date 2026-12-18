import type {
  LiveHolidayCountryConfig,
  LiveHolidayCountryCode,
} from "@/types/holidays";

export const LIVE_HOLIDAY_COUNTRIES: Record<
  LiveHolidayCountryCode,
  LiveHolidayCountryConfig
> = {
  us: {
    countryCode: "us",
    apiCountryCode: "US",
    name: "United States",
    shortLabel: "US",
    subdivisionLabel: "State / Scope",
    primarySourceLabel: "Nager.Date REST API v4",
    subdivisions: [
      { code: "federal", name: "Federal (National Only)", isNationalOnly: true },
      { code: "US-AL", name: "Alabama", apiSubdivisionCodes: ["US-AL"] },
      { code: "US-AK", name: "Alaska", apiSubdivisionCodes: ["US-AK"] },
      { code: "US-AZ", name: "Arizona", apiSubdivisionCodes: ["US-AZ"] },
      { code: "US-AR", name: "Arkansas", apiSubdivisionCodes: ["US-AR"] },
      { code: "US-CA", name: "California", apiSubdivisionCodes: ["US-CA"] },
      { code: "US-CO", name: "Colorado", apiSubdivisionCodes: ["US-CO"] },
      { code: "US-CT", name: "Connecticut", apiSubdivisionCodes: ["US-CT"] },
      { code: "US-DE", name: "Delaware", apiSubdivisionCodes: ["US-DE"] },
      { code: "US-DC", name: "District of Columbia", apiSubdivisionCodes: ["US-DC"] },
      { code: "US-FL", name: "Florida", apiSubdivisionCodes: ["US-FL"] },
      { code: "US-GA", name: "Georgia", apiSubdivisionCodes: ["US-GA"] },
      { code: "US-HI", name: "Hawaii", apiSubdivisionCodes: ["US-HI"] },
      { code: "US-ID", name: "Idaho", apiSubdivisionCodes: ["US-ID"] },
      { code: "US-IL", name: "Illinois", apiSubdivisionCodes: ["US-IL"] },
      { code: "US-IN", name: "Indiana", apiSubdivisionCodes: ["US-IN"] },
      { code: "US-IA", name: "Iowa", apiSubdivisionCodes: ["US-IA"] },
      { code: "US-KS", name: "Kansas", apiSubdivisionCodes: ["US-KS"] },
      { code: "US-KY", name: "Kentucky", apiSubdivisionCodes: ["US-KY"] },
      { code: "US-LA", name: "Louisiana", apiSubdivisionCodes: ["US-LA"] },
      { code: "US-ME", name: "Maine", apiSubdivisionCodes: ["US-ME"] },
      { code: "US-MD", name: "Maryland", apiSubdivisionCodes: ["US-MD"] },
      { code: "US-MA", name: "Massachusetts", apiSubdivisionCodes: ["US-MA"] },
      { code: "US-MI", name: "Michigan", apiSubdivisionCodes: ["US-MI"] },
      { code: "US-MN", name: "Minnesota", apiSubdivisionCodes: ["US-MN"] },
      { code: "US-MS", name: "Mississippi", apiSubdivisionCodes: ["US-MS"] },
      { code: "US-MO", name: "Missouri", apiSubdivisionCodes: ["US-MO"] },
      { code: "US-MT", name: "Montana", apiSubdivisionCodes: ["US-MT"] },
      { code: "US-NE", name: "Nebraska", apiSubdivisionCodes: ["US-NE"] },
      { code: "US-NV", name: "Nevada", apiSubdivisionCodes: ["US-NV"] },
      { code: "US-NH", name: "New Hampshire", apiSubdivisionCodes: ["US-NH"] },
      { code: "US-NJ", name: "New Jersey", apiSubdivisionCodes: ["US-NJ"] },
      { code: "US-NM", name: "New Mexico", apiSubdivisionCodes: ["US-NM"] },
      { code: "US-NY", name: "New York", apiSubdivisionCodes: ["US-NY"] },
      { code: "US-NC", name: "North Carolina", apiSubdivisionCodes: ["US-NC"] },
      { code: "US-ND", name: "North Dakota", apiSubdivisionCodes: ["US-ND"] },
      { code: "US-OH", name: "Ohio", apiSubdivisionCodes: ["US-OH"] },
      { code: "US-OK", name: "Oklahoma", apiSubdivisionCodes: ["US-OK"] },
      { code: "US-OR", name: "Oregon", apiSubdivisionCodes: ["US-OR"] },
      { code: "US-PA", name: "Pennsylvania", apiSubdivisionCodes: ["US-PA"] },
      { code: "US-RI", name: "Rhode Island", apiSubdivisionCodes: ["US-RI"] },
      { code: "US-SC", name: "South Carolina", apiSubdivisionCodes: ["US-SC"] },
      { code: "US-SD", name: "South Dakota", apiSubdivisionCodes: ["US-SD"] },
      { code: "US-TN", name: "Tennessee", apiSubdivisionCodes: ["US-TN"] },
      { code: "US-TX", name: "Texas", apiSubdivisionCodes: ["US-TX"] },
      { code: "US-UT", name: "Utah", apiSubdivisionCodes: ["US-UT"] },
      { code: "US-VT", name: "Vermont", apiSubdivisionCodes: ["US-VT"] },
      { code: "US-VA", name: "Virginia", apiSubdivisionCodes: ["US-VA"] },
      { code: "US-WA", name: "Washington", apiSubdivisionCodes: ["US-WA"] },
      { code: "US-WV", name: "West Virginia", apiSubdivisionCodes: ["US-WV"] },
      { code: "US-WI", name: "Wisconsin", apiSubdivisionCodes: ["US-WI"] },
      { code: "US-WY", name: "Wyoming", apiSubdivisionCodes: ["US-WY"] },
    ],
  },
  uk: {
    countryCode: "uk",
    apiCountryCode: "GB",
    name: "United Kingdom",
    shortLabel: "UK",
    subdivisionLabel: "Nation / Jurisdiction",
    primarySourceLabel: "GOV.UK Bank Holidays API",
    subdivisions: [
      {
        code: "eng-wales",
        name: "England & Wales",
        apiSubdivisionCodes: ["GB-ENG", "GB-WLS"],
      },
      {
        code: "scotland",
        name: "Scotland",
        apiSubdivisionCodes: ["GB-SCT"],
      },
      {
        code: "northern-ireland",
        name: "Northern Ireland",
        apiSubdivisionCodes: ["GB-NIR"],
      },
      {
        code: "national",
        name: "UK-Wide (Common Bank Holidays)",
        isNationalOnly: true,
      },
    ],
  },
  ca: {
    countryCode: "ca",
    apiCountryCode: "CA",
    name: "Canada",
    shortLabel: "CA",
    subdivisionLabel: "Province / Territory / Scope",
    primarySourceLabel: "Canada Holidays API",
    subdivisions: [
      { code: "federal", name: "Federal (National / Federally Regulated)", isNationalOnly: true },
      { code: "AB", name: "Alberta", apiSubdivisionCodes: ["CA-AB"] },
      { code: "BC", name: "British Columbia", apiSubdivisionCodes: ["CA-BC"] },
      { code: "MB", name: "Manitoba", apiSubdivisionCodes: ["CA-MB"] },
      { code: "NB", name: "New Brunswick", apiSubdivisionCodes: ["CA-NB"] },
      { code: "NL", name: "Newfoundland and Labrador", apiSubdivisionCodes: ["CA-NL"] },
      { code: "NS", name: "Nova Scotia", apiSubdivisionCodes: ["CA-NS"] },
      { code: "NT", name: "Northwest Territories", apiSubdivisionCodes: ["CA-NT"] },
      { code: "NU", name: "Nunavut", apiSubdivisionCodes: ["CA-NU"] },
      { code: "ON", name: "Ontario", apiSubdivisionCodes: ["CA-ON"] },
      { code: "PE", name: "Prince Edward Island", apiSubdivisionCodes: ["CA-PE"] },
      { code: "QC", name: "Quebec", apiSubdivisionCodes: ["CA-QC"] },
      { code: "SK", name: "Saskatchewan", apiSubdivisionCodes: ["CA-SK"] },
      { code: "YT", name: "Yukon", apiSubdivisionCodes: ["CA-YT"] },
    ],
  },
  au: {
    countryCode: "au",
    apiCountryCode: "AU",
    name: "Australia",
    shortLabel: "AU",
    subdivisionLabel: "State / Territory / Scope",
    primarySourceLabel: "Nager.Date REST API v4",
    subdivisions: [
      { code: "national", name: "National Only (All Australia)", isNationalOnly: true },
      { code: "AU-ACT", name: "Australian Capital Territory", apiSubdivisionCodes: ["AU-ACT"] },
      { code: "AU-NSW", name: "New South Wales", apiSubdivisionCodes: ["AU-NSW"] },
      { code: "AU-NT", name: "Northern Territory", apiSubdivisionCodes: ["AU-NT"] },
      { code: "AU-QLD", name: "Queensland", apiSubdivisionCodes: ["AU-QLD"] },
      { code: "AU-SA", name: "South Australia", apiSubdivisionCodes: ["AU-SA"] },
      { code: "AU-TAS", name: "Tasmania", apiSubdivisionCodes: ["AU-TAS"] },
      { code: "AU-VIC", name: "Victoria", apiSubdivisionCodes: ["AU-VIC"] },
      { code: "AU-WA", name: "Western Australia", apiSubdivisionCodes: ["AU-WA"] },
    ],
  },
};

export const LIVE_HOLIDAY_COUNTRY_OPTIONS: LiveHolidayCountryConfig[] = [
  LIVE_HOLIDAY_COUNTRIES.us,
  LIVE_HOLIDAY_COUNTRIES.uk,
  LIVE_HOLIDAY_COUNTRIES.ca,
  LIVE_HOLIDAY_COUNTRIES.au,
];

export function getLiveHolidayCountryConfig(
  code: LiveHolidayCountryCode
): LiveHolidayCountryConfig {
  return LIVE_HOLIDAY_COUNTRIES[code];
}

export function getLiveHolidaySubdivision(
  countryCode: LiveHolidayCountryCode,
  regionCode: string
) {
  const country = getLiveHolidayCountryConfig(countryCode);
  return (
    country.subdivisions.find((s) => s.code === regionCode) ??
    country.subdivisions[0]
  );
}
