# IR Atlas — App Store submission kit

Everything needed to put IR Atlas on the App Store, in order. Text in code blocks is ready to paste. Character counts are in brackets where Apple sets a limit.

**What's already done in the repository**
- The app builds and its tests pass on an iPhone simulator in CI (`.github/workflows/ir-atlas.yml`), including an unsigned Release build for devices.
- App icon (1024 px, no transparency), launch screen, light and dark mode, iPhone and iPad layouts.
- Privacy manifest (`IRAtlas/PrivacyInfo.xcprivacy`): no tracking, no data collected.
- `ITSAppUsesNonExemptEncryption = NO`, so there's no export-compliance question on each upload.
- Drug and radiopharmaceutical dose calculators (thrombolytic, heparin, maximum contrast dose, Y-90 activity) are **left out of the iOS app** because of guideline 1.4.2. They stay in the web app.
- Screenshots in `AppStore/screenshots/`: iPhone 6.9" (1320 × 2868) and iPad 13" (2064 × 2752).
- Privacy and support pages: `website/ir-atlas/privacy/` and `website/ir-atlas/support/`. They go live when the website is next deployed.
- A one-click TestFlight upload: `.github/workflows/ir-atlas-release.yml`.

---

## 1. Apple Developer Program

An active paid membership is required. If you aren't enrolled yet, follow section 0 of `docs/APP_STORE_CONNECT.md`. Enrolling as an organization shows *Stroke and Spine Neuroscience, LLC* as the seller.

## 2. Register the bundle ID

developer.apple.com → Certificates, IDs & Profiles → Identifiers → **+** → App IDs → App
- Description: `IR Atlas`
- Bundle ID (explicit): `com.strokeandspine.iratlas`
- Capabilities: none needed.

## 3. Create the app in App Store Connect

Apps → **+** → New App

| Field | Value |
|---|---|
| Platforms | iOS |
| Name [30] | `IR Atlas: Interventional Rad` [28] |
| Primary language | English (U.S.) |
| Bundle ID | `com.strokeandspine.iratlas` |
| SKU | `iratlas-ios-001` |
| User access | Full access |

If the name is taken, try `IR Atlas – Radiology Reference` [30].

## 4. Upload a build (no Mac needed)

1. App Store Connect → **Users and Access → Integrations → App Store Connect API** → generate a key with the **Admin** role. Download the `.p8` file (you can only download it once) and note the **Key ID** and **Issuer ID**.
2. Find your **Team ID** at developer.apple.com → Account → Membership details.
3. GitHub → this repository → **Settings → Secrets and variables → Actions → New repository secret**. Add:
   - `APPLE_TEAM_ID`
   - `ASC_KEY_ID`
   - `ASC_ISSUER_ID`
   - `ASC_KEY_P8` (paste the whole `.p8` file, including the BEGIN/END lines)
4. GitHub → **Actions → IR Atlas release → Run workflow**. Choose the branch that holds the app, leave the version at `1.0.0`, and run it.
5. After 10–30 minutes the build appears under **TestFlight**. Install it on your iPhone with the TestFlight app and check it before submitting.

Every run uploads a new build number automatically. Raise the version (1.0.1, 1.1.0 …) for each new App Store release.

*With a Mac instead:* `cd ir-ios && xcodegen generate && open IRAtlas.xcodeproj`, choose your team under Signing & Capabilities, then **Product → Archive → Distribute App → App Store Connect**.

## 5. App information

App → **General → App Information**

| Field | Value |
|---|---|
| Subtitle [30] | `Scores, procedures & anatomy` [28] |
| Category | Primary **Medical**, secondary **Reference** |
| Content rights | Does not contain third-party content that requires rights. The fonts are SIL Open Font License; the text is original. |
| Age rating | Answer the questionnaire honestly: **Medical or Treatment Information: Frequent**; everything else None/No. Apple calculates the rating. |

**Regulated medical device** (App Store Connect asks in some regions): IR Atlas is a reference for clinicians that shows the basis of every score so the clinician can review it independently, and it does not analyse images or patient data. Most such apps answer **No**. This is a regulatory decision for you as the publisher; ask counsel if unsure.

**EU Digital Services Act trader status**: required to distribute in the EU. As a business, declare **trader** and enter the business address, phone and email that Apple will display. Or leave EU countries out of availability for now.

## 6. Pricing and availability

- Price: **Free** (no in-app purchases)
- Availability: all countries, or start with the US (see the DSA note above)

## 7. App Privacy

App → **App Privacy → Get Started**
- Do you or your third-party partners collect data from this app? **No, we do not collect data from this app.**
- Privacy Policy URL: `https://strokeandspineneuroscience.com/ir-atlas/privacy/`

The result shown on the App Store is **Data Not Collected**.

## 8. Version page (1.0)

**Promotional text** [170]
```
Interventional radiology at the table side: 87 calculators and grading systems, 39 step-by-step procedure guides, condensed guidelines and collateral anatomy, offline.
```

**Description** [4000]
```
IR Atlas is an offline reference for interventional radiologists, neurointerventionalists, fellows, residents and IR nurses and technologists. It puts the scores, numbers and anatomy you check during a case on one fast, searchable screen.

CALCULATORS AND GRADING SYSTEMS (87)
Scores update as you tap, show every point, and copy to your report with one tap.
• Stroke: NIHSS, ASPECTS, pc-ASPECTS, mTICI and eTICI, collateral scores, CT perfusion mismatch (DEFUSE 3, EXTEND, DAWN), RACE, LAMS, HAT, DRAGON, Heidelberg, mRS
• Haemorrhage and aneurysm: GCS, ICH score, ABC/2, Hunt and Hess, WFNS, modified Fisher, PHASES, Raymond–Roy, O'Kelly–Marotta
• Malformations: Spetzler–Martin with Lawton–Young, Cognard, Borden, Barrow
• Liver and oncology: Child–Pugh, MELD-Na, MELD 3.0, ALBI, BCLC, Milan and UCSF, up-to-seven, HAP, ART, RECIST and mRECIST
• Venous and PE: Wells, PESI, ESC risk class, Bova, Hestia, Villalta, CEAP
• Arterial: ABI, Rutherford, WIfI, endoleak types, aortic dissection
• GI bleeding and trauma: Glasgow–Blatchford, Rockall, AIMS65, Oakland, shock index, AAST spleen, liver and kidney
• Spine: SINS, Genant, ASIA, Oswestry
• Periprocedural: eGFR with contrast guidance, SIR lab thresholds, radiation follow-up, SIR adverse events, Clavien–Dindo
• Tools: French–mm–gauge conversion, ellipsoid volume, body surface area

PROCEDURE GUIDES (39)
Indications, contraindications, work-up, relevant anatomy, step-by-step technique, endpoints, complications with frequencies, evidence and follow-up for:
• Neuro: thrombectomy, aneurysm coiling, flow diversion, carotid stenting, diagnostic angiography, AVM and dural fistula embolisation, MMA embolisation, venous sinus stenting
• Spine: vertebroplasty and kyphoplasty, spinal injections and RFA, epidural blood patch and CSF leaks, myelography
• Oncology and hepatic: TACE, Y-90 radioembolisation, ablation, TIPS, BRTO and PARTO
• Embolisation: GI bleeding, splenic, bronchial, genicular (GAE), uterine fibroid (UFE), prostate (PAE), varicocele
• Vascular: PE catheter-directed therapy, IVC filters, iliofemoral DVT and venous stenting, lower-limb angioplasty, EVAR and TEVAR, dialysis access, central venous access
• Non-vascular: biopsy, abscess drainage, nephrostomy, biliary drainage, cholecystostomy, gastrostomy, paracentesis and thoracentesis, thoracic duct embolisation

GUIDELINE SUMMARIES (30)
Condensed society guidance with the thresholds that matter: thrombectomy selection, thrombolysis, SAH, unruptured aneurysms, carotid disease, periprocedural anticoagulation, contrast safety, antibiotic prophylaxis, sedation, radiation safety, PE, DVT, IVC filters, PAD, AAA, HCC, TIPS, GI bleeding, trauma, haemoptysis and more.

ANATOMY AND COLLATERALS (28)
Circle of Willis variants, ECA–ICA dangerous anastomoses with cranial nerve supply, pial collaterals, spinal cord supply, hepatic arterial variants, mesenteric and pelvic collaterals, portosystemic pathways, genicular arteries, biliary tree, renal collecting system and nephrostomy access, and more, with diagrams.

DESIGNED FOR THE PROCEDURE ROOM
• Works fully offline, with no account and no tracking
• Search across every score, guide and anatomy page
• Star items for quick access; recently viewed on the home screen
• iPhone and iPad, light and dark mode

IR Atlas is clinical decision support for trained clinicians. Summaries are condensed from the cited sources and may not reflect the newest revisions. Always verify against the full guideline, device instructions for use and local policy. It is not a substitute for clinical judgment and does not provide medical advice to patients.
```

**Keywords** [100]
```
radiology,embolization,thrombectomy,stroke,NIHSS,ASPECTS,MELD,TACE,TIPS,angiography,collaterals,IR
```
[98]

| Field | Value |
|---|---|
| Support URL | `https://strokeandspineneuroscience.com/ir-atlas/support/` |
| Marketing URL (optional) | `https://strokeandspineneuroscience.com/` |
| Copyright | `2026 Stroke and Spine Neuroscience, LLC` |
| Screenshots | iPhone 6.9": the `iphone-6.9-*.png` files. iPad 13": the `ipad-13-*.png` files. Upload them in number order. |
| Build | The build uploaded in step 4 |

**App Review information**
- Sign-in required: **No**
- Contact: your name, phone and email
- Notes:
```
IR Atlas is an offline reference for interventional radiology clinicians. No account or network connection is needed. All content is bundled in the app; nothing the user enters is stored or transmitted, apart from optional saved items kept locally on the device.

The publisher, Stroke and Spine Neuroscience, LLC, is a physician-led practice in interventional neuroradiology. Content is condensed from cited society guidelines (each page lists its sources) and carries a decision-support disclaimer on every page. Calculators are established published scoring and grading systems and show their components. Drug and radiopharmaceutical dosing calculators have been deliberately excluded from the iOS app (guideline 1.4.2).

Suggested review path: Calculators tab → NIHSS or ASPECTS (tap items to score; Copy puts the result on the clipboard). Procedures tab → Mechanical thrombectomy. Anatomy tab → Circle of Willis. Search: try "MELD" or "Adamkiewicz".
```

**Release**: choose *Manually release this version* so you control the launch date.

Then **Add for Review → Submit**. A first review usually takes 1–3 days.

## Review risks and how they are addressed

| Guideline | Risk | Mitigation |
|---|---|---|
| 1.4.1 Medical apps | Inaccurate data could cause harm | Sources cited on every page, a disclaimer on every page, and clinician review before release (`ir-app/README.md`) |
| 1.4.2 Drug dosage calculators | Must come from an approved entity | Dose calculators are removed from the iOS build |
| 4.2 Minimum functionality | Apps that are "just a website" | All content bundled and offline, native clipboard and haptics, iPad layout, no browser interface. If rejected, reply that the app is a self-contained offline clinical reference, not a repackaged website |
| 5.1.1 Privacy | Privacy policy required | Linked above, and "Data Not Collected" |

## Before you press Submit

- [ ] An interventional radiologist has reviewed the clinical content (see the points flagged in `ir-app/README.md`).
- [ ] The website has been deployed so the privacy and support URLs load.
- [ ] You have installed the TestFlight build and checked it on an iPhone.
