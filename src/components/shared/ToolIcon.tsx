import {
  CalendarCheck,
  CalendarDays,
  CalendarMinus,
  CalendarPlus,
  CalendarRange,
  SlidersHorizontal,
} from "lucide-react";
import type { ToolIconKey } from "@/data/tools";

interface ToolIconProps {
  icon: ToolIconKey;
  className?: string;
}

export function ToolIcon({ icon, className = "h-5 w-5" }: ToolIconProps) {
  switch (icon) {
    case "calendar-days":
      return <CalendarDays className={className} aria-hidden="true" />;
    case "calendar-range":
      return <CalendarRange className={className} aria-hidden="true" />;
    case "calendar-plus":
      return <CalendarPlus className={className} aria-hidden="true" />;
    case "calendar-minus":
      return <CalendarMinus className={className} aria-hidden="true" />;
    case "sliders-horizontal":
      return <SlidersHorizontal className={className} aria-hidden="true" />;
    case "calendar-check":
      return <CalendarCheck className={className} aria-hidden="true" />;
  }
}
