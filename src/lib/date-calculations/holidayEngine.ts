import {
  calculateBusinessDaysRange,
  isWorkingDayOfWeek,
} from "@/lib/date-calculations/engine";
import {
  getDayOfWeekFromEpochDays,
  isoToEpochDays,
} from "@/lib/date-utils/dateOnly";
import { formatWeekdayList } from "@/lib/date-utils/formatters";
import { validateDateString } from "@/lib/validation/dateValidation";
import type { CalculationOutcome, DayOfWeek, ValidationIssue } from "@/types/calculator";
import type {
  CustomHolidayItem,
  EvaluatedHolidayItem,
  HolidayFetchMetadata,
  LiveHolidayCountryCode,
  NormalizedHoliday,
} from "@/types/holidays";

export interface BusinessDaysExcludingHolidaysInput {
  startDate: string;
  endDate: string;
  includeStartDate: boolean;
  includeEndDate: boolean;
  nonWorkingDays: DayOfWeek[];
  allowReversedRange?: boolean;
  countryCode: LiveHolidayCountryCode;
  regionCode: string;
  countryName: string;
  regionName: string;
  publicHolidays: NormalizedHoliday[];
  customHolidays: CustomHolidayItem[];
  holidayMetadata: HolidayFetchMetadata;
}

export interface BusinessDaysExcludingHolidaysResult {
  startDate: string;
  endDate: string;
  effectiveStartDate: string;
  effectiveEndDate: string;
  wasReversed: boolean;
  isSameDay: boolean;
  isEmptyRange: boolean;
  includeStartDate: boolean;
  includeEndDate: boolean;
  nonWorkingDays: DayOfWeek[];
  countryCode: LiveHolidayCountryCode;
  regionCode: string;
  countryName: string;
  regionName: string;
  totalCalendarDays: number;
  weekendDaysExcluded: number;
  publicHolidaysExcludedCount: number;
  customHolidaysExcludedCount: number;
  workingDays: number;
  weekdayCounts: Record<DayOfWeek, number>;
  evaluatedPublicHolidays: EvaluatedHolidayItem[];
  evaluatedCustomHolidays: EvaluatedHolidayItem[];
  holidayMetadata: HolidayFetchMetadata;
  explanation: string;
}

function deduplicateCustomHolidays(
  items: CustomHolidayItem[]
): { items: CustomHolidayItem[]; errors: ValidationIssue[] } {
  const errors: ValidationIssue[] = [];
  const byDate = new Map<string, CustomHolidayItem>();

  for (const item of items) {
    const issue = validateDateString(item.date, "customHolidays", "Custom holiday date");
    if (issue) {
      errors.push(issue);
      continue;
    }

    const trimmedName = item.name.trim();
    if (!trimmedName) {
      errors.push({
        field: "customHolidays",
        message: `Custom holiday on ${item.date} must include a name.`,
      });
      continue;
    }

    const existing = byDate.get(item.date.trim());
    if (!existing) {
      byDate.set(item.date.trim(), {
        id: item.id,
        date: item.date.trim(),
        name: trimmedName,
      });
    } else if (existing.name.toLowerCase() !== trimmedName.toLowerCase()) {
      byDate.set(item.date.trim(), {
        ...existing,
        name: `${existing.name} / ${trimmedName}`,
      });
    }
  }

  return {
    items: Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date)),
    errors,
  };
}

/**
 * Computes final working days after excluding configured weekend days, verified
 * public holidays for the selected jurisdiction, and user custom holidays—while
 * strictly preventing double-counting between weekends, public holidays, and custom holidays.
 */
export function calculateBusinessDaysExcludingHolidays(
  input: BusinessDaysExcludingHolidaysInput
): CalculationOutcome<BusinessDaysExcludingHolidaysResult> {
  const baseRange = calculateBusinessDaysRange({
    startDate: input.startDate,
    endDate: input.endDate,
    includeStartDate: input.includeStartDate,
    includeEndDate: input.includeEndDate,
    nonWorkingDays: input.nonWorkingDays,
    allowReversedRange: input.allowReversedRange,
  });

  const { items: dedupedCustom, errors: customErrors } = deduplicateCustomHolidays(
    input.customHolidays
  );

  if (!baseRange.ok) {
    return {
      ok: false,
      data: null,
      errors: [...baseRange.errors, ...customErrors],
    };
  }

  if (customErrors.length > 0) {
    return { ok: false, data: null, errors: customErrors };
  }

  const range = baseRange.data;
  const loEpoch = isoToEpochDays(range.effectiveStartDate)!;
  const hiEpoch = isoToEpochDays(range.effectiveEndDate)!;
  const evalStartEpoch = range.includeStartDate ? loEpoch : loEpoch + 1;
  const evalEndEpoch = range.includeEndDate ? hiEpoch : hiEpoch - 1;

  const evaluatedPublicHolidays: EvaluatedHolidayItem[] = [];
  const evaluatedCustomHolidays: EvaluatedHolidayItem[] = [];
  const countedPublicHolidayDates = new Set<string>();
  let publicHolidaysExcludedCount = 0;
  let customHolidaysExcludedCount = 0;

  if (!range.isEmptyRange) {
    // 1. Evaluate official public holidays inside [evalStartEpoch, evalEndEpoch]
    const seenPublicDates = new Set<string>();
    const sortedPublic = [...input.publicHolidays].sort((a, b) =>
      a.date.localeCompare(b.date)
    );

    for (const holiday of sortedPublic) {
      if (seenPublicDates.has(holiday.date)) continue;
      const epoch = isoToEpochDays(holiday.date);
      if (epoch === null || epoch < evalStartEpoch || epoch > evalEndEpoch) {
        continue;
      }
      seenPublicDates.add(holiday.date);

      const dow = getDayOfWeekFromEpochDays(epoch);
      if (!isWorkingDayOfWeek(dow, range.nonWorkingDays)) {
        evaluatedPublicHolidays.push({
          date: holiday.date,
          actualDate: holiday.actualDate,
          name: holiday.name,
          kind: "public",
          source: holiday.source,
          notes: holiday.notes,
          status: "on-weekend",
        });
      } else {
        countedPublicHolidayDates.add(holiday.date);
        publicHolidaysExcludedCount += 1;
        evaluatedPublicHolidays.push({
          date: holiday.date,
          actualDate: holiday.actualDate,
          name: holiday.name,
          kind: "public",
          source: holiday.source,
          notes: holiday.notes,
          status: "excluded",
        });
      }
    }

    // 2. Evaluate custom holidays inside [evalStartEpoch, evalEndEpoch] without double-counting
    for (const custom of dedupedCustom) {
      const epoch = isoToEpochDays(custom.date);
      if (epoch === null || epoch < evalStartEpoch || epoch > evalEndEpoch) {
        continue;
      }

      const dow = getDayOfWeekFromEpochDays(epoch);
      if (!isWorkingDayOfWeek(dow, range.nonWorkingDays)) {
        evaluatedCustomHolidays.push({
          date: custom.date,
          name: custom.name,
          kind: "custom",
          status: "on-weekend",
        });
      } else if (countedPublicHolidayDates.has(custom.date)) {
        evaluatedCustomHolidays.push({
          date: custom.date,
          name: custom.name,
          kind: "custom",
          status: "matches-public-holiday",
        });
      } else {
        customHolidaysExcludedCount += 1;
        evaluatedCustomHolidays.push({
          date: custom.date,
          name: custom.name,
          kind: "custom",
          status: "excluded",
        });
      }
    }
  }

  const weekendDaysExcluded = range.nonWorkingDaysCount;
  const workingDays = Math.max(
    0,
    range.totalCalendarDays -
      weekendDaysExcluded -
      publicHolidaysExcludedCount -
      customHolidaysExcludedCount
  );

  const nonWorkingDesc = formatWeekdayList(range.nonWorkingDays);
  const reversalPrefix = range.wasReversed
    ? `Start date was after end date, so the range was evaluated chronologically from ${range.effectiveStartDate} to ${range.effectiveEndDate}. `
    : "";

  const explanation = range.isEmptyRange
    ? range.explanation
    : `${reversalPrefix}Evaluated ${range.totalCalendarDays.toLocaleString("en-US")} calendar ` +
      `${range.totalCalendarDays === 1 ? "day" : "days"} using the ${input.countryName} (${input.regionName}) calendar. ` +
      `Excluded ${weekendDaysExcluded.toLocaleString("en-US")} weekend ${weekendDaysExcluded === 1 ? "day" : "days"} (${nonWorkingDesc}), ` +
      `${publicHolidaysExcludedCount.toLocaleString("en-US")} weekday public ` +
      `${publicHolidaysExcludedCount === 1 ? "holiday" : "holidays"}, and ` +
      `${customHolidaysExcludedCount.toLocaleString("en-US")} additional custom ` +
      `${customHolidaysExcludedCount === 1 ? "holiday" : "holidays"}, leaving ` +
      `${workingDays.toLocaleString("en-US")} final working ${workingDays === 1 ? "day" : "days"}.`;

  return {
    ok: true,
    errors: [],
    data: {
      startDate: range.startDate,
      endDate: range.endDate,
      effectiveStartDate: range.effectiveStartDate,
      effectiveEndDate: range.effectiveEndDate,
      wasReversed: range.wasReversed,
      isSameDay: range.isSameDay,
      isEmptyRange: range.isEmptyRange,
      includeStartDate: range.includeStartDate,
      includeEndDate: range.includeEndDate,
      nonWorkingDays: range.nonWorkingDays,
      countryCode: input.countryCode,
      regionCode: input.regionCode,
      countryName: input.countryName,
      regionName: input.regionName,
      totalCalendarDays: range.totalCalendarDays,
      weekendDaysExcluded,
      publicHolidaysExcludedCount,
      customHolidaysExcludedCount,
      workingDays,
      weekdayCounts: range.weekdayCounts,
      evaluatedPublicHolidays,
      evaluatedCustomHolidays,
      holidayMetadata: input.holidayMetadata,
      explanation,
    },
  };
}
