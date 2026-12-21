# Sovan Barik — engineering portfolio

Next.js (App Router) + Tailwind CSS v4 + PostgreSQL portfolio. The intended production target is a Next.js server, such as Railway.

## Stack

- **Frontend:** Cached pages, project case studies, technical notes, GSAP + Lenis motion, and responsive WebP media. Without a database, preview uses the checked-in portfolio. With PostgreSQL, public editorial pages read published records, never drafts.
- **Backend API:**
  - `POST /api/portfolio` — validated contact messages and consent-based signups, with same-origin checks, a 16 KB body limit, a honeypot, and per-instance rate limiting. This does not send email.
  - `GET /api/health` — readiness check verifying PostgreSQL connectivity and migration state (`200` when ready, `503` otherwise).
- **Private workspace:** `/admin/login` is the Google sign-in entry point. See [Admin guide](ADMIN_GUIDE.md) for editing and access limits.

## Environment Variables

- `DATABASE_URL` — PostgreSQL connection string (wired on Railway as `${{Postgres.DATABASE_URL}}`).
- `AUTH_URL`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` — server-side Google/Auth.js configuration. Configure secrets only through the approved environment secret store.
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
QA_BASE_URL=http://127.0.0.1:3000 pnpm test:qa
```

Run `pnpm db:migrate` against an approved database before enabling writes. It
applies the tracked additive migrations under `db/migrations` and seeds only
the checked-in editorial content. It never wipes existing submissions. See
[Deployment](DEPLOYMENT.md) for host requirements and the release checklist.

For an approved staging build with `NEXT_PUBLIC_SITE_URL` configured, set
`QA_PUBLIC_ORIGIN` to that same origin when running the HTTP tests. A preview
without a canonical origin intentionally serves an empty sitemap and `noindex`.
The HTTP suite does not insert contact or newsletter records. To verify storage,
set `QA_DATABASE_URL` to a **new, disposable, loopback-only** database named
`portfolio_qa_…` and run `node --test tests/portfolio-postgres.test.mjs`.
