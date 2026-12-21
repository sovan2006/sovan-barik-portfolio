# Admin remediation — local evidence and open gates

**Release decision: NO-GO.** This is a follow-up to the previous portfolio QA
evidence. It does not replace the previous screenshots, browser evidence,
test artifacts, or sign-off.

| Check | Observed result |
| --- | --- |
| TypeScript and local production build | Passed with `NODE_ENV=production PORTFOLIO_BOOTSTRAP_BUILD=1`. The route table shows prerendered `/` and portfolio pages with one-minute revalidation, static sitemap, and request-time admin, auth, forms API, health, and unsubscribe. |
| Preview HTTP / source regression | 19/19 passed. Includes public routes, assets, metadata, signed-out denial on all 10 protected admin paths, login isolation, and cross-origin form rejection. |
| Owner identity policy | Mocked verified Google claims passed; wrong provider, subject, email, missing claims, and unverified email were denied. No live OAuth was attempted. |
| Database service functions | Passed with disposable, loopback-only PostgreSQL. Two migrations applied; the second run was a no-op. Legacy messages and legacy consent state survived. Actual contact and consent records were read back, duplicate signup was a no-op, and the unsubscribe code was single-use. |
| Railway configuration | Checked field types against Railway's published schema; checked that pre-deploy executes after build, inside the private network, in a separate container. No actual Railway health, TLS, volumes, or backups verified. |
| Make production verification | `figma make verify-deploy` failed: `.figma/make/deploy is missing`. No production route crawl or signed-in review. |
| Dependency registry audit | `pnpm audit --audit-level high` returned “No known vulnerabilities found.” Auth.js is a pinned v5 prerelease; reassess production support before release. |

Still blocked or incomplete: live Google sign-in and sign-out, expired-session
browser test, signed-in UI reviews, public cache invalidation after an actual
owner publish on the target, persistent uploads, approved staging database
and backup/restore, Railway service validation, and authorized GitHub `main`
integration. No production records or services were touched.
