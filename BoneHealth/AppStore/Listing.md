# Bone Health — App Store Connect listing (draft)

Copy each field into App Store Connect. The character limits are Apple's. Items in [square brackets] are for you to fill in.

## App information

| Field | Value |
|---|---|
| Name (30 max) | Bone Health: Osteoporosis |
| Subtitle (30 max) | DEXA, meds, falls and exercise |
| Bundle ID | com.strokeandspine.bonehealth |
| SKU | BONEHEALTH001 |
| Primary category | Medical |
| Secondary category | Health & Fitness |
| Price | [Free / price] |
| Privacy Policy URL | [https://…/privacy] |
| Support URL | [https://…/support] |
| Marketing URL (optional) | [https://…] |
| Copyright | © 2027 [COMPANY NAME] |

## Promotional text (170 max, can change any time without review)

Keep your DEXA results, osteoporosis medicines, calcium and vitamin D, exercise, falls and pain in one private place, and bring a clear summary to your next visit.

## Description (4,000 max)

Bone Health is a private, easy-to-use tracker for people with osteoporosis or osteopenia, or at risk of them.

Bring everything about your bones together on your iPhone, see how you're doing over time, and share a clear summary with your doctor.

DEXA SCANS AND RADIOLOGY REPORTS
• Record BMD, T-scores and Z-scores for each site, plus TBS and FRAX from your report
• Scan a DEXA report with the camera and the app fills in the numbers for you to check. The photo is read on your iPhone and never uploaded.
• See whether a change between scans is likely real or within normal measurement variation
• Keep X-ray, CT and MRI reports, with photos

OSTEOPOROSIS MEDICINES
• Plain-language guides to every major osteoporosis medicine: how to take it, side effects, what to do if you miss a dose, and when to call your doctor
• Track your doses and get reminders, with a clear warning if a denosumab injection is overdue
• Timing tips, such as keeping calcium away from your bisphosphonate

CALCIUM, VITAMIN D AND MAGNESIUM
• Log supplements and calcium-rich foods
• See your daily totals against recommended amounts and safe upper limits

EXERCISE
• Bone-friendly strength, balance, posture and weight-bearing exercises with step-by-step instructions
• Movements to avoid or change if you have osteoporosis
• Guided sessions with a set counter and rest timer
• Weekly goals based on published recommendations for people with osteoporosis

FALLS AND PAIN
• Record falls and near-misses
• Take the CDC Stay Independent fall-risk checklist and a home safety check
• Track pain and how it affects your life (PEG score), and see the trend

VITALS, LABS AND HISTORY
• Blood pressure, weight and height, with height-loss alerts
• Import readings from Apple Health
• Vitamin D, calcium, kidney function and other bone-related lab results
• Conditions, surgeries, allergies, broken bones and bone risk factors

SHARE WITH YOUR DOCTOR
• Create a one-page bone health summary as a PDF to print or send

PRIVATE BY DESIGN
• No account and no sign-in
• Your information stays on your iPhone. We can't see it.
• No ads, no analytics, no tracking
• Optional Face ID lock

Try it first with sample data, then add your own.

IMPORTANT
Bone Health is for information and record keeping only. It does not diagnose, calculate fracture risk, or replace advice from your doctor, pharmacist or physical therapist. Always follow your prescriber's instructions. In an emergency, call 911.

## Keywords (100 max, comma-separated, no spaces needed)

osteopenia,bone density,dexa,t-score,alendronate,denosumab,calcium,vitamin d,falls,fracture,spine

(Don't use other companies' brand names such as Fosamax or Prolia in keywords: Apple rejects trademarked terms you don't own. The words in the app name and subtitle already count as keywords, so they aren't repeated here.)

## What's New (version 1.0)

First release.

## Age rating questionnaire

- Medical or treatment information: **Frequent** (the app is mostly health information, so answer yes. This raises the age rating, which suits an adult audience.)
- Everything else (violence, mature themes, gambling and so on): **None**
- Unrestricted web access: **No**
- Made for Kids: **No**

## App Privacy ("nutrition label")

- Do you or your third-party partners collect data from this app? **No, we do not collect data from this app.**

This matches the app. Nothing is sent off the device, and there are no third-party SDKs. The privacy manifest in the app (PrivacyInfo.xcprivacy) declares the same.

## Export compliance

The app uses no non-exempt encryption. `ITSAppUsesNonExemptEncryption` is already set to NO in the app, so App Store Connect won't ask.

## Screenshots

App Store Connect requires 6.9-inch iPhone screenshots (1320 × 2868). The GitHub build now takes them on an iPhone Pro Max simulator, using the sample patient, and saves them in `BoneHealth/Screenshots/`. Suggested order (up to 10):

1. Today (`01-today.png`)
2. DEXA report (`06-dexa-report.png`)
3. Bone density over time (`08-dexa-trend.png`)
4. Medicines (`16-medicines.png`)
5. Denosumab guide (`20-drug-denosumab.png`)
6. Supplements (`22-supplement-history.png`)
7. Exercise (`26-exercise.png`)
8. Sit to stand (`29-exercise-sit-to-stand.png`)
9. Falls (`35-falls.png`)
10. Bone health summary (`37-summary-pdf.png`)

Adding a short caption above each screenshot (for example "All your DEXA results in one place") helps a lot. I can make captioned versions.

## Notes for App Review

Paste this into "App Review Information → Notes":

> Bone Health is a personal record-keeping and education app for adults with osteoporosis or osteopenia. There is no account or sign-in. To see the app with realistic data, tap "Look around with sample data first" on the welcome screen.
>
> • Health data: all data is stored only on the device using SwiftData. There is no server, no analytics and no third-party SDK.
> • HealthKit: read-only access to weight, height, blood pressure and resting heart rate, used only when the user taps "Import from Apple Health" (Records → Vitals). The app never writes to HealthKit, and HealthKit data is never shared or used for advertising.
> • Camera/Photos: used to attach report photos and to read DEXA results with on-device Vision text recognition. Nothing is uploaded.
> • Medical content: the app does not diagnose, calculate fracture risk (FRAX values are typed in by the user from their report) or recommend doses. It shows a medical disclaimer at first launch that the user must accept. Health content is based on published guidelines and FDA prescribing information, listed in the app under More → About and disclaimer → Sources.
> • The app was developed with clinical input from [NAME, CREDENTIALS].
>
> Contact: [NAME], [PHONE], [EMAIL]

## Before you submit

- [ ] Enroll in the Apple Developer Program (organization account recommended)
- [ ] Create the App ID `com.strokeandspine.bonehealth` with the HealthKit capability
- [ ] Publish the privacy, terms and support pages (`BoneHealth/Website/`), then send me the addresses to put in the app
- [ ] Clinical review of all in-app medical wording
- [ ] Final app icon (1024 × 1024, no transparency)
- [ ] Test on a real iPhone through TestFlight: camera scan, Apple Health import, reminders, Face ID lock
- [ ] Fill in this listing, the age rating and App Privacy in App Store Connect
