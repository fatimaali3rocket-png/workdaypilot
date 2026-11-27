import { ChevronDown } from "lucide-react";

export interface FaqItem {
  question: string;
  answer: string;
}

interface FaqAccordionProps {
  items: FaqItem[];
  heading?: string;
  idPrefix?: string;
}

export function FaqAccordion({
  items,
  heading = "Frequently Asked Questions",
  idPrefix = "faq",
}: FaqAccordionProps) {
  return (
    <section aria-labelledby={`${idPrefix}-heading`} className="mt-12">
      <h2
        id={`${idPrefix}-heading`}
        className="text-xl font-bold tracking-tight text-[#163A5F] sm:text-2xl"
      >
        {heading}
      </h2>
      <div className="mt-5 divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
        {items.map((item, idx) => (
          <details key={idx} className="group p-5 sm:px-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-semibold text-[#172033] marker:hidden">
              <span>{item.question}</span>
              <ChevronDown
                className="h-4 w-4 shrink-0 text-[#64748B] transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
