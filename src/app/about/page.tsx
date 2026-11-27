import { CheckCircle2, Globe, Lock, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { JsonLd } from "@/components/shared/JsonLd";
import { CALCULATOR_TOOLS } from "@/data/tools";
import { createPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema } from "@/lib/seo/structuredData";

export const metadata: Metadata = createPageMetadata({
  title: "About WorkdayPilot",
  description:
    "Learn about WorkdayPilot's focused approach to accurate, privacy-conscious working day and deadline calculations.",
  path: "/about/",
});

export default function AboutPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about/" },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <JsonLd data={buildBreadcrumbSchema(breadcrumbs)} />
      <Breadcrumbs items={breadcrumbs} />

      <header>
        <h1 className="text-3xl font-bold tracking-tight text-[#163A5F] sm:text-4xl">
          About WorkdayPilot
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-[#64748B]">
          WorkdayPilot is a focused suite of business-day and deadline calculators
          designed to replace fragile spreadsheet formulas with fast, transparent math.
        </p>
      </header>

      <div className="mt-8 space-y-6">
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
          <h2 className="text-xl font-bold text-[#163A5F]">Why We Built WorkdayPilot</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
            Calculating working days seems simple until you run into ambiguous boundary
            rules, daylight saving time shifts, leap years, or non-standard workweeks.
            Many online date tools bury simple questions under ads, clutter, or unclear
            inclusive-versus-exclusive logic. WorkdayPilot focuses exclusively on working
            day calculations so every result explains exactly how it was produced.
          </p>
        </section>

        <div className="grid gap-5 sm:grid-cols-3">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <ShieldCheck className="h-6 w-6 text-[#14B8A6]" aria-hidden="true" />
            <h3 className="mt-3 text-base font-bold text-[#172033]">
              Date-Only Precision
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
              Civil calendar arithmetic avoids local-to-UTC timestamp drift across
              timezones and daylight saving transitions.
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <Lock className="h-6 w-6 text-[#2563EB]" aria-hidden="true" />
            <h3 className="mt-3 text-base font-bold text-[#172033]">
              Browser-Side Privacy
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
              All date inputs are evaluated locally on your device. No accounts, no
              tracking of your dates, and no unnecessary server round-trips.
            </p>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
            <Globe className="h-6 w-6 text-[#163A5F]" aria-hidden="true" />
            <h3 className="mt-3 text-base font-bold text-[#172033]">
              Built for International Teams
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
              Designed for users in the United States, United Kingdom, Canada, and
              Australia, with architecture prepared for verified regional holiday data.
            </p>
          </div>
        </div>

        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
          <h2 className="text-xl font-bold text-[#163A5F]">Our MVP 1.0 Commitments</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-[#64748B]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#14B8A6]"
                aria-hidden="true"
              />
              <span>
                We never invent or ship unverified public holiday dates. Holiday exclusion
                remains clearly marked unavailable until verified national and regional
                datasets are integrated.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#14B8A6]"
                aria-hidden="true"
              />
              <span>
                Every calculator displays explicit boundary and weekend assumptions
                alongside each result.
              </span>
            </li>
          </ul>

          <div className="mt-6 border-t border-[#E2E8F0] pt-5">
            <h3 className="text-sm font-semibold text-[#172033]">Explore Our Tools</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {CALCULATOR_TOOLS.map((tool) => (
                <Link
                  key={tool.slug}
                  href={tool.href}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#163A5F] transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
                >
                  {tool.title}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
