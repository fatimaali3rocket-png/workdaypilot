import { parseDateOnly } from "@/lib/date-utils/dateOnly";
import type {
  HolidayDataSourceId,
  HolidayLookupOutcome,
  LiveHolidayCountryCode,
  NormalizedHoliday,
} from "@/types/holidays";
import { getLiveHolidayCountryConfig } from "@/data/countries/holidayCalendars";
import {
  type CanadaHolidaysResponse,
  deduplicateNormalizedHolidays,
  filterAndNormalizeCanadaHolidays,
  filterAndNormalizeGovUkHolidays,
  filterAndNormalizeNagerHolidays,
  getGovUkYearCoverage,
  type GovUkBankHolidaysResponse,
  type NagerHolidayRaw,
} from "./filter";

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const SESSION_PREFIX = "bizdaypilot_holidays_v1:";
const REQUEST_TIMEOUT_MS = 10000;
const MAX_YEARS_PER_LOOKUP = 15;

interface CacheEntry<T> {
  payload: T;
  fetchedAtISO: string;
  upstreamLastModified?: string;
  expiresAt: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();
const inFlightRequests = new Map<string, Promise<FetchResult<unknown>>>();

interface FetchResult<T> {
  ok: boolean;
  status: number;
  data?: T;
  fetchedAtISO: string;
  upstreamLastModified?: string;
  fromCache: boolean;
  errorMessage?: string;
}

export function clearHolidayCache(): void {
  memoryCache.clear();
  inFlightRequests.clear();
  if (typeof window !== "undefined" && window.sessionStorage) {
    try {
      const toDelete: string[] = [];
      for (let i = 0; i < window.sessionStorage.length; i++) {
        const key = window.sessionStorage.key(i);
        if (key?.startsWith(SESSION_PREFIX)) toDelete.push(key);
      }
      for (const key of toDelete) {
        window.sessionStorage.removeItem(key);
      }
    } catch {
      // Ignore storage restrictions
    }
  }
}

function readFromCache<T>(cacheKey: string): CacheEntry<T> | null {
  const now = Date.now();
  const mem = memoryCache.get(cacheKey) as CacheEntry<T> | undefined;
  if (mem && mem.expiresAt > now) {
    return mem;
  }
  if (mem) {
    memoryCache.delete(cacheKey);
  }

  if (typeof window !== "undefined" && window.sessionStorage) {
    try {
      const raw = window.sessionStorage.getItem(`${SESSION_PREFIX}${cacheKey}`);
      if (raw) {
        const parsed = JSON.parse(raw) as CacheEntry<T>;
        if (parsed && typeof parsed.expiresAt === "number" && parsed.expiresAt > now) {
          memoryCache.set(cacheKey, parsed);
          return parsed;
        }
        window.sessionStorage.removeItem(`${SESSION_PREFIX}${cacheKey}`);
      }
    } catch {
      // Ignore malformed cache entries
    }
  }

  return null;
}

function writeToCache<T>(cacheKey: string, entry: CacheEntry<T>): void {
  memoryCache.set(cacheKey, entry);
  if (typeof window !== "undefined" && window.sessionStorage) {
    try {
      window.sessionStorage.setItem(
        `${SESSION_PREFIX}${cacheKey}`,
        JSON.stringify(entry)
      );
    } catch {
      // Ignore storage quota errors
    }
  }
}

async function cachedJsonFetch<T>(
  cacheKey: string,
  url: string
): Promise<FetchResult<T>> {
  const cached = readFromCache<T>(cacheKey);
  if (cached) {
    return {
      ok: true,
      status: 200,
      data: cached.payload,
      fetchedAtISO: cached.fetchedAtISO,
      upstreamLastModified: cached.upstreamLastModified,
      fromCache: true,
    };
  }

  const existingFlight = inFlightRequests.get(cacheKey);
  if (existingFlight) {
    return (await existingFlight) as FetchResult<T>;
  }

  const flightPromise = (async (): Promise<FetchResult<unknown>> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(url, {
        method: "GET",
        signal: controller.signal,
      });

      const fetchedAtISO = new Date().toISOString();
      const upstreamLastModified =
        response.headers.get("last-modified") ||
        response.headers.get("date") ||
        undefined;

      if (!response.ok) {
        return {
          ok: false,
          status: response.status,
          fetchedAtISO,
          upstreamLastModified,
          fromCache: false,
          errorMessage: `Holiday API returned HTTP ${response.status}.`,
        };
      }

      const data = (await response.json()) as T;
      writeToCache(cacheKey, {
        payload: data,
        fetchedAtISO,
        upstreamLastModified,
        expiresAt: Date.now() + CACHE_TTL_MS,
      });

      return {
        ok: true,
        status: response.status,
        data,
        fetchedAtISO,
        upstreamLastModified,
        fromCache: false,
      };
    } catch (error) {
      return {
        ok: false,
        status: 0,
        fetchedAtISO: new Date().toISOString(),
        fromCache: false,
        errorMessage:
          error instanceof Error && error.name === "AbortError"
            ? "Holiday data request timed out."
            : "Unable to reach public holiday service.",
      };
    } finally {
      clearTimeout(timer);
      inFlightRequests.delete(cacheKey);
    }
  })();

  inFlightRequests.set(cacheKey, flightPromise);
  return (await flightPromise) as FetchResult<T>;
}

function getSourceDisplayLabel(sources: HolidayDataSourceId[]): string {
  const names = sources.map((source) => {
    switch (source) {
      case "gov-uk":
        return "GOV.UK Bank Holidays API";
      case "canada-holidays":
        return "Canada Holidays API";
      case "nager":
        return "Nager.Date REST API v4";
    }
  });
  return names.join(" + ");
}

async function fetchNagerYear(
  apiCountryCode: "US" | "GB" | "CA" | "AU",
  year: number
): Promise<FetchResult<NagerHolidayRaw[]>> {
  const url = `https://nagerholidays.com/api/v4/Holidays/${apiCountryCode}/${year}`;
  return cachedJsonFetch<NagerHolidayRaw[]>(`nager:${apiCountryCode}:${year}`, url);
}

async function fetchGovUkData(): Promise<FetchResult<GovUkBankHolidaysResponse>> {
  return cachedJsonFetch<GovUkBankHolidaysResponse>(
    "gov-uk:all",
    "https://www.gov.uk/bank-holidays.json"
  );
}

async function fetchCanadaHolidaysYear(
  year: number
): Promise<FetchResult<CanadaHolidaysResponse>> {
  return cachedJsonFetch<CanadaHolidaysResponse>(
    `canada-holidays:${year}`,
    `https://www.canada-holidays.ca/api/v1/holidays?year=${year}`
  );
}

/**
 * Fetches, filters, caches, and merges public holidays across all calendar years
 * spanned by [startDate, endDate] for US, UK, Canada, and Australia.
 *
 * Returns a strict discriminated union so UI/calculation never silently treats a
 * failed or unsupported-year lookup as "0 public holidays".
 */
export async function fetchPublicHolidaysForRange({
  countryCode,
  regionCode,
  startDate,
  endDate,
}: {
  countryCode: LiveHolidayCountryCode;
  regionCode: string;
  startDate: string;
  endDate: string;
}): Promise<HolidayLookupOutcome> {
  const startParts = parseDateOnly(startDate);
  const endParts = parseDateOnly(endDate);
  if (!startParts || !endParts) {
    return {
      ok: false,
      errorCode: "INVALID_RANGE",
      message: "Valid Start Date and End Date are required before loading holidays.",
    };
  }

  const minYear = Math.min(startParts.year, endParts.year);
  const maxYear = Math.max(startParts.year, endParts.year);
  const yearCount = maxYear - minYear + 1;

  if (yearCount > MAX_YEARS_PER_LOOKUP) {
    return {
      ok: false,
      errorCode: "RANGE_TOO_LARGE",
      message: `Holiday lookup supports up to ${MAX_YEARS_PER_LOOKUP} calendar years per range (selected range spans ${yearCount} years).`,
    };
  }

  const years: number[] = [];
  for (let y = minYear; y <= maxYear; y++) {
    years.push(y);
  }

  const countryConfig = getLiveHolidayCountryConfig(countryCode);
  const allHolidays: NormalizedHoliday[] = [];
  const sourcesUsed = new Set<HolidayDataSourceId>();
  const fallbackNotes = new Set<string>();
  const unsupportedYears: number[] = [];
  let allCached = true;
  let latestFetchedAt = "";
  let latestUpstreamModified: string | undefined;

  function recordMeta(res: FetchResult<unknown>, source: HolidayDataSourceId) {
    sourcesUsed.add(source);
    if (!res.fromCache) allCached = false;
    if (!latestFetchedAt || res.fetchedAtISO > latestFetchedAt) {
      latestFetchedAt = res.fetchedAtISO;
    }
    if (res.upstreamLastModified) {
      latestUpstreamModified = res.upstreamLastModified;
    }
  }

  if (countryCode === "uk") {
    const govRes = await fetchGovUkData();
    const govCoverage =
      govRes.ok && govRes.data
        ? getGovUkYearCoverage(govRes.data, regionCode)
        : null;

    for (const year of years) {
      if (
        govRes.ok &&
        govRes.data &&
        govCoverage &&
        year >= govCoverage.minYear &&
        year <= govCoverage.maxYear
      ) {
        recordMeta(govRes, "gov-uk");
        allHolidays.push(
          ...filterAndNormalizeGovUkHolidays(govRes.data, regionCode, year)
        );
      } else {
        // Fallback to Nager.Date GB for years outside GOV.UK's published range (or if GOV.UK fails)
        const nagerRes = await fetchNagerYear("GB", year);
        if (nagerRes.ok && Array.isArray(nagerRes.data) && nagerRes.data.length > 0) {
          recordMeta(nagerRes, "nager");
          allHolidays.push(
            ...filterAndNormalizeNagerHolidays(nagerRes.data, "uk", regionCode)
          );
          if (govCoverage) {
            fallbackNotes.add(
              `GOV.UK Bank Holidays covers ${govCoverage.minYear}–${govCoverage.maxYear}; used Nager.Date GB fallback for year ${year}.`
            );
          } else {
            fallbackNotes.add(
              "GOV.UK Bank Holidays API was unavailable; used Nager.Date GB fallback."
            );
          }
        } else if (nagerRes.status === 400) {
          unsupportedYears.push(year);
        } else {
          return {
            ok: false,
            errorCode: "API_ERROR",
            message:
              nagerRes.errorMessage ||
              govRes.errorMessage ||
              `Could not load UK bank holidays for ${year}.`,
          };
        }
      }
    }
  } else if (countryCode === "ca") {
    const results = await Promise.all(years.map((y) => fetchCanadaHolidaysYear(y)));

    for (let i = 0; i < years.length; i++) {
      const year = years[i];
      const caRes = results[i];

      if (caRes.ok && caRes.data && Array.isArray(caRes.data.holidays) && caRes.data.holidays.length > 0) {
        recordMeta(caRes, "canada-holidays");
        allHolidays.push(
          ...filterAndNormalizeCanadaHolidays(caRes.data.holidays, regionCode, year)
        );
      } else {
        // Fallback to Nager.Date CA if Canada Holidays fails or lacks that year
        const nagerRes = await fetchNagerYear("CA", year);
        if (nagerRes.ok && Array.isArray(nagerRes.data) && nagerRes.data.length > 0) {
          recordMeta(nagerRes, "nager");
          allHolidays.push(
            ...filterAndNormalizeNagerHolidays(nagerRes.data, "ca", regionCode)
          );
          fallbackNotes.add(
            `Canada Holidays API unavailable for ${year}; used Nager.Date CA fallback.`
          );
        } else if (caRes.status === 400 || nagerRes.status === 400) {
          unsupportedYears.push(year);
        } else {
          return {
            ok: false,
            errorCode: "API_ERROR",
            message:
              caRes.errorMessage ||
              nagerRes.errorMessage ||
              `Could not load Canadian statutory holidays for ${year}.`,
          };
        }
      }
    }
  } else {
    // US & Australia -> Nager.Date REST API v4
    const results = await Promise.all(
      years.map((year) => fetchNagerYear(countryConfig.apiCountryCode, year))
    );

    for (let i = 0; i < years.length; i++) {
      const year = years[i];
      const res = results[i];

      if (res.status === 400) {
        unsupportedYears.push(year);
        continue;
      }

      if (!res.ok || !Array.isArray(res.data)) {
        return {
          ok: false,
          errorCode: "API_ERROR",
          message:
            res.errorMessage ||
            `Could not load ${countryConfig.name} public holidays for ${year}.`,
        };
      }

      if (res.data.length === 0) {
        return {
          ok: false,
          errorCode: "EMPTY_UNEXPECTED",
          message: `The public holiday service returned no data for ${countryConfig.name} in ${year}. Calculation paused to prevent misleading results.`,
          unavailableYears: [year],
        };
      }

      recordMeta(res, "nager");
      allHolidays.push(
        ...filterAndNormalizeNagerHolidays(res.data, countryCode, regionCode)
      );
    }
  }

  if (unsupportedYears.length > 0) {
    return {
      ok: false,
      errorCode: "UNSUPPORTED_YEAR",
      unavailableYears: unsupportedYears,
      message: `Public holiday data for ${countryConfig.name} is unavailable for ${unsupportedYears.join(", ")} from the configured holiday APIs. Choose supported years or switch to a standard weekday calculation.`,
    };
  }

  const orderedSources = Array.from(sourcesUsed);
  return {
    ok: true,
    holidays: deduplicateNormalizedHolidays(allHolidays),
    metadata: {
      sourcesUsed: orderedSources,
      sourceLabel: getSourceDisplayLabel(orderedSources),
      fetchedAtISO: latestFetchedAt || new Date().toISOString(),
      upstreamLastModified: latestUpstreamModified,
      cached: allCached,
      yearsFetched: years,
      fallbackNote:
        fallbackNotes.size > 0 ? Array.from(fallbackNotes).join(" ") : undefined,
    },
  };
}
