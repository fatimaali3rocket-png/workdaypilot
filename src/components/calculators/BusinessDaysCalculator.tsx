"use client";

import { DateRangeCalculatorBase } from "./shared/DateRangeCalculatorBase";

export function BusinessDaysCalculator() {
  return (
    <DateRangeCalculatorBase
      idPrefix="biz-days"
      title="Count Working & Business Days"
      subtitle="Select your start and end dates, boundary rules, and non-working weekdays."
      showCountrySelector={true}
      showSwapButton={false}
      showBoundaryControls={true}
      defaultIncludeStart={true}
      defaultIncludeEnd={true}
      primaryResultLabel="Total Working Days"
      secondaryResultLabel="Weekends / Non-Working"
    />
  );
}
