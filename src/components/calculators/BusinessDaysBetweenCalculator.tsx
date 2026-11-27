"use client";

import { DateRangeCalculatorBase } from "./shared/DateRangeCalculatorBase";

export function BusinessDaysBetweenCalculator() {
  return (
    <DateRangeCalculatorBase
      idPrefix="between-dates"
      title="Business Days Between Two Dates"
      subtitle="Compare two calendar dates, swap endpoints anytime, and verify inclusive or exclusive boundaries."
      showCountrySelector={false}
      showSwapButton={true}
      showBoundaryControls={true}
      defaultIncludeStart={false}
      defaultIncludeEnd={true}
      primaryResultLabel="Working Days Between"
      secondaryResultLabel="Weekend / Non-Working Days"
    />
  );
}
