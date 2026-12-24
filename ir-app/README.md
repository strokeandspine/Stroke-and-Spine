# IR Atlas — interventional radiology reference app

An offline-capable web app (PWA) for interventional radiology. It works on phones, tablets and desktops, and installs to the home screen. There is no build step, no account and no tracking. Saved items stay in the browser's local storage.

## What's inside

| Section | Contents |
|---|---|
| **Procedure guides (39)** | Neuro: mechanical thrombectomy, aneurysm coiling, flow diversion, carotid stenting, diagnostic cerebral angiography, AVM/dAVF embolisation, MMA embolisation, venous sinus stenting. Spine: vertebroplasty/kyphoplasty, spinal injections and RFA, epidural blood patch and CSF leak, lumbar puncture and myelography. Oncology, hepatic and GI: TACE, Y-90 radioembolisation, thermal ablation, TIPS, BRTO/PARTO/CARTO, GI bleed embolisation, splenic embolisation, bronchial artery embolisation. Vascular: PE catheter-directed therapy, IVC filters, iliofemoral DVT intervention and venous stenting, lower-limb angioplasty, EVAR/TEVAR, varicocele embolisation, dialysis access intervention, central venous access. Non-vascular: biopsy, abscess drainage, nephrostomy, biliary drainage, cholecystostomy, gastrostomy, paracentesis/thoracentesis, thoracic duct embolisation. Embolisation: GAE, UFE, PAE. Each has an at-a-glance table, indications, contraindications, work-up, anatomy, step-by-step technique, complications with frequencies, evidence and follow-up |
| **Calculators and grading systems (91)** | Stroke: NIHSS, RACE, LAMS, CT perfusion mismatch (DEFUSE 3/EXTEND/DAWN), thrombolytic dose, HAT, DRAGON, ASPECTS, pc-ASPECTS, mTICI, eTICI, ASITN/SIR collaterals, Tan, multiphase CTA collaterals, Heidelberg bleeding classification, mRS. Hemorrhage: GCS, ICH score, ABC/2, Hunt and Hess, WFNS, modified Fisher, Lindegaard ratio. Aneurysm: PHASES, Raymond–Roy, O'Kelly–Marotta. Malformations: Spetzler–Martin + Lawton–Young (+ Spetzler–Ponce), Cognard, Borden, Barrow. Carotid: NASCET/ECST, SRU duplex criteria. Spine: SINS, Genant, ASIA. Hepatic and oncology: Child–Pugh, MELD-Na, MELD 3.0, ALBI, BCLC 2022, Milan/UCSF, West Haven, ECOG, RECIST 1.1/mRECIST, Y-90 activity and lung dose. Venous: Wells DVT and PE, PESI/sPESI, ESC PE risk class, Villalta, CEAP. Arterial: ABI, Rutherford/Fontaine, WIfI, endoleak types, aortic dissection. GI: Glasgow–Blatchford. Trauma: AAST spleen, liver and kidney (2018). GU: Bosniak 2019, FIGO fibroid types, IPSS. Periprocedural: eGFR (CKD-EPI 2021) with ACR contrast guidance, Mehran, maximum contrast dose, SIR lab thresholds, NCRP 168 radiation follow-up, ASA, SIR adverse events, Clavien–Dindo. Tools: French/mm/inch/gauge, ellipsoid volume, BSA. Procedure follow-up: Kellgren–Lawrence, pain response (VAS/NRS), fibroid infarction rate, PAE response. Also: Bova, Hestia, weight-based heparin, Rockall, AIMS65, Oakland, shock index, CT severity index, R.E.N.A.L. nephrometry, up-to-seven, HAP, ART, Oswestry |
| **Guideline summaries (30)** | Thrombectomy selection, IV thrombolysis and peri-EVT care, aneurysmal SAH, unruptured aneurysms, ICH, carotid, intracranial stenosis, CVT, AVM/dAVF, MMA embolisation, vertebral augmentation, IIH stenting, periprocedural anticoagulation, contrast safety, antibiotic prophylaxis, sedation and fasting, radiation safety, PE, DVT, IVC filters, PAD/CLTI, AAA/EVAR, HCC locoregional therapy, TIPS/BRTO, GI bleeding, trauma, hemoptysis/BAE, varicocele and pelvic venous disorders, dialysis access, central venous access |
| **Anatomy and collaterals (28)** | Circle of Willis (with diagram) and variants, intracranial segments, ECA–ICA and ECA–vertebral anastomoses with cranial nerve supply, pial collaterals and watersheds, persistent carotid–basilar anastomoses, cerebral veins, spinal cord supply (Adamkiewicz), aortic arch types, hepatic arteries (Michels), mesenteric collaterals, renal arteries, pelvic arteries (de Assis prostatic types, utero-ovarian, corona mortis), lower-limb collaterals and angiosomes, upper limb and radial access, bronchial arteries (Cauldwell), portosystemic collaterals, caval collaterals and compression syndromes, Couinaud segments, femoral access, genicular arteries, biliary tree (with diagram), renal collecting system and nephrostomy access (with diagram), thoracic duct, gonadal veins, adrenal vessels and venous sampling, portal vein variants, gastroduodenal supply, vertebral body and pedicle |

Lists can be narrowed by area (Neuro, Hepatic, Venous …). Long pages have an **On this page** menu, related links work both ways, the home page shows recently viewed items, and pages print cleanly. Fonts are bundled, so everything works offline.

Every calculator shows its points, scores as you tap, and has a **Copy** button that puts the score, inputs and interpretation on the clipboard for the procedure report. Search covers titles, tags and the text inside guidelines and anatomy pages.

## Run it

Serve the folder with any static web server:

```sh
cd ir-app && python3 -m http.server 8000
# open http://localhost:8000
```

To publish on the existing Cloudflare site, run `scripts/sync_ir_atlas.sh` (runs the tests, then copies the app to `website/ir/`), commit, and deploy. It is then served at `/ir/`. Service-worker offline caching needs HTTPS. Bump `VERSION` in `sw.js` whenever you change a file.

## iPhone and iPad app

[`ir-ios/`](../ir-ios) wraps this folder in a native SwiftUI app that works fully offline. See [`ir-ios/README.md`](../ir-ios/README.md).

## Tests

```sh
node ir-app/tests/run.mjs
```

These check the formulas against hand-worked reference values (MELD, MELD 3.0, ALBI, CKD-EPI, PHASES, SINS, BCLC, RECIST, Y-90 and others). They also run every calculator and grade and check that every cross-link resolves.

## Adding content

Content lives in plain data files in `js/`. Add a new file's `<script>` tag to `index.html` and its path to `FILES` in `sw.js`; the tests load whatever `index.html` lists. Extra test modules go in `tests/extra-*.mjs`.

- `calc-*.js`: `IR.calc({...})` for a calculator with `fields` and `compute(values, total)`, or `IR.grading({...})` for a single-choice grading system.
- `guidelines-*.js`: `IR.guide({...})` with `sections` of `items`, `table` or `note`.
- `procedures*.js`: `IR.proc({...})`, same shape as a guideline, for procedure guides.
- `anatomy*.js`: `IR.anat({...})`, same shape, with an optional inline SVG `figure`.

## Clinical content status

The content is drafted from the cited guidelines and primary sources. Some guidelines are updated after the version summarised here, for example the AHA/ASA acute ischemic stroke guideline. **Have an interventional radiologist review all content before clinical use.** Review dates and owners belong in `docs/CONTENT_REVIEW.md`. The app shows a decision-support disclaimer on every page.
