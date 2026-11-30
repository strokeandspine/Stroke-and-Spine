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
| Long-term trends, device comparison, experiments, clinician report | – | ✓ |

The limits live in `TIERS` in `js/store.js`. **Payments are not connected:** the trial button unlocks Premium in that browser only. Before launch, add Stripe Checkout (web) or StoreKit (if bundled into the iPhone app) and verify entitlements server-side.

## Privacy

Files are parsed in the browser and stored in `localStorage` on that device only. No analytics, no uploads. Export (JSON/CSV) and delete-everything are free.

## Before release

- Clinical review of `js/knowledge.js` (reliability ratings, normal ranges, levers, "when to see a clinician" text). The figures summarise published validation work and change with each device generation.
- Test the CSV importer against current real exports from each brand; menu paths in the "How to export" table change often.
- Legal review of the vendor-name usage (descriptive only, with a non-affiliation notice in the footer).
- Connect payments, and update the privacy policy to cover this web app.
