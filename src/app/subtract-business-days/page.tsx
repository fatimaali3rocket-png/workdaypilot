import type { Metadata } from "next";
import { SubtractBusinessDaysCalculator } from "@/components/calculators/SubtractBusinessDaysCalculator";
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
  title: "Subtract Business Days",
  description:
    "Work backward from a target deadline by subtracting working days while skipping weekends and custom non-working weekdays.",
  path: "/subtract-business-days/",
  keywords: [
    "subtract business days",
    "work backward from deadline",
    "business days before date",
    "reverse deadline calculator",
  ],
});

const EDITORIAL: ToolEditorialData = {
  whatItDoes:
    "The Subtract Business Days calculator works backward from a target deadline or event date to find the exact working day you need to begin preparation, send notice, or approve deliverables.",
  whoUsesIt: [
    "Event and marketing teams scheduling launch checklists backward from a release date.",
    "Human resources and legal teams calculating notice cutoffs prior to an effective date.",
    "Construction and manufacturing schedulers setting material order lead times.",
    "Students and researchers planning milestone drafts ahead of submission dates.",
  ],
  howToUse: [
    "Select your Reference Date (such as a final filing or launch deadline).",
    "Choose a preset (5, 10, 15, 20, 30, 60, or 90 business days) or type a non-negative whole number.",
    "Confirm your weekend schedule.",
    "Click Calculate to see the target start date, calendar days spanned, and skipped weekends.",
  ],
  howCalculationWorks: [
    "Starting from your reference date, the calculator steps backward one calendar day at a time (after jumping full 7-day weeks in O(1) time) and counts only days designated as working days.",
    "For example, subtracting 1 business day from a Monday skips Sunday and Saturday and returns the prior Friday. Entering 0 returns your reference date unchanged.",
  ],
  limitations: [
    "Input validation prevents negative numbers so you never accidentally move forward when subtracting.",
    "Public holidays are not automatically excluded in MVP 1.0; if a holiday falls in the backward window, step back one extra business day per holiday.",
  ],
  faqs: [
    {
      question: "Why does the input reject negative numbers?",
      answer:
        "Because this calculator is dedicated to counting backward, entering a negative value would create ambiguity about direction. Use 0 or a positive integer here, or switch to Add Business Days to move forward.",
    },
    {
      question: "What happens if my reference date is a Sunday and I subtract 1 business day?",
      answer:
        "With standard Saturday–Sunday weekends, subtracting 1 business day from Sunday skips Saturday and lands on the preceding Friday.",
    },
    {
      question: "Does subtracting business days work across year-end like January to December?",
      answer:
        "Yes. Calendar boundaries across months, year-end transitions, and leap years are handled seamlessly using civil calendar arithmetic.",
    },
  ],
};

export default function SubtractBusinessDaysPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Subtract Business Days", path: "/subtract-business-days/" },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <JsonLd data={buildBreadcrumbSchema(breadcrumbs)} />
      <JsonLd
        data={buildWebApplicationSchema({
          name: "WorkdayPilot Subtract Business Days Calculator",
          description:
            "Subtract working days from a reference deadline while skipping weekends and non-working weekdays.",
          path: "/subtract-business-days/",
        })}
      />

      <Breadcrumbs items={breadcrumbs} />

      <header className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-[#163A5F] sm:text-4xl">
          Subtract Business Days
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#64748B]">
          Plan backward from any deadline by subtracting working days, with quick
          presets, weekend controls, and a transparent step-by-step summary.
        </p>
      </header>

      <div className="mt-8">
        <SubtractBusinessDaysCalculator />
      </div>

      <ToolEditorialContent content={EDITORIAL} />
      <RelatedTools currentSlug="subtract-business-days" />
    </div>
  );
}
