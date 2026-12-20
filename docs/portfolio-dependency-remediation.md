# Portfolio dependency remediation

`pnpm audit --prod --json` before/after this remediation: **0 → 0 critical, 23 → 21 high, 22 → 7 moderate, 7 → 0 low**. These results cover the resolved production dependency graph, not proof that a public application path can reach any advisory. No exploit reproduction was performed.

## Package paths and compatibility

| Affected installed version | Dependency path / exposure | Remediation and compatibility |
|---|---|---|
| `tar` 7.5.23 → 7.5.24 | Transitive through direct dependency `@payloadcms/figma@1.0.0-beta.6`. Potential managed archive-processing exposure; the portfolio’s public routes do not implement archive extraction. Exact managed runtime reachability was not established. | Scoped patch to 7.5.24 is within the provider's v7 range; build/packaging passed. Current available provider beta.7 still declares `tar: ^7.5.21`. The remaining advisories require a v8 release. Do not force a major archive-library substitution into the managed package pending provider support and staging checks for build, archive workflows, and deployment. |
| `dompurify` 3.2.7 → 3.5.2 | Transitive through direct dependency `monaco-editor@0.55.1`. Relevant to editor sanitization, not directly imported by portfolio pages; admin runtime exposure was not asserted. | Scoped same-major override to 3.5.2; production audit and normal build passed. Interactive authenticated admin editor retest remains outstanding. |
| `minimatch` 9.0.9 and 10.2.6; `glob` 10.5.0 | Transitive through `@payloadcms/figma > archiver > archiver-utils > glob` and `@payloadcms/figma > ts-morph > @ts-morph/common > minimatch`. | Remaining packaging-related moderate IDs include `GHSA-g3hv-75wg-m249`, `GHSA-c859-jr93-m5j4`, `GHSA-3g3m-2fjr-6pw4`, and `GHSA-c6wh-w8c3-cv3g`, plus `tar` advisory `GHSA-p96f-8xj2-g85p`. Provider updates (minimum `glob` 14.0.6 and `minimatch` 11.0.8 for those packages) need major compatibility review. Audit totals can count multiple dependency paths. |

## Prior high advisories, individually tracked

Each `tar` row inherits the package, path, managed exposure and compatibility review above. For open entries use a provider-supported release at or above the indicated registry floor and rerun the audit. The floor in a row applies to that advisory only, not the entire package. Each DOMPurify row inherits the editor package path and admin retest caveat above.

| Advisory | Package | Severity | Registry patch floor | Fresh audit result |
|---|---|---|---|---|
| GHSA-25mm-r35j-6hgm | tar | High | 8.0.0 | Open — provider |
| GHSA-mhqm-9wj8-w7r4 | tar | High | 8.0.0 | Open — provider |
| GHSA-jmj2-9c5q-vw73 | tar | High | 8.0.0 | Open — provider |
| GHSA-hqgx-p3r3-2cfg | tar | High | 8.0.0 | Open — provider |
| GHSA-gvrf-jx37-rjv5 | tar | High | 8.0.0 | Open — provider |
| GHSA-6wwr-g865-f46r | tar | High | 8.0.0 | Open — provider |
| GHSA-4pf9-5fpx-xmr6 | tar | High | 8.0.0 | Open — provider |
| GHSA-3wwj-8j6r-q339 | tar | High | 8.0.0 | Open — provider |
| GHSA-98v3-7xjr-fg83 | tar | High | 8.0.0 | Open — provider |
| GHSA-wpwg-r92p-fjjh | tar | High | 8.0.0 | Open — provider |
| GHSA-rgjp-p5j7-w36x | tar | High | 8.0.0 | Open — provider |
| GHSA-qv2w-fc3h-pm27 | tar | High | 8.0.0 | Open — provider |
| GHSA-mpg7-vg3p-wc3m | tar | High | 8.0.0 | Open — provider |
| GHSA-ffhw-4r4q-5cwv | tar | High | 8.0.0 | Open — provider |
| GHSA-7c32-79xj-j3jp | tar | High | 8.0.2 | Open — provider |
| GHSA-72fp-85cc-g945 | tar | High | 8.0.0 | Open — provider |
| GHSA-ph3c-p786-j4rp | tar | High | 7.5.24 | Not present after scoped patch |
| GHSA-xm6h-2993-3ch9 | tar | High | 8.0.0 | Open — provider |
| GHSA-9hmx-4f52-v64x | tar | High | 8.0.0 | Open — provider |
| GHSA-9239-v992-p74f | tar | High | 8.0.0 | Open — provider |
| GHSA-5qxq-cgm8-6j7r | tar | High | 8.0.0 | Open — provider |
| GHSA-343g-5v7x-x325 | tar | High | 8.0.0 | Open — provider |
| GHSA-hrxw-jjj6-2g2j | dompurify | High | 3.5.0 | Not present after scoped patch |
