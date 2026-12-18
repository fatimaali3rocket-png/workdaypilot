"use client";

import { CopyButton } from "@/components/ui/CopyButton";
import { formatLongDate, formatWeekdayList } from "@/lib/date-utils/formatters";
import type { ShiftBusinessDaysResult } from "@/types/calculator";

interface ShiftResultPanelProps {
  result: ShiftBusinessDaysResult;
  isStale?: boolean;
}

export function ShiftResultPanel({ result, isStale = false }: ShiftResultPanelProps) {
  const isAdd = result.direction === "add";
  const startLabel = isAdd ? "Original Start Date" : "Reference Date";
  const countLabel = isAdd ? "Business Days Added" : "Business Days Subtracted";

  const copySummary = [
    `BizDayPilot Result`,
    `Final Calculated Date: ${formatLongDate(result.finalDate)} (${result.finalDate})`,
    `${startLabel}: ${formatLongDate(result.startDate)} (${result.startDate})`,
    `${countLabel}: ${result.businessDaysCount.toLocaleString("en-US")}`,
    `Calendar Days Elapsed: ${result.calendarDaysElapsed.toLocaleString("en-US")}`,
    `Non-Working Days Skipped: ${result.nonWorkingDaysSkipped.toLocaleString("en-US")} (${formatWeekdayList(result.nonWorkingDays)})`,
  ].join("\n");

  return (
    <div
      aria-live="polite"
      className="mt-6 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Final Calculated Date
            </span>
            {isStale && (
              <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                Inputs changed — press Calculate to update
              </span>
            )}
          </div>
          <h3 className="mt-1 text-2xl font-bold text-[#163A5F] sm:text-3xl">
            {formatLongDate(result.finalDate)}
          </h3>
          <p className="mt-0.5 font-mono text-xs text-[#64748B]">
            ISO date: {result.finalDate}
          </p>
        </div>
        <CopyButton textToCopy={copySummary} />
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-[#64748B]">{startLabel}</p>
          <p className="mt-1 text-sm font-bold text-[#172033]">
            {formatLongDate(result.startDate)}
          </p>
        </div>

        <div className="rounded-xl border border-[#2563EB]/25 bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-[#64748B]">{countLabel}</p>
          <p className="mt-1 text-2xl font-bold text-[#163A5F] tabular-nums">
            {result.businessDaysCount.toLocaleString("en-US")}
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-[#64748B]">Calendar Days Elapsed</p>
          <p className="mt-1 text-2xl font-bold text-[#172033] tabular-nums">
            {result.calendarDaysElapsed.toLocaleString("en-US")}
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-[#64748B]">Non-Working Days Skipped</p>
          <p className="mt-1 text-2xl font-bold text-[#64748B] tabular-nums">
            {result.nonWorkingDaysSkipped.toLocaleString("en-US")}
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-white p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          Calculation Breakdown
        </p>
        <p className="mt-1.5 text-sm leading-relaxed text-[#172033]">
          {result.explanation}
        </p>
      </div>
    </div>
  );
}
