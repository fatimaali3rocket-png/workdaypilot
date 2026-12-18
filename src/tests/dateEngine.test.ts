import { describe, expect, it } from "vitest";
import { getCountryProfile } from "@/data/countries";
import { getVerifiedHolidaysForRange, isHolidaySupportEnabled } from "@/data/holidays";
import {
  calculateBusinessDaysRange,
  shiftBusinessDays,
} from "@/lib/date-calculations/engine";
import { validateBusinessDaysInput } from "@/lib/validation/dateValidation";
import {
  DEFAULT_WEEKEND_DAYS,
  getDayOfWeekFromISO,
  isLeapYear,
  parseDateOnly,
} from "@/lib/date-utils/dateOnly";
import { formatDisplayDate } from "@/lib/date-utils/formatters";
import type { DayOfWeek } from "@/types/calculator";

describe("Date-only calendar utilities", () => {
  it("handles leap year rules accurately", () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2025)).toBe(false);
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(1900)).toBe(false);
    expect(parseDateOnly("2024-02-29")).toEqual({ year: 2024, month: 2, day: 29 });
    expect(parseDateOnly("2025-02-29")).toBeNull();
    expect(parseDateOnly("2026-04-31")).toBeNull();
  });

  it("computes consistent weekdays without timezone shifts", () => {
    // 2026-05-04 is a Monday (1), 2026-05-08 is a Friday (5)
    expect(getDayOfWeekFromISO("2026-05-04")).toBe(1);
    expect(getDayOfWeekFromISO("2026-05-08")).toBe(5);
    expect(getDayOfWeekFromISO("2026-05-09")).toBe(6);
    expect(getDayOfWeekFromISO("2026-05-10")).toBe(0);
    expect(formatDisplayDate("2026-05-04")).toBe("Mon, May 4, 2026");
  });
});

describe("calculateBusinessDaysRange", () => {
  it("counts Monday to Friday working days inclusively", () => {
    const res = calculateBusinessDaysRange({
      startDate: "2026-05-04", // Mon
      endDate: "2026-05-08", // Fri
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.data.totalCalendarDays).toBe(5);
    expect(res.data.workingDays).toBe(5);
    expect(res.data.nonWorkingDaysCount).toBe(0);
  });

  it("handles weekend-only date ranges", () => {
    const res = calculateBusinessDaysRange({
      startDate: "2026-05-02", // Sat
      endDate: "2026-05-03", // Sun
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.data.totalCalendarDays).toBe(2);
    expect(res.data.workingDays).toBe(0);
    expect(res.data.nonWorkingDaysCount).toBe(2);
  });

  it("excludes Saturday and Sunday across multi-week ranges", () => {
    const res = calculateBusinessDaysRange({
      startDate: "2026-05-04", // Mon
      endDate: "2026-05-15", // Fri next week
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.data.totalCalendarDays).toBe(12);
    expect(res.data.workingDays).toBe(10);
    expect(res.data.nonWorkingDaysCount).toBe(2);
  });

  it("supports custom weekend configurations (Fri/Sat and 4-day week)", () => {
    // 2026-05-03 (Sun) to 2026-05-07 (Thu) with Fri/Sat off -> 5 working days
    const friSat = calculateBusinessDaysRange({
      startDate: "2026-05-03",
      endDate: "2026-05-07",
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: [5, 6],
    });
    expect(friSat.ok).toBe(true);
    if (friSat.ok) {
      expect(friSat.data.workingDays).toBe(5);
      expect(friSat.data.nonWorkingDaysCount).toBe(0);
    }

    // Mon-Sun with Fri, Sat, Sun off (4-day workweek)
    const fourDay = calculateBusinessDaysRange({
      startDate: "2026-05-04",
      endDate: "2026-05-10",
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: [5, 6, 0],
    });
    expect(fourDay.ok).toBe(true);
    if (fourDay.ok) {
      expect(fourDay.data.totalCalendarDays).toBe(7);
      expect(fourDay.data.workingDays).toBe(4);
      expect(fourDay.data.nonWorkingDaysCount).toBe(3);
    }
  });

  it("handles leap year ranges accurately", () => {
    // 2024-02-28 (Wed) to 2024-03-01 (Fri) -> Wed, Thu (Feb 29), Fri = 3 working days
    const leap = calculateBusinessDaysRange({
      startDate: "2024-02-28",
      endDate: "2024-03-01",
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(leap.ok).toBe(true);
    if (leap.ok) {
      expect(leap.data.totalCalendarDays).toBe(3);
      expect(leap.data.workingDays).toBe(3);
    }
  });

  it("handles month-end and year-end transitions accurately", () => {
    // 2025-12-29 (Mon) to 2026-01-05 (Mon) -> 8 calendar days: Mon,Tue,Wed,Thu,Fri,Sat,Sun,Mon -> 6 working days
    const yearEnd = calculateBusinessDaysRange({
      startDate: "2025-12-29",
      endDate: "2026-01-05",
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(yearEnd.ok).toBe(true);
    if (yearEnd.ok) {
      expect(yearEnd.data.totalCalendarDays).toBe(8);
      expect(yearEnd.data.workingDays).toBe(6);
      expect(yearEnd.data.nonWorkingDaysCount).toBe(2);
    }
  });

  it("handles identical start and end dates under inclusive and exclusive boundaries", () => {
    const sameInclusive = calculateBusinessDaysRange({
      startDate: "2026-05-04", // Mon
      endDate: "2026-05-04",
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(sameInclusive.ok).toBe(true);
    if (sameInclusive.ok) {
      expect(sameInclusive.data.isSameDay).toBe(true);
      expect(sameInclusive.data.totalCalendarDays).toBe(1);
      expect(sameInclusive.data.workingDays).toBe(1);
    }

    const sameWeekend = calculateBusinessDaysRange({
      startDate: "2026-05-02", // Sat
      endDate: "2026-05-02",
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(sameWeekend.ok).toBe(true);
    if (sameWeekend.ok) {
      expect(sameWeekend.data.totalCalendarDays).toBe(1);
      expect(sameWeekend.data.workingDays).toBe(0);
      expect(sameWeekend.data.nonWorkingDaysCount).toBe(1);
    }

    const sameExclusive = calculateBusinessDaysRange({
      startDate: "2026-05-04",
      endDate: "2026-05-04",
      includeStartDate: false,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(sameExclusive.ok).toBe(true);
    if (sameExclusive.ok) {
      expect(sameExclusive.data.isEmptyRange).toBe(true);
      expect(sameExclusive.data.totalCalendarDays).toBe(0);
      expect(sameExclusive.data.workingDays).toBe(0);
    }
  });

  it("handles all four inclusive/exclusive boundary combinations", () => {
    const base = {
      startDate: "2026-05-04", // Mon
      endDate: "2026-05-08", // Fri
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    };

    const bothIn = calculateBusinessDaysRange({
      ...base,
      includeStartDate: true,
      includeEndDate: true,
    });
    const startOutEndIn = calculateBusinessDaysRange({
      ...base,
      includeStartDate: false,
      includeEndDate: true,
    });
    const startInEndOut = calculateBusinessDaysRange({
      ...base,
      includeStartDate: true,
      includeEndDate: false,
    });
    const bothOut = calculateBusinessDaysRange({
      ...base,
      includeStartDate: false,
      includeEndDate: false,
    });

    expect(bothIn.ok && bothIn.data.workingDays).toBe(5);
    expect(startOutEndIn.ok && startOutEndIn.data.workingDays).toBe(4);
    expect(startInEndOut.ok && startInEndOut.data.workingDays).toBe(4);
    expect(bothOut.ok && bothOut.data.workingDays).toBe(3);
  });

  it("handles reversed ranges explicitly", () => {
    const normalized = calculateBusinessDaysRange({
      startDate: "2026-05-08",
      endDate: "2026-05-04",
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(normalized.ok).toBe(true);
    if (normalized.ok) {
      expect(normalized.data.wasReversed).toBe(true);
      expect(normalized.data.effectiveStartDate).toBe("2026-05-04");
      expect(normalized.data.effectiveEndDate).toBe("2026-05-08");
      expect(normalized.data.workingDays).toBe(5);
    }

    const strict = calculateBusinessDaysRange({
      startDate: "2026-05-08",
      endDate: "2026-05-04",
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
      allowReversedRange: false,
    });
    expect(strict.ok).toBe(false);
  });

  it("rejects empty fields, invalid dates, and all-non-working weeks", () => {
    const empty = calculateBusinessDaysRange({
      startDate: "",
      endDate: "2026-05-08",
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(empty.ok).toBe(false);

    const invalidDate = calculateBusinessDaysRange({
      startDate: "2025-02-29",
      endDate: "2025-03-05",
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(invalidDate.ok).toBe(false);

    const allDaysOff = calculateBusinessDaysRange({
      startDate: "2026-05-04",
      endDate: "2026-05-08",
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: [0, 1, 2, 3, 4, 5, 6] as DayOfWeek[],
    });
    expect(allDaysOff.ok).toBe(false);
  });
});

describe("shiftBusinessDays", () => {
  it("returns the exact starting date when adding or subtracting 0 days", () => {
    const addZero = shiftBusinessDays({
      startDate: "2026-05-02", // Saturday
      days: 0,
      direction: "add",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(addZero.ok).toBe(true);
    if (addZero.ok) {
      expect(addZero.data.finalDate).toBe("2026-05-02");
      expect(addZero.data.calendarDaysElapsed).toBe(0);
    }

    const subZero = shiftBusinessDays({
      startDate: "2026-05-04",
      days: 0,
      direction: "subtract",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(subZero.ok).toBe(true);
    if (subZero.ok) {
      expect(subZero.data.finalDate).toBe("2026-05-04");
    }
  });

  it("adds business days across weekends, month-ends, and year-ends", () => {
    // Friday + 1 business day = Monday
    const friPlusOne = shiftBusinessDays({
      startDate: "2026-05-01",
      days: 1,
      direction: "add",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(friPlusOne.ok).toBe(true);
    if (friPlusOne.ok) {
      expect(friPlusOne.data.finalDate).toBe("2026-05-04");
      expect(friPlusOne.data.calendarDaysElapsed).toBe(3);
      expect(friPlusOne.data.nonWorkingDaysSkipped).toBe(2);
    }

    // 2024-02-28 (Wed) + 2 business days = 2024-03-01 (Fri, leap year)
    const leapAdd = shiftBusinessDays({
      startDate: "2024-02-28",
      days: 2,
      direction: "add",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(leapAdd.ok && leapAdd.data.finalDate).toBe("2024-03-01");

    // 2025-12-31 (Wed) + 2 business days = 2026-01-02 (Fri)
    const yearBoundary = shiftBusinessDays({
      startDate: "2025-12-31",
      days: 2,
      direction: "add",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(yearBoundary.ok && yearBoundary.data.finalDate).toBe("2026-01-02");

    // Large shift: 260 business days (52 weeks of 5 working days = 364 calendar days)
    const oneWorkYear = shiftBusinessDays({
      startDate: "2026-05-04",
      days: 260,
      direction: "add",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(oneWorkYear.ok).toBe(true);
    if (oneWorkYear.ok) {
      expect(oneWorkYear.data.calendarDaysElapsed).toBe(364);
      expect(oneWorkYear.data.finalDate).toBe("2027-05-03");
    }
  });

  it("subtracts business days accurately across weekends and boundaries", () => {
    // Monday 2026-05-04 - 1 business day = Friday 2026-05-01
    const monMinusOne = shiftBusinessDays({
      startDate: "2026-05-04",
      days: 1,
      direction: "subtract",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(monMinusOne.ok).toBe(true);
    if (monMinusOne.ok) {
      expect(monMinusOne.data.finalDate).toBe("2026-05-01");
      expect(monMinusOne.data.calendarDaysElapsed).toBe(3);
      expect(monMinusOne.data.nonWorkingDaysSkipped).toBe(2);
    }

    // Sunday 2026-05-03 - 1 business day = Friday 2026-05-01
    const sunMinusOne = shiftBusinessDays({
      startDate: "2026-05-03",
      days: 1,
      direction: "subtract",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(sunMinusOne.ok && sunMinusOne.data.finalDate).toBe("2026-05-01");

    // 2026-01-02 (Fri) - 2 business days = 2025-12-31 (Wed)
    const yearBack = shiftBusinessDays({
      startDate: "2026-01-02",
      days: 2,
      direction: "subtract",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(yearBack.ok && yearBack.data.finalDate).toBe("2025-12-31");
  });

  it("rejects negative numbers, decimals, empty inputs, and invalid workweeks", () => {
    const neg = shiftBusinessDays({
      startDate: "2026-05-04",
      days: -5,
      direction: "subtract",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(neg.ok).toBe(false);

    const decimal = shiftBusinessDays({
      startDate: "2026-05-04",
      days: 2.5,
      direction: "add",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(decimal.ok).toBe(false);

    const emptyDays = shiftBusinessDays({
      startDate: "2026-05-04",
      days: "",
      direction: "add",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(emptyDays.ok).toBe(false);

    const stringDays = shiftBusinessDays({
      startDate: "2026-05-01", // Fri
      days: "1",
      direction: "add",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(stringDays.ok && stringDays.data.finalDate).toBe("2026-05-04");

    const allOff = shiftBusinessDays({
      startDate: "2026-05-04",
      days: 5,
      direction: "add",
      nonWorkingDays: [0, 1, 2, 3, 4, 5, 6],
    });
    expect(allOff.ok).toBe(false);
  });

  it("handles weekend start dates, month-ends, century leap rules, DST transitions, and custom weekends when adding", () => {
    // Saturday + 1 business day (Sat/Sun weekend) -> Monday
    const satPlusOne = shiftBusinessDays({
      startDate: "2026-05-02",
      days: 1,
      direction: "add",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(satPlusOne.ok && satPlusOne.data.finalDate).toBe("2026-05-04");

    // Sunday + 1 business day -> Monday
    const sunPlusOne = shiftBusinessDays({
      startDate: "2026-05-03",
      days: 1,
      direction: "add",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(sunPlusOne.ok && sunPlusOne.data.finalDate).toBe("2026-05-04");

    // Month-end boundary: 2026-01-30 (Fri) + 1 -> 2026-02-02 (Mon)
    const monthEnd = shiftBusinessDays({
      startDate: "2026-01-30",
      days: 1,
      direction: "add",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(monthEnd.ok && monthEnd.data.finalDate).toBe("2026-02-02");

    // Leap day start: 2024-02-29 (Thu) + 1 -> 2024-03-01 (Fri)
    const leapDayStart = shiftBusinessDays({
      startDate: "2024-02-29",
      days: 1,
      direction: "add",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(leapDayStart.ok && leapDayStart.data.finalDate).toBe("2024-03-01");

    // Century leap year (2000 is leap): 2000-02-28 (Mon) + 2 -> 2000-03-01 (Wed)
    const centuryLeap = shiftBusinessDays({
      startDate: "2000-02-28",
      days: 2,
      direction: "add",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(centuryLeap.ok && centuryLeap.data.finalDate).toBe("2000-03-01");

    // Century non-leap year (1900 is not leap): 1900-02-28 (Wed) + 1 -> 1900-03-01 (Thu)
    const centuryNonLeap = shiftBusinessDays({
      startDate: "1900-02-28",
      days: 1,
      direction: "add",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(centuryNonLeap.ok && centuryNonLeap.data.finalDate).toBe("1900-03-01");

    // US DST spring-forward weekend (2026-03-06 Fri + 1 -> 2026-03-09 Mon)
    const dstSpring = shiftBusinessDays({
      startDate: "2026-03-06",
      days: 1,
      direction: "add",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(dstSpring.ok && dstSpring.data.finalDate).toBe("2026-03-09");
    expect(dstSpring.ok && dstSpring.data.calendarDaysElapsed).toBe(3);

    // Custom Fri/Sat weekend: Thu 2026-05-07 + 1 -> Sun 2026-05-10
    const friSatAdd = shiftBusinessDays({
      startDate: "2026-05-07",
      days: 1,
      direction: "add",
      nonWorkingDays: [5, 6],
    });
    expect(friSatAdd.ok && friSatAdd.data.finalDate).toBe("2026-05-10");

    // 7-day workweek (no weekends off): Sat 2026-05-02 + 1 -> Sun 2026-05-03
    const sevenDayAdd = shiftBusinessDays({
      startDate: "2026-05-02",
      days: 1,
      direction: "add",
      nonWorkingDays: [],
    });
    expect(sevenDayAdd.ok && sevenDayAdd.data.finalDate).toBe("2026-05-03");
  });

  it("strictly validates numeric string edge cases and supported year boundaries", () => {
    expect(validateBusinessDaysInput("").issue).not.toBeNull();
    expect(validateBusinessDaysInput("   ").issue).not.toBeNull();
    expect(validateBusinessDaysInput("-5").issue?.message).toContain("negative");
    expect(validateBusinessDaysInput("-2.5").issue?.message).toContain("negative");
    expect(validateBusinessDaysInput("2.5").issue?.message).toContain("decimals");
    expect(validateBusinessDaysInput(".5").issue?.message).toContain("decimals");
    expect(validateBusinessDaysInput("5.").issue?.message).toContain("decimals");
    expect(validateBusinessDaysInput("abc").issue).not.toBeNull();
    expect(validateBusinessDaysInput("1e3").issue).not.toBeNull();
    expect(validateBusinessDaysInput("1,000").issue).not.toBeNull();
    expect(validateBusinessDaysInput("50001").issue?.message).toContain("50,000");
    expect(validateBusinessDaysInput("50000").value).toBe(50000);

    // Year overflow guard (> 2199)
    const yearOverflow = shiftBusinessDays({
      startDate: "2199-12-31",
      days: 1,
      direction: "add",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(yearOverflow.ok).toBe(false);

    // Invalid calendar date
    const invalidStart = shiftBusinessDays({
      startDate: "2025-02-29",
      days: 5,
      direction: "add",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    expect(invalidStart.ok).toBe(false);
  });
});

describe("Public holiday isolation layer", () => {
  it("keeps holiday exclusion disabled and returns no fabricated holidays in MVP 1.0", () => {
    expect(isHolidaySupportEnabled()).toBe(false);
    expect(
      getVerifiedHolidaysForRange({
        countryCode: "us",
        regionCode: "federal",
        startDate: "2026-01-01",
        endDate: "2026-12-31",
      })
    ).toEqual([]);
    expect(getCountryProfile("uk").holidaySupportStatus).toBe("unavailable");
    expect(getCountryProfile("ca").regions.length).toBeGreaterThan(0);
    expect(getCountryProfile("au").regions.length).toBeGreaterThan(0);
  });
});
