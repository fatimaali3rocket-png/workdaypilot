import { getLiveHolidaySubdivision } from "@/data/countries/holidayCalendars";
import { parseDateOnly } from "@/lib/date-utils/dateOnly";
import type {
  LiveHolidayCountryCode,
  NormalizedHoliday,
} from "@/types/holidays";

export interface NagerHolidayRaw {
  date: string;
  name: string;
  countryCode: string;
  nationalHoliday: boolean;
  subdivisionCodes: string[] | null;
  holidayTypes: string[];
}

export interface GovUkEventRaw {
  title: string;
  date: string;
  notes?: string;
  bunting?: boolean;
}

export interface GovUkDivisionRaw {
  division: string;
  events: GovUkEventRaw[];
}

export interface GovUkBankHolidaysResponse {
  "england-and-wales"?: GovUkDivisionRaw;
  scotland?: GovUkDivisionRaw;
  "northern-ireland"?: GovUkDivisionRaw;
}

export interface CanadaHolidayProvinceRaw {
  id: string;
  nameEn?: string;
}

export interface CanadaHolidayRaw {
  id: number;
  date: string;
  observedDate?: string;
  nameEn: string;
  federal: number;
  provinces?: CanadaHolidayProvinceRaw[];
}

export interface CanadaHolidaysResponse {
  holidays?: CanadaHolidayRaw[];
}

const ALLOWED_NAGER_TYPES = new Set(["Public", "Bank"]);
const ALL_GB_SUBDIVISIONS = ["GB-ENG", "GB-WLS", "GB-SCT", "GB-NIR"];

function mergeHolidayNames(existing: string, incoming: string): string {
  const parts = existing
    .split(" / ")
    .map((part) => part.trim())
    .filter(Boolean);
  const incomingTrimmed = incoming.trim();
  if (
    incomingTrimmed &&
    !parts.some((p) => p.toLowerCase() === incomingTrimmed.toLowerCase())
  ) {
    parts.push(incomingTrimmed);
  }
  return parts.join(" / ");
}

export function deduplicateNormalizedHolidays(
  holidays: NormalizedHoliday[]
): NormalizedHoliday[] {
  const byDate = new Map<string, NormalizedHoliday>();

  for (const item of holidays) {
    if (!parseDateOnly(item.date)) continue;

    const existing = byDate.get(item.date);
    if (!existing) {
      byDate.set(item.date, {
        ...item,
        subdivisionCodes: [...new Set(item.subdivisionCodes)],
        holidayTypes: [...new Set(item.holidayTypes)],
      });
      continue;
    }

    byDate.set(item.date, {
      ...existing,
      name: mergeHolidayNames(existing.name, item.name),
      isNational: existing.isNational || item.isNational,
      subdivisionCodes: [
        ...new Set([...existing.subdivisionCodes, ...item.subdivisionCodes]),
      ],
      holidayTypes: [
        ...new Set([...existing.holidayTypes, ...item.holidayTypes]),
      ],
      actualDate: existing.actualDate ?? item.actualDate,
      notes: existing.notes || item.notes,
    });
  }

  return Array.from(byDate.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );
}

/**
 * Filters Nager.Date v4 holidays to genuine Public/Bank holidays matching the
 * selected country and subdivision (or national-only baseline), excluding School,
 * Optional, Authorities, and general Observance entries, and deduplicates by date.
 */
export function filterAndNormalizeNagerHolidays(
  rawList: NagerHolidayRaw[],
  countryCode: LiveHolidayCountryCode,
  regionCode: string
): NormalizedHoliday[] {
  const subdivision = getLiveHolidaySubdivision(countryCode, regionCode);
  const matched: NormalizedHoliday[] = [];

  for (const item of rawList) {
    if (!item || typeof item.date !== "string" || !parseDateOnly(item.date)) {
      continue;
    }
    if (!Array.isArray(item.holidayTypes)) continue;

    const isPublicOrBank = item.holidayTypes.some((type) =>
      ALLOWED_NAGER_TYPES.has(type)
    );
    if (!isPublicOrBank) continue;

    const subs = Array.isArray(item.subdivisionCodes) ? item.subdivisionCodes : [];
    const coversAllUkNations =
      countryCode === "uk" &&
      ALL_GB_SUBDIVISIONS.every((code) => subs.includes(code));
    const isNational = Boolean(item.nationalHoliday) || coversAllUkNations;

    let appliesToSelection = false;
    if (subdivision.isNationalOnly) {
      appliesToSelection = isNational;
    } else {
      const targetCodes = subdivision.apiSubdivisionCodes ?? [];
      appliesToSelection =
        isNational || targetCodes.some((code) => subs.includes(code));
    }

    if (!appliesToSelection) continue;

    matched.push({
      date: item.date,
      name: item.name?.trim() || "Public Holiday",
      countryCode,
      isNational,
      subdivisionCodes: subs,
      holidayTypes: item.holidayTypes,
      source: "nager",
    });
  }

  return deduplicateNormalizedHolidays(matched);
}

export function getGovUkYearCoverage(
  govJson: GovUkBankHolidaysResponse,
  regionCode: string
): { minYear: number; maxYear: number } | null {
  const lists: GovUkEventRaw[][] = [];
  if (regionCode === "national") {
    if (
      govJson["england-and-wales"]?.events &&
      govJson.scotland?.events &&
      govJson["northern-ireland"]?.events
    ) {
      lists.push(
        govJson["england-and-wales"].events,
        govJson.scotland.events,
        govJson["northern-ireland"].events
      );
    }
  } else {
    const divKey =
      regionCode === "scotland"
        ? "scotland"
        : regionCode === "northern-ireland"
          ? "northern-ireland"
          : "england-and-wales";
    if (govJson[divKey]?.events) {
      lists.push(govJson[divKey]!.events);
    }
  }

  if (lists.length === 0) return null;

  let globalMin = Infinity;
  let globalMax = -Infinity;

  for (const events of lists) {
    let minY = Infinity;
    let maxY = -Infinity;
    for (const ev of events) {
      const parsed = parseDateOnly(ev.date);
      if (!parsed) continue;
      if (parsed.year < minY) minY = parsed.year;
      if (parsed.year > maxY) maxY = parsed.year;
    }
    if (!Number.isFinite(minY) || !Number.isFinite(maxY)) return null;
    // Intersection of covered years across required UK divisions
    globalMin = globalMin === Infinity ? minY : Math.max(globalMin, minY);
    globalMax = globalMax === -Infinity ? maxY : Math.min(globalMax, maxY);
  }

  if (globalMin > globalMax) return null;
  return { minYear: globalMin, maxYear: globalMax };
}

export function filterAndNormalizeGovUkHolidays(
  govJson: GovUkBankHolidaysResponse,
  regionCode: string,
  year: number
): NormalizedHoliday[] {
  const yearPrefix = `${year}-`;
  const rawEvents: Array<{ ev: GovUkEventRaw; isNational: boolean; subs: string[] }> = [];

  if (regionCode === "national") {
    const ew = govJson["england-and-wales"]?.events ?? [];
    const sc = govJson.scotland?.events ?? [];
    const ni = govJson["northern-ireland"]?.events ?? [];

    const scDates = new Set(
      sc.filter((e) => e.date.startsWith(yearPrefix)).map((e) => e.date)
    );
    const niDates = new Set(
      ni.filter((e) => e.date.startsWith(yearPrefix)).map((e) => e.date)
    );

    for (const ev of ew) {
      if (
        ev.date.startsWith(yearPrefix) &&
        scDates.has(ev.date) &&
        niDates.has(ev.date)
      ) {
        rawEvents.push({
          ev,
          isNational: true,
          subs: [...ALL_GB_SUBDIVISIONS],
        });
      }
    }
  } else {
    const divKey =
      regionCode === "scotland"
        ? "scotland"
        : regionCode === "northern-ireland"
          ? "northern-ireland"
          : "england-and-wales";
    const subs =
      divKey === "scotland"
        ? ["GB-SCT"]
        : divKey === "northern-ireland"
          ? ["GB-NIR"]
          : ["GB-ENG", "GB-WLS"];

    for (const ev of govJson[divKey]?.events ?? []) {
      if (ev.date.startsWith(yearPrefix)) {
        rawEvents.push({ ev, isNational: false, subs });
      }
    }
  }

  const normalized: NormalizedHoliday[] = rawEvents.map(({ ev, isNational, subs }) => ({
    date: ev.date,
    name: ev.title?.trim() || "Bank Holiday",
    countryCode: "uk",
    isNational,
    subdivisionCodes: subs,
    holidayTypes: ["Bank"],
    source: "gov-uk",
    notes: ev.notes?.trim() || undefined,
  }));

  return deduplicateNormalizedHolidays(normalized);
}

export function filterAndNormalizeCanadaHolidays(
  rawList: CanadaHolidayRaw[],
  regionCode: string,
  targetYear: number
): NormalizedHoliday[] {
  const yearPrefix = `${targetYear}-`;
  const matched: NormalizedHoliday[] = [];

  for (const item of rawList) {
    if (!item || typeof item.date !== "string") continue;

    const observed =
      item.observedDate && parseDateOnly(item.observedDate)
        ? item.observedDate
        : item.date;
    if (!parseDateOnly(observed) || !observed.startsWith(yearPrefix)) continue;

    const isFederalOnly = regionCode === "federal";
    const applies = isFederalOnly
      ? item.federal === 1
      : Array.isArray(item.provinces) &&
        item.provinces.some((prov) => prov.id === regionCode);

    if (!applies) continue;

    const actualDiffers = observed !== item.date && Boolean(parseDateOnly(item.date));

    matched.push({
      date: observed,
      actualDate: actualDiffers ? item.date : undefined,
      name: item.nameEn?.trim() || "Statutory Holiday",
      countryCode: "ca",
      isNational: item.federal === 1,
      subdivisionCodes: Array.isArray(item.provinces)
        ? item.provinces.map((p) => `CA-${p.id}`)
        : [],
      holidayTypes: ["Public"],
      source: "canada-holidays",
      notes: actualDiffers ? `Observed date (actual: ${item.date})` : undefined,
    });
  }

  return deduplicateNormalizedHolidays(matched);
}
