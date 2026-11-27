import { ArrowLeft, Compass } from "lucide-react";
import Link from "next/link";
import { CALCULATOR_TOOLS } from "@/data/tools";
import { ToolIcon } from "@/components/shared/ToolIcon";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 sm:py-24">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2563EB]">
        <Compass className="h-7 w-7" aria-hidden="true" />
      </div>

      <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-[#2563EB]">
        404 — Page Not Found
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#163A5F] sm:text-4xl">
        We couldn&apos;t find that page
      </h1>
      <p className="mx-auto mt-3 max-w-lg text-base text-[#64748B]">
        The URL may have been moved or typed incorrectly. Return to the homepage or open
        one of our working day calculators below.
      </p>

      <div className="mt-7 flex justify-center">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Homepage</span>
        </Link>
      </div>

      <div className="mt-12 grid gap-3 text-left sm:grid-cols-2">
        {CALCULATOR_TOOLS.map((tool) => (
          <Link
            key={tool.slug}
            href={tool.href}
            className="flex items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs transition-colors hover:border-[#2563EB]/50"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
              <ToolIcon icon={tool.icon} className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold text-[#172033]">{tool.title}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
