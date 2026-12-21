CREATE TABLE portfolio_content (
  section TEXT PRIMARY KEY CHECK (section IN ('settings', 'experience', 'education', 'skills', 'certifications')),
  draft JSONB NOT NULL,
  published JSONB NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE portfolio_content_versions (
  id BIGSERIAL PRIMARY KEY,
  section TEXT NOT NULL REFERENCES portfolio_content(section),
  snapshot JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
