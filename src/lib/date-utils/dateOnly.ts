import type { DateParts, DayOfWeek } from "@/types/calculator";

const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export const MIN_SUPPORTED_YEAR = 1900;
export const MAX_SUPPORTED_YEAR = 2199;

export const WEEKDAY_LABELS: Record<DayOfWeek, { short: string; long: string }> = {
  0: { short: "Sun", long: "Sunday" },
  1: { short: "Mon", long: "Monday" },
  2: { short: "Tue", long: "Tuesday" },
  3: { short: "Wed", long: "Wednesday" },
  4: { short: "Thu", long: "Thursday" },
  5: { short: "Fri", long: "Friday" },
  6: { short: "Sat", long: "Saturday" },
};

export const MON_TO_SUN_ORDER: DayOfWeek[] = [1, 2, 3, 4, 5, 6, 0];

export const DEFAULT_WEEKEND_DAYS: DayOfWeek[] = [0, 6];

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(year: number, month: number): number {
  switch (month) {
    case 1:
    case 3:
    case 5:
    case 7:
    case 8:
    case 10:
    case 12:
      return 31;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    case 2:
      return isLeapYear(year) ? 29 : 28;
    default:
      return 0;
  }
}

/**
 * Parses a YYYY-MM-DD calendar string into validated integer DateParts.
 * Returns null if format, calendar bounds, or supported year range are invalid.
 */
export function parseDateOnly(value: string): DateParts | null {
  const trimmed = value.trim();
  const match = ISO_DATE_REGEX.exec(trimmed);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    year < MIN_SUPPORTED_YEAR ||
    year > MAX_SUPPORTED_YEAR ||
    month < 1 ||
    month > 12
  ) {
    return null;
  }

  const maxDay = getDaysInMonth(year, month);
  if (day < 1 || day > maxDay) {
    return null;
  }

  return { year, month, day };
}

export function formatDatePartsISO(parts: DateParts): string {
  const y = String(parts.year).padStart(4, "0");
  const m = String(parts.month).padStart(2, "0");
  const d = String(parts.day).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Converts a civil calendar date to days since 1970-01-01 using pure integer arithmetic.
 * Completely immune to local timezones and daylight saving time shifts.
 */
export function civilToEpochDays(parts: DateParts): number {
  const adjustedYear = parts.year - (parts.month <= 2 ? 1 : 0);
  const era = Math.floor(adjustedYear / 400);
  const yoe = adjustedYear - era * 400;
  const doy =
    Math.floor((153 * (parts.month + (parts.month > 2 ? -3 : 9)) + 2) / 5) +
    parts.day -
    1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

/**
 * Inverse of civilToEpochDays: converts days since 1970-01-01 back to DateParts.
 */
export function epochDaysToCivil(epochDays: number): DateParts {
  const shifted = epochDays + 719468;
  const era = Math.floor(shifted / 146097);
  const doe = shifted - era * 146097;
  const yoe = Math.floor(
    (doe -
      Math.floor(doe / 1460) +
      Math.floor(doe / 36524) -
      Math.floor(doe / 146096)) /
      365
  );
  const y = yoe + era * 400;
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const day = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const month = mp + (mp < 10 ? 3 : -9);
  const year = y + (month <= 2 ? 1 : 0);
  return { year, month, day };
}

export function epochDaysToISO(epochDays: number): string {
  return formatDatePartsISO(epochDaysToCivil(epochDays));
}

export function isoToEpochDays(isoDate: string): number | null {
  const parts = parseDateOnly(isoDate);
  if (!parts) return null;
  return civilToEpochDays(parts);
}

/**
 * Returns DayOfWeek (0 = Sunday .. 6 = Saturday) for a given epoch day count.
 * 1970-01-01 (epochDays = 0) was a Thursday (4).
 */
export function getDayOfWeekFromEpochDays(epochDays: number): DayOfWeek {
  return (((epochDays + 4) % 7) + 7) % 7 as DayOfWeek;
}

export function getDayOfWeekFromISO(isoDate: string): DayOfWeek | null {
  const epochDays = isoToEpochDays(isoDate);
  if (epochDays === null) return null;
  return getDayOfWeekFromEpochDays(epochDays);
}

/**
 * Returns today's local calendar date as YYYY-MM-DD (browser/system local calendar).
 */
export function getTodayLocalISO(): string {
  const now = new Date();
  return formatDatePartsISO({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  });
}

export function addCalendarDaysISO(isoDate: string, deltaDays: number): string | null {
  const epochDays = isoToEpochDays(isoDate);
  if (epochDays === null) return null;
  return epochDaysToISO(epochDays + deltaDays);
}
