"use client";

import { Calculator, Info, RotateCcw } from "lucide-react";
import { useState } from "react";
import { shiftBusinessDays } from "@/lib/date-calculations/engine";
import {
  DEFAULT_WEEKEND_DAYS,
  MAX_SUPPORTED_YEAR,
  MIN_SUPPORTED_YEAR,
} from "@/lib/date-utils/dateOnly";
import { useClientTodayISO } from "@/lib/date-utils/useClientTodayISO";
import type {
  DayOfWeek,
  ShiftBusinessDaysResult,
  ShiftDirection,
  ValidationIssue,
} from "@/types/calculator";
import { CalculatorErrorAlert } from "./CalculatorErrorAlert";
import { ShiftResultPanel } from "./ShiftResultPanel";
import { WeekendSelector } from "./WeekendSelector";

const QUICK_DAY_OPTIONS = [5, 10, 15, 20, 30, 60, 90];

interface ShiftBusinessDaysCalculatorProps {
  direction: ShiftDirection;
  idPrefix: string;
}

interface SubmittedShiftSnapshot {
  startDate: string;
  daysInput: string;
  nonWorkingDaysKey: string;
}

function toWeekendKey(days: DayOfWeek[]): string {
  return [...days].sort((a, b) => a - b).join(",");
}

export function ShiftBusinessDaysCalculator({
  direction,
  idPrefix,
}: ShiftBusinessDaysCalculatorProps) {
  const isAdd = direction === "add";
  const today = useClientTodayISO();
  const defaultDays = "10";

  const [customStartDate, setCustomStartDate] = useState<string | null>(null);
  const [daysInput, setDaysInput] = useState<string>(defaultDays);
  const [nonWorkingDays, setNonWorkingDays] = useState<DayOfWeek[]>(DEFAULT_WEEKEND_DAYS);
  const [errors, setErrors] = useState<ValidationIssue[]>([]);
  const [customResult, setCustomResult] = useState<
    ShiftBusinessDaysResult | null | undefined
  >(undefined);
  const [submittedSnapshot, setSubmittedSnapshot] =
    useState<SubmittedShiftSnapshot | null>(null);

  const startDate = customStartDate ?? today;
  const currentWeekendKey = toWeekendKey(nonWorkingDays);

  let result: ShiftBusinessDaysResult | null = null;
  let activeSnapshot: SubmittedShiftSnapshot | null = submittedSnapshot;

  if (customResult !== undefined) {
    result = customResult;
  } else {
    const initialOutcome = shiftBusinessDays({
      startDate: today,
      days: defaultDays,
      direction,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    result = initialOutcome.ok ? initialOutcome.data : null;
    activeSnapshot = {
      startDate: today,
      daysInput: defaultDays,
      nonWorkingDaysKey: toWeekendKey(DEFAULT_WEEKEND_DAYS),
    };
  }

  const isResultStale = Boolean(
    result &&
      activeSnapshot &&
      (activeSnapshot.startDate !== startDate ||
        activeSnapshot.daysInput !== daysInput ||
        activeSnapshot.nonWorkingDaysKey !== currentWeekendKey)
  );

  const hasDateError = errors.some((err) => err.field === "startDate");
  const hasDaysError = errors.some((err) => err.field === "days");

  function executeCalculation(
    nextDate: string,
    nextDaysRaw: string,
    nextNonWorking: DayOfWeek[]
  ) {
    const outcome = shiftBusinessDays({
      startDate: nextDate,
      days: nextDaysRaw,
      direction,
      nonWorkingDays: nextNonWorking,
    });
    if (outcome.ok) {
      setErrors([]);
      setCustomResult(outcome.data);
      setSubmittedSnapshot({
        startDate: nextDate,
        daysInput: nextDaysRaw,
        nonWorkingDaysKey: toWeekendKey(nextNonWorking),
      });
    } else {
      setErrors(outcome.errors);
      setCustomResult(null);
      setSubmittedSnapshot(null);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    executeCalculation(startDate, daysInput, nonWorkingDays);
  }

  function handleReset() {
    setCustomStartDate(null);
    setDaysInput(defaultDays);
    setNonWorkingDays(DEFAULT_WEEKEND_DAYS);
    setErrors([]);
    setCustomResult(undefined);
    setSubmittedSnapshot(null);
  }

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
          {isAdd ? "Add Business Days to a Date" : "Subtract Business Days from a Date"}
        </h2>
        <p className="mt-1 text-sm text-[#64748B]">
          {isAdd
            ? "Choose a starting date and the number of working days to move forward."
            : "Choose a reference deadline and the number of working days to count backward."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor={`${idPrefix}-date`}
              className="block text-sm font-medium text-[#172033]"
            >
              {isAdd ? "Start Date" : "Reference Date"}
            </label>
            <input
              id={`${idPrefix}-date`}
              type="date"
              min={`${MIN_SUPPORTED_YEAR}-01-01`}
              max={`${MAX_SUPPORTED_YEAR}-12-31`}
              value={startDate}
              aria-invalid={hasDateError || undefined}
              onChange={(e) => setCustomStartDate(e.target.value)}
              className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#172033] focus:outline-none ${
                hasDateError
                  ? "border-red-400 focus:border-red-500"
                  : "border-[#E2E8F0] focus:border-[#2563EB]"
              }`}
            />
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}-days`}
              className="block text-sm font-medium text-[#172033]"
            >
              {isAdd ? "Business Days to Add" : "Business Days to Subtract"}
            </label>
            <input
              id={`${idPrefix}-days`}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="e.g. 10"
              value={daysInput}
              aria-invalid={hasDaysError || undefined}
              aria-describedby={`${idPrefix}-days-hint`}
              onChange={(e) => setDaysInput(e.target.value)}
              className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#172033] focus:outline-none ${
                hasDaysError
                  ? "border-red-400 focus:border-red-500"
                  : "border-[#E2E8F0] focus:border-[#2563EB]"
              }`}
            />
            <p id={`${idPrefix}-days-hint`} className="mt-1 text-xs text-[#64748B]">
              Enter 0 or a positive whole number (up to 50,000).
            </p>
          </div>
        </div>

        {/* Quick Select Presets */}
        <div>
          <span className="block text-sm font-medium text-[#172033]">
            Quick Business Day Options
          </span>
          <div
            className="mt-2 flex flex-wrap gap-2"
            role="group"
            aria-label="Quick business day presets"
          >
            {QUICK_DAY_OPTIONS.map((preset) => {
              const isSelected = daysInput.trim() === String(preset);
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    const str = String(preset);
                    setDaysInput(str);
                    executeCalculation(startDate, str, nonWorkingDays);
                  }}
                  aria-pressed={isSelected}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                      : "border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#CBD5E1] hover:text-[#172033]"
                  }`}
                >
                  {isAdd ? `+${preset}` : `-${preset}`} days
                </button>
              );
            })}
          </div>
        </div>

        <WeekendSelector
          nonWorkingDays={nonWorkingDays}
          onChange={setNonWorkingDays}
          idPrefix={idPrefix}
        />

        <div className="flex items-start gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs leading-relaxed text-[#64748B]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
          <p>
            <span className="font-semibold text-[#172033]">Counting convention:</span>{" "}
            {isAdd
              ? "Your Start Date is Day 0 (baseline, not counted as the 1st business day). Adding 0 returns the Start Date unchanged; adding 1 or more begins counting from the next working day and skips selected non-working days."
              : "Your Reference Date is Day 0 (baseline). Subtracting 0 returns the Reference Date unchanged; subtracting 1 or more counts backward from the preceding working day and skips selected non-working days."}
          </p>
        </div>

        <CalculatorErrorAlert errors={errors} />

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

      {result && <ShiftResultPanel result={result} isStale={isResultStale} />}
    </section>
  );
}
