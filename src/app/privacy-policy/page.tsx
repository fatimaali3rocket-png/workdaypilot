import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { JsonLd } from "@/components/shared/JsonLd";
import { createPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbSchema } from "@/lib/seo/structuredData";

export const metadata: Metadata = createPageMetadata({
  title: "Privacy Policy",
  description:
    "WorkdayPilot Privacy Policy explaining how client-side browser calculations handle your inputs.",
  path: "/privacy-policy/",
});

export default function PrivacyPolicyPage() {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Privacy Policy", path: "/privacy-policy/" },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <JsonLd data={buildBreadcrumbSchema(breadcrumbs)} />
      <Breadcrumbs items={breadcrumbs} />

      <header>
        <h1 className="text-3xl font-bold tracking-tight text-[#163A5F] sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-[#64748B]">Effective Date: November 2026</p>
      </header>

      <div className="mt-8 space-y-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 text-sm leading-relaxed text-[#64748B] shadow-xs sm:p-8">
        <section>
          <h2 className="text-lg font-bold text-[#163A5F]">1. Overview</h2>
          <p className="mt-2">
            WorkdayPilot is designed to respect your privacy. Our date and working-day
            calculators operate locally inside your web browser without requiring user
            accounts, sign-ins, or database storage.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-[#163A5F]">
            2. Calculator Inputs Remain in Your Browser
          </h2>
          <p className="mt-2">
            When you enter start dates, end dates, day counts, or custom weekday
            schedules on WorkdayPilot, those calculations are executed client-side using
            JavaScript. Your entered dates and results are not transmitted to or stored in
            a WorkdayPilot application database.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-[#163A5F]">
            3. Standard Server &amp; Hosting Logs
          </h2>
          <p className="mt-2">
            Like standard websites, our hosting provider may process routine technical
            request metadata (such as requested page URLs, HTTP status codes, browser user
            agent, and IP address) for security, reliability, and performance delivery.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-[#163A5F]">4. External Links</h2>
          <p className="mt-2">
            If you contact us via email or follow external links, those third-party mail
            or web services operate under their own privacy practices.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-[#163A5F]">5. Questions</h2>
          <p className="mt-2">
            If you have questions about this Privacy Policy, please visit our{" "}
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
