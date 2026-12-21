CREATE TABLE IF NOT EXISTS contact_messages (
  id BIGSERIAL PRIMARY KEY,
  first_name VARCHAR(80) NOT NULL,
  last_name VARCHAR(80) NOT NULL DEFAULT '',
  email VARCHAR(254) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE contact_messages
  ADD COLUMN IF NOT EXISTS subject VARCHAR(160) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS read_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS portfolio_contact_inbox ON contact_messages (created_at DESC, id DESC) WHERE archived_at IS NULL;

CREATE TABLE IF NOT EXISTS newsletter_signups (
  id BIGSERIAL PRIMARY KEY,
  email VARCHAR(254) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE newsletter_signups
  ADD COLUMN IF NOT EXISTS consent_version TEXT,
  ADD COLUMN IF NOT EXISTS consented_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS unsubscribed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS unsubscribe_digest TEXT UNIQUE;

CREATE TABLE portfolio_audit (
  id BIGSERIAL PRIMARY KEY,
  actor TEXT NOT NULL,
  operation TEXT NOT NULL,
  object_key TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE portfolio_projects (
  slug TEXT PRIMARY KEY CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  draft JSONB NOT NULL CHECK (jsonb_typeof(draft) = 'object'),
  published JSONB CHECK (published IS NULL OR jsonb_typeof(published) = 'object'),
  display_order INTEGER NOT NULL DEFAULT 0,
  draft_order INTEGER NOT NULL DEFAULT 0,
  archived_at TIMESTAMPTZ,
  revision INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX portfolio_projects_public ON portfolio_projects (display_order, slug) WHERE published IS NOT NULL AND archived_at IS NULL;
CREATE TABLE portfolio_project_versions (
  id BIGSERIAL PRIMARY KEY,
  slug TEXT NOT NULL REFERENCES portfolio_projects(slug),
  snapshot JSONB NOT NULL,
  display_order INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
