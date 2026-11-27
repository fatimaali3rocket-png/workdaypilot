import type { Metadata } from "next";
import { BusinessDaysBetweenCalculator } from "@/components/calculators/BusinessDaysBetweenCalculator";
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
  title: "Business Days Between Dates",
  description:
    "Find the exact number of business days between two dates with instant date swapping, weekend controls, and inclusive or exclusive range explanations.",
  path: "/business-days-between-dates/",
  keywords: [
    "business days between dates",
    "working days between two dates",
    "date difference business days",
    "days between dates excluding weekends",
  ],
});

const EDITORIAL: ToolEditorialData = {
  whatItDoes:
    "The Business Days Between Dates tool measures the working-day gap between two calendar dates. It includes a one-click Swap button and defaults to excluding the start date while including the end date—the standard convention when measuring turnaround time from a request date to a completion date.",
  whoUsesIt: [
    "Customer support and SLA managers measuring response times between ticket creation and resolution.",
    "Recruiters and hiring teams tracking business days between interview stages.",
    "Finance and accounting teams reconciling invoice aging or settlement windows.",
    "Legal and compliance specialists checking notice intervals.",
  ],
  howToUse: [
    "Enter your Start Date and End Date. Use the Swap button at any time to reverse the pair.",
    "Adjust the 'Include start date' and 'Include end date' checkboxes to match your contract or SLA wording.",
    "Confirm your weekend days (Saturday & Sunday by default, or select another schedule).",
    "Click Calculate to view the working days between dates, calendar difference, and weekend count.",
  ],
  howCalculationWorks: [
    "By default, 'Include start date' is unchecked and 'Include end date' is checked. For example, from Monday to Friday of the same week, Tuesday, Wednesday, Thursday, and Friday are counted—giving 4 business days of elapsed turnaround.",
    "If you want every workday from Monday through Friday inclusive (5 days), check both boundary boxes. If you need strictly the days strictly in between two dates (excluding both endpoints), uncheck both boxes.",
  ],
  limitations: [
    "If you enter a start date that is later than the end date, WorkdayPilot evaluates the range chronologically and displays a clear notice so you know the endpoints were ordered.",
    "Public and bank holidays are not deducted in MVP 1.0.",
  ],
  faqs: [
    {
      question: "Why are 'Business Days Between Dates' and 'Business Days Calculator' separate?",
      answer:
        "People measuring turnaround between two dates usually exclude the starting date (for example, submitting a form on Monday and receiving approval Wednesday is 2 business days). This tool defaults to that half-open convention and provides a quick Swap button.",
    },
    {
      question: "What does an exclusive range mean?",
      answer:
        "An exclusive range leaves out both the start date and the end date, counting only the full calendar and working days strictly between them.",
    },
    {
      question: "How is the weekend count calculated?",
      answer:
        "The weekend count reflects every non-working weekday inside the evaluated boundary interval—not outside it—so changing boundary checkboxes updates both working days and weekend days consistently.",
    },
  ],
};

export default function BusinessDaysBetweenDatesPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    {
      name: "Business Days Between Dates",
      path: "/business-days-between-dates/",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <JsonLd data={buildBreadcrumbSchema(breadcrumbs)} />
      <JsonLd
        data={buildWebApplicationSchema({
          name: "WorkdayPilot Business Days Between Dates",
          description:
            "Measure working days between two dates with inclusive or exclusive boundary rules and quick date swapping.",
          path: "/business-days-between-dates/",
        })}
      />

      <Breadcrumbs items={breadcrumbs} />

      <header className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-[#163A5F] sm:text-4xl">
          Business Days Between Dates
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#64748B]">
          Measure the exact working days between two dates, swap endpoints in one click,
          and see a clear explanation of whether your interval is inclusive or exclusive.
        </p>
      </header>

      <div className="mt-8">
        <BusinessDaysBetweenCalculator />
      </div>

      <ToolEditorialContent content={EDITORIAL} />
      <RelatedTools currentSlug="business-days-between-dates" />
    </div>
  );
}
