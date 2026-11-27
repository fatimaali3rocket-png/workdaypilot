"use client";

import { DateRangeCalculatorBase } from "./shared/DateRangeCalculatorBase";

export function CustomWeekendCalculator() {
  return (
    <DateRangeCalculatorBase
      idPrefix="custom-weekend"
      title="Custom Working Week & Weekend Calculator"
      subtitle="Mark any weekday from Monday to Sunday as working or non-working, then count days in your date range."
      showCountrySelector={false}
      showSwapButton={true}
      showBoundaryControls={true}
      defaultIncludeStart={true}
      defaultIncludeEnd={true}
      showFullWeekdayGrid={true}
      primaryResultLabel="Total Working Days"
      secondaryResultLabel="Total Non-Working Days"
    />
  );
}
