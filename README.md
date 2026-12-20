# Sovan Barik — engineering portfolio

The frontend is a Next.js portfolio with statically generated pages, project case studies, and sample technical notes. Payload stores contact messages and newsletter signup records privately.

## Preview and publish

1. In Figma Make, use the running preview. Keep the connected Payload backend active.
2. Edit `src/portfolio-data.ts` for the name, résumé link, verified content, project links, and media paths. Public portfolio content is updated by editing the source and publishing again.
3. Put approved media in `public/portfolio/`. Set `portrait` to the transparent hero cutout and `portraitArtwork` to the framed editorial variant. Both currently show supplied artwork, not a photograph. Set `video`, `videoPoster`, and `videoCaptions` when a real demo video is available. The site links to the Knowledge Assistant demo until then. The technical illustrations are not screenshots.
4. Set `NEXT_PUBLIC_SITE_URL` only after confirming the final HTTPS origin. Set `PORTFOLIO_ALLOW_INDEXING=true` only for the approved production build, not preview or staging. Update `public/portfolio/social-card.jpg` (source: `social.svg`) or the Make social image when rebranding.
5. Run `pnpm install --frozen-lockfile`, `pnpm exec tsc --noEmit` and `figma make verify-deploy` in the managed environment. Review preview before approving publication. Public portfolio media are tracked as binary files; the production build rejects missing or pointer-only gallery assets.

Project covers in `public/portfolio/project-captures/` are genuine captures of the public interfaces or archived images from the corresponding GitHub README. Imagery in `public/portfolio/editorial-media/` is generated, illustrative and separate from application evidence. Update `src/portfolio-data.ts` when replacing an asset. Keep genuine source resolution and supply responsive WebP variants without artificial upscaling.

Live-demo links indicate that the public application page was reachable, not that its separate inference service was validated end to end. Loan Approval remains archived because the hosted page uses browser-side rules rather than the repository model. Stock Forecasting remains archived because the README’s deployment returned 404. Existing case-study URLs are kept even when product names change.

## Inbox and newsletter

Messages and signups are persisted under **Portfolio inbox** in Payload Admin. The site does not send email notifications or newsletter campaigns. Connect a mailing provider with an unsubscribe and consent workflow before sending campaigns. The form route has schema validation, a honeypot, bounded JSON parsing, same-origin checks, and a per-instance rate limit. Use a shared ingress rate limiter for distributed or high-traffic deployments.

## Routes

- `/`, `/about`, `/services`, `/projects`, `/blogs`, `/contact`
- `/projects/[slug]` and `/blogs/[slug]` are generated from the content module.
- `/sitemap.xml`, `/robots.txt`, and a custom not-found page.
- `POST /api/portfolio` handles public submissions; the CMS collections don’t allow public reads.

## QA and release checks

- `pnpm test:qa` validates content relationships, link configuration, and checked-out assets.
- `QA_BASE_URL=http://localhost:3000 pnpm test:qa` adds read-only smoke tests against an already running preview or approved staging server. Replace the origin if your preview uses a different port. It does not submit forms or load-test infrastructure.
- Run `pnpm exec tsc --noEmit`, `pnpm audit --prod`, and `figma make verify-deploy`. See [the QA audit](docs/portfolio-qa-audit.md) for the browser matrix, known limitations, and release gates.
