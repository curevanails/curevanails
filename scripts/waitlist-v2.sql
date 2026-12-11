-- Waitlist schema v2: attribution, referral and profile columns.
-- Run ONCE by the owner against the remote database:
--   npx wrangler d1 execute curevanails --remote --file scripts/waitlist-v2.sql
-- (The app also adds these lazily via ensureWaitlistSchema; run this first so
-- the first public request does not pay for it.) Not idempotent: SQLite has no
-- ADD COLUMN IF NOT EXISTS, so a second run fails with "duplicate column".
-- Do not run it against a database the app has already migrated.

ALTER TABLE waitlist ADD COLUMN ref_code TEXT;
ALTER TABLE waitlist ADD COLUMN referred_by TEXT;
ALTER TABLE waitlist ADD COLUMN utm_source TEXT;
ALTER TABLE waitlist ADD COLUMN utm_medium TEXT;
ALTER TABLE waitlist ADD COLUMN utm_campaign TEXT;
ALTER TABLE waitlist ADD COLUMN utm_content TEXT;
ALTER TABLE waitlist ADD COLUMN referrer_host TEXT;
ALTER TABLE waitlist ADD COLUMN landing_path TEXT;
ALTER TABLE waitlist ADD COLUMN first_name TEXT;
ALTER TABLE waitlist ADD COLUMN interests TEXT;
ALTER TABLE waitlist ADD COLUMN postcode TEXT;
ALTER TABLE waitlist ADD COLUMN profile_token TEXT;
ALTER TABLE waitlist ADD COLUMN profile_token_expires_at TEXT;
ALTER TABLE waitlist ADD COLUMN profile_completed_at TEXT;

-- Back-fill: 8 characters from an alphabet with no look-alikes (no 0 O 1 I L).
-- random() is uniform enough for a referral code.
UPDATE waitlist SET ref_code =
  substr('23456789ABCDEFGHJKMNPQRSTUVWXYZ', 1 + (abs(random()) % 31), 1) ||
  substr('23456789ABCDEFGHJKMNPQRSTUVWXYZ', 1 + (abs(random()) % 31), 1) ||
  substr('23456789ABCDEFGHJKMNPQRSTUVWXYZ', 1 + (abs(random()) % 31), 1) ||
  substr('23456789ABCDEFGHJKMNPQRSTUVWXYZ', 1 + (abs(random()) % 31), 1) ||
  substr('23456789ABCDEFGHJKMNPQRSTUVWXYZ', 1 + (abs(random()) % 31), 1) ||
  substr('23456789ABCDEFGHJKMNPQRSTUVWXYZ', 1 + (abs(random()) % 31), 1) ||
  substr('23456789ABCDEFGHJKMNPQRSTUVWXYZ', 1 + (abs(random()) % 31), 1) ||
  substr('23456789ABCDEFGHJKMNPQRSTUVWXYZ', 1 + (abs(random()) % 31), 1)
WHERE ref_code IS NULL OR ref_code = '';

-- If this fails with a UNIQUE error, two rows drew the same code (very
-- unlikely): re-run the UPDATE above for the duplicates, then this line.
CREATE UNIQUE INDEX IF NOT EXISTS idx_waitlist_ref_code ON waitlist (ref_code);
