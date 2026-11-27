import { Mail, MessageSquare, ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { JsonLd } from "@/components/shared/JsonLd";
import { CopyButton } from "@/components/ui/CopyButton";
import { createPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema } from "@/lib/seo/structuredData";

export const metadata: Metadata = createPageMetadata({
  title: "Contact",
  description:
    "Reach the WorkdayPilot team with calculation feedback, bug reports, or regional holiday dataset requests.",
  path: "/contact/",
});

const SUPPORT_EMAIL = "support@workdaypilot.com";

export default function ContactPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact/" },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <JsonLd data={buildBreadcrumbSchema(breadcrumbs)} />
      <Breadcrumbs items={breadcrumbs} />

      <header>
        <h1 className="text-3xl font-bold tracking-tight text-[#163A5F] sm:text-4xl">
          Contact WorkdayPilot
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#64748B]">
          Have feedback on a calculation, spotted an edge case, or want to suggest a
          feature for a future release? We appreciate clear, specific notes.
        </p>
      </header>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#163A5F]">Email Support</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
            For general inquiries, accuracy questions, or feedback about our business day
            calculators, contact us directly by email.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${SUPPORT_EMAIL}?subject=WorkdayPilot%20Feedback`}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>{SUPPORT_EMAIL}</span>
            </a>
            <CopyButton textToCopy={SUPPORT_EMAIL} label="Copy Email" />
          </div>
        </section>

        <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F0FDFA] text-[#14B8A6]">
            <MessageSquare className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#163A5F]">
            Helpful Details to Include
          </h2>
          <ul className="mt-2 space-y-2 text-sm text-[#64748B]">
            <li>• Which calculator page you were using</li>
            <li>• The start date, end date, or day count entered</li>
            <li>• Your selected weekend or boundary options</li>
            <li>• What you expected versus what was displayed</li>
          </ul>
        </section>
      </div>

      <section className="mt-6 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5">
        <div className="flex items-start gap-3">
          <ShieldAlert
            className="mt-0.5 h-5 w-5 shrink-0 text-[#64748B]"
            aria-hidden="true"
          />
          <p className="text-sm leading-relaxed text-[#64748B]">
            Please avoid sending confidential or personal identifying information in
            support emails. Review our{" "}
            <Link href="/privacy-policy/" className="font-semibold text-[#2563EB] hover:underline">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link href="/terms/" className="font-semibold text-[#2563EB] hover:underline">
              Terms of Use
            </Link>{" "}
            for additional details.
          </p>
        </div>
      </section>
    </div>
  );
}
