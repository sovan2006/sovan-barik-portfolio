# Sovan Barik portfolio — production readiness audit

**Current verdict: BLOCKED FOR PRODUCTION.** See the [education and motion retest](#education-and-motion-retest) for the latest evidence and the [remediation retest](#remediation-retest) for prior fixes. The original 29-case audit remains below as a historical baseline. No production publish, database write, load test, or inference request was performed.

## Scope and environment

Reviewed application routes and static generation, portfolio content and links, React controls, GSAP/ScrollTrigger and Lenis, asset declarations, Next.js and Make deployment configuration, the portfolio JSON endpoint, Payload registration and access rules, and the managed REST/GraphQL/admin/OAuth entry points. Managed internals were outside scope. Public content is a build-time source snapshot; only the inbox and newsletter use Payload at runtime. Changes to public content require another publish.

- **B:** Make preview, Chromium reporting Chrome 159 and a macOS user agent; 1071 × 606 outer browser viewport. Responsive checks use same-origin iframe dimensions, not a real device or native orientation. Interaction checks use synthetic DOM events.
- **H:** HTTP checks against the running Make app or a single ordinary request to each linked public project destination. HTTP 200 is not proof of successful ML inference.
- **W:** Linux workspace, Node 24.22.3, pnpm 10.34.3; source inspection, file signatures, ImageMagick metadata inspection, registry audit, and managed build.
- **S:** Isolated staging database/deployed browser-lab combinations were unavailable. No positive submission was sent to the shared backend.

## Test register

Status describes the current release evidence; baseline defects and retests are listed separately. A dash for severity/priority means no defect was established. Evidence is textual unless expressly noted. Pass rate uses `PASS ÷ (PASS + FAIL)`; coverage is reported separately.

| ID | Category / feature | Preconditions; steps | Expected | Actual / evidence | Status | Severity / priority | Env |
|---|---|---|---|---|---|---|---|
| PORT-QA-001 | Routing / public pages | Running preview; enumerate sitemap and GET each URL | Successful direct response and one H1 | 22/22 direct routes; unique titles and one H1 | PASS | — | H |
| PORT-QA-002 | Routing / 404 | GET missing project slug | Branded 404 and correct status | HTTP 404, “Page not found” | PASS | — | H |
| PORT-QA-003 | Projects / filters | Hydrated `/projects`; select each category | Pressed state and matching list | Unique card counts: 8, 2, 3, 1, 4, 3 respectively | PASS | — | B |
| PORT-QA-004 | Navigation / mobile dialog | 390px iframe; open menu and dispatch Escape | Dialog opens/closes; desktop nav hidden | Opened; `aria-expanded=true`; Escape closed it; desktop nav hidden | PASS | — | B |
| PORT-QA-005 | Navigation / native keyboard and focus | Real keyboard, focused browser tab; Tab/Shift+Tab/Escape and activate links | No escape from modal; correct focus return | Offscreen iframe could not establish focus; requires native test | BLOCKED | — | S |
| PORT-QA-006 | Contact / FAQ | Hydrated Contact; switch to second question | Previous panel collapses; new panel accessible | Six questions; first `false`, second `true`, second panel not inert | PASS | — | B |
| PORT-QA-007 | Forms / validation UI | Replace fetch in browser with a 422 response and submit synthetic data | Error text and invalid field identified | Email `aria-invalid=true`; status text displayed; native focus not established | PASS | — | B |
| PORT-QA-008 | Newsletter / failure and retry | Intercept fetch; reject first, resolve second | Error shown, then confirmation and input cleared | Both states observed; zero real requests | PASS | — | B |
| PORT-QA-009 | Forms / server-rendered privacy | Inspect raw HTML before hydration | Forms must not put entered values in a GET URL | Both forms on Home and Contact now `method=post` | PASS | — | H |
| PORT-QA-010 | Backend / unsupported method | GET `/api/portfolio` | Method rejected | HTTP 405 | PASS | — | H |
| PORT-QA-011 | Backend / validation and abuse controls | Dedicated staging; exercise bad JSON/types, field bounds, origin, honeypot and bounded throttling | Appropriate 4xx and no writes | Code inspected; real negative POST matrix not executed | BLOCKED | — | S |
| PORT-QA-012 | Payload / persistence and authorization | Isolated database and staff account; submit synthetic records, verify privacy, concurrency, timestamps and duplicate handling | Correct private persistence and stable responses | Staff-only rules and unique normalized email reviewed; no live persistence or REST/GraphQL permission assertion | BLOCKED | — | S |
| PORT-QA-013 | Résumé / asset | GET configured DOCX | Binary response, not pointer or HTML | 200; 38,902 bytes; ZIP signature `50 4b 03 04` | PASS | — | H |
| PORT-QA-014 | Media / assets | Hydrated checkout and running app; inspect files and HTTP responses | Valid WebP variants and distinct project covers | 89 local WebPs (87 variants and two portraits); 24 gallery candidates decoded in browser; HTTP signatures checked in regression suite | PASS | — | W/H/B |
| PORT-QA-015 | Media / unhydrated checkout | Inspect tracked objects with `git ls-tree -rl HEAD public/portfolio` | Release must not package pointer text | 88 existing assets are stored as small LFS pointers; hydrated checkout passes; clean package not proven | FAIL | Major / P1 | W |
| PORT-QA-016 | Responsive / width | Resize iframe over ten widths plus landscape; inspect document and headings | No root overflow or heading outgrow | No root overflow in sample; 1920px hero overflow found at baseline, fix needs same-width retest | FAIL | Medium / P2 | B |
| PORT-QA-017 | Accessibility / automation and assistive technology | Run axe, keyboard, focus visibility, zoom, text resize and screen reader checks | WCAG 2.2 AA | Landmark and H1 checks only; no axe, native keyboard, contrast sweep or screen reader qualification | NOT RUN | — | S |
| PORT-QA-018 | Motion / reduced motion and transitions | Play multiple routes; change OS preference; check cleanup and focus | Native fallback, no stuck transitions or listeners | Reviewed cleanup for GSAP context, ticker, Lenis and pointer handlers; empirical trace and live preference change outstanding | NOT RUN | — | S |
| PORT-QA-019 | Browser / history, links and CTA | Trusted pointer/keyboard; exercise hero/footer links, download, mail/tel intents, collaboration, article pagination, and back/forward | Correct routes and restoration | Markup and URL configuration reviewed, but full end-to-end sequence not executed | NOT RUN | — | S |
| PORT-QA-020 | Cross-browser / compatibility | Chrome, Firefox, Safari and Edge plus physical devices | Consistent media, layouts, animation and forms | Only Make Chromium was available; other engines and hardware not qualified | BLOCKED | — | S |
| PORT-QA-021 | Performance / production profile | Production-like reference build; controlled cache/network/CPU and interactions | Lighthouse ≥90, LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 | Preview baseline only; no controlled comparison, TBT, or CWV result | BLOCKED | — | S |
| PORT-QA-022 | Security / dependency audit | Run `pnpm audit --prod` | No untriaged high/critical advisories | Critical finding cleared; 23 high findings remain | FAIL | High / P1 | W |
| PORT-QA-023 | Security / response headers | Inspect preview and app HTTP headers | HTTPS and MIME protection; deliberate framing/CSP policy | Preview HTTPS, HSTS and no-referrer observed; app now sends `nosniff`; CSP, frame and Permissions Policy not approved for deployment | PASS | — | H |
| PORT-QA-024 | SEO / metadata | GET all sitemap routes and inspect HTML | H1, unique title, description, canonical, OG and Twitter card | Regression assertions pass; preview indexing remains off without final origin | PASS | — | H |
| PORT-QA-025 | SEO / robots and publishing | Approved final HTTPS origin; inspect final headers and crawler cards | Public routes indexable, admin/API excluded, correct domain and images | robots.txt allows public paths and excludes admin/API; final origin and actual crawler cards unverified; structured data not implemented | BLOCKED | — | S |
| PORT-QA-026 | Reliability / traffic and failover | Approved isolated staging, monitoring and test-data cleanup | No unexpected errors and consistent limits | Not run on shared infrastructure | BLOCKED | — | S |
| PORT-QA-027 | Project destinations / HTTP | GET eight repository URLs and six live URLs once | Public endpoints respond; archived items not misrepresented | Repositories 8×200; demos 4×200 and 2×429; Loan and Stock correctly omit live buttons | BLOCKED | — | H |
| PORT-QA-028 | Project accuracy / ML claims | Compare named projects, screenshots, static case studies, and metric qualifiers | No generic reuse or deployment accuracy claims | Eight distinct covers and scoped copy; independent notebook reruns, ML inference and screenshot recapture not performed | PASS | — | W/H |
| PORT-QA-029 | Production delivery | Run typecheck, build validation, and inspect route classifications | Static portfolio, intentionally dynamic API, no publish | TypeScript and `figma make verify-deploy` passed. Route table marks `/` and `/sitemap.xml` static, 21 portfolio paths SSG, and form/managed API handlers dynamic. | PASS | — | W |

## Project evidence

All eight portfolio case studies returned 200, with distinct thumbnails, alt text, technology lists, limitations, and repository links. Home shows four featured projects; Services links a curated subset of cases rather than claiming to list all eight. The automated check validates that every service target exists.

| Project | Repository / live HTTP | Claim and screenshot review |
|---|---|---|
| DocuMind AI | 200 / 200 | Public workspace capture; dense + BM25 is architecture, not an accuracy score. FastAPI/Gemini inference untested. |
| SummarIQ AI | 200 / 200 | Public landing capture; T5-Small/SAMSum documented in copy, no quality score. Direct deep-link limitation retained; inference untested. |
| SupportSense AI | 200 / 200 | Public dashboard capture; ANN/LSTM results explicitly notebook test scores, not production traffic. |
| AgriVision AI | 200 / 200 | Public crop-health interface; 96.94% explicitly notebook validation, not field accuracy. |
| SONAR Rock vs Mine | 200 / 429 | Project-specific prediction interface; 60 features is a dataset property. Retest Render availability manually. |
| Credit Card Fraud Detection | 200 / 429 | Project form plus labeled archived example; not a benchmark or real payment decision. Retest Render availability manually. |
| Loan Approval Prediction | 200 / not linked | Archived form identified; linked case explains hosted browser rules are not model inference. |
| Stock Price Forecasting | 200 / not linked | Archived dashboard and chart labeled; prior Railway 404 documented in case, not reproduced this audit. No trading-performance claim. |

## Prioritized defect report

| Bug | Priority / severity | Reproduction and evidence | Root cause / expected behavior | Change and retest |
|---|---|---|---|---|
| BUG-01: Form data can fall back to a query string | P1 / High | Inspect server markup or disable JavaScript. Baseline form `.method` was `get` on both forms. No personal data was submitted. | Missing native method; handler only protects hydrated submissions. Form details must not enter the URL. | Explicit POST, disable submit until hydrated, and show a no-script fallback. Raw HTTP regression passes. Server-side valid write still requires staging. |
| BUG-02: Search and sharing metadata incomplete | P1 / Major | Raw route HTML lacked the home canonical and four page descriptions; source set site-wide noindex with generic home copy and SVG share fallback. | Metadata did not distinguish unpublished preview from a configured public release. | Route-specific metadata, JPEG fallback, canonical URLs, and explicit final-origin gate. Preview metadata retest passes; verify configured final domain and indexing after authorized publish. |
| BUG-03: Managed dependency advisories | P1 / High | `pnpm audit --prod --json`, registry advisory output below. This is a dependency finding, not evidence of a remotely exploitable portfolio. | Managed dependency tree resolves affected versions. | Narrow `@payloadcms/figma>cross-spawn` override to 7.1.1 removed critical advisory. Do not force a major `tar` update in the managed package without compatibility testing. Escalate remaining advisories to the provider. |
| BUG-04: Assets depend on LFS hydration | P1 / Major | Inspect committed file sizes and local signature; 88 pointer-sized tracked objects existed before this audit. | A checkout without hydration can package text instead of images or the résumé. | Added file-signature and HTTP regression gates; kept current LFS workflow and documented it. Hydrated preview passes; clean package/ingress cache retest still required. |
| BUG-05: Hero name exceeds its desktop column | P2 / Medium | At 1920px, Chromium returned title scroll width 933px vs client width 877px; root stayed within bounds. | Font maximum can exceed space left by adjacent CTA. | Reduced desktop-only maximum from 9.8rem to 9rem; exact viewport retest still required. |
| BUG-06: MIME-sniffing protection absent | P2 / Medium | Baseline preview headers had HSTS and no-referrer but no `X-Content-Type-Options`. | No explicit MIME-sniffing policy. | Added `nosniff`; local response and route regression confirm. Confirm final edge preserves it. |

The available screenshot was a Make DOM snapshot, not an actual browser screenshot. It substitutes icons for images it cannot capture, so it is not used as media-failure evidence. The table cites network, markup, and layout observations instead of claiming unavailable before/after video.

## Responsive, accessibility, and performance

| Widths / orientation sample | Make Chromium result | Firefox / WebKit / Edge / physical devices |
|---|---|---|
| 320, 375, 390, 414 px portrait | No root overflow in sampled routes; menu exercised at 390px | Not tested |
| 768, 820 px portrait; 1024 px landscape | No root overflow in sampled routes | Not tested |
| 1280, 1440, 1920 px desktop | No root overflow; hero title exceeds column at 1920px on baseline | Not tested |
| 844 × 390 px landscape | No root overflow in sampled routes | Not tested |

Sample routes: Home, About, Projects, Services, Blogs, Contact and a Stock case study. Width tests do not establish absence of all overlaps or cover all 22 pages. Semantic landmarks, main skip target, H1 counts, FAQ states, form errors, and reduced-motion code were reviewed. Add native keyboard tests, contrast on image overlays, 200% zoom and 320px reflow, focus not obscured, target spacing, and screen reader tests before claiming WCAG conformance.

| Measurement | Before | After |
|---|---|---|
| Preview FCP / response start | 780 ms / 358.4 ms, single uncontrolled Make Chromium navigation | Not measured under comparable conditions |
| Same-origin resource entries / JS encoded-body size | 60 entries / 186,623 bytes at sample time; includes preview behavior and is not a production bundle budget | Not measured |
| LCP, INP, CLS, TBT, Lighthouse scores | Not measured | Not measured |

Run Lighthouse on the same production revision and origin, with at least three comparable repetitions per condition; compare medians, document test agent and browser, and collect interactions for INP rather than treating TBT as a substitute. Cover broadband, fast/slow 4G, CPU throttling, and cold/warm cache. Capture traces for animation and navigation. No performance gain is claimed.

## Security, release gates, and regression

- **Dependency risk (OWASP vulnerable components):** Before override the audit reported 1 critical, 24 high and 7 moderate; afterwards it reported 0 critical, 23 high, 22 moderate, 7 low. These are observed registry results at each run, not a stable cross-run advisory database. The initial critical was `GHSA-ghv9-86vm-4v8m`. Outstanding high findings include `tar` via `@payloadcms/figma` and DOMPurify. Review reachability and upgrade with the managed provider.
- **Input and access (OWASP access control / injection / insecure design):** Portfolio POST caps UTF-8 JSON size, checks origin/content type, allowlists typed fields, normalizes emails, rejects honeypot data, and does not expose exceptions. Payload creates use explicit access checks and server context; private inbox reads/changes require admin. No user input is rendered via the app's trusted Make custom-code injection points. These are source observations, not clearance of every runtime path.
- **Abuse and reliability:** Rate limiting is in memory per process and contact retries have no durable idempotency. Confirm trusted ingress origin handling, add managed distributed throttling if needed, and test duplicate/concurrent requests in staging. Newsletter records are stored only; consent/unsubscribe setup is needed before actual campaigns.
- **Headers/configuration:** Confirm production TLS, response headers, cookie policies and origins. Review the allowlist for fonts, Make preview framing and analytics/custom scripts before CSP enforcement; start report-only. Do not apply a blanket frame restriction that breaks the Make preview. No production credentials or protected documents were requested.
- **Before Publish:** hydrate LFS, run `QA_BASE_URL=<approved preview origin> pnpm test:qa`, `pnpm exec tsc --noEmit`, `pnpm audit --prod`, and `figma make verify-deploy`. Review the route table; set the final HTTPS origin, inspect canonical and sharing URLs, and rerun dependency and database gates. Then run limited smoke checks against the final published URL after authorization.
- **Staging only:** run the positive and negative inbox matrix with synthetic data and an approved cleanup policy. Proposed reliability starting budget: 2 page requests/second for 30 seconds, then a separate bounded contact API scenario on an isolated workload after approval; record latency/error counts and stop on unexpected 5xx. Neither was executed.
- **Automated regression:** `tests/portfolio-qa.test.mjs` uses the existing Node runtime. Without `QA_BASE_URL` it checks source relationships and local media. With a running approved origin it adds route/metadata, sitemap/404, forms/download, and all-asset HTTP checks without submitting data. Latest managed-preview run: **6 passed, 0 failed, 0 skipped**.

## Summary

**29 cases: 15 PASS, 3 FAIL, 8 BLOCKED, 3 NOT RUN.** Pass percentage **83.3% of executed cases**; 18/29 cases executed. Bugs found by priority: **P0 0, P1 4, P2 2, P3 0** (includes fixed and open defects; counts are not advisory totals). Performance, Accessibility, and SEO Lighthouse scores: **not measured**. Final verdict: **BLOCKED FOR PRODUCTION**.

## Remediation retest

| Case | Scope | Result | Evidence / remaining limitation |
|---|---|---|---|
| R01 | BUG-01, form privacy, validation, consent | PASS | SSR forms use POST and block submission until hydration. The request validator passed synthetic contact boundaries, malformed object, honeypot and newsletter consent/normalization tests. A mocked Chromium run sent no request with an unchecked box, then observed POST with consent, busy status, confirmation and reset. No real write. Existing records were not backfilled; an email consent/unsubscribe workflow is still needed before sending campaigns. |
| R02 | Payload persistence, concurrency, access, timestamps and timeout | BLOCKED | No dedicated staging database or credentials were supplied/confirmed. No requests creating records were made. The existing unique newsletter-email and staff access model is unchanged. Contact retries are not durably idempotent. |
| R03 | BUG-02 and BUG-06, routing/SEO and response headers | PASS | All 22 public routes returned 200 with matching canonicals, descriptions, social metadata and `nosniff`; missing case study returned 404. Added Person structured data. Preview opts out of indexing until an approved final HTTPS origin and explicit indexing flag are set. Final origin and published edge remain unverified. |
| R04 | BUG-03, production dependency advisories | FAIL | Registry rerun: 0 critical, 21 high, 7 moderate, 0 low. High DOMPurify advisory and one high `tar` advisory cleared. Remaining high findings require a managed-provider compatible major upgrade; see [dependency review](portfolio-dependency-remediation.md). |
| R05 | BUG-04, binary media and résumé delivery | PASS | Public portfolio images and résumé moved off LFS to fresh URLs. The build runs the file-signature gate before Payload/Next compilation. Managed HTTP smoke checked 102 WebPs, social JPEG and DOCX. Chromium decoded both portrait sizes, the three new editorial images and a project capture. Published edge was not exercised. |
| R06 | BUG-05, hero layout | PASS | In Make Chromium at 320, 375, 390, 414, 768, 1024, 1280, 1440, 1920, 2560 and 3840 CSS pixels: root scroll width equaled viewport, title scroll width did not exceed its column and the contact CTA did not overlap the title. At 1920/2560/3840 the title column was 965px; desktop gap was 16px. At mobile widths the CTA was 16px below. These are same-origin iframe layout measurements, not 11 device screenshots. |
| R07 | Remediation asset provenance | PASS | Preserved the approved portrait artwork and genuine case-study captures, with Loan/Stock labeled archived. Added distinct generated editorial scenes for About, education and contact; service imagery uses seven different existing compositions. Native new images are 1536×864 and ship at 480/768/1280/1536 widths; no source was falsely upscaled to 4K. Approved personal/workplace photographs and new native 4K product captures were not available. |
| R08 | SONAR and Fraud destinations | BLOCKED | One ordinary GET per URL; both timed out at 14 seconds without an HTTP response (prior audit observed 429). Do not count these as confirmed broken links. Buttons are withheld while deployment status is unverified; GitHub and real captures remain. |
| R09 | Native keyboard, screen reader, axe and cross-browser | BLOCKED | Make Chromium only; no Firefox, WebKit, Edge, real-device, screen-reader or axe qualification in this run. A DOM snapshot is not a pixel-perfect browser screenshot; media decoding and layout measurements are separate. |
| R10 | Controlled before/after Lighthouse and Web Vitals | NOT RUN | No controlled trace or browser lab result. As a bytes-only comparison, the approved hero now offers a 38,490-byte 480px candidate alongside the unchanged 95,374-byte 850px candidate. This is not a measured LCP or transferred-byte improvement for every visitor. |
| R11 | Production build and regression suite | PASS | Frozen install, TypeScript, nine QA checks and `figma make verify-deploy` passed. Home and sitemap are static, the remaining public portfolio pages are SSG, and APIs are intentionally dynamic. No separate lint script is configured. |

**Remediation dashboard (11 cases): 6 passed, 1 failed, 3 blocked, 1 not run.** Nine repository test cases passed independently. **Critical: 0. High: 21.** Lighthouse Performance, Accessibility, Best Practices and SEO: **not measured**. Missing image responses in the binary smoke test: **0**. Confirmed broken links in this retest: **0**, with two demo destinations unverified; no new exhaustive external link crawl. Build: **PASS, not published**. Final release verdict remains **BLOCKED FOR PRODUCTION**.

## Education and motion retest

| Check | Result and evidence |
|---|---|
| Education copy and original download | Five approved lines on About. No grade terms in exported portfolio data or rendered HTML for 22 public routes. The unchanged downloadable DOCX still contains a CGPA; it was inspected read-only and excluded from the public-page content check. Project evaluation percentages remain because they are not academic grades. |
| Responsive layout and media | In Make Chromium iframes, root scroll width equaled the viewport and the hero name fit its column without overlapping the CTA at 320, 375, 390, 414, 768, 1024, 1280, 1440, 1920, 2560 and 3840px. About had no horizontal overflow and decoded 11/11 main images at each of 320, 390, 768, 1440 and 3840px. The hero portrait and DocuMind case-study capture also decoded. All portfolio image assets passed the HTTP signature check. These measurements are not physical-device results. |
| Navigation and scrolling | On the fine-pointer preview, the hero card opened the DocuMind case study at scroll position 0; Back returned Home to the saved 900px position. All eight project card destinations returned 200 and filter counts were 8/2/3/1/4/3. In a Chromium iframe with scripts disabled, `/contact#message` landed on the intended section (top −0.16px), the heading was visible at opacity 1, and Lenis was absent. The synthetic Escape check closed the menu, but the background tab could not establish native focus. |
| Build and route classification | TypeScript, `figma make verify-deploy`, and all 10 preview QA tests passed. `/` and `/sitemap.xml` are static; the other 21 public portfolio paths are statically generated. Form and managed API routes are dynamic as intended. Production edge delivery was not exercised. |
| Remaining gates | A fresh production dependency audit returned 0 critical, 21 high, 7 moderate, and 0 low. No compatible managed-provider fix was established in this retest. Isolated Payload persistence and access tests, physical touch and live OS reduced-motion testing, native keyboard focus, screen reader, axe, Firefox/WebKit/Edge, and controlled Lighthouse/Web Vitals remain unverified. No performance gain is claimed. Both unverified demos stayed withheld; they were not requested again. |
