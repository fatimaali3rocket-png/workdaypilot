import { format } from "date-fns";
import type { DayOfWeek } from "@/types/calculator";
import { parseDateOnly, WEEKDAY_LABELS } from "./dateOnly";

/**
 * Formats a YYYY-MM-DD date string for human display without timezone shift
 * by constructing a local Date at midday solely for formatting.
 */
export function formatDisplayDate(
  isoDate: string,
  pattern = "EEE, MMM d, yyyy"
): string {
  const parts = parseDateOnly(isoDate);
  if (!parts) return isoDate;
  const safeLocalNoon = new Date(parts.year, parts.month - 1, parts.day, 12, 0, 0);
  return format(safeLocalNoon, pattern);
}

export function formatLongDate(isoDate: string): string {
  return formatDisplayDate(isoDate, "EEEE, MMMM d, yyyy");
}

export function formatWeekdayList(days: DayOfWeek[], useLong = false): string {
  if (days.length === 0) return "None (7-day workweek)";
  return days
    .map((d) => (useLong ? WEEKDAY_LABELS[d].long : WEEKDAY_LABELS[d].short))
    .join(", ");
}

export function pluralize(count: number, singular: string, plural?: string): string {
  const form = count === 1 ? singular : (plural ?? `${singular}s`);
  return `${count.toLocaleString("en-US")} ${form}`;
}
