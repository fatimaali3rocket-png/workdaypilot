"use client";

import {
  ArrowLeftRight,
  Calculator,
  CalendarPlus,
  Info,
  Loader2,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  getLiveHolidayCountryConfig,
  getLiveHolidaySubdivision,
  LIVE_HOLIDAY_COUNTRY_OPTIONS,
} from "@/data/countries/holidayCalendars";
import { calculateBusinessDaysRange } from "@/lib/date-calculations/engine";
import {
  calculateBusinessDaysExcludingHolidays,
  type BusinessDaysExcludingHolidaysResult,
} from "@/lib/date-calculations/holidayEngine";
import {
  addCalendarDaysISO,
  DEFAULT_WEEKEND_DAYS,
  MAX_SUPPORTED_YEAR,
  MIN_SUPPORTED_YEAR,
} from "@/lib/date-utils/dateOnly";
import { formatDisplayDate } from "@/lib/date-utils/formatters";
import { useClientTodayISO } from "@/lib/date-utils/useClientTodayISO";
import { fetchPublicHolidaysForRange } from "@/lib/holidays/providers";
import { validateDateString } from "@/lib/validation/dateValidation";
import type { DayOfWeek, ValidationIssue } from "@/types/calculator";
import type { CustomHolidayItem, LiveHolidayCountryCode } from "@/types/holidays";
import { CalculatorErrorAlert } from "./shared/CalculatorErrorAlert";
import { HolidayResultPanel } from "./shared/HolidayResultPanel";
import { WeekendSelector } from "./shared/WeekendSelector";

interface SubmittedSnapshot {
  startDate: string;
  endDate: string;
  includeStartDate: boolean;
  includeEndDate: boolean;
  countryCode: LiveHolidayCountryCode;
  regionCode: string;
  weekendKey: string;
  customKey: string;
}

function toWeekendKey(days: DayOfWeek[]): string {
  return [...days].sort((a, b) => a - b).join(",");
}

function toCustomKey(items: CustomHolidayItem[]): string {
  return items
    .map((item) => `${item.date}:${item.name.trim()}`)
    .sort()
    .join("|");
}

export function BusinessDaysExcludingHolidaysCalculator() {
  const idPrefix = "biz-days-holidays";
  const today = useClientTodayISO();
  const defaultEnd = addCalendarDaysISO(today, 30) ?? today;

  const [customStartDate, setCustomStartDate] = useState<string | null>(null);
  const [customEndDate, setCustomEndDate] = useState<string | null>(null);
  const [includeStartDate, setIncludeStartDate] = useState<boolean>(true);
  const [includeEndDate, setIncludeEndDate] = useState<boolean>(true);
  const [countryCode, setCountryCode] = useState<LiveHolidayCountryCode>("us");
  const [regionCode, setRegionCode] = useState<string>("federal");
  const [nonWorkingDays, setNonWorkingDays] = useState<DayOfWeek[]>(
    DEFAULT_WEEKEND_DAYS
  );

  // Custom holidays state
  const [customHolidays, setCustomHolidays] = useState<CustomHolidayItem[]>([]);
  const [customDateInput, setCustomDateInput] = useState<string>("");
  const [customNameInput, setCustomNameInput] = useState<string>("");
  const [customFormError, setCustomFormError] = useState<string | null>(null);

  // Async calculation state
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errors, setErrors] = useState<ValidationIssue[]>([]);
  const [result, setResult] =
    useState<BusinessDaysExcludingHolidaysResult | null>(null);
  const [snapshot, setSnapshot] = useState<SubmittedSnapshot | null>(null);

  const requestCounterRef = useRef(0);
  const hasAutoLoadedRef = useRef(false);

  const startDate = customStartDate ?? today;
  const endDate = customEndDate ?? defaultEnd;

  const countryConfig = getLiveHolidayCountryConfig(countryCode);
  const currentWeekendKey = toWeekendKey(nonWorkingDays);
  const currentCustomKey = toCustomKey(customHolidays);

  const isResultStale = Boolean(
    result &&
      snapshot &&
      (snapshot.startDate !== startDate ||
        snapshot.endDate !== endDate ||
        snapshot.includeStartDate !== includeStartDate ||
        snapshot.includeEndDate !== includeEndDate ||
        snapshot.countryCode !== countryCode ||
        snapshot.regionCode !== regionCode ||
        snapshot.weekendKey !== currentWeekendKey ||
        snapshot.customKey !== currentCustomKey)
  );

  const boundarySummary =
    includeStartDate && includeEndDate
      ? "Inclusive range: both start and end dates are counted."
      : !includeStartDate && includeEndDate
        ? "Half-open range: start date is excluded; end date is included."
        : includeStartDate && !includeEndDate
          ? "Half-open range: start date is included; end date is excluded."
          : "Exclusive range: neither start date nor end date is counted.";

  async function executeCalculation(params: {
    startDate: string;
    endDate: string;
    includeStartDate: boolean;
    includeEndDate: boolean;
    countryCode: LiveHolidayCountryCode;
    regionCode: string;
    nonWorkingDays: DayOfWeek[];
    customHolidays: CustomHolidayItem[];
  }) {
    // Run date & weekday validation synchronously first before triggering any API call
    const baseValidation = calculateBusinessDaysRange({
      startDate: params.startDate,
      endDate: params.endDate,
      includeStartDate: params.includeStartDate,
      includeEndDate: params.includeEndDate,
      nonWorkingDays: params.nonWorkingDays,
    });

    if (!baseValidation.ok) {
      setErrors(baseValidation.errors);
      setResult(null);
      setSnapshot(null);
      return;
    }

    const reqId = ++requestCounterRef.current;
    setIsLoading(true);
    setErrors([]);

    const holidayLookup = await fetchPublicHolidaysForRange({
      countryCode: params.countryCode,
      regionCode: params.regionCode,
      startDate: baseValidation.data.effectiveStartDate,
      endDate: baseValidation.data.effectiveEndDate,
    });

    if (reqId !== requestCounterRef.current) return;
    setIsLoading(false);

    if (!holidayLookup.ok) {
      setResult(null);
      setSnapshot(null);
      setErrors([{ field: "holidayApi", message: holidayLookup.message }]);
      return;
    }

    const selectedCountry = getLiveHolidayCountryConfig(params.countryCode);
    const selectedRegion = getLiveHolidaySubdivision(
      params.countryCode,
      params.regionCode
    );

    const outcome = calculateBusinessDaysExcludingHolidays({
      startDate: params.startDate,
      endDate: params.endDate,
      includeStartDate: params.includeStartDate,
      includeEndDate: params.includeEndDate,
      nonWorkingDays: params.nonWorkingDays,
      countryCode: params.countryCode,
      regionCode: selectedRegion.code,
      countryName: selectedCountry.name,
      regionName: selectedRegion.name,
      publicHolidays: holidayLookup.holidays,
      customHolidays: params.customHolidays,
      holidayMetadata: holidayLookup.metadata,
    });

    if (outcome.ok) {
      setErrors([]);
      setResult(outcome.data);
      setSnapshot({
        startDate: params.startDate,
        endDate: params.endDate,
        includeStartDate: params.includeStartDate,
        includeEndDate: params.includeEndDate,
        countryCode: params.countryCode,
        regionCode: params.regionCode,
        weekendKey: toWeekendKey(params.nonWorkingDays),
        customKey: toCustomKey(params.customHolidays),
      });
    } else {
      setResult(null);
      setSnapshot(null);
      setErrors(outcome.errors);
    }
  }

  // Initial load once client local date is resolved
  useEffect(() => {
    if (hasAutoLoadedRef.current) return;
    hasAutoLoadedRef.current = true;
    void executeCalculation({
      startDate: today,
      endDate: defaultEnd,
      includeStartDate: true,
      includeEndDate: true,
      countryCode: "us",
      regionCode: "federal",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
      customHolidays: [],
    });
  }, [today, defaultEnd]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void executeCalculation({
      startDate,
      endDate,
      includeStartDate,
      includeEndDate,
      countryCode,
      regionCode,
      nonWorkingDays,
      customHolidays,
    });
  }

  function handleSwapDates() {
    const nextStart = endDate;
    const nextEnd = startDate;
    setCustomStartDate(nextStart);
    setCustomEndDate(nextEnd);
    void executeCalculation({
      startDate: nextStart,
      endDate: nextEnd,
      includeStartDate,
      includeEndDate,
      countryCode,
      regionCode,
      nonWorkingDays,
      customHolidays,
    });
  }

  function handleAddCustomHoliday() {
    const dateIssue = validateDateString(
      customDateInput,
      "customDate",
      "Custom holiday date"
    );
    if (dateIssue) {
      setCustomFormError(dateIssue.message);
      return;
    }

    const trimmedName = customNameInput.trim();
    if (!trimmedName) {
      setCustomFormError("Please enter a holiday name (for example: Company Retreat).");
      return;
    }

    const normalizedDate = customDateInput.trim();
    const nextCustom: CustomHolidayItem[] = [
      ...customHolidays,
      {
        id: `${normalizedDate}-${Date.now()}`,
        date: normalizedDate,
        name: trimmedName,
      },
    ];

    setCustomHolidays(nextCustom);
    setCustomDateInput("");
    setCustomNameInput("");
    setCustomFormError(null);
  }

  function handleRemoveCustomHoliday(id: string) {
    setCustomHolidays((prev) => prev.filter((item) => item.id !== id));
  }

  function handleReset() {
    setCustomStartDate(null);
    setCustomEndDate(null);
    setIncludeStartDate(true);
    setIncludeEndDate(true);
    setCountryCode("us");
    setRegionCode("federal");
    setNonWorkingDays(DEFAULT_WEEKEND_DAYS);
    setCustomHolidays([]);
    setCustomDateInput("");
    setCustomNameInput("");
    setCustomFormError(null);
    setErrors([]);

    void executeCalculation({
      startDate: today,
      endDate: defaultEnd,
      includeStartDate: true,
      includeEndDate: true,
      countryCode: "us",
      regionCode: "federal",
      nonWorkingDays: DEFAULT_WEEKEND_DAYS,
      customHolidays: [],
    });
  }

  const hasStartError = errors.some((err) => err.field === "startDate");
  const hasEndError = errors.some((err) => err.field === "endDate");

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
          Calculate Business Days Excluding Holidays
        </h2>
        <p className="mt-1 text-sm text-[#64748B]">
          Select your date range, country and regional holiday calendar, weekend schedule,
          and any custom company holidays.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
        {/* Start & End Dates + Swap */}
        <div className="grid items-end gap-4 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label
              htmlFor={`${idPrefix}-start-date`}
              className="block text-sm font-medium text-[#172033]"
            >
              Start Date
            </label>
            <input
              id={`${idPrefix}-start-date`}
              type="date"
              min={`${MIN_SUPPORTED_YEAR}-01-01`}
              max={`${MAX_SUPPORTED_YEAR}-12-31`}
              value={startDate}
              aria-invalid={hasStartError || undefined}
              onChange={(e) => setCustomStartDate(e.target.value)}
              className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#172033] focus:outline-none ${
                hasStartError
                  ? "border-red-400 focus:border-red-500"
                  : "border-[#E2E8F0] focus:border-[#2563EB]"
              }`}
            />
          </div>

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

          <div className="sm:col-span-5">
            <label
              htmlFor={`${idPrefix}-end-date`}
              className="block text-sm font-medium text-[#172033]"
            >
              End Date
            </label>
            <input
              id={`${idPrefix}-end-date`}
              type="date"
              min={`${MIN_SUPPORTED_YEAR}-01-01`}
              max={`${MAX_SUPPORTED_YEAR}-12-31`}
              value={endDate}
              aria-invalid={hasEndError || undefined}
              onChange={(e) => setCustomEndDate(e.target.value)}
              className={`mt-1.5 block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#172033] focus:outline-none ${
                hasEndError
                  ? "border-red-400 focus:border-red-500"
                  : "border-[#E2E8F0] focus:border-[#2563EB]"
              }`}
            />
          </div>
        </div>

        {/* Country & Regional Subdivision Selector */}
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`${idPrefix}-country`}
                className="block text-sm font-medium text-[#172033]"
              >
                Country
              </label>
              <select
                id={`${idPrefix}-country`}
                value={countryCode}
                onChange={(e) => {
                  const nextCountry = e.target.value as LiveHolidayCountryCode;
                  setCountryCode(nextCountry);
                  const nextConfig = getLiveHolidayCountryConfig(nextCountry);
                  setRegionCode(nextConfig.subdivisions[0]?.code ?? "national");
                }}
                className="mt-1.5 block w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none"
              >
                {LIVE_HOLIDAY_COUNTRY_OPTIONS.map((option) => (
                  <option key={option.countryCode} value={option.countryCode}>
                    {option.name} ({option.apiCountryCode})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor={`${idPrefix}-region`}
                className="block text-sm font-medium text-[#172033]"
              >
                {countryConfig.subdivisionLabel}
              </label>
              <select
                id={`${idPrefix}-region`}
                value={regionCode}
                onChange={(e) => setRegionCode(e.target.value)}
                className="mt-1.5 block w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none"
              >
                {countryConfig.subdivisions.map((sub) => (
                  <option key={sub.code} value={sub.code}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-xs text-[#64748B]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
            <span>
              Primary holiday feed:{" "}
              <span className="font-semibold text-[#172033]">
                {countryConfig.primarySourceLabel}
              </span>
              . Only official public/bank holidays matching the selected jurisdiction are
              excluded; school holidays and general observances are ignored.
            </span>
          </div>
        </div>

        {/* Boundary Inclusion Controls */}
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

        {/* Weekend Selector */}
        <WeekendSelector
          nonWorkingDays={nonWorkingDays}
          onChange={setNonWorkingDays}
          idPrefix={idPrefix}
        />

        {/* Custom Holidays Manager */}
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-sm font-medium text-[#172033]">
                Custom Company / Personal Holidays (Optional)
              </span>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Add company closures, local holidays, or PTO days in addition to official
                public holidays.
              </p>
            </div>
            {customHolidays.length > 0 && (
              <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#1D4ED8]">
                {customHolidays.length} added
              </span>
            )}
          </div>

          <div className="mt-3 grid items-end gap-3 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <label
                htmlFor={`${idPrefix}-custom-date`}
                className="block text-xs font-medium text-[#172033]"
              >
                Holiday Date
              </label>
              <input
                id={`${idPrefix}-custom-date`}
                type="date"
                min={`${MIN_SUPPORTED_YEAR}-01-01`}
                max={`${MAX_SUPPORTED_YEAR}-12-31`}
                value={customDateInput}
                onChange={(e) => {
                  setCustomDateInput(e.target.value);
                  if (customFormError) setCustomFormError(null);
                }}
                className="mt-1 block w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-5">
              <label
                htmlFor={`${idPrefix}-custom-name`}
                className="block text-xs font-medium text-[#172033]"
              >
                Holiday Name
              </label>
              <input
                id={`${idPrefix}-custom-name`}
                type="text"
                maxLength={80}
                placeholder="e.g. Company Shutdown"
                value={customNameInput}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCustomHoliday();
                  }
                }}
                onChange={(e) => {
                  setCustomNameInput(e.target.value);
                  if (customFormError) setCustomFormError(null);
                }}
                className="mt-1 block w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#172033] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <button
                type="button"
                onClick={handleAddCustomHoliday}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#163A5F] bg-[#163A5F] px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#102C49] cursor-pointer"
              >
                <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                <span>Add Holiday</span>
              </button>
            </div>
          </div>

          {customFormError && (
            <p role="alert" className="mt-2 text-xs font-medium text-red-600">
              {customFormError}
            </p>
          )}

          {customHolidays.length > 0 && (
            <ul
              className="mt-3 divide-y divide-[#E2E8F0] rounded-lg border border-[#E2E8F0] bg-white px-3"
              aria-label="Selected custom holidays"
            >
              {customHolidays.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-2 text-sm"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-xs font-semibold text-[#163A5F]">
                      {formatDisplayDate(item.date)}
                    </span>
                    <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">
                      •
                    </span>
                    <span className="font-medium text-[#172033]">{item.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveCustomHoliday(item.id)}
                    aria-label={`Remove custom holiday ${item.name} on ${item.date}`}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#64748B] transition-colors hover:bg-red-50 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <CalculatorErrorAlert errors={errors} />

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8] disabled:cursor-wait disabled:opacity-75 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Loading Holidays...</span>
              </>
            ) : (
              <>
                <Calculator className="h-4 w-4" aria-hidden="true" />
                <span>Calculate</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#172033] disabled:opacity-60 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </form>

      {result && <HolidayResultPanel result={result} isStale={isResultStale} />}
    </section>
  );
}
