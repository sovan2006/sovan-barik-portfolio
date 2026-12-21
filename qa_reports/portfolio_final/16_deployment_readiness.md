# Deployment readiness

| Gate | Result |
| --- | --- |
| Frozen install, TypeScript, production build, isolated Next production HTTP | PASS |
| Production route table | `/`, not-found and sitemap static; 21 additional public routes SSG; health and portfolio API dynamic |
| Make verification | BLOCKED: `.figma/make/deploy is missing` |
| Approved production runtime and launch origin | BLOCKED: not supplied/verified |
| PostgreSQL write and corresponding row readback | BLOCKED: no authorized isolated database configured |
| Hosted CI | Not run |

Use a Next server runtime, not a static-only hosting rewrite. First confirm the intended platform and stage privately, configure a dedicated database and canonical origin, leave indexing off, run the HTTP suite, then verify authorized synthetic database writes and readbacks. Complete the browser/accessibility gates before requesting approval to publish. No publishing was performed.
