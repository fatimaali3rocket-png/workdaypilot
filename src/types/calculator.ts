export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface DateParts {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

export type WeekendPresetId = "sat-sun" | "fri-sat" | "sun-only" | "custom";

export type CountryCode = "neutral" | "us" | "uk" | "ca" | "au";

export interface BusinessDaysRangeInput {
  startDate: string;
  endDate: string;
  includeStartDate: boolean;
  includeEndDate: boolean;
  nonWorkingDays: DayOfWeek[];
  allowReversedRange?: boolean;
  countryCode?: CountryCode;
  regionCode?: string;
}

export interface BusinessDaysRangeResult {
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
  totalCalendarDays: number;
  rawCalendarSpanDays: number;
  workingDays: number;
  nonWorkingDaysCount: number;
  weekdayCounts: Record<DayOfWeek, number>;
  explanation: string;
}

export type ShiftDirection = "add" | "subtract";

export interface ShiftBusinessDaysInput {
  startDate: string;
  days: number | string;
  direction: ShiftDirection;
  nonWorkingDays: DayOfWeek[];
  countryCode?: CountryCode;
  regionCode?: string;
}

export interface ShiftBusinessDaysResult {
  direction: ShiftDirection;
  startDate: string;
  finalDate: string;
  businessDaysCount: number;
  calendarDaysElapsed: number;
  nonWorkingDaysSkipped: number;
  nonWorkingDays: DayOfWeek[];
  explanation: string;
}

export interface ValidationIssue {
  field: string;
  message: string;
}

export type CalculationOutcome<T> =
  | { ok: true; data: T; errors: [] }
  | { ok: false; data: null; errors: ValidationIssue[] };
