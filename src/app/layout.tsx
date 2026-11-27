import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { getSiteUrl } from "@/lib/seo/metadata";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "WorkdayPilot | Calculate Working Days & Plan Deadlines Smarter",
    template: "%s | WorkdayPilot",
  },
  description:
    "Calculate business days between dates, add or subtract working days, and customize weekends with fast, accurate, browser-based tools.",
  applicationName: "WorkdayPilot",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "WorkdayPilot",
    title: "WorkdayPilot | Calculate Working Days & Plan Deadlines Smarter",
    description:
      "Calculate business days between dates, add or subtract working days, and customize weekends with fast, accurate, browser-based tools.",
  },
  twitter: {
    card: "summary_large_image",
    title: "WorkdayPilot | Calculate Working Days & Plan Deadlines Smarter",
    description:
      "Calculate business days between dates, add or subtract working days, and customize weekends with fast, accurate, browser-based tools.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-[#172033]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#163A5F] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to main content
        </a>
        <Header />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
