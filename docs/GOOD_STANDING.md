# Good Standing: CME, license and credentialing app (iPhone)

A second iPhone app in this repository for physicians and other clinicians. It does two jobs:

1. **CME and license tracker.** Log CME credits by scanning the certificate, track credits against each requirement, and count down to state license, DEA, board and hospital privilege renewals.
2. **Credentialing vault.** One place for license, DEA, malpractice certificate, CV and immunization records, with a one-tap export of a single PDF packet for a hospital or surgery center.

"Good Standing" is a working name. Changing it means editing `CFBundleDisplayName` in `project.yml` and `AppText.appName` in `GoodStanding/App/Services.swift`.

## Name options

| Name | Why it works | Watch out for |
|---|---|---|
| **Good Standing** (working name) | The phrase boards and hospitals use for a clean license. Sounds calm and professional | Common phrase, so a trademark and App Store name search is needed |
| **Lapse-Free** | Says the benefit: nothing lapses | Slightly negative framing |
| **CredVault** | Plain about the vault half | **Avoid:** a competitor called CredVaultMD already exists |
| **Renew MD** | Clear, short, says doctor | Excludes DO, PA and NP users by name |
| **Recert** | Short, one word, covers boards and licenses | Reads as board-only to some |
| **Docket** | A docket of deadlines and documents | Legal connotation |
| **Privileged** | A play on hospital privileges | Could read as smug |
| **Countersign** | Credentialing sign-off, professional tone | Less obvious meaning |
| **Bona Fide MD** | Credentials prove you're bona fide | Long |
| **Stroke & Spine Credentials** | Fits the existing brand | Ties a general physician tool to a specialty brand |

Check App Store names, US trademarks (USPTO search) and domain availability before deciding.

Pricing options are in [`GOOD_STANDING_PRICING.md`](GOOD_STANDING_PRICING.md).

## What's built (v0.1)

| Area | What it does | Files |
|---|---|---|
| Onboarding | Name, degree, specialty, NPI; choose starter items (license, DEA, board, privileges, malpractice, CV, immunizations, BLS/ACLS); optional DEA 8-hour training requirement | `Views/Onboarding` |
| Renewals (home) | Expired / due-soon / CME-this-year tiles, every renewal sorted by date with a color countdown ("23 days left", "Expired 4 days ago"), CME requirement progress, quick actions | `Views/Dashboard`, `Core/Renewals.swift` |
| CME | Log activities by scanning the certificate (VisionKit) or from photos or Files. On-device text recognition fills in credits, credit type, date, title, provider and mandated topics for the user to check. Activities grouped by year with totals | `Views/CME`, `Core/CertificateParser.swift` |
| CME requirements | Credits needed per cycle, accepted credit types (AMA PRA Cat 1/2, AOA 1-A/1-B, MOC, AAFP) and optional topic (opioid prescribing, implicit bias, ethics…). Shows earned/remaining, days left and credits per month needed. Templates for state license, DEA MATE Act 8 hours, board MOC, hospital and mandated topics | `Core/CMEProgress.swift` |
| Vault | 15 item kinds grouped into licenses and registrations, board and privileges, malpractice, CV and training, immunizations and health. Number, issuer, state, issue and expiry dates, reminder lead time, notes, multiple documents. "Mark as renewed" sets the new date and moves old documents to previous versions | `Views/Vault`, `Core/CredentialKinds.swift` |
| Packet | Recipes for hospital reappointment, new privileges, surgery center, payer enrollment, locums or everything. Each remembers its last selection, so the next export is one tap. Warns about expired items, items due within 30 days, missing essentials and items without documents. Exports one PDF: a cover sheet (provider details, item table with numbers and dates), an optional CME transcript, then every current document. PDFs keep selectable text | `Views/Packet`, `App/PacketBuilder.swift`, `Core/PacketPlan.swift` |
| Reminders | Local notifications from each item's lead time (e.g. 120 days for privileges), then 90, 60, 30, 14, 7, 1 days and on the day, plus CME deadline nudges. The soonest 60 are scheduled (iOS limit 64) and refreshed whenever the app opens or a date changes | `App/Services.swift` |
| Privacy | Everything is stored on the device with SwiftData, with complete file protection (encrypted while locked). Optional Face ID lock, which also hides the screen in the app switcher. Temporary copies made for previews and sharing are cleared automatically. No account or server. Delete all data | `Views/Settings` |

Unit tests for countdowns, reminder schedules, CME progress, certificate parsing and packet planning are in `GoodStandingTests/`. They are platform-independent: all 20 pass on Linux with Swift 6.0.3. The SwiftUI, SwiftData, VisionKit and PDFKit code has not been compiled yet (that needs a Mac).

## Build and run (requires a Mac)

1. `brew install xcodegen`, then `xcodegen generate` from the repository root.
2. Open `SpineCare.xcodeproj`, choose the **GoodStanding** scheme, set your team under *Signing & Capabilities*, and run on an iPhone (the document scanner needs a real camera).
3. Run the tests with ⌘U on the GoodStanding scheme.

## Known limits and next steps

- The app tracks only the dates and rules the user enters. It does not verify primary sources or know each state's CME rules. A state rules library (hours, cycles, mandated topics) would be a large, valuable addition, but every entry would need checking and regular updates.
- Backup: data lives on one iPhone. Next step: optional iCloud sync (SwiftData + CloudKit) or an encrypted backup export.
- Packet extras: per-recipient history ("sent to Mercy on Dec 19"), CAQH and PECOS fields, and DEA/license lookup links.
- Primary-source checks: NPPES NPI lookup is public; license lookups vary by state.
- Needs an app icon (`GoodStanding/Resources/Assets.xcassets/AppIcon.appiconset`).
