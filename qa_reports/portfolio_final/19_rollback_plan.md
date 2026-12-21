# Rollback

Nothing was deployed, and there is no database schema change in the QA diff. Baseline `6076974` remains on `main`. Keep the remediation branch separate until approval. To back out locally, switch to `main` once branch work is saved; do not reset user files.

If published later, record the prior successful application artifact and settings before rollout. If a release goes wrong, redeploy that artifact through the approved platform, preserve the database, then check `/`, `/about`, `/projects`, `/contact`, sitemap and health. Do not restore a database backup merely to undo app code. Escalate separately if data integrity is affected.
