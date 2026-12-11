# Email service (the `/mail` dashboard)

> **Hosted on the `admin` Worker, in the `curevanails` codebase.** This was
> formerly the standalone `notifications-service` repo (then the `notify`
> Worker); both were retired. Email now lives on `admin.curevanails.com`: the
> dashboard at `/mail` (gated by the admin session), the send path (Cloudflare
> Email Service, SES as fallback) + campaign cron, and the SNS webhook — all
> deployed via `pnpm deploy:admin`. Source lives
> under `src/pages/notify/*` (served via the `/mail` rewrite),
> `src/pages/api/email/*`, and `src/utils/email/*`. The paths below (`src/...`)
> are relative to the repo root. Some sections below still describe the old
> standalone Worker's root URLs (`/`, `/login`) — on `admin` these are `/mail`
> and the shared admin login.

Transactional / campaign email for CureVà. Sends templated emails (welcome,
opening announcement, discount codes) to the **waitlist**, sends the
transactional recruit / waitlist emails, and tracks delivery / bounces /
complaints (via SNS when the SES fallback is in use).

Architecture (diagrams): [`ARCHITECTURE.md`](ARCHITECTURE.md) · design doc: [`EMAIL.md`](EMAIL.md) · testing: [`TESTING.md`](TESTING.md).

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Astro `^6.3`, `output: "server"` |
| Runtime | Cloudflare Workers (`@astrojs/cloudflare`) |
| Database | Cloudflare D1 (binding `DB`) — shared with the main CureVà site |
| Email | Cloudflare Email Service (`send_email` binding `EMAIL`); AWS SES v2 (`@aws-sdk/client-sesv2`) + SNS webhook as the fallback |
| Templating | Handlebars |

## Layout

```
src/utils/email/        mailer (transport pick), sender identity, SES fallback, Handlebars render, suppression, SNS verify, send loop
src/utils/email-db.ts   email tables + default-template seeding (lazy schema)
src/utils/waitlist-db.ts subscriber schema (unsubscribe_token, email_status)
src/layouts/MailLayout.astro      shared chrome for every dashboard page (sidebar, header, theme)
src/utils/email-data.ts           per-page D1 loaders (templates, logs, stats, campaigns…)
src/utils/email-format.ts         shared formatting (Mountain Time, badges, percentages)
src/pages/notify/index.astro      Compose      — /mail            (auth-gated)
src/pages/notify/campaigns.astro  Campaigns    — /mail/campaigns
src/pages/notify/templates.astro  Templates    — /mail/templates  (editor + test send)
src/pages/notify/analytics.astro  Analytics    — /mail/analytics
src/pages/notify/activity.astro   Activity     — /mail/activity
src/pages/notify/suppressed.astro Suppressed   — /mail/suppressed
src/pages/notify/recruit-alerts.astro  Recruit alerts — /mail/recruit-alerts
src/pages/notify/settings.astro   Settings     — /mail/settings
src/pages/api/email/send.ts       POST /api/email/send       — campaign send (auth-gated)
src/pages/api/email/templates.ts  POST /api/email/templates  — template CRUD (auth-gated)
src/pages/api/email/test.ts       POST /api/email/test       — single test send (auth-gated)
src/pages/api/webhooks/ses.ts     POST /api/webhooks/ses     — SNS receiver (public)
src/pages/unsubscribe/[token].astro  public opt-out page
src/middleware.ts                 auth gate (protects / and /api/email/*)
src/utils/admin-auth.ts           HMAC session token helpers
src/pages/login.astro             sign-in form  (/login)
src/pages/logout.ts               clears the session cookie  (/logout)
```

## Commands

```bash
pnpm install
pnpm dev         # astro dev
pnpm build       # astro build (compiles the Worker)
pnpm typecheck   # astro check
pnpm test:e2e    # build + preview the Worker, run the Playwright E2E suite
pnpm deploy      # build && wrangler deploy
pnpm ship        # typecheck && test:e2e && deploy  (gated local deploy)
```

## Testing & CI

End-to-end tests (Playwright, against the built Worker under Miniflare) cover
the auth gate, template CRUD, the send-path **safety invariant** (no test can
trigger a real delivery — the `EMAIL` binding is simulated under Miniflare and
no SES secrets are set), the SNS webhook, and the public unsubscribe page.
CI (`.github/workflows/ci.yml`) runs them on every push/PR and **deploys to
Cloudflare only after they pass** (pushes to `main`). Full guide:
[`TESTING.md`](TESTING.md).

> **Note — CSRF is intentionally disabled** (`astro.config.mjs`,
> `security.checkOrigin: false`). AWS SNS posts to `/api/webhooks/ses` as
> `text/plain` with no `Origin` header, which Astro's default CSRF check would
> reject with a 403 before the handler runs — silently dropping every SES
> delivery/bounce/complaint event. Protection now comes from the signed-cookie
> auth gate, the SNS signature verification, and the unsubscribe token — all
> stronger than origin reflection for a Worker that serves APIs and webhooks.

## Configuration

D1 binding `DB` is set in [`wrangler.jsonc`](wrangler.jsonc) — point it at the
same database the CureVà site uses (the `waitlist` table is the subscriber
list).

Sending needs no secrets: the `send_email` binding `EMAIL` in each
`wrangler*.jsonc` is the transport, once `curevanails.com` is onboarded
(`wrangler email sending enable curevanails.com`). The SES fallback's
credentials are **secrets**, not vars:

```bash
wrangler secret put PUBLIC_SITE_URL   # optional, for unsubscribe links
wrangler secret put AWS_REGION            # SES fallback only
wrangler secret put AWS_ACCESS_KEY_ID     # SES fallback only
wrangler secret put AWS_SECRET_ACCESS_KEY # SES fallback only
```

`ANALYTICS_SALT` (secret, all three Workers) belongs to the analytics page, not
to mail; see [`../ADMIN.md`](../ADMIN.md) section 8. Email templates changed in
R1: see "Automatic transactional sends" in [`EMAIL.md`](EMAIL.md) and the
owner-run `scripts/email-templates-r1.sql`.

Local dev: copy `.dev.vars.example` → `.dev.vars` and fill in.

## Admin auth

The dashboard at `/` and the `/api/email/*` action endpoints are gated by
`src/middleware.ts`: a signed-cookie session (HMAC-SHA256, 12 h TTL) keyed by
the `ADMIN_PASSWORD` secret. Public routes: `/login`, `/logout`, the public
`/unsubscribe/*` page, and the `/api/webhooks/*` SNS receiver.

```bash
wrangler secret put ADMIN_PASSWORD     # required — if unset, / returns 404
wrangler secret put ADMIN_USERNAME     # optional — defaults to "admin"
```

Local dev: add `ADMIN_PASSWORD` (and optional `ADMIN_USERNAME`) to `.dev.vars`.

## Follow-ups after extraction

- The public `POST /api/waitlist` rate-limiter (`src/utils/rate-limit.ts`) lives
  in the main site; this service does not host the signup endpoint.
