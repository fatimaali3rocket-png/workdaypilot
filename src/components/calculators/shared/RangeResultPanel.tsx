"use client";

import { AlertCircle } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { MON_TO_SUN_ORDER, WEEKDAY_LABELS } from "@/lib/date-utils/dateOnly";
import { formatLongDate, formatWeekdayList } from "@/lib/date-utils/formatters";
import type { BusinessDaysRangeResult } from "@/types/calculator";

interface RangeResultPanelProps {
  result: BusinessDaysRangeResult;
  primaryLabel?: string;
  secondaryLabel?: string;
  showWeekdayBreakdown?: boolean;
}

export function RangeResultPanel({
  result,
  primaryLabel = "Working Days",
  secondaryLabel = "Non-Working / Weekends",
  showWeekdayBreakdown = true,
}: RangeResultPanelProps) {
  const copySummary = [
    `WorkdayPilot Result`,
    `Range: ${formatLongDate(result.effectiveStartDate)} to ${formatLongDate(result.effectiveEndDate)}`,
    `${primaryLabel}: ${result.workingDays.toLocaleString("en-US")}`,
    `Total Calendar Days: ${result.totalCalendarDays.toLocaleString("en-US")}`,
    `${secondaryLabel}: ${result.nonWorkingDaysCount.toLocaleString("en-US")}`,
    `Non-working weekdays: ${formatWeekdayList(result.nonWorkingDays)}`,
    `Boundaries: ${result.includeStartDate ? "Include" : "Exclude"} start date, ${
      result.includeEndDate ? "Include" : "Exclude"
    } end date`,
  ].join("\n");

  return (
    <div
      aria-live="polite"
      className="mt-6 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            Calculation Summary
          </span>
          <h3 className="mt-0.5 text-lg font-bold text-[#163A5F]">
            {formatLongDate(result.effectiveStartDate)} —{" "}
            {formatLongDate(result.effectiveEndDate)}
          </h3>
        </div>
        <CopyButton textToCopy={copySummary} />
      </div>

      {result.wasReversed && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>
            Start date was later than end date, so the range was evaluated chronologically
            from {result.effectiveStartDate} to {result.effectiveEndDate}.
          </span>
        </div>
      )}

      {/* Primary Metrics */}
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#2563EB]/25 bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            {primaryLabel}
          </p>
          <p className="mt-1.5 text-3xl font-bold text-[#163A5F] tabular-nums">
            {result.workingDays.toLocaleString("en-US")}
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Total Calendar Days
          </p>
          <p className="mt-1.5 text-3xl font-bold text-[#172033] tabular-nums">
            {result.totalCalendarDays.toLocaleString("en-US")}
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            {secondaryLabel}
          </p>
          <p className="mt-1.5 text-3xl font-bold text-[#64748B] tabular-nums">
            {result.nonWorkingDaysCount.toLocaleString("en-US")}
          </p>
        </div>
      </div>

      {/* Explanation */}
      <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-white p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          How this was calculated
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-[#172033]">
          {result.explanation}
        </p>

        <dl className="mt-3 grid gap-2 border-t border-[#E2E8F0] pt-3 text-xs text-[#64748B] sm:grid-cols-3">
          <div>
            <dt className="font-medium text-[#172033]">Start Date Boundary</dt>
            <dd>{result.includeStartDate ? "Included" : "Excluded"}</dd>
          </div>
          <div>
            <dt className="font-medium text-[#172033]">End Date Boundary</dt>
            <dd>{result.includeEndDate ? "Included" : "Excluded"}</dd>
          </div>
          <div>
            <dt className="font-medium text-[#172033]">Non-Working Weekdays</dt>
            <dd>{formatWeekdayList(result.nonWorkingDays)}</dd>
          </div>
        </dl>
      </div>

      {showWeekdayBreakdown && !result.isEmptyRange && (
        <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Days by Weekday in Evaluated Range
          </p>
          <div className="mt-2.5 grid grid-cols-4 gap-1.5 text-center sm:grid-cols-7">
            {MON_TO_SUN_ORDER.map((dow) => {
              const isOff = result.nonWorkingDays.includes(dow);
              return (
                <div
                  key={dow}
                  className={`min-w-0 rounded-lg border px-1.5 py-2 ${
                    isOff
                      ? "border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]"
                      : "border-[#14B8A6]/30 bg-[#F0FDFA] text-[#115E59]"
                  }`}
                >
                  <span className="block text-[11px] font-semibold">
                    {WEEKDAY_LABELS[dow].short}
                  </span>
                  <span className="mt-0.5 block text-sm font-bold tabular-nums">
                    {result.weekdayCounts[dow].toLocaleString("en-US")}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
