import { beforeEach, describe, expect, it, vi } from "vitest";
import { calculateBusinessDaysRange } from "@/lib/date-calculations/engine";
import { calculateBusinessDaysExcludingHolidays } from "@/lib/date-calculations/holidayEngine";
import { DEFAULT_WEEKEND_DAYS } from "@/lib/date-utils/dateOnly";
import {
  filterAndNormalizeCanadaHolidays,
  filterAndNormalizeGovUkHolidays,
  filterAndNormalizeNagerHolidays,
  type CanadaHolidayRaw,
  type GovUkBankHolidaysResponse,
  type NagerHolidayRaw,
} from "@/lib/holidays/filter";
import {
  clearHolidayCache,
  fetchPublicHolidaysForRange,
} from "@/lib/holidays/providers";
import type { CustomHolidayItem, HolidayFetchMetadata } from "@/types/holidays";

const SAMPLE_US_2026_NAGER: NagerHolidayRaw[] = [
  {
    date: "2026-01-01",
    name: "New Year's Day",
    countryCode: "US",
    nationalHoliday: true,
    subdivisionCodes: null,
    holidayTypes: ["Public", "Bank"],
  },
  {
    date: "2026-02-12",
    name: "Lincoln's Birthday",
    countryCode: "US",
    nationalHoliday: false,
    subdivisionCodes: ["US-CA", "US-NY"],
    holidayTypes: ["Observance"],
  },
  {
    date: "2026-04-03",
    name: "Good Friday",
    countryCode: "US",
    nationalHoliday: false,
    subdivisionCodes: ["US-CT", "US-NJ"],
    holidayTypes: ["Public"],
  },
  {
    date: "2026-04-03",
    name: "Good Friday",
    countryCode: "US",
    nationalHoliday: false,
    subdivisionCodes: ["US-TX"],
    holidayTypes: ["Optional"],
  },
  {
    date: "2026-05-08",
    name: "Truman Day",
    countryCode: "US",
    nationalHoliday: false,
    subdivisionCodes: ["US-MO"],
    holidayTypes: ["School", "Authorities"],
  },
  {
    date: "2026-07-04",
    name: "Independence Day",
    countryCode: "US",
    nationalHoliday: true,
    subdivisionCodes: null,
    holidayTypes: ["Public", "Bank"],
  },
  {
    date: "2026-10-12",
    name: "Columbus Day",
    countryCode: "US",
    nationalHoliday: true,
    subdivisionCodes: null,
    holidayTypes: ["Bank"],
  },
  {
    date: "2026-10-12",
    name: "Indigenous Peoples' Day",
    countryCode: "US",
    nationalHoliday: false,
    subdivisionCodes: ["US-CA", "US-AL"],
    holidayTypes: ["Public"],
  },
  {
    date: "2026-12-25",
    name: "Christmas Day",
    countryCode: "US",
    nationalHoliday: true,
    subdivisionCodes: null,
    holidayTypes: ["Public", "Bank"],
  },
];

const SAMPLE_GOV_UK: GovUkBankHolidaysResponse = {
  "england-and-wales": {
    division: "england-and-wales",
    events: [
      { title: "New Year’s Day", date: "2026-01-01", notes: "" },
      { title: "Good Friday", date: "2026-04-03", notes: "" },
      { title: "Easter Monday", date: "2026-04-06", notes: "" },
      { title: "Christmas Day", date: "2027-12-27", notes: "Substitute day" },
    ],
  },
  scotland: {
    division: "scotland",
    events: [
      { title: "New Year’s Day", date: "2026-01-01", notes: "" },
      { title: "2nd January", date: "2026-01-02", notes: "" },
      { title: "Good Friday", date: "2026-04-03", notes: "" },
      { title: "St Andrew’s Day", date: "2026-11-30", notes: "" },
      { title: "Christmas Day", date: "2027-12-27", notes: "Substitute day" },
    ],
  },
  "northern-ireland": {
    division: "northern-ireland",
    events: [
      { title: "New Year’s Day", date: "2026-01-01", notes: "" },
      { title: "St Patrick’s Day", date: "2026-03-17", notes: "" },
      { title: "Good Friday", date: "2026-04-03", notes: "" },
      { title: "Easter Monday", date: "2026-04-06", notes: "" },
      { title: "Christmas Day", date: "2027-12-27", notes: "Substitute day" },
    ],
  },
};

const SAMPLE_CANADA_2026: CanadaHolidayRaw[] = [
  {
    id: 1,
    date: "2026-01-01",
    observedDate: "2026-01-01",
    nameEn: "New Year’s Day",
    federal: 1,
    provinces: [{ id: "ON" }, { id: "QC" }],
  },
  {
    id: 2,
    date: "2026-02-16",
    observedDate: "2026-02-16",
    nameEn: "Family Day",
    federal: 0,
    provinces: [{ id: "ON" }, { id: "BC" }],
  },
  {
    id: 3,
    date: "2026-06-24",
    observedDate: "2026-06-24",
    nameEn: "Saint-Jean-Baptiste Day",
    federal: 0,
    provinces: [{ id: "QC" }],
  },
  {
    id: 4,
    date: "2026-12-26",
    observedDate: "2026-12-28",
    nameEn: "Boxing Day",
    federal: 1,
    provinces: [{ id: "ON" }, { id: "NL" }],
  },
];

const TEST_META: HolidayFetchMetadata = {
  sourcesUsed: ["nager"],
  sourceLabel: "Nager.Date REST API v4",
  fetchedAtISO: "2026-12-18T12:00:00.000Z",
  cached: false,
  yearsFetched: [2026],
};

describe("Public holiday normalization and regional filtering", () => {
  it("keeps national and matching regional Public/Bank holidays while excluding School, Observance, and Optional entries", () => {
    const usFederal = filterAndNormalizeNagerHolidays(
      SAMPLE_US_2026_NAGER,
      "us",
      "federal"
    );
    expect(usFederal.map((h) => h.date)).toEqual([
      "2026-01-01",
      "2026-07-04",
      "2026-10-12",
      "2026-12-25",
    ]);
    // Good Friday (CT only) and Observance/School holidays excluded in Federal
    expect(usFederal.some((h) => h.date === "2026-04-03")).toBe(false);
    expect(usFederal.some((h) => h.date === "2026-02-12")).toBe(false);
    expect(usFederal.some((h) => h.date === "2026-05-08")).toBe(false);

    // Connecticut includes Public Good Friday (2026-04-03), whereas California & Texas do not
    const usCt = filterAndNormalizeNagerHolidays(SAMPLE_US_2026_NAGER, "us", "US-CT");
    expect(usCt.some((h) => h.date === "2026-04-03")).toBe(true);

    const usTx = filterAndNormalizeNagerHolidays(SAMPLE_US_2026_NAGER, "us", "US-TX");
    expect(usTx.some((h) => h.date === "2026-04-03")).toBe(false); // TX Good Friday is Optional

    // Deduplicates multiple entries on 2026-10-12 into one entry in California
    const usCa = filterAndNormalizeNagerHolidays(SAMPLE_US_2026_NAGER, "us", "US-CA");
    const oct12 = usCa.filter((h) => h.date === "2026-10-12");
    expect(oct12).toHaveLength(1);
    expect(oct12[0].name).toContain("Columbus Day");
    expect(oct12[0].name).toContain("Indigenous Peoples' Day");
  });

  it("handles UK GOV.UK regional divisions, substitute days, and UK-wide national intersection", () => {
    const ew2026 = filterAndNormalizeGovUkHolidays(SAMPLE_GOV_UK, "eng-wales", 2026);
    expect(ew2026.map((h) => h.date)).toEqual([
      "2026-01-01",
      "2026-04-03",
      "2026-04-06",
    ]);
    // St Patrick's (NI) & St Andrew's (Scotland) excluded in England & Wales
    expect(ew2026.some((h) => h.date === "2026-11-30")).toBe(false);

    const scotland2026 = filterAndNormalizeGovUkHolidays(SAMPLE_GOV_UK, "scotland", 2026);
    expect(scotland2026.map((h) => h.date)).toEqual([
      "2026-01-01",
      "2026-01-02",
      "2026-04-03",
      "2026-11-30",
    ]);

    const ukNational2026 = filterAndNormalizeGovUkHolidays(
      SAMPLE_GOV_UK,
      "national",
      2026
    );
    // Common across all 3 UK nations in sample: New Year's Day & Good Friday (Easter Monday isn't in Scotland)
    expect(ukNational2026.map((h) => h.date)).toEqual(["2026-01-01", "2026-04-03"]);

    // 2027 Substitute day preserved
    const ew2027 = filterAndNormalizeGovUkHolidays(SAMPLE_GOV_UK, "eng-wales", 2027);
    expect(ew2027[0].date).toBe("2027-12-27");
    expect(ew2027[0].notes).toBe("Substitute day");
  });

  it("handles Canada federal vs provincial holidays and observedDate mapping", () => {
    const federal = filterAndNormalizeCanadaHolidays(
      SAMPLE_CANADA_2026,
      "federal",
      2026
    );
    // Boxing Day 2026-12-26 (Sat) shifts to observedDate 2026-12-28 (Mon)
    expect(federal.map((h) => h.date)).toEqual(["2026-01-01", "2026-12-28"]);
    expect(federal[1].actualDate).toBe("2026-12-26");

    const ontario = filterAndNormalizeCanadaHolidays(SAMPLE_CANADA_2026, "ON", 2026);
    expect(ontario.map((h) => h.date)).toEqual([
      "2026-01-01",
      "2026-02-16",
      "2026-12-28",
    ]);
    // QC-only holiday does not leak into ON
    expect(ontario.some((h) => h.date === "2026-06-24")).toBe(false);
  });
});

describe("calculateBusinessDaysExcludingHolidays", () => {
  it("excludes national/regional holidays without double-counting weekend holidays or duplicate dates", () => {
    const usCtHolidays = filterAndNormalizeNagerHolidays(
      SAMPLE_US_2026_NAGER,
      "us",
      "US-CT"
    );

    // 2026-07-01 (Wed) to 2026-07-07 (Tue) = 7 calendar days; Jul 4 (Sat) is Independence Day
    // Weekends = Sat Jul 4 + Sun Jul 5 = 2. Public holiday Jul 4 falls on Sat -> NOT subtracted twice!
    // Final working days = 5
    const weekendOverlap = calculateBusinessDaysExcludingHolidays({
      startDate: "2026-07-01",
      endDate: "2026-07-07",
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
      countryCode: "us",
      regionCode: "US-CT",
      countryName: "United States",
      regionName: "Connecticut",
      publicHolidays: usCtHolidays,
      customHolidays: [],
      holidayMetadata: TEST_META,
    });

    expect(weekendOverlap.ok).toBe(true);
    if (weekendOverlap.ok) {
      expect(weekendOverlap.data.totalCalendarDays).toBe(7);
      expect(weekendOverlap.data.weekendDaysExcluded).toBe(2);
      expect(weekendOverlap.data.publicHolidaysExcludedCount).toBe(0);
      expect(weekendOverlap.data.workingDays).toBe(5);
      expect(weekendOverlap.data.evaluatedPublicHolidays[0].status).toBe("on-weekend");
    }

    // 2026-10-12 (Mon) to 2026-10-16 (Fri) -> 5 calendar days, 0 weekends, 1 public holiday (deduped) -> 4 working days
    const dupRange = calculateBusinessDaysExcludingHolidays({
      startDate: "2026-10-12",
      endDate: "2026-10-16",
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
      countryCode: "us",
      regionCode: "US-CA",
      countryName: "United States",
      regionName: "California",
      publicHolidays: filterAndNormalizeNagerHolidays(
        SAMPLE_US_2026_NAGER,
        "us",
        "US-CA"
      ),
      customHolidays: [],
      holidayMetadata: TEST_META,
    });

    expect(dupRange.ok).toBe(true);
    if (dupRange.ok) {
      expect(dupRange.data.publicHolidaysExcludedCount).toBe(1);
      expect(dupRange.data.workingDays).toBe(4);
    }
  });

  it("handles custom holiday addition, removal, weekend overlap, and public holiday overlap without double counting", () => {
    const publicHolidays = filterAndNormalizeNagerHolidays(
      SAMPLE_US_2026_NAGER,
      "us",
      "federal"
    );

    const customHolidays: CustomHolidayItem[] = [
      { id: "1", date: "2026-12-24", name: "Christmas Eve Closure" }, // Thu (working day) -> excluded
      { id: "2", date: "2026-12-25", name: "Duplicate Xmas Custom" }, // Fri (matches public) -> not double counted
      { id: "3", date: "2026-12-26", name: "Weekend Retreat" }, // Sat (weekend) -> not double counted
    ];

    // 2026-12-21 (Mon) to 2026-12-27 (Sun): 7 calendar days, 2 weekend days, 1 public (Dec 25), 1 custom (Dec 24) => 3 working days
    const withCustom = calculateBusinessDaysExcludingHolidays({
      startDate: "2026-12-21",
      endDate: "2026-12-27",
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
      countryCode: "us",
      regionCode: "federal",
      countryName: "United States",
      regionName: "Federal (National Only)",
      publicHolidays,
      customHolidays,
      holidayMetadata: TEST_META,
    });

    expect(withCustom.ok).toBe(true);
    if (withCustom.ok) {
      expect(withCustom.data.totalCalendarDays).toBe(7);
      expect(withCustom.data.weekendDaysExcluded).toBe(2);
      expect(withCustom.data.publicHolidaysExcludedCount).toBe(1);
      expect(withCustom.data.customHolidaysExcludedCount).toBe(1);
      expect(withCustom.data.workingDays).toBe(3);

      const statuses = Object.fromEntries(
        withCustom.data.evaluatedCustomHolidays.map((c) => [c.date, c.status])
      );
      expect(statuses["2026-12-24"]).toBe("excluded");
      expect(statuses["2026-12-25"]).toBe("matches-public-holiday");
      expect(statuses["2026-12-26"]).toBe("on-weekend");
    }

    // Removing the weekday custom holiday increases workingDays back to 4
    const afterRemoval = calculateBusinessDaysExcludingHolidays({
      startDate: "2026-12-21",
      endDate: "2026-12-27",
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
      countryCode: "us",
      regionCode: "federal",
      countryName: "United States",
      regionName: "Federal (National Only)",
      publicHolidays,
      customHolidays: customHolidays.filter((c) => c.id !== "1"),
      holidayMetadata: TEST_META,
    });

    expect(afterRemoval.ok && afterRemoval.data.customHolidaysExcludedCount).toBe(0);
    expect(afterRemoval.ok && afterRemoval.data.workingDays).toBe(4);
  });

  it("handles leap years, custom weekend schedules, reversed ranges, and inclusive/exclusive consistency", () => {
    // Leap year range: 2024-02-26 (Mon) to 2024-03-04 (Mon) -> 8 calendar days, 2 weekend days, 1 custom leap day holiday
    const leapRes = calculateBusinessDaysExcludingHolidays({
      startDate: "2024-02-26",
      endDate: "2024-03-04",
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
      countryCode: "us",
      regionCode: "federal",
      countryName: "United States",
      regionName: "Federal (National Only)",
      publicHolidays: [],
      customHolidays: [{ id: "leap", date: "2024-02-29", name: "Leap Day Off" }],
      holidayMetadata: TEST_META,
    });
    expect(leapRes.ok).toBe(true);
    if (leapRes.ok) {
      expect(leapRes.data.totalCalendarDays).toBe(8);
      expect(leapRes.data.weekendDaysExcluded).toBe(2);
      expect(leapRes.data.customHolidaysExcludedCount).toBe(1);
      expect(leapRes.data.workingDays).toBe(5);
    }

    // Custom Fri/Sat weekend on a range with a Friday holiday (2026-04-03 Good Friday in CT):
    // Since Friday is already a weekend day in Fri/Sat config, publicHolidaysExcludedCount must be 0
    const friSatWeekend = calculateBusinessDaysExcludingHolidays({
      startDate: "2026-04-01", // Wed
      endDate: "2026-04-07", // Tue
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: [5, 6],
      countryCode: "us",
      regionCode: "US-CT",
      countryName: "United States",
      regionName: "Connecticut",
      publicHolidays: filterAndNormalizeNagerHolidays(
        SAMPLE_US_2026_NAGER,
        "us",
        "US-CT"
      ),
      customHolidays: [],
      holidayMetadata: TEST_META,
    });
    expect(friSatWeekend.ok).toBe(true);
    if (friSatWeekend.ok) {
      expect(friSatWeekend.data.weekendDaysExcluded).toBe(2);
      expect(friSatWeekend.data.publicHolidaysExcludedCount).toBe(0);
      expect(friSatWeekend.data.workingDays).toBe(5);
    }

    // Reversed range + exclusive boundary consistency with base calculateBusinessDaysRange
    const baseExclusive = calculateBusinessDaysRange({
      startDate: "2026-05-08",
      endDate: "2026-05-04",
      includeStartDate: false,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    const holidayExclusive = calculateBusinessDaysExcludingHolidays({
      startDate: "2026-05-08",
      endDate: "2026-05-04",
      includeStartDate: false,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
      countryCode: "us",
      regionCode: "federal",
      countryName: "United States",
      regionName: "Federal (National Only)",
      publicHolidays: [],
      customHolidays: [],
      holidayMetadata: TEST_META,
    });
    expect(baseExclusive.ok && holidayExclusive.ok).toBe(true);
    if (baseExclusive.ok && holidayExclusive.ok) {
      expect(holidayExclusive.data.wasReversed).toBe(true);
      expect(holidayExclusive.data.workingDays).toBe(baseExclusive.data.workingDays);
      expect(holidayExclusive.data.totalCalendarDays).toBe(
        baseExclusive.data.totalCalendarDays
      );
    }
  });

  it("rejects invalid dates and all-non-working weeks", () => {
    const invalid = calculateBusinessDaysExcludingHolidays({
      startDate: "2025-02-29",
      endDate: "2025-03-05",
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
      countryCode: "us",
      regionCode: "federal",
      countryName: "United States",
      regionName: "Federal",
      publicHolidays: [],
      customHolidays: [],
      holidayMetadata: TEST_META,
    });
    expect(invalid.ok).toBe(false);

    const allOff = calculateBusinessDaysExcludingHolidays({
      startDate: "2026-05-04",
      endDate: "2026-05-08",
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: [0, 1, 2, 3, 4, 5, 6],
      countryCode: "us",
      regionCode: "federal",
      countryName: "United States",
      regionName: "Federal",
      publicHolidays: [],
      customHolidays: [],
      holidayMetadata: TEST_META,
    });
    expect(allOff.ok).toBe(false);
  });
});

describe("fetchPublicHolidaysForRange API integration, caching, multi-year, and error handling", () => {
  beforeEach(() => {
    clearHolidayCache();
    vi.restoreAllMocks();
  });

  it("fetches multi-year ranges and caches responses to avoid duplicate HTTP requests", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/US/2026")) {
        return new Response(JSON.stringify(SAMPLE_US_2026_NAGER), {
          status: 200,
          headers: { "last-modified": "Fri, 18 Dec 2026 12:00:00 GMT" },
        });
      }
      if (url.endsWith("/US/2027")) {
        return new Response(
          JSON.stringify([
            {
              date: "2027-01-01",
              name: "New Year's Day",
              countryCode: "US",
              nationalHoliday: true,
              subdivisionCodes: null,
              holidayTypes: ["Public", "Bank"],
            },
          ]),
          { status: 200 }
        );
      }
      return new Response("Not Found", { status: 404 });
    });

    vi.stubGlobal("fetch", fetchMock);

    const first = await fetchPublicHolidaysForRange({
      countryCode: "us",
      regionCode: "federal",
      startDate: "2026-12-20",
      endDate: "2027-01-05",
    });

    expect(first.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    if (first.ok) {
      expect(first.metadata.yearsFetched).toEqual([2026, 2027]);
      expect(first.metadata.cached).toBe(false);
      expect(first.holidays.some((h) => h.date === "2026-12-25")).toBe(true);
      expect(first.holidays.some((h) => h.date === "2027-01-01")).toBe(true);
    }

    // Second lookup for same years should hit cache (0 additional fetch calls)
    const second = await fetchPublicHolidaysForRange({
      countryCode: "us",
      regionCode: "US-CA",
      startDate: "2026-12-20",
      endDate: "2027-01-05",
    });

    expect(second.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    if (second.ok) {
      expect(second.metadata.cached).toBe(true);
    }
  });

  it("blocks calculation when holiday API returns unsupported year (400), empty data, or network error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ status: 400 }), { status: 400 }))
    );

    const unsupported = await fetchPublicHolidaysForRange({
      countryCode: "au",
      regionCode: "national",
      startDate: "2040-01-01",
      endDate: "2040-01-10",
    });
    expect(unsupported.ok).toBe(false);
    if (!unsupported.ok) {
      expect(unsupported.errorCode).toBe("UNSUPPORTED_YEAR");
    }

    clearHolidayCache();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify([]), { status: 200 }))
    );
    const emptyRes = await fetchPublicHolidaysForRange({
      countryCode: "us",
      regionCode: "federal",
      startDate: "2026-01-01",
      endDate: "2026-01-10",
    });
    expect(emptyRes.ok).toBe(false);
    if (!emptyRes.ok) {
      expect(emptyRes.errorCode).toBe("EMPTY_UNEXPECTED");
    }

    clearHolidayCache();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("Network down");
      })
    );
    const networkFail = await fetchPublicHolidaysForRange({
      countryCode: "us",
      regionCode: "federal",
      startDate: "2026-01-01",
      endDate: "2026-01-10",
    });
    expect(networkFail.ok).toBe(false);
    if (!networkFail.ok) {
      expect(networkFail.errorCode).toBe("API_ERROR");
    }
  });

  it("expires cached holiday responses after the 24-hour TTL and re-fetches fresh data", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-18T12:00:00.000Z"));

    try {
      const fetchMock = vi.fn(
        async () =>
          new Response(JSON.stringify(SAMPLE_US_2026_NAGER), { status: 200 })
      );
      vi.stubGlobal("fetch", fetchMock);

      // 1st call -> network fetch
      const first = await fetchPublicHolidaysForRange({
        countryCode: "us",
        regionCode: "federal",
        startDate: "2026-12-01",
        endDate: "2026-12-31",
      });
      expect(first.ok && !first.metadata.cached).toBe(true);
      expect(fetchMock).toHaveBeenCalledTimes(1);

      // Advance 23 hours -> still within 24h TTL -> served from cache
      vi.advanceTimersByTime(23 * 60 * 60 * 1000);
      const withinTtl = await fetchPublicHolidaysForRange({
        countryCode: "us",
        regionCode: "federal",
        startDate: "2026-12-01",
        endDate: "2026-12-31",
      });
      expect(withinTtl.ok && withinTtl.metadata.cached).toBe(true);
      expect(fetchMock).toHaveBeenCalledTimes(1);

      // Advance another 2 hours (25 hours total > 24h TTL) -> stale entry evicted & re-fetched
      vi.advanceTimersByTime(2 * 60 * 60 * 1000);
      const afterTtl = await fetchPublicHolidaysForRange({
        countryCode: "us",
        regionCode: "federal",
        startDate: "2026-12-01",
        endDate: "2026-12-31",
      });
      expect(afterTtl.ok && !afterTtl.metadata.cached).toBe(true);
      expect(fetchMock).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });
});
