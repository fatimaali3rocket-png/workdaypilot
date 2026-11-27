import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { JsonLd } from "@/components/shared/JsonLd";
import { createPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema } from "@/lib/seo/structuredData";

export const metadata: Metadata = createPageMetadata({
  title: "Terms of Use",
  description:
    "Terms of Use for WorkdayPilot business day and deadline calculators.",
  path: "/terms/",
});

export default function TermsPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Terms of Use", path: "/terms/" },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <JsonLd data={buildBreadcrumbSchema(breadcrumbs)} />
      <Breadcrumbs items={breadcrumbs} />

      <header>
        <h1 className="text-3xl font-bold tracking-tight text-[#163A5F] sm:text-4xl">
          Terms of Use
        </h1>
        <p className="mt-2 text-sm text-[#64748B]">Effective Date: November 2026</p>
      </header>

      <div className="mt-8 space-y-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 text-sm leading-relaxed text-[#64748B] shadow-xs sm:p-8">
        <section>
          <h2 className="text-lg font-bold text-[#163A5F]">1. Acceptance of Terms</h2>
          <p className="mt-2">
            By accessing or using WorkdayPilot, you agree to these Terms of Use. If you
            do not agree, please discontinue use of the website.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-[#163A5F]">
            2. Informational &amp; Planning Purpose
          </h2>
          <p className="mt-2">
            WorkdayPilot calculators are provided as general planning utilities. While we
            test our calendar logic carefully, you remain responsible for verifying
            critical legal, contractual, financial, payroll, or regulatory deadlines—
            especially where national, state, provincial, or industry-specific public
            holidays apply.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-[#163A5F]">
            3. Public Holiday Availability
          </h2>
          <p className="mt-2">
            In MVP 1.0, automated public holiday exclusion is unavailable. Results reflect
            your selected boundary options and working weekday settings only.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-[#163A5F]">4. Disclaimer of Warranties</h2>
          <p className="mt-2">
            WorkdayPilot is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;
            without warranties of any kind, express or implied. To the fullest extent
            permitted by applicable law, WorkdayPilot disclaims liability for any direct
            or indirect losses arising from reliance on calculated outputs.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-[#163A5F]">5. Contact</h2>
          <p className="mt-2">
            Questions regarding these Terms may be directed via our{" "}
            <Link href="/contact/" className="font-semibold text-[#2563EB] hover:underline">
              Contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
