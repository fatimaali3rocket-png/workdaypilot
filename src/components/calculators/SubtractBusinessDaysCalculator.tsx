"use client";

import { ShiftBusinessDaysCalculator } from "./shared/ShiftBusinessDaysCalculator";

export function SubtractBusinessDaysCalculator() {
  return (
    <ShiftBusinessDaysCalculator
      direction="subtract"
      idPrefix="subtract-biz-days"
    />
  );
}
