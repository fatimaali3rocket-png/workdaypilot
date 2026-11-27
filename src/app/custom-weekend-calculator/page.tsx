import type { Metadata } from "next";
import { CustomWeekendCalculator } from "@/components/calculators/CustomWeekendCalculator";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { JsonLd } from "@/components/shared/JsonLd";
import { RelatedTools } from "@/components/shared/RelatedTools";
import {
  ToolEditorialContent,
  type ToolEditorialData,
} from "@/components/shared/ToolEditorialContent";
import { createPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbSchema,
  buildWebApplicationSchema,
} from "@/lib/seo/structuredData";

export const metadata: Metadata = createPageMetadata({
  title: "Custom Weekend Calculator",
  description:
    "Configure any Monday-through-Sunday working week and calculate exact working days, non-working days, and calendar days across a date range.",
  path: "/custom-weekend-calculator/",
  keywords: [
    "custom weekend calculator",
    "4 day workweek calculator",
    "custom working days calculator",
    "shift schedule day counter",
  ],
});

const EDITORIAL: ToolEditorialData = {
  whatItDoes:
    "The Custom Weekend Calculator lets you define any custom weekly schedule by toggling Monday through Sunday individually as Working or Off, then computes exact working days, non-working days, and calendar days for your chosen dates.",
  whoUsesIt: [
    "Companies operating a 4-day workweek (such as Monday–Thursday or Tuesday–Friday).",
    "Retail, hospitality, healthcare, and support teams working Saturday shifts with mid-week days off.",
    "International collaborators coordinating with Sunday–Thursday workweeks.",
    "Freelancers and contractors tracking availability across specific days of the week.",
  ],
  howToUse: [
    "Select your Start Date and End Date, and verify whether both boundary dates should be included.",
    "Click any weekday card from Monday to Sunday to toggle it between Working and Off (or start from a preset).",
    "Ensure at least one weekday remains marked as Working.",
    "Click Calculate to view total working days, non-working days, calendar days, and per-weekday counts.",
  ],
  howCalculationWorks: [
    "Each weekday in your evaluated interval is tallied individually in O(1) time. Every weekday you mark as Off is summed into Total Non-Working Days, and the remaining days form Total Working Days.",
    "Validation guarantees that at least one weekday stays active as a working day so schedules remain meaningful.",
  ],
  limitations: [
    "Rotating biweekly schedules (for example, alternating every other Friday off) cannot be represented by a single weekly pattern.",
    "Public holidays are not automatically excluded in MVP 1.0.",
  ],
  faqs: [
    {
      question: "Can I mark all seven days as non-working?",
      answer:
        "No. At least one day of the week must remain marked as a working day; otherwise a validation alert prompts you to enable at least one weekday.",
    },
    {
      question: "Can I use this for a 6-day or 7-day operation?",
      answer:
        "Yes. Toggle Saturday (or both Saturday and Sunday) to Working to calculate capacity for 6-day retail schedules or continuous 7-day operations.",
    },
    {
      question: "How do I model a Monday–Thursday 4-day workweek?",
      answer:
        "Click Friday in the weekly schedule grid so Friday, Saturday, and Sunday show as Off while Monday through Thursday remain Working, then click Calculate.",
    },
  ],
};

export default function CustomWeekendCalculatorPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Custom Weekend Calculator", path: "/custom-weekend-calculator/" },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <JsonLd data={buildBreadcrumbSchema(breadcrumbs)} />
      <JsonLd
        data={buildWebApplicationSchema({
          name: "WorkdayPilot Custom Weekend Calculator",
          description:
            "Customize working and non-working days from Monday through Sunday and calculate working days across any date range.",
          path: "/custom-weekend-calculator/",
        })}
      />

      <Breadcrumbs items={breadcrumbs} />

      <header className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-[#163A5F] sm:text-4xl">
          Custom Weekend Calculator
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#64748B]">
          Customize which days of the week are working or non-working—ideal for 4-day
          workweeks, weekend shifts, and regional schedules.
        </p>
      </header>

      <div className="mt-8">
        <CustomWeekendCalculator />
      </div>

      <ToolEditorialContent content={EDITORIAL} />
      <RelatedTools currentSlug="custom-weekend-calculator" />
    </div>
  );
}
