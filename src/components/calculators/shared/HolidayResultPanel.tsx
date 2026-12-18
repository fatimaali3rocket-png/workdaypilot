"use client";

import { AlertCircle, CalendarCheck2, Database, Globe2 } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import type { BusinessDaysExcludingHolidaysResult } from "@/lib/date-calculations/holidayEngine";
import { MON_TO_SUN_ORDER, WEEKDAY_LABELS } from "@/lib/date-utils/dateOnly";
import {
  formatDisplayDate,
  formatLongDate,
  formatWeekdayList,
} from "@/lib/date-utils/formatters";
import type { EvaluatedHolidayItem } from "@/types/holidays";

interface HolidayResultPanelProps {
  result: BusinessDaysExcludingHolidaysResult;
  isStale?: boolean;
}

function getStatusBadge(status: EvaluatedHolidayItem["status"]) {
  switch (status) {
    case "excluded":
      return (
        <span className="inline-flex items-center rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
          Excluded
        </span>
      );
    case "on-weekend":
      return (
        <span className="inline-flex items-center rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[11px] font-medium text-[#475569]">
          On weekend (not double-counted)
        </span>
      );
    case "matches-public-holiday":
      return (
        <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
          Matches public holiday (not double-counted)
        </span>
      );
  }
}

export function HolidayResultPanel({
  result,
  isStale = false,
}: HolidayResultPanelProps) {
  const excludedPublic = result.evaluatedPublicHolidays.filter(
    (h) => h.status === "excluded"
  );
  const excludedCustom = result.evaluatedCustomHolidays.filter(
    (h) => h.status === "excluded"
  );

  const fetchedDateText = new Date(result.holidayMetadata.fetchedAtISO).toLocaleString(
    "en-US",
    {
      dateStyle: "medium",
      timeStyle: "short",
    }
  );

  const copyLines = [
    `BizDayPilot Result (Excluding Holidays)`,
    `Range: ${formatLongDate(result.effectiveStartDate)} to ${formatLongDate(result.effectiveEndDate)}`,
    `Jurisdiction: ${result.countryName} — ${result.regionName}`,
    `Final Working / Business Days: ${result.workingDays.toLocaleString("en-US")}`,
    `Total Calendar Days: ${result.totalCalendarDays.toLocaleString("en-US")}`,
    `Weekend Days Excluded: ${result.weekendDaysExcluded.toLocaleString("en-US")} (${formatWeekdayList(result.nonWorkingDays)})`,
    `Public Holidays Excluded: ${result.publicHolidaysExcludedCount.toLocaleString("en-US")}`,
    `Custom Holidays Excluded: ${result.customHolidaysExcludedCount.toLocaleString("en-US")}`,
    `Boundaries: ${result.includeStartDate ? "Include" : "Exclude"} start date, ${
      result.includeEndDate ? "Include" : "Exclude"
    } end date`,
    `Holiday Data Source: ${result.holidayMetadata.sourceLabel}`,
  ];

  if (excludedPublic.length > 0) {
    copyLines.push(
      `Public Holidays Excluded List: ${excludedPublic
        .map((h) => `${h.date} (${h.name})`)
        .join("; ")}`
    );
  }

  if (excludedCustom.length > 0) {
    copyLines.push(
      `Custom Holidays Excluded List: ${excludedCustom
        .map((h) => `${h.date} (${h.name})`)
        .join("; ")}`
    );
  }

  const allEvaluated = [
    ...result.evaluatedPublicHolidays,
    ...result.evaluatedCustomHolidays,
  ].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div
      aria-live="polite"
      className="mt-6 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Final Business Days
            </span>
            {isStale && (
              <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                Inputs changed — press Calculate to update
              </span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
            <h3 className="text-3xl font-bold text-[#163A5F] tabular-nums sm:text-4xl">
              {result.workingDays.toLocaleString("en-US")}{" "}
              {result.workingDays === 1 ? "Business Day" : "Business Days"}
            </h3>
          </div>
          <p className="mt-1 text-sm text-[#64748B]">
            {formatLongDate(result.effectiveStartDate)} —{" "}
            {formatLongDate(result.effectiveEndDate)}
          </p>
        </div>

        <CopyButton textToCopy={copyLines.join("\n")} />
      </div>

      {/* Jurisdiction & Holiday Source Bar */}
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-xs text-[#64748B]">
        <span className="inline-flex items-center gap-1.5 font-medium text-[#172033]">
          <Globe2 className="h-3.5 w-3.5 text-[#14B8A6]" aria-hidden="true" />
          Calendar: {result.countryName} ({result.regionName})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Database className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
          Source: {result.holidayMetadata.sourceLabel}
        </span>
        <span>
          Updated: {fetchedDateText}
          {result.holidayMetadata.cached ? " (cached)" : ""}
        </span>
        {result.holidayMetadata.upstreamLastModified && (
          <span className="text-[#64748B]">
            API timestamp: {result.holidayMetadata.upstreamLastModified}
          </span>
        )}
      </div>

      {result.holidayMetadata.fallbackNote && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-blue-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
          <span>{result.holidayMetadata.fallbackNote}</span>
        </div>
      )}

      {result.wasReversed && (
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>
            Start date was later than end date, so the range was evaluated chronologically
            from {result.effectiveStartDate} to {result.effectiveEndDate}.
          </span>
        </div>
      )}

      {/* Breakdown Metrics */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Total Calendar Days
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#172033] tabular-nums">
            {result.totalCalendarDays.toLocaleString("en-US")}
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Weekend Days Excluded
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#64748B] tabular-nums">
            {result.weekendDaysExcluded.toLocaleString("en-US")}
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Public Holidays Excluded
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#2563EB] tabular-nums">
            {result.publicHolidaysExcludedCount.toLocaleString("en-US")}
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Custom Holidays Excluded
          </p>
          <p className="mt-1.5 text-2xl font-bold text-[#14B8A6] tabular-nums">
            {result.customHolidaysExcludedCount.toLocaleString("en-US")}
          </p>
        </div>
      </div>

      {/* Explanation & Options Summary */}
      <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-white p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
          How This Was Calculated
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

      {/* Evaluated Holidays List */}
      <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-white p-4">
        <div className="flex items-center gap-2">
          <CalendarCheck2 className="h-4 w-4 text-[#163A5F]" aria-hidden="true" />
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Holidays Evaluated in This Range ({allEvaluated.length})
          </p>
        </div>

        {allEvaluated.length === 0 ? (
          <p className="mt-2.5 text-sm text-[#64748B]">
            No official public holidays or custom holidays fall within the evaluated date
            window.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-[#E2E8F0]">
            {allEvaluated.map((item, idx) => (
              <li
                key={`${item.kind}-${item.date}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#163A5F]">
                      {formatDisplayDate(item.date)}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                        item.kind === "public"
                          ? "bg-[#EFF6FF] text-[#1D4ED8]"
                          : "bg-[#F0FDFA] text-[#0F766E]"
                      }`}
                    >
                      {item.kind === "public" ? "Public" : "Custom"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm font-medium text-[#172033]">
                    {item.name}
                    {item.notes ? (
                      <span className="ml-1.5 text-xs font-normal text-[#64748B]">
                        ({item.notes})
                      </span>
                    ) : null}
                  </p>
                </div>

                {getStatusBadge(item.status)}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Weekday Distribution */}
      {!result.isEmptyRange && (
        <div className="mt-4 rounded-xl border border-[#E2E8F0] bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Calendar Days by Weekday in Evaluated Range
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
