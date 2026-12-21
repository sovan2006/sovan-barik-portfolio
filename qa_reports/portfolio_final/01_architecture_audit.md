# Architecture audit

```mermaid
flowchart TD
  Visitor --> Next[Next.js 16 App Router / React 19]
  Next --> Fixed[22 prerendered portfolio routes]
  Next --> Metadata[Layout metadata and static sitemap]
  Fixed --> Data[Static portfolio catalog]
  Fixed --> Assets[Public images / documents]
  Fixed --> UI[Portfolio shell / header / forms]
  UI --> Motion[GSAP / ScrollTrigger / Lenis]
  UI --> Preview[Responsive sandboxed preview / native dialog]
  Preview --> Sites[Four distinct Netlify origins]
  UI --> API[Dynamic POST /api/portfolio]
  API --> Validation[Field validation / throttle]
  Validation --> PG[(PostgreSQL via pg)]
  Next --> Health[Dynamic GET /api/health]
  Health --> PG
```

The actual repository has no Payload config, Payload dependency, or CMS route. Tailwind v4 supplies styling. A static catch-all uses `generateStaticParams` and a defined route catalog; Experience, Education and Skills are About sections, not standalone routes. Preview frame leasing caps concurrent mounts at two. The shared `portfolio.tsx` is a large client boundary worth splitting only with bundle and regression evidence. No exhaustive cycle/dead-export analysis was run. The obsolete Vite/SQLite/SMTP example was corrected. A scoped CI workflow now installs the frozen lockfile, typechecks, builds, exercises isolated production HTTP and uploads JUnit output; its hosted execution was not observed.
