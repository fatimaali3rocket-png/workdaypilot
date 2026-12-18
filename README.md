 # BizDayPilot

**Calculate Working Days. Plan Deadlines Smarter.**

BizDayPilot is a fast, privacy-conscious, SEO-ready suite of browser-based business day and deadline calculators built with Next.js (App Router), TypeScript, Tailwind CSS, and Vitest.

## Features (MVP 1.0)

- **Business Days Calculator (`/business-days-calculator/`)**: Count working days, total calendar days, and non-working weekdays between two dates with boundary controls and an extensible country/region selector architecture.
- **Business Days Between Dates (`/business-days-between-dates/`)**: Measure turnaround days between two dates with instant date swapping and explicit inclusive/exclusive boundary rules.
- **Add Business Days (`/add-business-days/`)**: Project future deadlines using presets (`5, 10, 15, 20, 30, 60, 90`) or custom counts up to `50,000`.
- **Subtract Business Days (`/subtract-business-days/`)**: Work backward from a target deadline to find start dates while validating against negative inputs.
- **Custom Weekend Calculator (`/custom-weekend-calculator/`)**: Configure any Monday–Sunday working schedule (e.g., 4-day weeks, Fri/Sat weekends, or 6-day operations).
- **Safe Date-Only Arithmetic**: Pure integer civil calendar calculations avoid local-to-UTC timezone drift and DST off-by-one bugs.
- **Technical SEO**: Unique page metadata, canonical URLs, Open Graph tags, `WebApplication` and `BreadcrumbList` JSON-LD, `sitemap.xml`, `robots.txt`, and custom `404`.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Quality Checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Environment Variables

See `.env.example`:

- `NEXT_PUBLIC_SITE_URL` (optional): Canonical production URL (for example `https://www.bizdaypilot.com`). When omitted on Vercel, `VERCEL_PROJECT_PRODUCTION_URL` or `VERCEL_URL` is used automatically.

## Deploying to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository into Vercel with the default Next.js preset.
3. (Optional) Add `NEXT_PUBLIC_SITE_URL` in Vercel Project Settings -> Environment Variables once your custom domain is connected.
4. Deploy and verify `/sitemap.xml`, `/robots.txt`, and all calculator routes.
