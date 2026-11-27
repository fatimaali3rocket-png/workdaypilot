import type {
  BusinessDaysRangeInput,
  BusinessDaysRangeResult,
  CalculationOutcome,
  DayOfWeek,
  ShiftBusinessDaysInput,
  ShiftBusinessDaysResult,
  ValidationIssue,
} from "@/types/calculator";
import {
  epochDaysToCivil,
  epochDaysToISO,
  getDayOfWeekFromEpochDays,
  isoToEpochDays,
  MAX_SUPPORTED_YEAR,
  MIN_SUPPORTED_YEAR,
} from "@/lib/date-utils/dateOnly";
import { formatWeekdayList } from "@/lib/date-utils/formatters";
import {
  MAX_CALENDAR_RANGE_SPAN,
  normalizeNonWorkingDays,
  validateBusinessDaysInput,
  validateDateString,
  validateNonWorkingDays,
} from "@/lib/validation/dateValidation";

function createEmptyWeekdayCounts(): Record<DayOfWeek, number> {
  return { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
}

export function isWorkingDayOfWeek(
  dayOfWeek: DayOfWeek,
  nonWorkingDays: DayOfWeek[]
): boolean {
  return !nonWorkingDays.includes(dayOfWeek);
}

/**
 * Counts calendar days, working days, non-working days, and per-weekday totals
 * between two dates in O(1) time without timezone or DST drift.
 */
export function calculateBusinessDaysRange(
  input: BusinessDaysRangeInput
): CalculationOutcome<BusinessDaysRangeResult> {
  const errors: ValidationIssue[] = [];

  const startIssue = validateDateString(input.startDate, "startDate", "Start date");
  if (startIssue) errors.push(startIssue);

  const endIssue = validateDateString(input.endDate, "endDate", "End date");
  if (endIssue) errors.push(endIssue);

  const weekdayIssue = validateNonWorkingDays(input.nonWorkingDays);
  if (weekdayIssue) errors.push(weekdayIssue);

  if (errors.length > 0) {
    return { ok: false, data: null, errors };
  }

  const startEpoch = isoToEpochDays(input.startDate)!;
  const endEpoch = isoToEpochDays(input.endDate)!;
  const normalizedNonWorking = normalizeNonWorkingDays(input.nonWorkingDays);

  const allowReversed = input.allowReversedRange ?? true;
  const wasReversed = startEpoch > endEpoch;

  if (wasReversed && !allowReversed) {
    return {
      ok: false,
      data: null,
      errors: [
        {
          field: "endDate",
          message: "End date must be on or after the start date.",
        },
      ],
    };
  }

  const loEpoch = wasReversed ? endEpoch : startEpoch;
  const hiEpoch = wasReversed ? startEpoch : endEpoch;
  const rawCalendarSpanDays = hiEpoch - loEpoch;

  if (rawCalendarSpanDays > MAX_CALENDAR_RANGE_SPAN) {
    return {
      ok: false,
      data: null,
      errors: [
        {
          field: "endDate",
          message: "Date range is too large. Please choose dates within a 300-year span.",
        },
      ],
    };
  }

  const effectiveStartDate = epochDaysToISO(loEpoch);
  const effectiveEndDate = epochDaysToISO(hiEpoch);
  const isSameDay = loEpoch === hiEpoch;

  const evalStartEpoch = input.includeStartDate ? loEpoch : loEpoch + 1;
  const evalEndEpoch = input.includeEndDate ? hiEpoch : hiEpoch - 1;

  const weekdayCounts = createEmptyWeekdayCounts();

  if (evalStartEpoch > evalEndEpoch) {
    const boundaryDesc = describeBoundaries(
      input.includeStartDate,
      input.includeEndDate,
      isSameDay
    );
    return {
      ok: true,
      errors: [],
      data: {
        startDate: input.startDate.trim(),
        endDate: input.endDate.trim(),
        effectiveStartDate,
        effectiveEndDate,
        wasReversed,
        isSameDay,
        isEmptyRange: true,
        includeStartDate: input.includeStartDate,
        includeEndDate: input.includeEndDate,
        nonWorkingDays: normalizedNonWorking,
        totalCalendarDays: 0,
        rawCalendarSpanDays,
        workingDays: 0,
        nonWorkingDaysCount: 0,
        weekdayCounts,
        explanation: `No calendar days remain after applying ${boundaryDesc}.`,
      },
    };
  }

  const totalCalendarDays = evalEndEpoch - evalStartEpoch + 1;
  const fullWeeks = Math.floor(totalCalendarDays / 7);
  const remainder = totalCalendarDays % 7;

  for (let d = 0 as DayOfWeek; d <= 6; d = (d + 1) as DayOfWeek) {
    weekdayCounts[d] = fullWeeks;
  }

  for (let offset = 0; offset < remainder; offset++) {
    const dow = getDayOfWeekFromEpochDays(evalStartEpoch + offset);
    weekdayCounts[dow] += 1;
  }

  let nonWorkingDaysCount = 0;
  for (const nonWorkingDow of normalizedNonWorking) {
    nonWorkingDaysCount += weekdayCounts[nonWorkingDow];
  }

  const workingDays = totalCalendarDays - nonWorkingDaysCount;
  const boundaryDesc = describeBoundaries(
    input.includeStartDate,
    input.includeEndDate,
    isSameDay
  );
  const nonWorkingDesc = formatWeekdayList(normalizedNonWorking);
  const reversalPrefix = wasReversed
    ? `Start date was after end date, so the range was evaluated chronologically from ${effectiveStartDate} to ${effectiveEndDate}. `
    : "";

  const explanation =
    `${reversalPrefix}Evaluated ${totalCalendarDays.toLocaleString("en-US")} calendar ` +
    `${totalCalendarDays === 1 ? "day" : "days"} (${boundaryDesc}). ` +
    `Excluded ${nonWorkingDaysCount.toLocaleString("en-US")} non-working ` +
    `${nonWorkingDaysCount === 1 ? "day" : "days"} (${nonWorkingDesc}), leaving ` +
    `${workingDays.toLocaleString("en-US")} working ${workingDays === 1 ? "day" : "days"}.`;

  return {
    ok: true,
    errors: [],
    data: {
      startDate: input.startDate.trim(),
      endDate: input.endDate.trim(),
      effectiveStartDate,
      effectiveEndDate,
      wasReversed,
      isSameDay,
      isEmptyRange: false,
      includeStartDate: input.includeStartDate,
      includeEndDate: input.includeEndDate,
      nonWorkingDays: normalizedNonWorking,
      totalCalendarDays,
      rawCalendarSpanDays,
      workingDays,
      nonWorkingDaysCount,
      weekdayCounts,
      explanation,
    },
  };
}

function describeBoundaries(
  includeStart: boolean,
  includeEnd: boolean,
  isSameDay: boolean
): string {
  if (isSameDay) {
    return includeStart && includeEnd
      ? "same-day inclusive range"
      : "same-day range with an excluded boundary";
  }
  if (includeStart && includeEnd) return "inclusive of both start and end dates";
  if (!includeStart && includeEnd) return "excluding start date, including end date";
  if (includeStart && !includeEnd) return "including start date, excluding end date";
  return "exclusive of both start and end dates";
}

/**
 * Adds or subtracts a non-negative integer count of business days from a start date
 * in O(1) time while skipping configured non-working weekdays.
 */
export function shiftBusinessDays(
  input: ShiftBusinessDaysInput
): CalculationOutcome<ShiftBusinessDaysResult> {
  const errors: ValidationIssue[] = [];

  const startIssue = validateDateString(
    input.startDate,
    "startDate",
    input.direction === "add" ? "Start date" : "Reference date"
  );
  if (startIssue) errors.push(startIssue);

  const daysValidation = validateBusinessDaysInput(input.days, "days");
  if (daysValidation.issue) errors.push(daysValidation.issue);

  const weekdayIssue = validateNonWorkingDays(input.nonWorkingDays);
  if (weekdayIssue) errors.push(weekdayIssue);

  if (errors.length > 0 || daysValidation.value === null) {
    return { ok: false, data: null, errors };
  }

  const businessDaysCount = daysValidation.value;
  const startEpoch = isoToEpochDays(input.startDate)!;
  const normalizedNonWorking = normalizeNonWorkingDays(input.nonWorkingDays);
  const nonWorkingDesc = formatWeekdayList(normalizedNonWorking);

  if (businessDaysCount === 0) {
    const normalizedStart = epochDaysToISO(startEpoch);
    return {
      ok: true,
      errors: [],
      data: {
        direction: input.direction,
        startDate: normalizedStart,
        finalDate: normalizedStart,
        businessDaysCount: 0,
        calendarDaysElapsed: 0,
        nonWorkingDaysSkipped: 0,
        nonWorkingDays: normalizedNonWorking,
        explanation: `0 business days ${input.direction === "add" ? "added to" : "subtracted from"} ${normalizedStart} returns the original date (${normalizedStart}).`,
      },
    };
  }

  const workingDaysPerWeek = 7 - normalizedNonWorking.length;
  const step = input.direction === "add" ? 1 : -1;

  // Every 7 consecutive calendar days contain exactly `workingDaysPerWeek` working days.
  const fullWeeks = Math.floor((businessDaysCount - 1) / workingDaysPerWeek);
  let remaining = businessDaysCount - fullWeeks * workingDaysPerWeek;
  let cursorEpoch = startEpoch + step * fullWeeks * 7;

  while (remaining > 0) {
    cursorEpoch += step;
    const dow = getDayOfWeekFromEpochDays(cursorEpoch);
    if (isWorkingDayOfWeek(dow, normalizedNonWorking)) {
      remaining -= 1;
    }
  }

  const resultingCivil = epochDaysToCivil(cursorEpoch);
  if (
    resultingCivil.year < MIN_SUPPORTED_YEAR ||
    resultingCivil.year > MAX_SUPPORTED_YEAR
  ) {
    return {
      ok: false,
      data: null,
      errors: [
        {
          field: "days",
          message: `Resulting date falls outside the supported ${MIN_SUPPORTED_YEAR}–${MAX_SUPPORTED_YEAR} range.`,
        },
      ],
    };
  }

  const finalDate = epochDaysToISO(cursorEpoch);
  const normalizedStart = epochDaysToISO(startEpoch);
  const calendarDaysElapsed = Math.abs(cursorEpoch - startEpoch);
  const nonWorkingDaysSkipped = calendarDaysElapsed - businessDaysCount;
  const actionVerb = input.direction === "add" ? "Adding" : "Subtracting";
  const directionPrep = input.direction === "add" ? "after" : "before";

  const explanation =
    `${actionVerb} ${businessDaysCount.toLocaleString("en-US")} business ` +
    `${businessDaysCount === 1 ? "day" : "days"} ${directionPrep} ${normalizedStart} ` +
    `spans ${calendarDaysElapsed.toLocaleString("en-US")} calendar ` +
    `${calendarDaysElapsed === 1 ? "day" : "days"} and skips ` +
    `${nonWorkingDaysSkipped.toLocaleString("en-US")} non-working ` +
    `${nonWorkingDaysSkipped === 1 ? "day" : "days"} (${nonWorkingDesc}), landing on ${finalDate}.`;

  return {
    ok: true,
    errors: [],
    data: {
      direction: input.direction,
      startDate: normalizedStart,
      finalDate,
      businessDaysCount,
      calendarDaysElapsed,
      nonWorkingDaysSkipped,
      nonWorkingDays: normalizedNonWorking,
      explanation,
    },
  };
}
