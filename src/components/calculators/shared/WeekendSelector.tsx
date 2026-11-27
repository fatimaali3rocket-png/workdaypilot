"use client";

import { MON_TO_SUN_ORDER, WEEKDAY_LABELS } from "@/lib/date-utils/dateOnly";
import type { DayOfWeek, WeekendPresetId } from "@/types/calculator";

interface WeekendSelectorProps {
  nonWorkingDays: DayOfWeek[];
  onChange: (days: DayOfWeek[]) => void;
  idPrefix?: string;
  showFullGrid?: boolean;
}

const PRESETS: Array<{ id: WeekendPresetId; label: string; days: DayOfWeek[] }> = [
  { id: "sat-sun", label: "Sat & Sun (Standard)", days: [0, 6] },
  { id: "fri-sat", label: "Fri & Sat", days: [5, 6] },
  { id: "sun-only", label: "Sunday only", days: [0] },
];

function detectPreset(days: DayOfWeek[]): WeekendPresetId {
  const sorted = [...days].sort((a, b) => a - b).join(",");
  for (const preset of PRESETS) {
    if ([...preset.days].sort((a, b) => a - b).join(",") === sorted) {
      return preset.id;
    }
  }
  return "custom";
}

export function WeekendSelector({
  nonWorkingDays,
  onChange,
  idPrefix = "weekend",
  showFullGrid = false,
}: WeekendSelectorProps) {
  const activePreset = detectPreset(nonWorkingDays);

  function toggleDay(day: DayOfWeek) {
    const isNonWorking = nonWorkingDays.includes(day);
    if (isNonWorking) {
      onChange(nonWorkingDays.filter((d) => d !== day));
    } else {
      onChange([...nonWorkingDays, day].sort((a, b) => a - b));
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-[#172033]">
          {showFullGrid ? "Weekly Work Schedule" : "Weekend / Non-Working Days"}
        </span>
        <span className="text-xs text-[#64748B]">
          {7 - nonWorkingDays.length} working{" "}
          {7 - nonWorkingDays.length === 1 ? "day" : "days"} / week
        </span>
      </div>

      {/* Preset buttons */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Weekend presets">
        {PRESETS.map((preset) => {
          const isSelected = activePreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onChange([...preset.days])}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                isSelected
                  ? "border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]"
                  : "border-[#E2E8F0] bg-white text-[#64748B] hover:border-[#CBD5E1] hover:text-[#172033]"
              }`}
              aria-pressed={isSelected}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Individual weekday toggles */}
      {showFullGrid ? (
        <div
          className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-7"
          role="group"
          aria-label="Configure each weekday as working or non-working"
        >
          {MON_TO_SUN_ORDER.map((day) => {
            const isNonWorking = nonWorkingDays.includes(day);
            const isWorking = !isNonWorking;
            return (
              <button
                key={day}
                type="button"
                id={`${idPrefix}-day-${day}`}
                onClick={() => toggleDay(day)}
                aria-pressed={isWorking}
                className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-left transition-colors lg:flex-col lg:items-center lg:gap-1.5 lg:text-center cursor-pointer ${
                  isWorking
                    ? "border-[#14B8A6]/60 bg-[#F0FDFA] text-[#115E59]"
                    : "border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]"
                }`}
              >
                <span className="text-sm font-semibold">
                  <span className="lg:hidden">{WEEKDAY_LABELS[day].long}</span>
                  <span className="hidden lg:inline">{WEEKDAY_LABELS[day].short}</span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    isWorking
                      ? "bg-[#14B8A6]/15 text-[#0F766E]"
                      : "bg-[#E2E8F0] text-[#475569]"
                  }`}
                >
                  {isWorking ? "Working" : "Off"}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div
          className="grid grid-cols-4 gap-1.5 sm:grid-cols-7"
          role="group"
          aria-label="Select non-working weekdays"
        >
          {MON_TO_SUN_ORDER.map((day) => {
            const isNonWorking = nonWorkingDays.includes(day);
            return (
              <button
                key={day}
                type="button"
                id={`${idPrefix}-day-${day}`}
                onClick={() => toggleDay(day)}
                aria-pressed={isNonWorking}
                title={`${WEEKDAY_LABELS[day].long}: ${
                  isNonWorking ? "Non-working day" : "Working day"
                }`}
                className={`rounded-lg border py-2 text-center text-xs font-medium transition-colors cursor-pointer ${
                  isNonWorking
                    ? "border-[#163A5F] bg-[#163A5F] text-white"
                    : "border-[#E2E8F0] bg-white text-[#172033] hover:bg-[#F8FAFC]"
                }`}
              >
                <span className="block">{WEEKDAY_LABELS[day].short}</span>
                <span className="mt-0.5 block text-[10px] opacity-80">
                  {isNonWorking ? "Off" : "Work"}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {nonWorkingDays.length >= 7 && (
        <p role="alert" className="text-xs font-medium text-red-600">
          At least one weekday must remain a working day.
        </p>
      )}
    </div>
  );
}
