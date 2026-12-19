-- Resumently — analysis cache schema (Phase 9)
--
-- Run this ONCE as the database OWNER (e.g. paste it into the Neon Console
-- "SQL Editor", which connects with owner privileges). This creates the cache
-- table and grants your least-privileged application role the access it needs.
--
-- If your application role is not "rs_prop_app_user", change it below.

CREATE TABLE IF NOT EXISTS analyses (
  hash           TEXT PRIMARY KEY,
  engine_version TEXT NOT NULL,
  result         JSONB NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_access_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Speeds up the retention purge (delete rows not accessed within 90 days).
CREATE INDEX IF NOT EXISTS analyses_last_access_idx ON analyses (last_access_at);

-- The app role only needs row-level access — never DDL.
GRANT SELECT, INSERT, UPDATE, DELETE ON analyses TO rs_prop_app_user;
