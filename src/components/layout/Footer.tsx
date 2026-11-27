import Link from "next/link";
import { CALCULATOR_TOOLS } from "@/data/tools";
import { CurrentYear } from "./CurrentYear";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-[#E2E8F0] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#64748B]">
              Calculate Working Days. Plan Deadlines Smarter. Accurate, browser-based
              working day and deadline calculators built for clarity and speed.
            </p>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#163A5F]">
              Calculators
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              {CALCULATOR_TOOLS.map((tool) => (
                <li key={tool.slug}>
                  <Link
                    href={tool.href}
                    className="text-[#64748B] transition-colors hover:text-[#2563EB]"
                  >
                    {tool.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#163A5F]">
              Company & Legal
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/about/"
                  className="text-[#64748B] transition-colors hover:text-[#2563EB]"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/contact/"
                  className="text-[#64748B] transition-colors hover:text-[#2563EB]"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy/"
                  className="text-[#64748B] transition-colors hover:text-[#2563EB]"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms/"
                  className="text-[#64748B] transition-colors hover:text-[#2563EB]"
                >
                  Terms of Use
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[#E2E8F0] pt-6 text-xs text-[#64748B] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; <CurrentYear /> WorkdayPilot. All rights reserved.
          </p>
          <p>
            All date calculations run locally in your browser without storing your inputs.
          </p>
        </div>
      </div>
    </footer>
  );
}
