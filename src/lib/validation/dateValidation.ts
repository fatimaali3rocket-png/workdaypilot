import type { DayOfWeek, ValidationIssue } from "@/types/calculator";
import {
  MAX_SUPPORTED_YEAR,
  MIN_SUPPORTED_YEAR,
  parseDateOnly,
} from "@/lib/date-utils/dateOnly";

export const MAX_BUSINESS_DAYS_SHIFT = 50000;
export const MAX_CALENDAR_RANGE_SPAN = 109575; // ~300 years (1900..2199)

export function validateDateString(
  value: string,
  field: string,
  label: string
): ValidationIssue | null {
  if (!value || !value.trim()) {
    return {
      field,
      message: `${label} is required. Please select a valid calendar date.`,
    };
  }

  const trimmed = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return {
      field,
      message: `${label} must be in YYYY-MM-DD format.`,
    };
  }

  const year = Number(trimmed.slice(0, 4));
  if (year < MIN_SUPPORTED_YEAR || year > MAX_SUPPORTED_YEAR) {
    return {
      field,
      message: `${label} must be between ${MIN_SUPPORTED_YEAR} and ${MAX_SUPPORTED_YEAR}.`,
    };
  }

  const parsed = parseDateOnly(trimmed);
  if (!parsed) {
    return {
      field,
      message: `${label} is not a valid calendar date.`,
    };
  }

  return null;
}

export function normalizeNonWorkingDays(days: DayOfWeek[]): DayOfWeek[] {
  const unique = new Set<DayOfWeek>();
  for (const d of days) {
    if (Number.isInteger(d) && d >= 0 && d <= 6) {
      unique.add(d);
    }
  }
  return Array.from(unique).sort((a, b) => a - b);
}

export function validateNonWorkingDays(
  days: DayOfWeek[],
  field = "nonWorkingDays"
): ValidationIssue | null {
  for (const d of days) {
    if (!Number.isInteger(d) || d < 0 || d > 6) {
      return {
        field,
        message: "Weekday configuration contains an invalid day value.",
      };
    }
  }

  const normalized = normalizeNonWorkingDays(days);
  if (normalized.length >= 7) {
    return {
      field,
      message: "At least one working day must be selected in the week.",
    };
  }

  return null;
}

export function validateBusinessDaysInput(
  rawValue: number | string,
  field = "days"
): { value: number | null; issue: ValidationIssue | null } {
  if (typeof rawValue === "string") {
    const trimmed = rawValue.trim();
    if (!trimmed) {
      return {
        value: null,
        issue: {
          field,
          message: "Please enter the number of business days.",
        },
      };
    }
    if (/^-\d+(\.\d*)?$|^-\.\d+$/.test(trimmed)) {
      return {
        value: null,
        issue: {
          field,
          message: "Business days cannot be negative. Enter 0 or a positive whole number.",
        },
      };
    }
    if (/^(\d+\.\d*|\.\d+)$/.test(trimmed)) {
      return {
        value: null,
        issue: {
          field,
          message: "Enter a whole number of business days (decimals are not supported).",
        },
      };
    }
    if (!/^\d+$/.test(trimmed)) {
      return {
        value: null,
        issue: {
          field,
          message: "Enter a valid whole number of business days.",
        },
      };
    }
    const parsed = Number(trimmed);
    return validateBusinessDaysNumber(parsed, field);
  }

  return validateBusinessDaysNumber(rawValue, field);
}

function validateBusinessDaysNumber(
  num: number,
  field: string
): { value: number | null; issue: ValidationIssue | null } {
  if (!Number.isFinite(num)) {
    return {
      value: null,
      issue: {
        field,
        message: "Enter a valid whole number of business days.",
      },
    };
  }

  if (num < 0) {
    return {
      value: null,
      issue: {
        field,
        message: "Business days cannot be negative. Enter 0 or a positive whole number.",
      },
    };
  }

  if (!Number.isInteger(num)) {
    return {
      value: null,
      issue: {
        field,
        message: "Enter a whole number of business days (decimals are not supported).",
      },
    };
  }

  if (num > MAX_BUSINESS_DAYS_SHIFT) {
    return {
      value: null,
      issue: {
        field,
        message: `Enter up to ${MAX_BUSINESS_DAYS_SHIFT.toLocaleString("en-US")} business days to keep calculations accurate and fast.`,
      },
    };
  }

  return { value: num, issue: null };
}
