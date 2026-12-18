import type { Metadata } from "next";
import Link from "next/link";
import { BusinessDaysExcludingHolidaysCalculator } from "@/components/calculators/BusinessDaysExcludingHolidaysCalculator";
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
  title: "Business Days Excluding Holidays Calculator",
  description:
    "Calculate business days between two dates while automatically excluding weekends, official US, UK, Canadian, or Australian public holidays, and custom holidays.",
  path: "/business-days-excluding-holidays/",
  keywords: [
    "business days excluding holidays",
    "working days calculator with holidays",
    "us bank holidays business days",
    "uk bank holidays calculator",
    "canada statutory holidays calculator",
    "australia public holidays calculator",
  ],
});

const EDITORIAL: ToolEditorialData = {
  whatItDoes:
    "The Business Days Excluding Holidays Calculator counts exact working days between two dates while automatically deducting weekend days, official public or bank holidays for your chosen country and state/province/nation, and any custom company holidays you add.",
  whoUsesIt: [
    "Payroll, HR, and finance teams calculating paid working days across regional statutory holidays.",
    "Logistics, banking, and legal teams verifying SLA timelines that skip official bank holidays.",
    "International operations managers coordinating projects across US states, UK nations, Canadian provinces, or Australian states.",
    "Employers and project leads factoring in company-wide closures alongside public holidays.",
  ],
  howToUse: [
    "Select your Start Date and End Date, and use the Boundary Options checkboxes to include or exclude the endpoints.",
    "Choose your Country (US, UK, Canada, or Australia) and specific State, Province, Territory, UK Nation, or National-only calendar.",
    "Adjust your weekend or non-working weekday schedule if your team works outside Monday–Friday.",
    "Optionally add custom company or personal holidays with a date and label before calculating.",
    "Click Calculate to fetch verified holiday calendars and view total calendar days, excluded weekends, excluded public holidays, excluded custom holidays, and final business days.",
  ],
  howCalculationWorks: [
    "BizDayPilot evaluates your date range using date-only civil calendar arithmetic (YYYY-MM-DD) so timezone offsets and daylight saving transitions cannot shift dates off by one day.",
    "Official holidays are loaded by calendar year from Nager.Date REST API v4 (US and Australia, with fallback support for UK and Canada), the official GOV.UK Bank Holidays API for UK jurisdictions (including substitute bank holidays), and the Canada Holidays API for Canadian federal and provincial statutory holidays (including observed dates). School holidays and general observances are filtered out so only public/bank holidays apply.",
    "Every day in the evaluated range is classified strictly once: weekend days are deducted first, public holidays falling on working weekdays are deducted second, and custom holidays on remaining working weekdays are deducted third—ensuring holidays that fall on a weekend or overlap with a custom entry are never subtracted twice.",
  ],
  limitations: [
    "Public holiday coverage depends on the selected upstream API's published years (typically 2025–2031 on Nager.Date v4, 2021–2029 on GOV.UK, and 2016–2033 on Canada Holidays). If holiday data for a selected year is unavailable or fails to load, the calculator blocks misleading '0 holiday' output rather than guessing.",
    "Some local or municipal holidays and company-specific floating holidays vary by employer; use the Custom Holidays section to include them.",
    "Supported calendar years span 1900–2199, with holiday API lookups capped at 15 calendar years per range.",
  ],
  faqs: [
    {
      question: "What happens if a public holiday falls on a Saturday or Sunday?",
      answer:
        "If a public holiday falls on a configured non-working weekend day, it is counted under Weekend Days Excluded and listed as 'On weekend (not double-counted)' so it is never subtracted twice from your working days.",
    },
    {
      question: "Why does choosing a state, province, or UK nation change the result?",
      answer:
        "Public holidays vary significantly by jurisdiction—for example, Scotland has January 2 and St Andrew's Day bank holidays that England & Wales do not, Canadian statutory holidays differ between Ontario and Quebec, and Australian states celebrate different Labour Day or King's Birthday dates.",
    },
    {
      question: "Are school holidays or minor observances excluded?",
      answer:
        "No. BizDayPilot strictly filters Nager.Date holiday types to include only Public and Bank holidays matching your selected national or regional calendar, ignoring School holidays, Optional entries, and general Observances.",
    },
    {
      question: "What if I add a custom holiday on the same date as an official holiday?",
      answer:
        "Official public holidays and custom holidays are deduplicated by date. If a custom holiday matches an already-excluded public holiday on a working weekday, it is flagged as 'Matches public holiday (not double-counted)' and only subtracted once.",
    },
    {
      question: "What happens if a requested year is not supported or the holiday API is offline?",
      answer:
        "Rather than silently reporting zero holidays, the calculator pauses and displays a clear error explaining which years are unavailable or asking you to retry when connectivity returns.",
    },
  ],
};

export default function BusinessDaysExcludingHolidaysPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    {
      name: "Business Days Excluding Holidays",
      path: "/business-days-excluding-holidays/",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <JsonLd data={buildBreadcrumbSchema(breadcrumbs)} />
      <JsonLd
        data={buildWebApplicationSchema({
          name: "BizDayPilot Business Days Excluding Holidays Calculator",
          description:
            "Count working days between two dates while automatically excluding weekends, official US, UK, Canadian, or Australian public holidays, and custom holidays.",
          path: "/business-days-excluding-holidays/",
        })}
      />

      <Breadcrumbs items={breadcrumbs} />

      <header className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-[#163A5F] sm:text-4xl">
          Business Days Excluding Holidays Calculator
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#64748B]">
          Calculate exact working days between two dates while automatically excluding
          weekends, official US, UK, Canadian, and Australian public holidays by
          jurisdiction, plus your own custom company holidays.
        </p>
      </header>

      <div className="mt-8">
        <BusinessDaysExcludingHolidaysCalculator />
      </div>

      <p className="mt-4 text-sm text-[#64748B]">
        Prefer standard weekday math without API lookups? Try the{" "}
        <Link
          href="/business-days-calculator/"
          className="font-medium text-[#2563EB] hover:underline"
        >
          Business Days Calculator
        </Link>
        ,{" "}
        <Link
          href="/add-business-days/"
          className="font-medium text-[#2563EB] hover:underline"
        >
          Add Business Days
        </Link>
        , or{" "}
        <Link
          href="/custom-weekend-calculator/"
          className="font-medium text-[#2563EB] hover:underline"
        >
          Custom Weekend Calculator
        </Link>
        .
      </p>

      <ToolEditorialContent content={EDITORIAL} />
      <RelatedTools currentSlug="business-days-excluding-holidays" />
    </div>
  );
}
