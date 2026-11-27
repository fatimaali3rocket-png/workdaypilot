import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { getRelatedTools } from "@/data/tools";
import { ToolIcon } from "./ToolIcon";

interface RelatedToolsProps {
  currentSlug: string;
}

export function RelatedTools({ currentSlug }: RelatedToolsProps) {
  const related = getRelatedTools(currentSlug);

  return (
    <section
      aria-labelledby="related-tools-heading"
      className="mt-14 border-t border-[#E2E8F0] pt-12"
    >
      <div className="mb-6">
        <h2
          id="related-tools-heading"
          className="text-xl font-bold tracking-tight text-[#163A5F]"
        >
          Related Working Day Tools
        </h2>
        <p className="mt-1 text-sm text-[#64748B]">
          Switch to another focused calculator for deadlines, date ranges, or custom schedules.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((tool) => (
          <Link
            key={tool.slug}
            href={tool.href}
            className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition-all hover:border-[#2563EB]/50 hover:shadow-md"
          >
            <div>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                <ToolIcon icon={tool.icon} className="h-4 w-4" />
              </div>
              <h3 className="mt-3.5 text-base font-semibold text-[#172033] group-hover:text-[#2563EB]">
                {tool.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                {tool.description}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[#2563EB]">
              Use Calculator
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
