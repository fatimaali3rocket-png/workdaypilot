"use client";

import { ArrowRight, Calculator, Lock, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { calculateBusinessDaysRange } from "@/lib/date-calculations/engine";
import {
  addCalendarDaysISO,
  DEFAULT_WEEKEND_DAYS,
} from "@/lib/date-utils/dateOnly";
import { formatDisplayDate } from "@/lib/date-utils/formatters";
import { useClientTodayISO } from "@/lib/date-utils/useClientTodayISO";
import type { BusinessDaysRangeResult, ValidationIssue } from "@/types/calculator";
import { CalculatorErrorAlert } from "./CalculatorErrorAlert";

export function QuickHomeCalculator() {
  const today = useClientTodayISO();
  const defaultEnd = addCalendarDaysISO(today, 14) ?? today;

  const [customStartDate, setCustomStartDate] = useState<string | null>(null);
  const [customEndDate, setCustomEndDate] = useState<string | null>(null);
  const [customResult, setCustomResult] = useState<
    BusinessDaysRangeResult | null | undefined
  >(undefined);
  const [errors, setErrors] = useState<ValidationIssue[]>([]);

  const startDate = customStartDate ?? today;
  const endDate = customEndDate ?? defaultEnd;

  let result: BusinessDaysRangeResult | null = null;
  if (customResult !== undefined) {
    result = customResult;
  } else {
    const initialOutcome = calculateBusinessDaysRange({
      startDate,
      endDate,
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    result = initialOutcome.ok ? initialOutcome.data : null;
  }

  function handleCalculate(e: React.FormEvent) {
    e.preventDefault();
    const outcome = calculateBusinessDaysRange({
      startDate,
      endDate,
      includeStartDate: true,
      includeEndDate: true,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    if (outcome.ok) {
      setErrors([]);
      setCustomResult(outcome.data);
    } else {
      setErrors(outcome.errors);
      setCustomResult(null);
    }
  }

  function handleClear() {
    setCustomStartDate("");
    setCustomEndDate("");
    setErrors([]);
    setCustomResult(null);
  }

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-7">
      <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
        <div>
          <h2 className="text-base font-bold text-[#163A5F]">
            Quick Business Days Calculator
          </h2>
          <p className="mt-0.5 text-xs text-[#64748B]">
            Mon–Fri working week • Inclusive start and end dates
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-[#EFF6FF] px-2.5 py-1 text-xs font-medium text-[#2563EB]">
          Instant
        </span>
      </div>

      <form onSubmit={handleCalculate} className="mt-5 space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="home-start-date"
              className="block text-sm font-medium text-[#172033]"
            >
              Start date
            </label>
            <input
              id="home-start-date"
              type="date"
              value={startDate}
              onChange={(e) => setCustomStartDate(e.target.value)}
              className="mt-1.5 block w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="home-end-date"
              className="block text-sm font-medium text-[#172033]"
            >
              End date
            </label>
            <input
              id="home-end-date"
              type="date"
              value={endDate}
              onChange={(e) => setCustomEndDate(e.target.value)}
              className="mt-1.5 block w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none"
            />
          </div>
        </div>

        <CalculatorErrorAlert errors={errors} />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8] cursor-pointer sm:flex-initial"
          >
            <Calculator className="h-4 w-4" aria-hidden="true" />
            <span>Calculate</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#172033] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Clear</span>
          </button>

          <Link
            href="/business-days-calculator/"
            className="inline-flex w-full items-center justify-end gap-1 text-xs font-semibold text-[#2563EB] hover:underline sm:ml-auto sm:w-auto"
          >
            <span>Advanced options</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </form>

      {result && (
        <div
          aria-live="polite"
          className="mt-5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 sm:p-4"
        >
          <div className="grid grid-cols-3 gap-2 text-center sm:gap-3">
            <div className="min-w-0 rounded-lg border border-[#E2E8F0] bg-white p-2.5 sm:p-3">
              <p className="text-xl font-bold text-[#163A5F] tabular-nums sm:text-2xl">
                {result.workingDays.toLocaleString("en-US")}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-[#64748B] sm:text-xs">
                Working days
              </p>
            </div>
            <div className="min-w-0 rounded-lg border border-[#E2E8F0] bg-white p-2.5 sm:p-3">
              <p className="text-xl font-bold text-[#172033] tabular-nums sm:text-2xl">
                {result.totalCalendarDays.toLocaleString("en-US")}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-[#64748B] sm:text-xs">
                Calendar days
              </p>
            </div>
            <div className="min-w-0 rounded-lg border border-[#E2E8F0] bg-white p-2.5 sm:p-3">
              <p className="text-xl font-bold text-[#64748B] tabular-nums sm:text-2xl">
                {result.nonWorkingDaysCount.toLocaleString("en-US")}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-[#64748B] sm:text-xs">
                Weekends
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[#64748B]">
            {formatDisplayDate(result.effectiveStartDate)} to{" "}
            {formatDisplayDate(result.effectiveEndDate)} ({result.workingDays} working{" "}
            {result.workingDays === 1 ? "day" : "days"}).
          </p>
        </div>
      )}

      <div className="mt-4 flex items-center gap-2 text-xs text-[#64748B]">
        <Lock className="h-3.5 w-3.5 shrink-0 text-[#14B8A6]" aria-hidden="true" />
        <span>
          Calculations run locally in your browser. Your dates are never uploaded or stored.
        </span>
      </div>
    </div>
  );
}
