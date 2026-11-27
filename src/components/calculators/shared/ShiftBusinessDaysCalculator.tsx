"use client";

import { Calculator, RotateCcw } from "lucide-react";
import { useState } from "react";
import { shiftBusinessDays } from "@/lib/date-calculations/engine";
import { DEFAULT_WEEKEND_DAYS } from "@/lib/date-utils/dateOnly";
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

  const startDate = customStartDate ?? today;

  let result: ShiftBusinessDaysResult | null = null;
  if (customResult !== undefined) {
    result = customResult;
  } else {
    const initialOutcome = shiftBusinessDays({
      startDate,
      days: defaultDays,
      direction,
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
    });
    result = initialOutcome.ok ? initialOutcome.data : null;
  }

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
    } else {
      setErrors(outcome.errors);
      setCustomResult(null);
    }
  }

  function handleDaysChange(rawValue: string) {
    // Prevent negative sign entry cleanly while still letting user clear or type digits
    const sanitized = rawValue.replace(/^-+/, "");
    setDaysInput(sanitized);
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
              value={startDate}
              onChange={(e) => setCustomStartDate(e.target.value)}
              className="mt-1.5 block w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none"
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
              type="number"
              min={0}
              max={50000}
              step={1}
              inputMode="numeric"
              placeholder="e.g. 10"
              value={daysInput}
              onKeyDown={(e) => {
                if (e.key === "-" || e.key === "e" || e.key === "E") {
                  e.preventDefault();
                }
              }}
              onChange={(e) => handleDaysChange(e.target.value)}
              className="mt-1.5 block w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none"
            />
            <p className="mt-1 text-xs text-[#64748B]">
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
              const isSelected = daysInput === String(preset);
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

      {result && <ShiftResultPanel result={result} />}
    </section>
  );
}
