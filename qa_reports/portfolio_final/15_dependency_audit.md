# Dependencies and toolchain

Frozen-lockfile clean install passed from the baseline archive with pnpm 10.34.3; workspace Node v22.24.0. Package declares Next 16.4.6, React 19.3.1, Tailwind v4, GSAP/Lenis, Lucide and pg. `pnpm audit --json` returned counts of zero at all severities. No dependency updates made. ESLint and standalone component suites were not configured, and the new hosted workflow has not been executed. Its shell-equivalent install, build and HTTP/JUnit portions passed locally.
