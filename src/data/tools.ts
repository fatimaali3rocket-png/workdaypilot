export type ToolIconKey =
  | "calendar-days"
  | "calendar-range"
  | "calendar-plus"
  | "calendar-minus"
  | "sliders-horizontal"
  | "calendar-check";

export interface CalculatorToolMeta {
  slug: string;
  href: string;
  title: string;
  shortTitle: string;
  description: string;
  icon: ToolIconKey;
}

export const CALCULATOR_TOOLS: CalculatorToolMeta[] = [
  {
    slug: "business-days-calculator",
    href: "/business-days-calculator/",
    title: "Business Days Calculator",
    shortTitle: "Business Days",
    description:
      "Count working days, calendar days, and weekends between two dates with flexible start and end boundary rules.",
    icon: "calendar-days",
  },
  {
    slug: "business-days-excluding-holidays",
    href: "/business-days-excluding-holidays/",
    title: "Business Days Excluding Holidays",
    shortTitle: "Excluding Holidays",
    description:
      "Count working days while excluding US, UK, Canadian, or Australian public holidays by region plus custom holidays.",
    icon: "calendar-check",
  },
  {
    slug: "business-days-between-dates",
    href: "/business-days-between-dates/",
    title: "Business Days Between Dates",
    shortTitle: "Days Between Dates",
    description:
      "Compare two dates with quick date swapping and explicit inclusive or exclusive range explanations.",
    icon: "calendar-range",
  },
  {
    slug: "add-business-days",
    href: "/add-business-days/",
    title: "Add Business Days",
    shortTitle: "Add Business Days",
    description:
      "Find a future deadline by adding working days from a start date with one-click presets like 5, 10, 30, or 90 days.",
    icon: "calendar-plus",
  },
  {
    slug: "subtract-business-days",
    href: "/subtract-business-days/",
    title: "Subtract Business Days",
    shortTitle: "Subtract Business Days",
    description:
      "Work backward from a target deadline to pinpoint the exact working day to begin tasks or submit paperwork.",
    icon: "calendar-minus",
  },
  {
    slug: "custom-weekend-calculator",
    href: "/custom-weekend-calculator/",
    title: "Custom Weekend Calculator",
    shortTitle: "Custom Weekend",
    description:
      "Configure any combination of working and non-working weekdays for 4-day weeks, shift schedules, or Sunday–Thursday teams.",
    icon: "sliders-horizontal",
  },
];

export function getRelatedTools(currentSlug: string): CalculatorToolMeta[] {
  return CALCULATOR_TOOLS.filter((tool) => tool.slug !== currentSlug);
}
