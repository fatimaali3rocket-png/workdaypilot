import type { Metadata } from "next";
import { AddBusinessDaysCalculator } from "@/components/calculators/AddBusinessDaysCalculator";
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
  title: "Add Business Days",
  description:
    "Add 5, 10, 15, 20, 30, 60, 90, or any custom number of business days to a start date to find an exact future deadline.",
  path: "/add-business-days/",
  keywords: [
    "add business days",
    "add working days to date",
    "deadline calculator",
    "30 business days from today",
  ],
});

const EDITORIAL: ToolEditorialData = {
  whatItDoes:
    "The Add Business Days calculator projects a future target date by stepping forward a chosen number of working days from your start date while skipping weekends or custom non-working days.",
  whoUsesIt: [
    "E-commerce and shipping teams quoting 5-, 10-, or 15-business-day delivery estimates.",
    "Procurement and legal teams setting 30-, 60-, or 90-business-day contract deadlines.",
    "Banking and payments staff estimating clearing or settlement dates.",
    "Project planners scheduling task handoffs across month-end and year-end boundaries.",
  ],
  howToUse: [
    "Pick your Start Date (defaults to today's local date).",
    "Click a quick preset (5, 10, 15, 20, 30, 60, or 90 days) or enter any whole number from 0 to 50,000.",
    "Adjust weekend or non-working weekdays if your team follows a non-standard week.",
    "Press Calculate to see the final deadline date, calendar days elapsed, and non-working days skipped.",
  ],
  howCalculationWorks: [
    "Starting from your chosen date, each step forward checks whether the next calendar day is a working weekday. Non-working days are skipped without incrementing the business-day counter.",
    "Entering 0 business days returns your original start date unchanged. If your start date falls on a Saturday or Sunday and you add 1 business day (with standard Sat/Sun weekends), the calculator skips the weekend and lands on Monday.",
  ],
  limitations: [
    "Public holidays are not automatically skipped in MVP 1.0. If a federal, state, provincial, or bank holiday falls inside your target window, add an extra working day per holiday.",
    "Negative values are disallowed here; use the Subtract Business Days tool to count backward.",
  ],
  faqs: [
    {
      question: "What happens if I add 0 business days?",
      answer:
        "Adding 0 business days returns your exact starting date with 0 calendar days elapsed and 0 non-working days skipped.",
    },
    {
      question: "If I start on a Friday and add 1 business day, what date do I get?",
      answer:
        "With a standard Monday–Friday workweek, adding 1 business day to a Friday skips Saturday and Sunday and lands on the following Monday (3 calendar days elapsed).",
    },
    {
      question: "Can I add large numbers like 180 or 365 business days?",
      answer:
        "Yes. WorkdayPilot computes full weeks mathematically before stepping any remaining days, so adding up to 50,000 business days completes instantaneously.",
    },
  ],
};

export default function AddBusinessDaysPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Add Business Days", path: "/add-business-days/" },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <JsonLd data={buildBreadcrumbSchema(breadcrumbs)} />
      <JsonLd
        data={buildWebApplicationSchema({
          name: "WorkdayPilot Add Business Days Calculator",
          description:
            "Add working days to any start date using quick presets or custom counts while skipping weekends.",
          path: "/add-business-days/",
        })}
      />

      <Breadcrumbs items={breadcrumbs} />

      <header className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-[#163A5F] sm:text-4xl">
          Add Business Days
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#64748B]">
          Find an exact future working date by adding business days to any starting
          date, with one-click presets and a full calculation breakdown.
        </p>
      </header>

      <div className="mt-8">
        <AddBusinessDaysCalculator />
      </div>

      <ToolEditorialContent content={EDITORIAL} />
      <RelatedTools currentSlug="add-business-days" />
    </div>
  );
}
