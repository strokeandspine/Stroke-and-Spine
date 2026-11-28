# Sleep Compass

A sleep app that runs in a browser. It is a single page with no build step or server, and data stays in the browser.

| Tab | What it does |
|---|---|
| Tonight | A countdown to the next step tonight, the evening timeline (caffeine cutoff, last alcohol, last large meal, end of hard exercise, wind-down, lights out), last night's summary, caffeine now and at bedtime, the last 7 nights, and patterns from your own log (late caffeine, alcohol, late meals and exercise vs sleep quality) |
| Sleep clock | A 24-hour dial built from your wake time and sleep target, with settings (wake times, sleep target by age group, 12/24-hour clock, caffeine half-life), a sleep-cycle calculator, a weekend "social jet lag" check, and export, import and delete for your data |
| Calendar | A month view colored by hours slept, with markers for late caffeine, alcohol and exercise. Pick a night to log or edit sleep (bedtime, wake time, minutes to fall asleep, minutes awake, naps, quality, notes) and that day's entries |
| Diet | A caffeine tracker with an estimated caffeine-in-body curve (half-life model), quick-add presets, an alcohol and meal log, and dietary advice |
| Exercise | Weekly moderate-equivalent minutes against 150, strength days against 2, a session log, guidelines, and a guided 5-minute bedtime stretch routine |
| Drugs & supplements | Evidence-graded cards for CBT-I, light therapy, supplements, over-the-counter aids and prescription classes, plus medicines that can harm sleep. Logging what you take is included, with warnings for sedatives combined with alcohol, doubled antihistamines, caffeine over 400 mg, and regular antihistamine use |
| Guide | General sleep advice, a 12-item sleep habits checklist, and when to see a doctor |

It opens with clearly marked sample data. Use **Clear sample data** to start fresh.

## Files

- `sleep-compass.html` is the source (page body, styles and script).
- `index.html` is the standalone page. Regenerate it with `scripts/build_sleep_app.sh` after editing the source. Open it in any browser, or host it and use "Add to Home Screen" on iPhone.

## Content review

The medical content is a draft written to match current US guidance (AASM, ACP, WHO activity guidelines, FDA labels). It has **not had clinical review** and should go through the same review as the other app content (`docs/CONTENT_REVIEW.md`) before release.
