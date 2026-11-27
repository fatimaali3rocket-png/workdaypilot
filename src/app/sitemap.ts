import type { MetadataRoute } from "next";
import { CALCULATOR_TOOLS } from "@/data/tools";
import { buildCanonicalUrl } from "@/lib/seo/metadata";

const STATIC_ROUTES = ["/", "/about/", "/contact/", "/privacy-policy/", "/terms/"];

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    ...STATIC_ROUTES,
    ...CALCULATOR_TOOLS.map((tool) => tool.href),
  ];

  return routes.map((route) => ({
    url: buildCanonicalUrl(route),
    changeFrequency: route === "/" || route.includes("calculator") || route.includes("business-days")
      ? "weekly"
      : "monthly",
    priority: route === "/" ? 1.0 : route.includes("about") || route.includes("contact") || route.includes("privacy") || route.includes("terms") ? 0.5 : 0.9,
  }));
}
