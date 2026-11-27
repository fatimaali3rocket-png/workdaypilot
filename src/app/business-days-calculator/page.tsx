import type { Metadata } from "next";
import { BusinessDaysCalculator } from "@/components/calculators/BusinessDaysCalculator";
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
  title: "Business Days Calculator",
  description:
    "Count working days, total calendar days, and weekends between two dates with customizable non-working weekdays and boundary rules.",
  path: "/business-days-calculator/",
  keywords: [
    "business days calculator",
    "working days calculator",
    "count business days",
    "workdays between dates",
  ],
});

const EDITORIAL: ToolEditorialData = {
  whatItDoes:
    "The Business Days Calculator counts how many working days, non-working days, and total calendar days fall inside a selected date range. It breaks down every weekday in the interval and shows the exact inclusion rules applied.",
  whoUsesIt: [
    "Project managers estimating billable sprint days or milestone durations.",
    "HR and payroll teams verifying paid working days inside a pay period.",
    "Operations and logistics coordinators calculating transit or processing windows.",
    "Contract administrators checking working-day obligations across calendar months.",
  ],
  howToUse: [
    "Choose your Start Date and End Date using the calendar inputs.",
    "Select whether the start date and end date should be included in the count.",
    "Pick a standard weekend preset or toggle individual non-working weekdays.",
    "Optionally preview the Country / Holiday Calendar selector to see how regional holiday support is structured for future releases.",
    "Click Calculate to view working days, calendar days, and the weekday-by-weekday breakdown.",
  ],
  howCalculationWorks: [
    "WorkdayPilot parses your selected YYYY-MM-DD dates using civil calendar arithmetic rather than local-to-UTC timestamp conversion, which prevents daylight saving time shifts or off-by-one timezone errors.",
    "After applying your start and end boundary checkboxes, the engine counts complete 7-day weeks and any remaining weekdays in O(1) time, then subtracts every occurrence of your configured non-working weekdays.",
  ],
  limitations: [
    "Public holiday exclusion is unavailable in MVP 1.0 until verified national, federal, state, provincial, and regional holiday datasets are added.",
    "If your organization observes national or regional holidays inside the selected range, subtract those dates manually from the working day total.",
    "Supported calendar years span 1900 through 2199.",
  ],
  faqs: [
    {
      question: "Why does the country selector say public holiday exclusion is unavailable?",
      answer:
        "Public holidays differ significantly across states, provinces, and UK nations. Rather than guessing or shipping incomplete dates, MVP 1.0 keeps holiday datasets isolated until verified regional calendars are added.",
    },
    {
      question: "What happens if my start and end dates are the same day?",
      answer:
        "If both 'Include start date' and 'Include end date' are checked, a single working weekday counts as 1 working day and 1 calendar day, while a weekend counts as 0 working days. If either boundary is excluded on the same date, 0 days remain.",
    },
    {
      question: "Does this calculator handle leap years like February 29?",
      answer:
        "Yes. Leap years (divisible by 4, except centuries not divisible by 400) are handled directly in the calendar math, so ranges crossing February 29 count the exact number of calendar and working days.",
    },
  ],
};

export default function BusinessDaysCalculatorPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Business Days Calculator", path: "/business-days-calculator/" },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <JsonLd data={buildBreadcrumbSchema(breadcrumbs)} />
      <JsonLd
        data={buildWebApplicationSchema({
          name: "WorkdayPilot Business Days Calculator",
          description:
            "Count working days, calendar days, and non-working weekdays between two calendar dates.",
          path: "/business-days-calculator/",
        })}
      />

      <Breadcrumbs items={breadcrumbs} />

      <header className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-[#163A5F] sm:text-4xl">
          Business Days Calculator
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#64748B]">
          Calculate exact working days, total calendar days, and weekend days for any
          date range with transparent boundary controls and customizable non-working
          weekdays.
        </p>
      </header>

      <div className="mt-8">
        <BusinessDaysCalculator />
      </div>

      <ToolEditorialContent content={EDITORIAL} />
      <RelatedTools currentSlug="business-days-calculator" />
    </div>
  );
}
