# Deployment and release gates

**Not approved for production.** Railway is the proposed target, not a verified
deployment. The checked-in config is a starting point. No service, backing
database, domain, storage, or paid subscription is provisioned by this change.

## Railway lifecycle

1. In a separately approved staging environment, confirm Node 22.12+ and pnpm,
   the target repository/branch, and that merging to `main` cannot trigger an
   unapproved release. Keep indexing off in staging.
2. The `railway.json` build runs `pnpm build`. `PORTFOLIO_BOOTSTRAP_BUILD=1`
   is build-only so the builder can use bundled content before PostgreSQL is
   reachable. Do not set this flag at runtime. On a new deployment, cached
   pages may initially serve the bundled snapshot until their first successful
   regeneration (60-second revalidation); warm and inspect affected routes
   before moving traffic, especially after rolling forward or back.
3. Railway runs `pnpm db:migrate` after building, in a separate pre-deploy
   container on the private network. This is not a place to initialize volume
   files. The runner uses a transaction, a bounded lock wait, an advisory lock,
   and `portfolio_schema_migrations` for idempotence. It adds columns to the
   existing form tables and seeds the eight public projects and five editorial
   sections. It does not infer consent for older newsletter rows.
4. Confirm `pnpm start` binds `0.0.0.0` and uses Railway's injected `PORT`.
   Verify external TLS and a successful `/api/health` during start. The health
   endpoint reports database readiness, not OAuth or storage readiness. For
   PostgreSQL connections requiring TLS, configure verified TLS with the
   provider's CA; do not turn off certificate verification. Use a private
   connection and the least database privilege each process needs.
5. Configure the runtime origin and Google client only for the approved HTTPS
   site. The callback registered in Google Cloud must be
   `https://<approved-site>/api/auth/callback/google`. `AUTH_URL` and the
   public canonical HTTPS origin should match. Use the approved hosting secret
   store (or the secure environment-variable flow if Make is later approved),
   never chat or Git, for the client secret and session secret. Use a strong,
   random Auth.js session secret. Do not enable automatic releases to test login.

Railway references: [Config as code](https://docs.railway.com/reference/config-as-code),
[Pre-deploy commands](https://docs.railway.com/deployments/pre-deploy-command),
and [Healthchecks](https://docs.railway.com/reference/healthchecks).

## Acceptance and rollback

- Take and verify a backup before the first migration. Rehearse restore on a
  separate disposable instance, never by overwriting production. Roll back
  application code independently of the additive schema. Keep the database
  and release metadata; never run a destructive reset.
- On approved staging, verify database connectivity, migration behavior,
  contact and newsletter write/read, unsubscribe, owner and non-owner OAuth,
  sign-out, expiry, and cross-origin write rejection. Verify a distinctive
  published edit appears on fresh requests to every affected public route, then
  restore the original content through the publishing workflow.
- Verify the target's cache invalidation, generated routes, images, and
  responsive and keyboard behavior. Do not enable indexing until approved.
- Select authorized persistent storage and prove upload validation, replacement,
  access rules, restart persistence, and backup/restore before enabling media
  writes. A mounted Railway volume is not automatically backed up.
- The workspace lacks `.figma/make/deploy`; Make production verification is
  blocked. Do not treat a local build, a preview status code, or the draft
  Railway config as deployment evidence. Do not push to `main` or deploy
  until the repository, release automation, and approvals are verified.
