-- First-party analytics table (B06). Run ONCE by the owner against the remote
-- database:  npx wrangler d1 execute curevanails --remote --file scripts/analytics.sql
-- The app also creates it lazily, so this is safe to re-run (idempotent).
CREATE TABLE IF NOT EXISTS analytics_events (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  ts           TEXT NOT NULL,
  day          TEXT NOT NULL,
  kind         TEXT NOT NULL,
  name         TEXT,
  path         TEXT,
  ref_host     TEXT,
  utm_source   TEXT,
  utm_medium   TEXT,
  utm_campaign TEXT,
  visitor      TEXT,
  meta         TEXT
);
CREATE INDEX IF NOT EXISTS idx_analytics_day_kind ON analytics_events (day, kind);
