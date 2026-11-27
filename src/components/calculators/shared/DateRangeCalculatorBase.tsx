"use client";

import { ArrowLeftRight, Calculator, RotateCcw } from "lucide-react";
import { useState } from "react";
import { calculateBusinessDaysRange } from "@/lib/date-calculations/engine";
import {
  addCalendarDaysISO,
  DEFAULT_WEEKEND_DAYS,
} from "@/lib/date-utils/dateOnly";
import { useClientTodayISO } from "@/lib/date-utils/useClientTodayISO";
import type {
  BusinessDaysRangeResult,
  CountryCode,
  DayOfWeek,
  ValidationIssue,
} from "@/types/calculator";
import { CalculatorErrorAlert } from "./CalculatorErrorAlert";
import { CountryRegionSelector } from "./CountryRegionSelector";
import { RangeResultPanel } from "./RangeResultPanel";
import { WeekendSelector } from "./WeekendSelector";

export interface DateRangeCalculatorBaseProps {
  idPrefix: string;
  title: string;
  subtitle: string;
  showCountrySelector?: boolean;
  showSwapButton?: boolean;
  showBoundaryControls?: boolean;
  defaultIncludeStart?: boolean;
  defaultIncludeEnd?: boolean;
  defaultNonWorkingDays?: DayOfWeek[];
  showFullWeekdayGrid?: boolean;
  primaryResultLabel?: string;
  secondaryResultLabel?: string;
}

export function DateRangeCalculatorBase({
  idPrefix,
  title,
  subtitle,
  showCountrySelector = false,
  showSwapButton = false,
  showBoundaryControls = true,
  defaultIncludeStart = true,
  defaultIncludeEnd = true,
  defaultNonWorkingDays = DEFAULT_WEEKEND_DAYS,
  showFullWeekdayGrid = false,
  primaryResultLabel = "Working Days",
  secondaryResultLabel = "Non-Working / Weekends",
}: DateRangeCalculatorBaseProps) {
  const today = useClientTodayISO();
  const defaultEnd = addCalendarDaysISO(today, 14) ?? today;

  const [customStartDate, setCustomStartDate] = useState<string | null>(null);
  const [customEndDate, setCustomEndDate] = useState<string | null>(null);
  const [includeStartDate, setIncludeStartDate] = useState<boolean>(defaultIncludeStart);
  const [includeEndDate, setIncludeEndDate] = useState<boolean>(defaultIncludeEnd);
  const [nonWorkingDays, setNonWorkingDays] = useState<DayOfWeek[]>(defaultNonWorkingDays);
  const [countryCode, setCountryCode] = useState<CountryCode>("neutral");
  const [regionCode, setRegionCode] = useState<string>("");
  const [errors, setErrors] = useState<ValidationIssue[]>([]);
  const [customResult, setCustomResult] = useState<
    BusinessDaysRangeResult | null | undefined
  >(undefined);

  const startDate = customStartDate ?? today;
  const endDate = customEndDate ?? defaultEnd;

  let result: BusinessDaysRangeResult | null = null;
  if (customResult !== undefined) {
    result = customResult;
  } else {
    const initialOutcome = calculateBusinessDaysRange({
      startDate,
      endDate,
      includeStartDate: defaultIncludeStart,
      includeEndDate: defaultIncludeEnd,
      nonWorkingDays: defaultNonWorkingDays,
    });
    result = initialOutcome.ok ? initialOutcome.data : null;
  }

  function runCalculation(
    nextStart: string,
    nextEnd: string,
    nextIncludeStart: boolean,
    nextIncludeEnd: boolean,
    nextNonWorking: DayOfWeek[]
  ) {
    const outcome = calculateBusinessDaysRange({
      startDate: nextStart,
      endDate: nextEnd,
      includeStartDate: nextIncludeStart,
      includeEndDate: nextIncludeEnd,
      nonWorkingDays: nextNonWorking,
      countryCode,
      regionCode,
    });

    if (outcome.ok) {
      setErrors([]);
      setCustomResult(outcome.data);
    } else {
      setErrors(outcome.errors);
      setCustomResult(null);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    runCalculation(startDate, endDate, includeStartDate, includeEndDate, nonWorkingDays);
  }

  function handleSwapDates() {
    const swappedStart = endDate;
    const swappedEnd = startDate;
    setCustomStartDate(swappedStart);
    setCustomEndDate(swappedEnd);
    runCalculation(
      swappedStart,
      swappedEnd,
      includeStartDate,
      includeEndDate,
      nonWorkingDays
    );
  }

  function handleReset() {
    setCustomStartDate(null);
    setCustomEndDate(null);
    setIncludeStartDate(defaultIncludeStart);
    setIncludeEndDate(defaultIncludeEnd);
    setNonWorkingDays(defaultNonWorkingDays);
    setCountryCode("neutral");
    setRegionCode("");
    setErrors([]);
    setCustomResult(undefined);
  }

  const boundarySummary =
    includeStartDate && includeEndDate
      ? "Inclusive range: both start and end dates are counted."
      : !includeStartDate && includeEndDate
        ? "Half-open range: start date is excluded; end date is included."
        : includeStartDate && !includeEndDate
          ? "Half-open range: start date is included; end date is excluded."
          : "Exclusive range: neither start date nor end date is counted.";

  return (
    <section
      aria-labelledby={`${idPrefix}-card-heading`}
      className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-8"
    >
      <div className="border-b border-[#E2E8F0] pb-4">
        <h2
          id={`${idPrefix}-card-heading`}
          className="text-lg font-bold text-[#163A5F]"
        >
          {title}
        </h2>
        <p className="mt-1 text-sm text-[#64748B]">{subtitle}</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
        {/* Date Inputs + Optional Swap */}
        <div className="grid items-end gap-4 sm:grid-cols-12">
          <div className={showSwapButton ? "sm:col-span-5" : "sm:col-span-6"}>
            <label
              htmlFor={`${idPrefix}-start-date`}
              className="block text-sm font-medium text-[#172033]"
            >
              Start Date
            </label>
            <input
              id={`${idPrefix}-start-date`}
              type="date"
              value={startDate}
              onChange={(e) => setCustomStartDate(e.target.value)}
              className="mt-1.5 block w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          {showSwapButton && (
            <div className="flex justify-center sm:col-span-2">
              <button
                type="button"
                onClick={handleSwapDates}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-xs font-semibold text-[#163A5F] transition-colors hover:bg-[#EFF6FF] hover:text-[#2563EB] cursor-pointer"
                aria-label="Swap start and end dates"
              >
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                <span>Swap</span>
              </button>
            </div>
          )}

          <div className={showSwapButton ? "sm:col-span-5" : "sm:col-span-6"}>
            <label
              htmlFor={`${idPrefix}-end-date`}
              className="block text-sm font-medium text-[#172033]"
            >
              End Date
            </label>
            <input
              id={`${idPrefix}-end-date`}
              type="date"
              value={endDate}
              onChange={(e) => setCustomEndDate(e.target.value)}
              className="mt-1.5 block w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none"
            />
          </div>
        </div>

        {/* Boundary Inclusion Controls */}
        {showBoundaryControls && (
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <span className="block text-sm font-medium text-[#172033]">
              Boundary Options
            </span>
            <div className="mt-2.5 flex flex-wrap gap-6">
              <label className="inline-flex items-center gap-2 text-sm text-[#172033] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeStartDate}
                  onChange={(e) => setIncludeStartDate(e.target.checked)}
                  className="h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span>Include start date</span>
              </label>

              <label className="inline-flex items-center gap-2 text-sm text-[#172033] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeEndDate}
                  onChange={(e) => setIncludeEndDate(e.target.checked)}
                  className="h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span>Include end date</span>
              </label>
            </div>
            <p className="mt-2 text-xs text-[#64748B]">{boundarySummary}</p>
          </div>
        )}

        {/* Weekend / Working Week Selector */}
        <WeekendSelector
          nonWorkingDays={nonWorkingDays}
          onChange={setNonWorkingDays}
          idPrefix={idPrefix}
          showFullGrid={showFullWeekdayGrid}
        />

        {/* Country Selector (Calculator #1) */}
        {showCountrySelector && (
          <CountryRegionSelector
            countryCode={countryCode}
            regionCode={regionCode}
            onCountryChange={setCountryCode}
            onRegionChange={setRegionCode}
            idPrefix={idPrefix}
          />
        )}

        <CalculatorErrorAlert errors={errors} />

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8] cursor-pointer"
          >
            <Calculator className="h-4 w-4" aria-hidden="true" />
            <span>Calculate</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#172033] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </form>

      {result && (
        <RangeResultPanel
          result={result}
          primaryLabel={primaryResultLabel}
          secondaryLabel={secondaryResultLabel}
        />
      )}
    </section>
  );
}
