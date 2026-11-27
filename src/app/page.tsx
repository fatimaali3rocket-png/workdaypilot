import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Lock,
  MonitorSmartphone,
  ShieldCheck,
  Sparkles,
  UserX,
  Zap,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { QuickHomeCalculator } from "@/components/calculators/shared/QuickHomeCalculator";
import { FaqAccordion, type FaqItem } from "@/components/shared/FaqAccordion";
import { JsonLd } from "@/components/shared/JsonLd";
import { ToolIcon } from "@/components/shared/ToolIcon";
import { CALCULATOR_TOOLS } from "@/data/tools";
import { createPageMetadata } from "@/lib/seo/metadata";
import { buildWebApplicationSchema } from "@/lib/seo/structuredData";

export const metadata: Metadata = createPageMetadata({
  title: "WorkdayPilot | Calculate Working Days & Plan Deadlines Smarter",
  description:
    "Calculate business days between dates, add or subtract working days, and customize weekends with fast, accurate, free browser-based calculators.",
  path: "/",
  absoluteTitle: true,
  keywords: [
    "business days calculator",
    "working days calculator",
    "add business days",
    "subtract business days",
    "business days between dates",
    "custom weekend calculator",
  ],
});

const HOME_FAQS: FaqItem[] = [
  {
    question: "What counts as a business day on WorkdayPilot?",
    answer:
      "By default, business days are Monday through Friday, with Saturday and Sunday treated as non-working weekend days. On every WorkdayPilot calculator, you can also customize which days of the week count as working or non-working days.",
  },
  {
    question: "Should I include or exclude the start and end dates?",
    answer:
      "That depends on your use case. If you are counting total working shifts from Monday through Friday of the same week, include both dates (5 working days). If you are measuring working days elapsed after a notice date up to a deadline, exclude the start date and include the end date.",
  },
  {
    question: "Are public holidays automatically excluded?",
    answer:
      "Not in MVP 1.0. Because public and bank holidays vary by country, state, province, and territory (across the US, UK, Canada, and Australia), WorkdayPilot does not deduct unverified holiday dates automatically. The country selector shows how holiday support is structured for future verified releases.",
  },
  {
    question: "How does adding or subtracting 0 business days work?",
    answer:
      "Adding or subtracting 0 business days returns your starting or reference date unchanged without shifting forward or backward.",
  },
  {
    question: "Do my dates stay private?",
    answer:
      "Yes. All date math runs locally inside your web browser using JavaScript. WorkdayPilot does not require an account and does not send or store your selected dates on a server.",
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "1",
    title: "Select your dates.",
    description:
      "Pick a start and end date, or choose a reference date and the number of business days to shift.",
  },
  {
    step: "2",
    title: "Customize weekends or options.",
    description:
      "Choose whether start and end dates are inclusive, or configure any custom non-working weekdays.",
  },
  {
    step: "3",
    title: "Get your calculation instantly.",
    description:
      "Review the exact working day total, calendar span, and a clear explanation you can copy in one click.",
  },
];

const BENEFITS = [
  {
    icon: Sparkles,
    title: "Free to use",
    description: "Every calculator is open and available without paywalls or usage limits.",
  },
  {
    icon: Zap,
    title: "Fast calculations",
    description: "Results compute instantaneously in your browser with zero page reloads.",
  },
  {
    icon: UserX,
    title: "No account required",
    description: "Start calculating deadlines immediately with no sign-up or login wall.",
  },
  {
    icon: CalendarCheck,
    title: "Simple interface",
    description: "Focused inputs and transparent breakdowns replace fragile spreadsheet formulas.",
  },
  {
    icon: MonitorSmartphone,
    title: "Mobile friendly",
    description: "Designed mobile-first so date inputs and results remain easy to read on any screen.",
  },
  {
    icon: Lock,
    title: "Privacy-conscious browser calculations",
    description: "All date logic runs client-side on your device rather than on remote servers.",
  },
];

export default function HomePage() {
  const schema = buildWebApplicationSchema({
    name: "WorkdayPilot Business Days & Deadline Calculators",
    description:
      "Calculate working days between dates, add or subtract business days, and plan deadlines smarter.",
    path: "/",
  });

  return (
    <>
      <JsonLd data={schema} />

      {/* Hero Section */}
      <section className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#163A5F]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#14B8A6]" aria-hidden="true" />
                <span>Calculate Working Days. Plan Deadlines Smarter.</span>
              </div>

              <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#163A5F] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.15]">
                Calculate Business Days &amp; Deadlines with Ease
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#64748B] sm:text-lg">
                Calculate working days between dates, add or subtract business days, and
                plan deadlines with simple, accurate, and free online tools.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/business-days-calculator/"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#163A5F] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#102C49]"
                >
                  <span>Open Full Calculator</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#popular-tools"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-5 py-2.5 text-sm font-semibold text-[#172033] transition-colors hover:bg-[#F8FAFC]"
                >
                  <span>Explore All 5 Tools</span>
                </a>
              </div>

              <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-[#64748B]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#14B8A6]" aria-hidden="true" />
                  Built for Global Working Schedules
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                  Zero-drift date-only accuracy
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <QuickHomeCalculator />
            </div>
          </div>
        </div>
      </section>

      {/* Popular Tools Section */}
      <section id="popular-tools" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[#163A5F] sm:text-3xl">
            Focused Working Day Calculators
          </h2>
          <p className="mt-2 text-base text-[#64748B]">
            Choose the exact calculator built for your scheduling, compliance, payroll, or
            project planning task.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CALCULATOR_TOOLS.map((tool) => (
            <Link
              key={tool.slug}
              href={tool.href}
              className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs transition-all hover:border-[#2563EB]/60 hover:shadow-md"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB] transition-colors group-hover:bg-[#2563EB] group-hover:text-white">
                  <ToolIcon icon={tool.icon} className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-[#172033] group-hover:text-[#2563EB]">
                  {tool.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                  {tool.description}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB]">
                Use Calculator
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="border-y border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-[#163A5F] sm:text-3xl">
              How It Works
            </h2>
            <p className="mt-2 text-base text-[#64748B]">
              Calculate exact working day totals or deadline dates in three straightforward steps.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#163A5F] text-sm font-bold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 text-base font-bold text-[#172033]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Use WorkdayPilot */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[#163A5F] sm:text-3xl">
            Why Use WorkdayPilot
          </h2>
          <p className="mt-2 text-base text-[#64748B]">
            Built for teams and professionals who want dependable date math without
            spreadsheet clutter.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <div
                key={benefit.title}
                className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F0FDFA] text-[#14B8A6]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#172033]">
                  {benefit.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Homepage FAQ */}
        <FaqAccordion items={HOME_FAQS} idPrefix="home-faq" />
      </section>
    </>
  );
}
