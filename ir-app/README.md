# IR Atlas — interventional radiology reference app

An offline-capable web app (PWA) for interventional radiology. It works on phones, tablets and desktops, and installs to the home screen. There is no build step, no account and no tracking. Saved items stay in the browser's local storage.

## What's inside

| Section | Contents |
|---|---|
| **Procedure deep dives (3)** | Genicular artery embolisation, uterine fibroid embolisation and prostate artery embolisation: at-a-glance table, indications, contraindications, work-up, anatomy, step-by-step technique, embolics and endpoints, complications with frequencies, trial evidence and follow-up |
| **Calculators and grading systems (72)** | Stroke: NIHSS, ASPECTS, pc-ASPECTS, mTICI, eTICI, ASITN/SIR collaterals, Tan, multiphase CTA collaterals, Heidelberg bleeding classification, mRS. Hemorrhage: GCS, ICH score, ABC/2, Hunt and Hess, WFNS, modified Fisher, Lindegaard ratio. Aneurysm: PHASES, Raymond–Roy, O'Kelly–Marotta. Malformations: Spetzler–Martin + Lawton–Young (+ Spetzler–Ponce), Cognard, Borden, Barrow. Carotid: NASCET/ECST, SRU duplex criteria. Spine: SINS, Genant, ASIA. Hepatic and oncology: Child–Pugh, MELD-Na, MELD 3.0, ALBI, BCLC 2022, Milan/UCSF, West Haven, ECOG, RECIST 1.1/mRECIST, Y-90 activity and lung dose. Venous: Wells DVT and PE, PESI/sPESI, ESC PE risk class, Villalta, CEAP. Arterial: ABI, Rutherford/Fontaine, WIfI, endoleak types, aortic dissection. GI: Glasgow–Blatchford. Trauma: AAST spleen, liver and kidney (2018). GU: Bosniak 2019, FIGO fibroid types, IPSS. Periprocedural: eGFR (CKD-EPI 2021) with ACR contrast guidance, Mehran, maximum contrast dose, SIR lab thresholds, NCRP 168 radiation follow-up, ASA, SIR adverse events, Clavien–Dindo. Tools: French/mm/inch/gauge, ellipsoid volume, BSA. Procedure follow-up: Kellgren–Lawrence, pain response (VAS/NRS), fibroid infarction rate, PAE response |
| **Guideline summaries (30)** | Thrombectomy selection, IV thrombolysis and peri-EVT care, aneurysmal SAH, unruptured aneurysms, ICH, carotid, intracranial stenosis, CVT, AVM/dAVF, MMA embolisation, vertebral augmentation, IIH stenting, periprocedural anticoagulation, contrast safety, antibiotic prophylaxis, sedation and fasting, radiation safety, PE, DVT, IVC filters, PAD/CLTI, AAA/EVAR, HCC locoregional therapy, TIPS/BRTO, GI bleeding, trauma, hemoptysis/BAE, varicocele and pelvic venous disorders, dialysis access, central venous access |
| **Anatomy and collaterals (20)** | Circle of Willis (with diagram) and variants, intracranial segments, ECA–ICA and ECA–vertebral anastomoses with cranial nerve supply, pial collaterals and watersheds, persistent carotid–basilar anastomoses, cerebral veins, spinal cord supply (Adamkiewicz), aortic arch types, hepatic arteries (Michels), mesenteric collaterals, renal arteries, pelvic arteries (de Assis prostatic types, utero-ovarian, corona mortis), lower-limb collaterals and angiosomes, upper limb and radial access, bronchial arteries (Cauldwell), portosystemic collaterals, caval collaterals and compression syndromes, Couinaud segments, femoral access, genicular arteries |

Every calculator shows its points, scores as you tap, and has a **Copy** button that puts the score, inputs and interpretation on the clipboard for the procedure report. Search covers titles, tags and the text inside guidelines and anatomy pages.

## Run it

Serve the folder with any static web server:

```sh
cd ir-app && python3 -m http.server 8000
# open http://localhost:8000
```

To publish on the existing Cloudflare site, copy `ir-app/` to `website/ir/`. It is then served at `/ir/`. Service-worker offline caching needs HTTPS. Bump `VERSION` in `sw.js` whenever you change a file.

## Tests

```sh
node ir-app/tests/run.mjs
```

These check the formulas against hand-worked reference values (MELD, MELD 3.0, ALBI, CKD-EPI, PHASES, SINS, BCLC, RECIST, Y-90 and others). They also run every calculator and grade and check that every cross-link resolves.

## Adding content

Content lives in plain data files in `js/`:

- `calc-*.js`: `IR.calc({...})` for a calculator with `fields` and `compute(values, total)`, or `IR.grading({...})` for a single-choice grading system.
- `guidelines-*.js`: `IR.guide({...})` with `sections` of `items`, `table` or `note`.
- `procedures.js`: `IR.proc({...})`, same shape as a guideline, for procedure deep dives.
- `anatomy.js`: `IR.anat({...})`, same shape, with an optional inline SVG `figure`.

## Clinical content status

The content is drafted from the cited guidelines and primary sources. Some guidelines are updated after the version summarised here, for example the AHA/ASA acute ischemic stroke guideline. **Have an interventional radiologist review all content before clinical use.** Review dates and owners belong in `docs/CONTENT_REVIEW.md`. The app shows a decision-support disclaimer on every page.
