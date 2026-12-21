# Defensive security review

`pnpm audit --json` reported zero advisories in the registry response for this snapshot; this is not an application security clearance. Source review confirmed parameterized PostgreSQL writes, field allowlists, body-size guard, same-origin checks, honeypot, non-cacheable responses, inert embedded apps by default and explicit iframe restrictions. Checked new-tab certificate markup uses `noopener noreferrer`.

Open review items: deployment-origin and proxy trust configuration, CSP compatibility, per-instance rather than distributed throttling, and minimization of driver-error logging before production. A limited pattern check of changed config/metadata and reports did not match private-key, GitHub token, AWS key ID or credential-bearing PostgreSQL URI patterns. This is not secret-history scanning. Passive third-party scanning, penetration tests, and exploit reproduction were not performed. No credentials or live form data were requested or saved.
