# Sovan Barik — engineering portfolio

Next.js (App Router) + Tailwind CSS v4 + PostgreSQL portfolio deployed on Railway.

## Stack

- **Frontend:** Statically generated pages, project case studies, technical notes, GSAP + Lenis motion, and responsive WebP media from `src/portfolio-data.ts` and `public/portfolio/`.
- **Backend API:**
  - `POST /api/portfolio` — validated contact messages and newsletter signups persisted to PostgreSQL (`contact_messages` and `newsletter_signups` tables created automatically on first use) with same-origin checks, 16 KB body limit, honeypot, and per-instance rate limiting.
  - `GET /api/health` — readiness check verifying PostgreSQL connectivity (`200` when connected, `503` otherwise).

## Environment Variables

- `DATABASE_URL` — PostgreSQL connection string (wired on Railway as `${{Postgres.DATABASE_URL}}`).
- `NEXT_PUBLIC_SITE_URL` — Canonical HTTPS origin used for metadata and `/sitemap.xml`.
- `PORTFOLIO_ALLOW_INDEXING` — Set to `true` for the production deployment only.
- `PORT` — Automatically provided by Railway (`next start -H 0.0.0.0`).

## Local Development & Verification

```bash
pnpm install
pnpm dev
pnpm exec tsc --noEmit
pnpm test:qa:local
pnpm build
QA_BASE_URL=https://<your-domain> pnpm test:qa
```
