import { AlertCircle, BookOpen, CheckCircle2, HelpCircle, Users } from "lucide-react";
import { FaqAccordion, type FaqItem } from "./FaqAccordion";

export interface ToolEditorialData {
  whatItDoes: string;
  whoUsesIt: string[];
  howToUse: string[];
  howCalculationWorks: string[];
  limitations: string[];
  faqs: FaqItem[];
}

interface ToolEditorialContentProps {
  content: ToolEditorialData;
}

export function ToolEditorialContent({ content }: ToolEditorialContentProps) {
  return (
    <div className="mt-12 space-y-8">
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2 text-[#163A5F]">
            <BookOpen className="h-5 w-5 text-[#2563EB]" aria-hidden="true" />
            <h2 className="text-lg font-bold">What This Calculator Does</h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
            {content.whatItDoes}
          </p>
        </section>

        <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2 text-[#163A5F]">
            <Users className="h-5 w-5 text-[#14B8A6]" aria-hidden="true" />
            <h2 className="text-lg font-bold">Who Can Use It</h2>
          </div>
          <ul className="mt-3 space-y-2 text-sm text-[#64748B]">
            {content.whoUsesIt.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#14B8A6]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2 text-[#163A5F]">
            <HelpCircle className="h-5 w-5 text-[#2563EB]" aria-hidden="true" />
            <h2 className="text-lg font-bold">How to Use It</h2>
          </div>
          <ol className="mt-3 space-y-2.5 text-sm text-[#64748B]">
            {content.howToUse.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-xs font-semibold text-[#2563EB]">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2 text-[#163A5F]">
            <BookOpen className="h-5 w-5 text-[#163A5F]" aria-hidden="true" />
            <h2 className="text-lg font-bold">How the Calculation Works</h2>
          </div>
          <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#64748B]">
            {content.howCalculationWorks.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-6">
        <div className="flex items-center gap-2 text-[#163A5F]">
          <AlertCircle className="h-5 w-5 text-[#64748B]" aria-hidden="true" />
          <h2 className="text-base font-bold">Important Limitations & Notes</h2>
        </div>
        <ul className="mt-3 space-y-1.5 text-sm text-[#64748B]">
          {content.limitations.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span aria-hidden="true" className="text-[#94A3B8]">
                •
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <FaqAccordion items={content.faqs} />
    </div>
  );
}
