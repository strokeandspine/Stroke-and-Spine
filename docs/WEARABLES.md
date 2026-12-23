# Readout: vendor-agnostic wearable data guide

Live path once deployed: `https://strokeandspineneuroscience.com/wearables/`
Source: `website/wearables/` (static, no build step). Tests: `node --test tests/wearables/*.test.mjs`

## What it does

| Area | What the user gets | Where |
|---|---|---|
| Learn (free) | 24 markers explained: what it is, how it is measured, reliability for a single night vs a trend (1–5), typical noise, typical values, confounders, evidence-graded ways to improve it, when to see a clinician, and what each brand calls it. Seven reading rules, a reliability-at-a-glance table and a 50-term glossary | `js/knowledge.js` |
| Readout (free) | Each metric's latest value against the person's own 28-day baseline (within / higher / much higher than usual), and a 7-day vs baseline trend judged against the smallest worthwhile change (0.5 × baseline SD) | `js/engine.js` `readout`, `weeklyShift` |
| Safety prompts (free) | Conservative prompts: resting HR over 100 or under 40, low SpO₂ average, and the temperature + resting HR + breathing-rate pattern that often precedes infection. Never names a diagnosis | `safetyFlags` |
| Plan | Ranks what to work on from the person's data (short sleep, irregular timing, low efficiency, low steps, unfavourable HRV / resting-HR shifts, VO₂max) and lists options sorted by evidence | `recommendations` |
| Experiments (Premium) | n-of-1 tests: 14 days before vs 14 days after a change, with a Welch interval and a plain verdict | `evaluateExperiment` |
| Compare devices (Premium) | Bland–Altman mean difference, 95% limits of agreement and correlation between two devices on the same nights, with an overlay chart | `agreement` |
| Long-term trends (Premium) | Theil–Sen slope per month over 90 days | `longTrend` |
| Clinician report (Premium) | Printable 30-day vs previous-30-day summary with reliability notes | `viewReport` in `js/app.js` |

## Data interface (vendor-agnostic)

Every importer converts to one canonical model: `{ 'YYYY-MM-DD': { metricId: value } }` per source, with fixed units (`js/schema.js`). The date is the day the person woke up.

| Input | How it is handled |
|---|---|
| Any daily CSV (Oura, WHOOP, Ultrahuman, Garmin, Polar, Samsung, Coros…) | Header recognition, vendor detection and a column-mapping screen the user can correct. Seconds/minutes/hours, h:mm, fractions, °F and absolute skin temperatures are converted automatically. WHOOP naps and Oura contributor sub-scores are ignored |
| Oura JSON | v1 export and v2 API shapes (`sleep`, `daily_sleep`, `daily_readiness`, `daily_activity`, `daily_spo2`) |
| Fitbit / Google Takeout JSON | `sleep-*.json`, `resting_heart_rate-*.json`, `steps-*.json` |
| Apple Health `export.xml` | Streamed in the browser; phone + watch steps de-duplicated; sleep stages; wrist temperature converted to deviation |
| Open Wearable Record (`open-wearable-record/1`) | This app's interchange format. JSON Schema at `website/wearables/schema/`. Accepted as a file, via `window.Readout.ingest()`, or via `postMessage` (the user approves every message) |

Direct cloud sync (Oura, WHOOP, Ultrahuman, Garmin, Fitbit/Google, Polar APIs) and HealthKit / Health Connect are listed as planned. They need developer agreements with each vendor, OAuth client secrets and a small server (a Cloudflare Worker would fit the current hosting). Adapters for them only need to output the canonical model above.

## Freemium model

| | Free | Premium ($5.99/month or $39.99/year, 14-day trial; placeholder prices) |
|---|---|---|
| Explanations, reliability, glossary, safety prompts, import, export, delete | ✓ | ✓ |
| History analysed | Last 30 days | All |
| Devices at once | 1 | Unlimited |
| Plan | Top priority with its options | All priorities |
| Journal tags | ✓ | ✓ |
| "What affects you" (tag → metric effects) | Top pattern | All patterns |
| Long-term trends, device comparison, experiments, clinician report | – | ✓ |
| Automatic sync with Oura, WHOOP, Fitbit | – | ✓ |

The limits live in `TIERS` in `js/store.js`. Payments use Stripe Checkout through the Worker (below). Until Stripe is configured, the trial button unlocks Premium in that browser only, and the page says so.

## Backend (`worker/index.js`)

The site is a Cloudflare Worker with static assets. `wrangler.jsonc` sends only `/api/*` to the Worker code; every other path is served as a static file, as before. The Worker has **no database and stores no health data**:

- **OAuth sync** (`/api/oauth/start/:vendor`, `/api/oauth/callback/:vendor`, `POST /api/sync/:vendor`). Tokens are encrypted with `TOKEN_KEY` (AES-GCM) and returned to the browser, which sends them back with each sync. Synced data is converted with `js/connectors.js` and passed straight through. Refresh tokens are rotated automatically. The app auto-syncs connections older than 6 hours.
- **Stripe** (`POST /api/checkout`, `/api/entitlement`, `/api/portal`). After checkout the app swaps the Checkout session id for an HMAC-signed Premium token (subscription id, customer id, expiry), re-checks it against Stripe every 12 hours, and opens the Stripe customer portal for cancellations.
- `GET /api/status` tells the app what is configured; anything missing is hidden or labelled "not set up yet".

### Turning it on

1. Secrets (Cloudflare dashboard → Workers → strokeandspineneuroscience → Settings → Variables and secrets, or `npx wrangler secret put NAME`):
   - `TOKEN_KEY`: a long random string (`openssl rand -base64 48`). Changing it signs everyone out of sync and Premium tokens.
   - `STRIPE_SECRET_KEY`, `STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_ANNUAL`: create a "Readout Premium" product with two recurring prices in Stripe. Start with test-mode keys.
   - `OURA_CLIENT_ID`/`_SECRET` (cloud.ouraring.com/oauth/applications), `WHOOP_CLIENT_ID`/`_SECRET` (developer.whoop.com), `FITBIT_CLIENT_ID`/`_SECRET` (dev.fitbit.com, "Server" app type, Personal or approved data access).
2. Redirect URIs to register with each vendor: `https://strokeandspineneuroscience.com/api/oauth/callback/oura` (and `/whoop`, `/fitbit`).
3. `SYNC_REQUIRES_PREMIUM` (`"true"`) and `TRIAL_DAYS` (`"14"`) are plain vars in `wrangler.jsonc`.
4. Local testing: put test values in a `.dev.vars` file (git-ignored) and run `npx wrangler dev`.

Ultrahuman (partner API), Garmin (business partner programme) and Polar (AccessLink) need agreements before they can be added; Apple Health and Health Connect need a phone app. File import covers all of them meanwhile.

## Privacy

Files are parsed in the browser and stored in `localStorage` on that device only. No analytics. Direct sync passes data through the Worker without storing it. Journal tags stay on the device. Export (JSON/CSV) and delete-everything are free.

## Offline

`sw.js` caches the app shell (network first, cache as fallback) and `manifest.webmanifest` makes it installable to a home screen.

## Before release

- Clinical review of `js/knowledge.js` (reliability ratings, normal ranges, levers, "when to see a clinician" text). The figures summarise published validation work and change with each device generation.
- Test the CSV importer against current real exports from each brand; menu paths in the "How to export" table change often.
- Legal review of the vendor-name usage (descriptive only, with a non-affiliation notice in the footer).
- Set the secrets above, test Stripe in test mode end to end (checkout, trial, cancel in portal, renewal), then switch to live keys.
- Each vendor reviews apps before allowing other users: Oura and WHOOP need an app review for more than a few users; Fitbit needs "Personal" changed to approved server access for intraday/HRV data.
- Update the privacy policy and terms to cover this web app, the sync pass-through and Stripe.
