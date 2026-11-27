"use client";

import { ShiftBusinessDaysCalculator } from "./shared/ShiftBusinessDaysCalculator";

export function AddBusinessDaysCalculator() {
  return (
    <ShiftBusinessDaysCalculator direction="add" idPrefix="add-biz-days" />
  );
}
