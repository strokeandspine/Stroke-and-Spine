/* Procedure deep dives: interventional oncology, portal hypertension and haemorrhage embolisation
   (TACE, TARE, thermal ablation, TIPS, BRTO, GI bleed, splenic and bronchial artery embolisation).
   Condensed from society standards and trials; verify against current documents and local protocols. */
(function (IR) {

  /* ======================= Transarterial chemoembolisation ======================= */
  IR.proc({
    id: 'tace', title: 'Transarterial chemoembolisation (TACE)', cat: 'Hepatic · Oncology',
    summary: 'Selective intra-arterial delivery of chemotherapy with embolic agents (conventional Lipiodol TACE or drug-eluting beads) for intermediate-stage hepatocellular carcinoma, bridging and downstaging to transplant.',
    source: 'BCLC 2022 update; AASLD 2023 practice guidance; EASL 2018 HCC guidelines; CIRSE Standards of Practice on TACE; PRECISION V',
    tags: ['tace', 'cTACE', 'deb-tace', 'chemoembolization', 'chemoembolisation', 'hcc', 'hepatocellular', 'lipiodol', 'drug-eluting beads', 'liver cancer', 'bclc b', 'bridging', 'downstaging'],
    related: ['bclc', 'childpugh', 'albi', 'upto7', 'hap', 'art', 'recist', 'hcc', 'hepatic', 'couinaud'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Main indication', 'BCLC B (intermediate) HCC: multinodular, liver-confined, Child–Pugh A or B7, ECOG 0'],
        ['Other uses', 'Bridging or downstaging to transplant; BCLC A not suitable for resection/ablation; neuroendocrine and selected colorectal metastases'],
        ['Access', 'CFA or radial, 4–5 Fr; 1.7–2.8 Fr microcatheter for (super)selective delivery'],
        ['Agents', 'cTACE: doxorubicin (or epirubicin/cisplatin) emulsified in Lipiodol, then particles; DEB-TACE: 100–300 µm (or smaller) beads loaded with doxorubicin (up to ~150 mg)'],
        ['Endpoint', 'Stasis or near-stasis in tumour-feeding branches; dense Lipiodol tumour uptake for cTACE'],
        ['Stay', 'Overnight typical; post-embolisation syndrome for 2–7 days'],
        ['Expected result', 'Objective response ~50–60% (mRECIST); median survival ~2–3 years in well-selected BCLC B']
      ] } },
      { h: 'Indications', items: [
        '**BCLC B intermediate-stage HCC** with preserved liver function (Child–Pugh A, selected B7) and ECOG 0. BCLC 2022 sub-stratifies: well-defined nodules within extended transplant criteria (transplant), preserved portal flow and defined tumour burden (TACE), and diffuse or infiltrative bilobar disease (systemic therapy).',
        '**BCLC A** patients unsuitable for resection, transplant or ablation (location, comorbidity) — stage migration to TACE.',
        '**Bridging** while waiting for transplant to limit dropout, and **downstaging** to within Milan/UCSF criteria.',
        'Combination with ablation for 3–5 cm lesions (TACE then ablation improves complete necrosis).',
        'Selected liver-dominant metastatic disease (neuroendocrine tumours, ocular melanoma; colorectal with irinotecan beads — DEBIRI — in selected centres).'
      ] },
      { h: 'Contraindications', items: [
        'Absolute (CIRSE/EASL): decompensated cirrhosis (Child–Pugh ≥B8, including jaundice, clinical encephalopathy, refractory ascites, hepatorenal syndrome); extensive bilobar tumour replacement; severely reduced portal flow (main portal vein tumour thrombus or hepatofugal flow) without superselective access; untreatable arteriovenous fistula; creatinine clearance <30 mL/min; uncorrectable coagulopathy.',
        'Relative: tumour >10 cm; comorbidity compromising organ function; untreated oesophageal varices at high bleeding risk; biliary obstruction, biliary stent, bilioenteric anastomosis or prior sphincterotomy (high abscess risk — give extended antibiotics); segmental portal vein invasion.',
        'Doxorubicin-specific: LVEF reduction, cumulative anthracycline dose, leukopenia/thrombocytopenia.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'MDT discussion with staging: multiphase CT or MRI (LI-RADS), tumour number and size, portal vein patency, extrahepatic disease (chest CT ± bone scan).',
        'Liver function: Child–Pugh, ALBI, MELD; bilirubin (generally avoid if >2–3 mg/dL unless superselective), albumin, INR, platelets, creatinine, AFP.',
        'Prognostic tools: up-to-7 criterion, HAP score before first TACE, ART score before retreatment.',
        'Antibiotic prophylaxis is optional in normal biliary anatomy; mandatory and prolonged (e.g. moxifloxacin or piperacillin–tazobactam, bowel preparation in some protocols) with bilioenteric anastomosis or prior sphincterotomy.',
        'Antiemetics, analgesia plan; hold metformin per contrast policy; IV hydration.',
        'Endoscopic variceal screening per Baveno VII if not on non-selective beta-blocker.'
      ] },
      { h: 'Relevant anatomy', items: [
        'Classic hepatic arterial anatomy in ~55–60%; variants (Michels) include a replaced/accessory right hepatic from the SMA (~10–15%) and replaced/accessory left hepatic from the left gastric (~10%). See hepatic arterial anatomy.',
        '**Extrahepatic tumour supply** (parasitised collaterals) is common with large, peripheral or previously treated tumours: right inferior phrenic, omental, intercostal, internal mammary, adrenal and renal capsular arteries.',
        '**Non-target territories**: cystic artery (gallbladder), right gastric and supraduodenal branches, falciform artery (periumbilical skin), segment IV and caudate branches. Cone-beam CT helps confirm targeting.',
        'Tumour location by Couinaud segment determines the selective catheter position (segmental or subsegmental “superselective” TACE).'
      ] },
      { h: 'Technique', items: [
        '**Diagnostic angiography**: coeliac and SMA (with portal venous phase to confirm portal patency), then selective hepatic arteriography; cone-beam CT to identify all tumour feeders.',
        '**Select** as distally as possible (segmental or subsegmental) with a microcatheter; treat each feeder.',
        '**cTACE**: water-in-oil emulsion of doxorubicin (typically 25–75 mg, often 50 mg) with Lipiodol (up to ~10–15 mL; 1 mL/cm tumour diameter as a guide) injected slowly until the tumour and peritumoral portal radicles opacify (“portal venous Lipiodol” indicates good dense deposition), followed by gelatin sponge or particles to near-stasis.',
        '**DEB-TACE**: doxorubicin-loaded microspheres (one vial loaded with up to 50–75 mg; maximum per session typically 150 mg) diluted with contrast and injected slowly until near-stasis (“5-heartbeat” stasis); bland particles may complete the embolisation.',
        'Repeat cone-beam CT or post-treatment unenhanced CT confirms Lipiodol deposition; incomplete coverage prompts search for further feeders.',
        'Analgesia (opioid PCA), antiemetics and IV fluids; some give dexamethasone to reduce post-embolisation syndrome.',
        'Plan repeat TACE **“on demand”** for residual or recurrent viable tumour rather than at fixed intervals.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Post-embolisation syndrome', '60–80%', 'Fever, RUQ pain, nausea, transient transaminase rise; supportive care'],
        ['Hepatic decompensation / failure', '2–5% (higher in Child–Pugh B)', 'Rising bilirubin, ascites, encephalopathy'],
        ['Liver abscess', '~1–2% (up to 20% with bilioenteric anastomosis)', 'Drain and antibiotics'],
        ['Biloma, ischaemic cholangitis', '1–5% (more with DEB-TACE)', 'Often managed conservatively; drain if infected'],
        ['Ischaemic cholecystitis', '<1–10%', 'Avoid the cystic artery; usually self-limiting'],
        ['Non-target gastroduodenal ulceration', '<1–3%', 'Check right gastric/supraduodenal flow; PPI'],
        ['Pulmonary Lipiodol embolism', '<1%', 'Associated with large doses and arteriovenous shunting'],
        ['Tumour rupture', '<1%', 'Large subcapsular tumours'],
        ['30-day mortality', '<1–2%', 'Highest with decompensated liver function']
      ] } },
      { h: 'Evidence', items: [
        '**Lo et al. (2002)** and **Llovet et al. (2002)** randomised trials, and subsequent meta-analysis, showed a survival benefit for TACE versus best supportive care in unresectable HCC — the basis for TACE as standard care in BCLC B.',
        '**PRECISION V (2010)**: DEB-TACE versus cTACE had similar tumour response with fewer doxorubicin-related and liver toxicities; no consistent survival difference across later trials.',
        'TACE plus systemic therapy: trials combining TACE with sorafenib (TACTICS) and with immune checkpoint inhibitors ± lenvatinib or bevacizumab (EMERALD-1, LEAP-012) have improved progression-free survival; overall survival data are evolving — follow MDT and current guidance.',
        'TARE (Y-90) is an alternative with longer time to progression in some comparisons and fewer sessions; see the TARE page.'
      ] },
      { h: 'Follow-up', items: [
        'LFTs and FBC at 1–2 weeks; clinical review for post-embolisation syndrome and decompensation.',
        'Multiphase CT or MRI 4–6 weeks after each session; assess with **mRECIST** or LI-RADS treatment response (dense Lipiodol can obscure enhancement on CT — MRI is preferred after cTACE).',
        'Repeat TACE on demand for viable tumour; recalculate the ART score before the second session.',
        '**TACE refractoriness / unsuitability** (e.g. ≥2 consecutive incomplete responses, rising AFP, new vascular invasion or extrahepatic spread, or deterioration of liver function): switch to systemic therapy.',
        'AFP every 3 months; imaging every 3 months in the first 2 years.'
      ] }
    ],
    refs: ['Reig M et al. BCLC strategy for prognosis prediction and treatment recommendation: the 2022 update. J Hepatol 2022;76:681–93.', 'Singal AG et al. AASLD practice guidance on prevention, diagnosis and treatment of HCC. Hepatology 2023.', 'EASL Clinical Practice Guidelines: management of hepatocellular carcinoma. J Hepatol 2018;69:182–236.', 'Lo CM et al. Hepatology 2002;35:1164–71.', 'Llovet JM et al. Lancet 2002;359:1734–9.', 'Lammer J et al. PRECISION V. Cardiovasc Intervent Radiol 2010;33:41–52.', 'Kadalayil L et al. HAP score. Ann Oncol 2013;24:2565–70.', 'Sieghart W et al. ART score. Hepatology 2013;57:2261–73.']
  });

  /* ======================= Transarterial radioembolisation ======================= */
  IR.proc({
    id: 'tare', title: 'Transarterial radioembolisation (TARE, Y-90)', cat: 'Hepatic · Oncology',
    summary: 'Intra-arterial yttrium-90 microspheres delivering internal radiation to liver tumours, from radiation segmentectomy for early HCC to lobar treatment, bridging and metastatic disease.',
    source: 'BCLC 2022; AASLD 2023; international multidisciplinary recommendations on personalised dosimetry (2022); LEGACY and DOSISPHERE-01',
    tags: ['tare', 'sirt', 'y90', 'y-90', 'yttrium', 'radioembolization', 'radioembolisation', 'selective internal radiation', 'segmentectomy', 'lobectomy', 'hcc', 'metastases', 'theraspheres', 'sir-spheres'],
    related: ['y90', 'bclc', 'albi', 'childpugh', 'hcc', 'hepatic', 'couinaud', 'gastric', 'recist', 'tace'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Main indications', 'HCC (segmentectomy for ≤8 cm solitary, lobar for BCLC B/C incl. segmental/lobar PVTT), colorectal and other liver-dominant metastases'],
        ['Devices', 'Glass microspheres (~20–30 µm, high activity per sphere) or resin microspheres (~20–60 µm, more spheres, more embolic)'],
        ['Workflow', 'Two stages: mapping angiography with Tc-99m MAA + SPECT/CT, then treatment 1–3 weeks later (same-day possible)'],
        ['Dose targets', 'Glass segmentectomy: tumour dose ≥400 Gy (perfused volume ≥190 Gy, often >400 Gy); lobar HCC (partition): tumour ≥205 Gy (DOSISPHERE)'],
        ['Lung limit', '≤30 Gy single treatment, ≤50 Gy cumulative'],
        ['Stay', 'Outpatient; mild fatigue for 1–2 weeks'],
        ['Expected result', 'Segmentectomy: ~88% objective response, ~85–90% 3-year local control (LEGACY)']
      ] } },
      { h: 'Indications', items: [
        '**Early HCC (BCLC 0/A)** not suitable for resection or ablation: radiation segmentectomy for a solitary tumour ≤8 cm (BCLC 2022 includes TARE as an option in this setting).',
        '**Intermediate and advanced HCC** (BCLC B, or BCLC C with segmental or lobar portal vein tumour thrombus) with preserved liver function, particularly when TACE is unsuitable or portal flow is compromised.',
        'Bridging and downstaging to transplant or resection; **radiation lobectomy** induces contralateral hypertrophy (future liver remnant) while controlling tumour.',
        'Liver-dominant metastatic colorectal cancer refractory to chemotherapy; neuroendocrine metastases; intrahepatic cholangiocarcinoma; other liver-dominant metastases in MDT context.'
      ] },
      { h: 'Contraindications', items: [
        'Excessive lung shunting: estimated lung dose >30 Gy per treatment (or >50 Gy cumulative) not correctable by dose reduction.',
        'Uncorrectable flow to the GI tract (gastroduodenal, right gastric, falciform, pancreaticoduodenal) on mapping.',
        'Decompensated liver disease: bilirubin >2 mg/dL (except segmental treatment or obstruction amenable to drainage), Child–Pugh >B7, refractory ascites; ECOG ≥2.',
        'Prior high-dose external beam radiation to the liver; pregnancy.',
        'Relative: capecitabine or other radiosensitising chemotherapy in the preceding weeks (resin), bevacizumab (wound/bowel risk), biliary stent or sphincterotomy (abscess).'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'MDT discussion, multiphase CT/MRI, liver function (bilirubin, albumin, INR, ALBI), FBC, creatinine, tumour markers (AFP, CEA).',
        '**Mapping angiography**: coeliac and SMA, portal phase, selective hepatic, cone-beam CT of each planned injection position; coil-embolise or avoid vessels supplying the GI tract (GDA, right gastric, falciform) when needed.',
        '**Tc-99m MAA** injection from the planned treatment position, then planar and SPECT/CT: lung shunt fraction (LSF), extrahepatic deposition, tumour-to-normal ratio for partition dosimetry.',
        'Volumetrics (perfused, tumour, non-tumoural volumes) from CT/cone-beam CT; activity planning with MIRD/partition (glass) or BSA/partition (resin). Use the Y-90 calculator for initial estimates.',
        'Hold or adjust systemic therapy per protocol; PPI often started for 1–4 weeks.'
      ] },
      { h: 'Relevant anatomy', items: [
        'Hepatic arterial variants (Michels) and segmental branches must be mapped so every tumour feeder receives activity and nothing reaches the gut. See hepatic and Couinaud pages.',
        '**Gastrointestinal risk vessels**: gastroduodenal, right gastric, supraduodenal, retroduodenal, accessory left gastric, falciform (periumbilical rash if treated), cystic (radiation cholecystitis), inferior phrenic (lung/diaphragm).',
        'Arteriovenous (hepatic artery to hepatic vein) shunting in HCC drives lung shunt fraction; arterioportal shunts change distribution.',
        'Catheter position for MAA and Y-90 must match (same vessel, same tip position) to make dosimetry valid.'
      ] },
      { h: 'Technique', items: [
        'Re-access, repeat selective angiography; confirm the mapping position and that protective coils remain effective (collaterals can recruit).',
        '**Radiation segmentectomy** (glass): select the segmental/subsegmental artery(ies) supplying the tumour; deliver ablative activity (perfused-volume dose ≥190 Gy, increasingly >400 Gy).',
        '**Lobar treatment**: partition dosimetry targeting tumour dose (HCC glass ≥205 Gy) while limiting non-tumoural liver (e.g. <120 Gy for lobar glass; tighter in cirrhosis) — personalised dosimetry improves outcomes.',
        '**Resin**: inject slowly in aliquots, monitoring for stasis (more embolic); stop early if stasis to avoid reflux.',
        'Glass: near-free flow, minimal embolic effect, delivered via a closed delivery system flushed with saline.',
        'Post-treatment Bremsstrahlung SPECT/CT or Y-90 PET/CT confirms distribution and gives delivered dose.',
        'Radiation safety: survey of the room and personnel; patient instructions (limited close contact for a few days; very low external dose).'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Fatigue, mild abdominal pain, nausea', '20–55%', 'Post-radioembolisation syndrome; milder than TACE'],
        ['Radioembolisation-induced liver disease (REILD)', '~0–4% (higher after whole-liver or prior chemo)', '4–8 weeks after; jaundice, ascites; supportive ± steroids, ursodeoxycholic acid'],
        ['GI ulceration (non-target)', '<5%', 'Painful, slow-healing; prevent with mapping and coiling'],
        ['Radiation pneumonitis', '<1% if lung dose limits respected', 'Restrictive lung disease weeks to months later'],
        ['Radiation cholecystitis', '<1–2%', 'Avoid cystic artery or position distally'],
        ['Biliary injury (stricture, biloma)', '<2–10%', 'More with metastases in non-cirrhotic liver'],
        ['Lymphopenia', 'Common', 'Usually asymptomatic'],
        ['Portal hypertension, fibrosis', 'Late, with lobar/whole-liver treatment', 'Splenomegaly, thrombocytopenia']
      ] } },
      { h: 'Evidence', items: [
        '**LEGACY (2021)**: glass Y-90 for solitary HCC ≤8 cm — objective response 88%, durable response ≥6 months in 76%, 3-year overall survival 86% (93% after transplant/resection).',
        '**DOSISPHERE-01 (2021)**: personalised dosimetry (tumour ≥205 Gy, non-tumoural liver ≤120 Gy) versus standard dosimetry improved objective response and survival in locally advanced HCC.',
        '**SARAH (2017)** and **SIRveNIB (2018)**: resin TARE versus sorafenib in advanced HCC — no overall survival difference with standard (non-personalised) dosimetry, but better tolerability.',
        '**TRACE (2022)**: glass TARE versus DEB-TACE in intermediate HCC — longer time to progression and survival with TARE in a single-centre randomised trial.',
        'Colorectal metastases: EPOCH (second-line TARE + chemotherapy) improved progression-free survival; first-line combination trials (SIRFLOX, FOXFIRE) showed no overall survival gain.'
      ] },
      { h: 'Follow-up', items: [
        'Clinic or phone review at 1–2 weeks; LFTs and FBC at 2–4 weeks and before any further treatment.',
        'Multiphase CT or MRI at 1–3 months, then every 3 months. Response is slower than with TACE and may take 3–6 months to declare; early perfusion changes and transient arterial hyperenhancement can mimic residual tumour.',
        'Assess with mRECIST/LI-RADS treatment response (HCC) or RECIST 1.1 (metastases).',
        'After radiation lobectomy, measure future liver remnant hypertrophy at 1–3 months before surgery planning.'
      ] }
    ],
    refs: ['Salem R et al. LEGACY study. Hepatology 2021;74:2342–52.', 'Garin E et al. DOSISPHERE-01. Lancet Gastroenterol Hepatol 2021;6:17–29.', 'Vilgrain V et al. SARAH. Lancet Oncol 2017;18:1624–36.', 'Chow PKH et al. SIRveNIB. J Clin Oncol 2018;36:1913–21.', 'Dhondt E et al. TRACE trial. Radiology 2022.', 'Salem R et al. Clinical, dosimetric and reporting considerations for Y-90 glass microspheres in HCC: updated 2022 recommendations. Eur J Nucl Med Mol Imaging 2023.', 'Reig M et al. BCLC 2022 update. J Hepatol 2022;76:681–93.']
  });

  /* ======================= Thermal ablation ======================= */
  IR.proc({
    id: 'ablation', title: 'Percutaneous thermal ablation (RFA, MWA, cryoablation)', cat: 'Oncology',
    summary: 'Image-guided in situ tumour destruction with radiofrequency, microwave or cryoablation for small liver, kidney and lung tumours, with curative intent comparable to surgery in selected lesions.',
    source: 'BCLC 2022; AASLD 2023; AUA renal mass guideline (2021); CIRSE Standards of Practice on thermal ablation of liver tumours (2020); SIR/ACR image-guided ablation reporting standards',
    tags: ['ablation', 'rfa', 'mwa', 'radiofrequency', 'microwave', 'cryoablation', 'cryo', 'thermal', 'hcc', 'renal mass', 'rcc', 'lung', 'metastases', 'colorectal'],
    related: ['nephrometry', 'bclc', 'milan', 'hcc', 'couinaud', 'bosniak', 'biopsy', 'hemostasis', 'tace'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Liver', 'HCC ≤3 cm (BCLC 0/A; up to 5 cm with TACE or MWA); colorectal metastases ≤3 cm (oligometastatic)'],
        ['Kidney', 'cT1a renal mass ≤3–4 cm (AUA: consider for <3 cm); cryo often preferred near collecting system/central'],
        ['Lung', 'Primary NSCLC stage I non-surgical, or ≤3 cm oligometastases (≤3–5 lesions)'],
        ['Guidance', 'US, CT (± fusion, cone-beam CT); MRI for cryo in some centres'],
        ['Margin', '≥5 mm (HCC), ≥10 mm (colorectal metastases, lung); full coverage of renal mass plus ~5 mm'],
        ['Anaesthesia', 'General anaesthesia or deep sedation (cryo often under sedation); usually overnight or day case'],
        ['Expected result', 'Complete ablation >90% for lesions ≤3 cm; local tumour progression ~5–15%']
      ] } },
      { h: 'Indications', items: [
        '**HCC**: BCLC 0/A (single ≤5 cm or ≤3 nodules ≤3 cm) — ablation is first-line for very early HCC (≤2 cm) and an alternative to resection for ≤3 cm; combine with TACE for 3–5 cm. Also bridging to transplant.',
        '**Colorectal liver metastases**: small (≤3 cm) lesions, alone or with resection; COLLISION trial supports ablation as non-inferior to resection for small resectable lesions.',
        '**Renal**: small renal masses (cT1a) — AUA suggests thermal ablation as an alternative for masses <3 cm; biopsy before or at the time of ablation.',
        '**Lung**: early-stage NSCLC in non-surgical patients (alternative to SBRT), and limited pulmonary metastases.',
        'Others: osteoid osteoma (RFA standard of care), painful bone metastases (palliation), adrenal, thyroid nodules, desmoids (cryo), breast in trials.'
      ] },
      { h: 'Contraindications', items: [
        'Uncorrectable coagulopathy (INR >1.5–2, platelets <50 × 10⁹/L) — high bleeding-risk procedure in SIR 2019.',
        'Tumour unsafe to ablate: abutting the hilar bile duct (heat — consider cryo, IRE or chemo-/radiotherapy), central bowel contact without displacement options, large vessel adjacency (heat-sink effect for RFA).',
        'Liver: decompensated cirrhosis (Child–Pugh C), extensive extrahepatic disease, bilioenteric anastomosis (abscess risk — prolonged antibiotics if proceeding).',
        'Lung: severe emphysema near the target, pulmonary hypertension, single-lung patient (relative).',
        'Pacemakers/ICDs: RFA requires device management; MWA and cryo less affected.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'MDT decision; multiphase CT/MRI within ~4–6 weeks; biopsy per organ pathway (renal mass biopsy recommended; HCC by LI-RADS without biopsy when typical).',
        'Bloods: FBC, INR, creatinine, LFTs; manage anticoagulants/antiplatelets per high bleeding-risk thresholds.',
        'Planning: lesion size, number, location (Couinaud), distance to bowel, diaphragm, gallbladder, bile ducts, large vessels, ureter and collecting system; R.E.N.A.L. nephrometry for renal masses.',
        'Plan protective manoeuvres: hydrodissection (5% dextrose for RFA, saline for MWA/cryo), CO₂ or balloon displacement, pyeloperfusion for central renal masses, artificial ascites/pleural effusion.',
        'Antibiotic prophylaxis per local policy (strongly recommended with bilioenteric anastomosis).'
      ] },
      { h: 'Relevant anatomy', items: [
        '**Heat-sink effect**: vessels ≥3 mm next to the tumour cool the ablation zone with RFA; MWA is less affected.',
        'Liver: subcapsular, dome (diaphragm, lung — artificial pleural effusion or intercostal access), segment IV/hilum (central bile ducts), gallbladder fossa (cholecystitis), colon at hepatic flexure.',
        'Kidney: posterior and exophytic masses are easiest; anterior masses may need hydrodissection off bowel; central masses near the collecting system and ureter (pyeloperfusion, ureteric stent cooling). Avoid the pleura for upper-pole masses.',
        'Lung: avoid fissures, large bronchi and vessels; phrenic and brachial plexus near apex.'
      ] },
      { h: 'Technique', items: [
        'Position and plan the trajectory (US or CT, fusion for poorly visible lesions; lipiodol-tagged or contrast-enhanced cone-beam CT).',
        'Place antenna(s)/electrode(s)/probe(s): MWA single or multiple antennas; cryo usually multiple probes spaced 1–2 cm, ≥1 cm beyond the tumour margin.',
        '**RFA**: impedance- or temperature-controlled, typically 12–20 min per position; tract ablation on withdrawal.',
        '**MWA**: higher temperatures, faster (e.g. 5–10 min), larger and more predictable zones, less heat sink.',
        '**Cryo**: double freeze–thaw cycles (e.g. 10 min freeze / 8 min passive thaw / 10 min freeze); visible ice ball on CT (lethal isotherm ~5 mm inside the visible edge); tract not cauterised — higher bleeding risk.',
        'Immediate contrast-enhanced CT to assess coverage and margin (margin software), complications (bleeding, pneumothorax).',
        'Lung: manage pneumothorax (aspiration, chest drain); liver: tract ablation to reduce bleeding and seeding.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Post-ablation syndrome', '~30%', 'Fever, malaise for 2–5 days'],
        ['Haemorrhage', '1–2% liver; 2–6% kidney (cryo higher)', 'Perirenal haematoma usually self-limiting; embolise if active'],
        ['Pneumothorax (lung)', '20–40%; drain in ~10%', 'Lower for liver/kidney unless transpleural'],
        ['Liver abscess', '<1–2% (much higher with bilioenteric anastomosis)', 'Drain'],
        ['Bile duct injury / biloma', '<1–2%', 'Central lesions'],
        ['Bowel injury', '<1%', 'Hydrodissection/displacement'],
        ['Ureteric/collecting system injury, urinoma', '<2%', 'Central renal masses; stent'],
        ['Tumour seeding', '<1%', 'Tract ablation'],
        ['Skin burn (RFA grounding pads)', 'Rare', 'Proper pad placement']
      ] } },
      { h: 'Evidence', items: [
        '**HCC**: randomised trials (e.g. Chen 2006) and meta-analyses show RFA comparable to resection for HCC ≤3 cm in survival, with fewer complications; MWA equals or exceeds RFA for local control, especially near vessels.',
        'Large Italian series (Livraghi 2008): RFA for HCC ≤2 cm achieved sustained complete response in ~97% with 5-year survival ~68%.',
        '**Colorectal metastases**: COLLISION randomised trial showed thermal ablation non-inferior to resection for small resectable colorectal liver metastases, with fewer complications.',
        '**Renal**: cohort data show oncological outcomes comparable to partial nephrectomy for T1a tumours with better renal function preservation; local recurrence slightly higher but salvageable by re-ablation.',
        '**Lung**: ablation provides local control ~80–90% at 1–2 years for small tumours; outcomes in stage I NSCLC are broadly comparable to SBRT in non-randomised studies.'
      ] },
      { h: 'Follow-up', items: [
        'Contrast-enhanced CT/MRI at 1 month (baseline ablation zone; residual unablated tumour = technical failure), then every 3 months for the first year (liver) or at 3, 6, 12 months (kidney/lung), then 6–12-monthly.',
        'Terminology (SIR/ACR): technical success, technique efficacy (complete ablation at 1 month), local tumour progression (new tumour at the margin of a previously complete ablation).',
        'Thin smooth peripheral enhancement at 1 month is usually benign hyperaemia; nodular or irregular enhancement suggests residual tumour.',
        'Tumour markers (AFP, CEA) as appropriate; re-ablation for small local progression.'
      ] }
    ],
    refs: ['Reig M et al. BCLC 2022 update. J Hepatol 2022;76:681–93.', 'Campbell SC et al. Renal mass and localized renal cancer: AUA guideline. J Urol 2021.', 'Crocetti L et al. CIRSE Standards of Practice on thermal ablation of liver tumours. Cardiovasc Intervent Radiol 2020.', 'Chen MS et al. Ann Surg 2006;243:321–8.', 'Livraghi T et al. Hepatology 2008;47:82–9.', 'Puijk RS et al. Ablation-specific terminology and reporting standards. Radiology/J Vasc Interv Radiol (DATECAN/SIR).', 'Kutikov A, Uzzo RG. R.E.N.A.L. nephrometry score. J Urol 2009;182:844–53.']
  });

  /* ======================= TIPS creation ======================= */
  IR.proc({
    id: 'tipsp', title: 'TIPS creation (procedure)', cat: 'Hepatic · Portal',
    summary: 'Step-by-step creation of a transjugular intrahepatic portosystemic shunt with a covered stent graft for variceal bleeding, refractory ascites and other complications of portal hypertension.',
    source: 'Baveno VII (2022); AASLD 2024 practice guidance on portal hypertension; North American practice-based TIPS recommendations (2022); ACR Appropriateness Criteria',
    tags: ['tips', 'tipss', 'transjugular', 'portosystemic shunt', 'portal hypertension', 'variceal bleeding', 'varices', 'ascites', 'hepatic hydrothorax', 'budd-chiari', 'hvpg', 'viatorr'],
    related: ['tips', 'meld', 'meld3', 'childpugh', 'westhaven', 'portosystemic', 'portalvar', 'brto', 'gib'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Indications', 'Pre-emptive (“early”) TIPS for high-risk acute variceal bleeding; salvage TIPS; secondary prophylaxis; refractory ascites; hepatic hydrothorax; Budd–Chiari'],
        ['Access', 'Right internal jugular vein (10 Fr sheath)'],
        ['Stent', 'ePTFE-covered stent graft (e.g. 8–10 mm, controlled expansion); covered grafts preferred over bare stents'],
        ['Target', 'Portosystemic gradient (PSG) <12 mmHg for bleeding, or ≥50% reduction; for ascites a smaller (8 mm) shunt to limit encephalopathy'],
        ['Anaesthesia', 'General anaesthesia or deep sedation'],
        ['Duration', '1–2 h; admission for observation'],
        ['Expected result', 'Technical success >95%; rebleeding <10–15%; ascites control 60–80%']
      ] } },
      { h: 'Indications', items: [
        '**Pre-emptive TIPS** within 72 h (ideally <24 h) in acute variceal bleeding with Child–Pugh C <14 points, or Child–Pugh B >7 with active bleeding at endoscopy, or HVPG >20 mmHg (Baveno VII).',
        '**Rescue/salvage TIPS** for uncontrolled variceal bleeding or early rebleeding despite endoscopic and vasoactive therapy.',
        'Secondary prophylaxis of variceal bleeding after failure of NSBB plus band ligation; gastric (GOV2/IGV1) and ectopic varices (consider BRTO as an alternative for gastric varices with a gastrorenal shunt).',
        '**Refractory or recurrent ascites** (≥3 large-volume paracenteses per year) and refractory hepatic hydrothorax.',
        'Budd–Chiari syndrome failing anticoagulation and venoplasty; portal vein thrombosis recanalisation (selected); hepatorenal syndrome (selected).'
      ] },
      { h: 'Contraindications', items: [
        'Absolute: congestive heart failure (especially right heart failure), severe pulmonary hypertension (mPAP >45 mmHg), severe tricuspid regurgitation, uncontrolled sepsis, unrelieved biliary obstruction, primary prevention of variceal bleeding.',
        'Relative: MELD >18–20 for elective TIPS (high 90-day mortality; MELD >30 in salvage has very high mortality), bilirubin >3–5 mg/dL, recurrent or persistent overt hepatic encephalopathy, Child–Pugh >13, age >70 (elective), severe thrombocytopenia (<20 × 10⁹/L), hepatocellular carcinoma in the TIPS tract, polycystic liver disease, extensive portal or mesenteric thrombosis.',
        'Assess frailty and renal function; dilated cardiomyopathy and diastolic dysfunction raise the risk of post-TIPS heart failure.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Hepatology and IR MDT (or emergency discussion); MELD/MELD-Na, Child–Pugh; FBC, INR, creatinine, bilirubin, sodium.',
        '**Echocardiography** (LVEF, diastolic function, RV systolic pressure/pulmonary pressures) and BNP/NT-proBNP when possible.',
        'Cross-sectional imaging (contrast CT or Doppler US): portal vein patency, hepatic vein anatomy, liver morphology, HCC, ascites volume.',
        'Correct coagulopathy only if clinically indicated (viscoelastic tests are more informative than INR in cirrhosis); platelets >30–50 × 10⁹/L often targeted.',
        'Large-volume paracentesis before or during the procedure (makes liver position more favourable); antibiotic prophylaxis (e.g. ceftriaxone) — recommended in variceal bleeding anyway.',
        'Airway protection for active bleeding; balloon tamponade or oesophageal stent as a bridge.'
      ] },
      { h: 'Relevant anatomy', items: [
        '**Hepatic veins**: right hepatic vein usually used (posterior, inferior path to the right portal vein); middle hepatic vein alternative; IVC direct puncture (DIPS) if hepatic veins are absent or occluded (Budd–Chiari).',
        '**Portal bifurcation**: extrahepatic in ~25% of people — puncture of the bifurcation itself risks extrahepatic puncture and haemoperitoneum. Aim for the right portal vein 1–2 cm from the bifurcation.',
        'Portal vein variants (trifurcation, right posterior branch from main PV) alter the target. See portal vein variants and portosystemic collaterals.',
        'Coronary (left gastric) vein, short gastric veins, gastrorenal and splenorenal shunts feed varices and can be embolised during TIPS.'
      ] },
      { h: 'Technique', items: [
        'US-guided right IJ access; 10 Fr TIPS set (sheath, stiffening cannula, needle — Colapinto, Rösch-Uchida or similar).',
        'Catheterise the right (or middle) hepatic vein; wedged hepatic venous pressure and free hepatic venous pressure (HVPG); CO₂ wedged portography to show the portal vein. Intravascular US (ICE/IVUS) guidance improves targeting where available.',
        'Puncture from the hepatic vein towards the right portal vein; aspirate as the needle is withdrawn; confirm portal entry with contrast; advance wire to the splenic/superior mesenteric vein.',
        'Measure portal and right atrial (or IVC) pressures → baseline portosystemic gradient. Portography: varices and collaterals.',
        'Balloon-dilate the parenchymal tract (e.g. 6–8 mm); measure the tract length; deploy a covered stent graft (uncovered portion in the portal vein, covered portion extending to the hepatic vein–IVC junction).',
        'Dilate (often 8 mm initially, up to 10 mm) and re-measure the gradient: target PSG <12 mmHg for bleeding; for ascites avoid over-shunting (PSG ~8–12 mmHg).',
        'Embolise persistent varices (coils, plugs, glue) if they still fill, particularly in bleeding.',
        'Completion portography and pressures; remove sheath with manual compression.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Hepatic encephalopathy (new or worsened)', '20–50% (overt ~20–35%)', 'Lactulose ± rifaximin (rifaximin prophylaxis reduces risk); shunt reduction if refractory'],
        ['Shunt dysfunction (stenosis/occlusion)', '10–20% at 1 year with covered stents (vs 50–80% bare)', 'Doppler surveillance; revise with angioplasty/re-stenting'],
        ['Post-TIPS liver failure', '~5–10% (higher with high MELD)', 'Can require shunt reduction or transplant'],
        ['Cardiac decompensation', '~5–10%', 'Pulmonary oedema; echo beforehand'],
        ['Haemoperitoneum (capsular or extrahepatic portal puncture)', '1–2%', 'Can be fatal'],
        ['Haemobilia, hepatic arterial injury', '<2–5%', 'Embolise if significant'],
        ['Haemolysis, TIPS-related infection (endotipsitis)', 'Rare', ''],
        ['Procedure-related mortality', '<1–2% (elective)', 'Salvage TIPS 30-day mortality much higher']
      ] } },
      { h: 'Evidence', items: [
        '**García-Pagán et al. (2010)**: early covered TIPS (within 72 h) in high-risk Child–Pugh B/C acute variceal bleeding reduced treatment failure and improved survival versus standard therapy; confirmed by later RCTs and meta-analyses (Baveno VII recommendation).',
        'Covered stent grafts (Bureau 2004 and subsequent trials) markedly improve patency and reduce encephalopathy and reinterventions compared with bare stents.',
        '**Refractory ascites**: meta-analyses (e.g. Salerno 2007) show better ascites control and transplant-free survival than large-volume paracentesis in selected patients; smaller-diameter (8 mm) covered stents reduce encephalopathy.',
        'Rifaximin started before TIPS reduces post-TIPS overt encephalopathy (Bureau 2021 RCT).'
      ] },
      { h: 'Follow-up', items: [
        'Bloods (bilirubin, INR, creatinine, ammonia only if clinically needed) at 24–48 h and 1–2 weeks; watch for encephalopathy, liver failure and heart failure.',
        'Baseline Doppler US at 1–4 weeks (gas in covered grafts may obscure the first days), then at 3–6 months and annually or with symptoms (recurrent bleeding/ascites).',
        'Doppler signs of dysfunction: shunt velocity <90 or >190 cm/s, change >50 cm/s from baseline, reversal of hepatic vein or portal flow back to hepatopetal in intrahepatic branches.',
        'Venography with pressure measurement and revision for dysfunction; shunt reduction or occlusion for refractory encephalopathy.',
        'Continue variceal surveillance as indicated; liver transplant evaluation where appropriate.'
      ] }
    ],
    refs: ['de Franchis R et al. Baveno VII – renewing consensus in portal hypertension. J Hepatol 2022;76:959–74.', 'Boike JR et al. North American practice-based recommendations for TIPS in portal hypertension. Clin Gastroenterol Hepatol 2022;20:1636–62.', 'García-Pagán JC et al. N Engl J Med 2010;362:2370–9.', 'Bureau C et al. Gastroenterology 2004;126:469–75.', 'Salerno F et al. Gastroenterology 2007;133:825–34.', 'Bureau C et al. Rifaximin prophylaxis before TIPS. Ann Intern Med 2021.']
  });

  /* ======================= BRTO / PARTO / CARTO ======================= */
  IR.proc({
    id: 'brto', title: 'Retrograde transvenous obliteration (BRTO, PARTO, CARTO)', cat: 'Hepatic · Portal',
    summary: 'Occlusion of a gastrorenal (or other portosystemic) shunt from the systemic side with sclerosant, plug or coils to obliterate gastric varices and treat shunt-related hepatic encephalopathy.',
    source: 'ACR Appropriateness Criteria: radiologic management of gastric varices; Baveno VII (2022); AASLD 2024 portal hypertension guidance; SIR position statements',
    tags: ['brto', 'parto', 'carto', 'balloon-occluded retrograde transvenous obliteration', 'gastric varices', 'gastrorenal shunt', 'portosystemic shunt', 'encephalopathy', 'sclerotherapy', 'sts', 'vascular plug'],
    related: ['tipsp', 'tips', 'portosystemic', 'gastric', 'childpugh', 'meld', 'westhaven', 'gib'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Main indication', 'Gastric fundal varices (GOV2/IGV1) with a gastrorenal shunt, bleeding or high-risk; shunt-related encephalopathy'],
        ['Access', 'Femoral or internal jugular vein → left renal vein → gastrorenal shunt'],
        ['Variants', 'BRTO: balloon occlusion + sclerosant foam (sodium tetradecyl sulfate/air or ethanolamine oleate); PARTO: vascular plug + gelfoam; CARTO: coils + gelfoam'],
        ['Endpoint', 'Complete filling of varices and afferent feeders with sclerosant/gelfoam and shunt occlusion'],
        ['Pros vs TIPS', 'Preserves (increases) hepatopetal portal flow; less encephalopathy; works when TIPS is contraindicated'],
        ['Cons', 'Increases portal pressure → worsening oesophageal varices and ascites (~30–60% over time)'],
        ['Expected result', 'Technical success ~90–100%; gastric variceal rebleeding <10%']
      ] } },
      { h: 'Indications', items: [
        'Bleeding or high-risk **isolated gastric varices (IGV1) or GOV2** draining via a gastrorenal (or gastrocaval) shunt, particularly when TIPS is contraindicated (high MELD, encephalopathy, heart failure) or the portosystemic gradient is low.',
        'Refractory or recurrent **hepatic encephalopathy** due to a large spontaneous portosystemic shunt (splenorenal, gastrorenal, mesocaval).',
        'Ectopic varices with a suitable systemic outflow (e.g. duodenal, parastomal) — modified techniques.',
        'Combined with TIPS (TIPS + BRTO) to offset portal hypertension, or after TIPS for persistent gastric varices.'
      ] },
      { h: 'Contraindications', items: [
        'Uncontrolled oesophageal varices at high bleeding risk (treat endoscopically first) — BRTO raises portal pressure.',
        'Refractory ascites, splenic vein or portal vein thrombosis (shunt may be the only splenic outflow), large spontaneous splenorenal shunt draining the whole spleen (relative).',
        'Shunt not suitable for occlusion (very large diameter without a plug option, multiple large outflows).',
        'Severe coagulopathy, renal failure (sclerosant-related haemoglobinuria), allergy to sclerosant.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Contrast CT (portal venous phase) to define varices, afferent feeders (left gastric, posterior and short gastric veins) and efferent shunt (gastrorenal shunt to left renal vein; ~85% of fundal varices; others gastrocaval, phrenic, pericardiophrenic).',
        'Endoscopy: classify varices (Sarin GOV1/GOV2/IGV1/IGV2), assess oesophageal varices (band first if large).',
        'Liver function (MELD, Child–Pugh), FBC, INR, creatinine; ascites assessment; consider HVPG/PSG measurement.',
        'Plan sclerosant (STS foam, ethanolamine oleate with haptoglobin cover in some countries) or plug/coil technique.'
      ] },
      { h: 'Relevant anatomy', items: [
        '**Gastrorenal shunt**: gastric varices drain via the left inferior phrenic or posterior gastric vein into the left renal vein (adrenal–phrenic trunk). Diameter is typically 6–20+ mm.',
        '**Afferents**: left gastric (coronary), posterior gastric and short gastric veins from the splenic vein.',
        '**Collateral outflow** (inferior phrenic, pericardiophrenic, intercostal, adrenal veins) can carry sclerosant away — coil or occlude to fill the varices.',
        'Sarin classification and portosystemic collateral pathways: see portosystemic anatomy.'
      ] },
      { h: 'Technique', items: [
        'Venous access (right femoral or right IJ); catheterise the left renal vein and the gastrorenal shunt outlet.',
        '**BRTO**: inflate an occlusion balloon in the shunt; balloon-occluded retrograde venography shows varices and collaterals; coil or sclerose draining collaterals; inject sclerosant foam (e.g. STS 3% : ethiodised oil : air ≈ 2:1:3, or ethanolamine oleate) until varices and afferent veins fill; leave the balloon inflated (traditionally 4–24 h; shorter in modern practice) then deflate and confirm stasis.',
        '**PARTO**: deploy an Amplatzer-type vascular plug in the shunt, then inject gelatin sponge slurry through a microcatheter past the plug into the varices until filled. No indwelling balloon; shorter procedure.',
        '**CARTO**: coils (± plug) occlude the shunt, then gelfoam fills the varices.',
        'Completion venography; cone-beam CT to confirm variceal filling.',
        'Transportal approaches (BATO, transhepatic obliteration) and TIPS-assisted embolisation are alternatives without a suitable systemic outflow.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Worsening oesophageal varices', '30–60% within 1–3 years', 'Endoscopic surveillance and banding; NSBB'],
        ['New or worse ascites / hydrothorax', '10–40%', 'Diuretics; TIPS if refractory'],
        ['Haemoglobinuria, renal impairment (sclerosant)', 'Common transient (ethanolamine oleate)', 'Haptoglobin, hydration'],
        ['Fever, abdominal or chest pain', '20–40%', 'Self-limiting'],
        ['Pulmonary embolism of sclerosant', '<1–5%', 'Control outflow collaterals; do not overfill'],
        ['Portal or splenic vein thrombosis', '<5%', ''],
        ['Balloon rupture with sclerosant escape (BRTO)', '<5%', 'Plug/coil techniques avoid this']
      ] } },
      { h: 'Evidence', items: [
        'Large Asian and US series report technical success ~90–100% and gastric variceal rebleeding rates <10%, with survival comparable to or better than TIPS in selected patients.',
        'Retrospective comparisons and small randomised data suggest BRTO has less hepatic encephalopathy and similar or lower gastric variceal rebleeding than TIPS, at the cost of worsening oesophageal varices and ascites.',
        'PARTO and CARTO simplify the procedure (no indwelling balloon) with similar success in series.',
        'Baveno VII: TIPS or BRTO (where expertise exists and there is a suitable shunt) are options for GOV2/IGV1 bleeding; the decision depends on anatomy, liver function and local expertise.'
      ] },
      { h: 'Follow-up', items: [
        'Contrast CT at 1–3 months to confirm thrombosis of varices and shunt.',
        'Endoscopy at 1–3 months and then every 6–12 months for oesophageal varices; treat with NSBB/banding.',
        'Monitor for ascites, encephalopathy improvement and liver function (portal flow increase can improve synthetic function).',
        'TIPS if refractory ascites or oesophageal variceal bleeding develops.'
      ] }
    ],
    refs: ['Kanagawa H et al. Treatment of gastric fundal varices by BRTO. J Gastroenterol Hepatol 1996;11:51–8.', 'Sarin SK et al. Prevalence, classification and natural history of gastric varices. Hepatology 1992;16:1343–9.', 'ACR Appropriateness Criteria: Radiologic management of gastric varices (2020).', 'de Franchis R et al. Baveno VII. J Hepatol 2022;76:959–74.', 'Gwon DI et al. Plug-assisted retrograde transvenous obliteration (PARTO). Radiology 2015.']
  });

  /* ======================= GI bleed embolisation ======================= */
  IR.proc({
    id: 'gibe', title: 'GI bleed embolisation (upper and lower)', cat: 'GI · Bleeding',
    summary: 'Transcatheter arterial embolisation for non-variceal upper and lower gastrointestinal haemorrhage after failed or unsuitable endoscopy, including empiric GDA/left gastric embolisation for endoscopically localised bleeding.',
    source: 'ACG upper GI bleeding guideline (2021); ACG lower GI bleeding guideline (2023); BSG/ESGE guidance; ACR Appropriateness Criteria; CIRSE Standards of Practice on transcatheter embolisation for GI bleeding',
    tags: ['gi bleed', 'gastrointestinal haemorrhage', 'gastrointestinal hemorrhage', 'ugib', 'lgib', 'embolization', 'embolisation', 'gda', 'duodenal ulcer', 'diverticular', 'cta', 'melaena', 'melena', 'haematochezia', 'hematochezia'],
    related: ['gbs', 'rockall', 'aims65', 'oakland', 'shockindex', 'gib', 'gastric', 'mesenteric', 'hemostasis'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Upper GI', 'Peptic ulcer bleeding refractory to endoscopic therapy (usually GDA or left gastric territory)'],
        ['Lower GI', 'Ongoing haemorrhage with positive CTA (extravasation), haemodynamic instability or failed colonoscopy'],
        ['First imaging', 'Multiphase CTA (detects ~0.3–0.5 mL/min) before angiography in lower GI and in upper GI when endoscopy fails'],
        ['Access', 'CFA or radial 5 Fr; 2.0–2.8 Fr microcatheter'],
        ['Embolics', 'Upper: coils, gelatin sponge, NBCA glue, particles >300 µm. Lower: superselective microcoils (vasa recta), NBCA; avoid small particles'],
        ['Empiric embolisation', 'Upper GI with endoscopic localisation and negative angiography (GDA, left gastric); not routinely in lower GI'],
        ['Expected result', 'Technical success 90–98%; clinical success 70–85%; rebleeding 10–30%']
      ] } },
      { h: 'Indications', items: [
        '**Upper GI (non-variceal)**: peptic ulcer or other bleeding refractory to endoscopic haemostasis (typically after ≥1–2 attempts), rebleeding after endoscopic therapy, or patients unfit for surgery. ACG 2021 suggests TAE as the next step after failed endoscopic therapy (preferred over surgery in many centres).',
        '**Lower GI**: positive CTA with active extravasation and ongoing haemodynamic compromise or transfusion requirement; failed or not feasible colonoscopic haemostasis (diverticular, angiodysplasia, post-polypectomy).',
        'Other: haemobilia, pancreatitis-related pseudoaneurysm (GDA, splenic, pancreaticoduodenal), post-operative/post-procedural bleeding, tumour bleeding, aortoenteric fistula (temporising stent graft).',
        'Small bowel bleeding localised by CTA or capsule.'
      ] },
      { h: 'Contraindications', items: [
        'No absolute contraindication in life-threatening haemorrhage.',
        'Relative: severe contrast allergy (premedicate), renal impairment (balance against haemorrhage), uncorrectable coagulopathy (correct in parallel — embolisation with glue less dependent on coagulation), compromised collateral supply (prior surgery, e.g. Whipple, gastrectomy) increasing ischaemia risk.',
        'Lower GI: occult bleeding without localisation (CTA-negative) — angiography has low yield.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Resuscitation (two large-bore IV lines, restrictive transfusion target Hb 7–8 g/dL; higher with cardiovascular disease), reverse anticoagulation where appropriate, PPI for upper GI.',
        'Risk scores: Glasgow–Blatchford (pre-endoscopy), Rockall, AIMS65 (upper); Oakland (lower — safe discharge if ≤8); shock index >1 suggests active bleeding and favours early CTA.',
        '**CTA** (non-contrast, arterial, portal venous phases) to localise, define anatomy (coeliac stenosis, variants) and plan; obtain shortly before angiography to maximise positive yield.',
        'Endoscopy findings: ask the endoscopist to place clips next to the bleeding ulcer to guide empiric embolisation.',
        'FBC, INR, fibrinogen, creatinine, group and crossmatch; consent including bowel ischaemia.'
      ] },
      { h: 'Relevant anatomy', items: [
        '**Upper GI**: GDA (posterior duodenal bulb ulcers), right gastroepiploic and superior pancreaticoduodenal branches; left gastric (lesser curve, Mallory–Weiss, Dieulafoy); rich collaterals via pancreaticoduodenal arcades (SMA) — embolise across the bleeding point (“front and back door”) to prevent backfilling.',
        '**Lower GI**: SMA (right colon, small bowel — ileocolic, right and middle colic), IMA (left colon, rectum via superior rectal), internal iliac (middle/inferior rectal). Vasa recta are end arteries: superselective embolisation at or near the vasa recta limits ischaemia.',
        'Variants: replaced hepatic arteries, coeliac stenosis (median arcuate ligament) with retrograde GDA flow from SMA.',
        'See gastric arterial supply and mesenteric collaterals pages.'
      ] },
      { h: 'Technique', items: [
        'Target the CTA-positive territory first; selective coeliac, SMA, IMA and as needed internal iliac angiography with adequate frame rates and late images; consider glucagon or hyoscine to reduce bowel motion artefact.',
        'Provocative angiography (heparin, vasodilators, tPA) only in experienced centres for recurrent occult bleeding.',
        '**Upper GI (GDA)**: microcatheter beyond the bleeding point; coil distal → across → proximal (sandwich) to exclude backflow from the pancreaticoduodenal arcades; gelfoam or glue adjuncts. Empiric embolisation guided by endoscopic clips if no extravasation.',
        '**Left gastric**: coil/gelfoam the main trunk or affected branch; rich collaterals make ischaemia rare.',
        '**Lower GI**: superselective microcatheter to the vasa recta or marginal artery segment; microcoils or dilute NBCA. Avoid small particles (<300 µm) and long-segment marginal embolisation (ischaemia).',
        'Completion angiography of all potential collateral routes; document coil positions with respect to endoscopic clips.',
        'If no source and bleeding persists: repeat CTA, consider nuclear red-cell scan, capsule, or surgical/endoscopic options.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Rebleeding', 'Upper 10–30%; lower 10–25%', 'Repeat endoscopy or angiography; higher with coagulopathy, multiorgan failure'],
        ['Bowel ischaemia (lower GI)', '0–7% (mostly minor with superselective technique)', 'Transmural infarction/stricture rare'],
        ['Duodenal ischaemia / stricture (upper)', '<5%', 'Higher after prior surgery or with particles'],
        ['Pancreatitis, hepatic or splenic infarction', 'Rare', 'Non-target or variant territory'],
        ['Contrast nephropathy', 'Variable; multifactorial', 'Hydration; CTA + angiography dose'],
        ['Access-site complications', '1–3%', 'Coagulopathy raises risk'],
        ['Mortality (disease-related)', '10–30% at 30 days', 'Reflects comorbidity rather than the procedure']
      ] } },
      { h: 'Evidence', items: [
        'Systematic reviews of TAE versus surgery for refractory peptic ulcer bleeding show similar mortality with fewer complications after TAE, at the cost of somewhat higher rebleeding.',
        'Empiric embolisation of the GDA or left gastric artery guided by endoscopic localisation has clinical success comparable to targeted embolisation in many series.',
        'Superselective lower GI embolisation achieves technical success >90% with major ischaemia in <5%; CTA-first pathways increase angiographic yield and shorten time to haemostasis.',
        'ACG 2023 lower GI: CTA recommended for haemodynamically unstable patients with suspected ongoing bleeding before colonoscopy; TAE when CTA is positive.'
      ] },
      { h: 'Follow-up', items: [
        'Haemoglobin monitoring 6–12-hourly initially; watch for rebleeding and signs of ischaemia (pain, fever, lactate, bloody diarrhoea after colonic embolisation).',
        'Upper GI: continue high-dose PPI; H. pylori testing and eradication; review NSAID/antithrombotic use.',
        'Lower GI: colonoscopy after recovery to exclude neoplasia and assess for ischaemia; resume antithrombotics per indication.',
        'Repeat CTA/angiography for rebleeding; surgery if refractory.'
      ] }
    ],
    refs: ['Laine L et al. ACG clinical guideline: upper GI and ulcer bleeding. Am J Gastroenterol 2021;116:899–917.', 'Sengupta N et al. ACG clinical guideline: management of acute lower GI bleeding. Am J Gastroenterol 2023;118:208–31.', 'Oakland K et al. Derivation and validation of a novel risk score for safe discharge after acute lower GI bleeding. Lancet Gastroenterol Hepatol 2017;2:635–43.', 'ACR Appropriateness Criteria: Nonvariceal upper gastrointestinal bleeding; Radiologic management of lower gastrointestinal tract bleeding.']
  });

  /* ======================= Splenic artery embolisation ======================= */
  IR.proc({
    id: 'sae', title: 'Splenic artery embolisation (trauma and partial)', cat: 'Trauma',
    summary: 'Proximal or distal splenic artery embolisation as an adjunct to non-operative management of splenic trauma, plus partial splenic embolisation for hypersplenism and splenic artery aneurysm treatment.',
    source: 'EAST practice management guideline (2012); WSES splenic trauma guidelines (2017); AAST Organ Injury Scale (2018); ACR Appropriateness Criteria',
    tags: ['sae', 'spleen', 'splenic', 'trauma', 'embolization', 'embolisation', 'nonoperative management', 'nom', 'pseudoaneurysm', 'partial splenic embolization', 'hypersplenism', 'splenic artery aneurysm'],
    related: ['aastspleen', 'trauma', 'gastric', 'shockindex', 'abx', 'mesenteric'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Trauma indications', 'Haemodynamically stable (or responder) patient with CT contrast blush, pseudoaneurysm or AV fistula; AAST grade III–V; significant haemoperitoneum'],
        ['Not for', 'Haemodynamically unstable non-responders — go to theatre (or REBOA/hybrid)'],
        ['Access', 'CFA or radial, 5 Fr; microcatheter for distal embolisation'],
        ['Proximal SAE', 'Coils or vascular plug in the main splenic artery between the dorsal pancreatic and great pancreatic arteries — lowers perfusion pressure; collaterals (short gastrics, gastroepiploic) keep the spleen alive'],
        ['Distal SAE', 'Selective coils/gelfoam at focal bleeding sites; more segmental infarction'],
        ['Expected result', 'Splenic salvage ~85–95% with angioembolisation as adjunct to NOM'],
        ['Vaccinations', 'Not routinely required after proximal SAE (immune function preserved in most studies); consider after extensive/distal embolisation']
      ] } },
      { h: 'Indications', items: [
        '**Trauma** (EAST/WSES): contrast extravasation (blush), pseudoaneurysm or arteriovenous fistula on CT in haemodynamically stable or transient-responder patients; AAST grade ≥III (some centres grade IV–V regardless of blush); moderate–large haemoperitoneum; ongoing transfusion requirement.',
        'Delayed splenic bleeding or pseudoaneurysm on follow-up imaging.',
        '**Partial splenic embolisation** (PSE): hypersplenism-related thrombocytopenia (cirrhosis before procedures/chemotherapy), portal hypertension adjunct, symptomatic splenomegaly.',
        '**Splenic artery aneurysm/pseudoaneurysm**: true aneurysm ≥2–3 cm, any size in women of childbearing age/pregnancy, liver transplant candidates, growing or symptomatic; all pseudoaneurysms (pancreatitis-related).'
      ] },
      { h: 'Contraindications', items: [
        'Haemodynamic instability not responding to resuscitation (surgery or hybrid approach), other injuries mandating laparotomy (hollow viscus).',
        'Relative: severe coagulopathy (correct in parallel), prior splenic/gastric surgery compromising collaterals (risk of infarction with proximal SAE), pancreatitis (for PSE: abscess risk).',
        'Pregnancy is not a contraindication in trauma but requires dose minimisation.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'ATLS resuscitation; massive transfusion protocol activation if needed; trauma team decision for NOM.',
        'Contrast CT with arterial and portal venous phases: AAST grade (2018 includes vascular injury), active extravasation, pseudoaneurysm, haemoperitoneum, other organ injuries.',
        'FBC, coagulation (TEG/ROTEM), crossmatch; reverse anticoagulants.',
        'For PSE: platelets, liver function, antibiotic prophylaxis (e.g. broad-spectrum for 5–7 days), analgesia plan.'
      ] },
      { h: 'Relevant anatomy', items: [
        '**Splenic artery** from the coeliac trunk; tortuous course along the pancreas giving the dorsal pancreatic, pancreatica magna and short pancreatic branches; terminates in superior and inferior polar/hilar branches (~80% distributed, ~20% magistral).',
        '**Collaterals after proximal embolisation**: short gastric arteries (from the fundus/left gastric), left gastroepiploic artery (from the right gastroepiploic via GDA), pancreatic arcades (transverse pancreatic) — maintain splenic viability.',
        'Proximal coil position: distal to the dorsal pancreatic artery and proximal to the great pancreatic artery (or at least proximal to the hilum), so collaterals reconstitute the hilum at lower pressure.',
        'Variants: splenic artery from the SMA or aorta; accessory spleen.'
      ] },
      { h: 'Technique', items: [
        'Coeliac angiography (and SMA if indicated); selective splenic angiography to identify extravasation, pseudoaneurysm, AV fistula, and the pancreatic branches.',
        '**Proximal SAE**: coils or vascular plug (sized ~20–30% oversize; plugs need less length) in the mid splenic artery between the dorsal and great pancreatic arteries. Use for diffuse injury, multiple bleeding sites or high-grade injury.',
        '**Distal (selective) SAE**: microcatheter to the bleeding branch; coils, gelatin sponge or glue. Use for one or two focal bleeding sites.',
        'Combined approach occasionally (distal focal + proximal).',
        'Completion angiography showing collateral reconstitution of the splenic hilum.',
        '**PSE**: microcatheter into distal splenic branches; particles (e.g. 300–700 µm) or gelfoam aiming for ~50–70% splenic infarction (staged to limit complications); confirm with CT later.',
        '**Aneurysm**: coil the sac with inflow and outflow (“sandwich”), covered stent or flow diverter in favourable proximal anatomy, or intrasaccular coiling for wide-neck with stent assistance.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Rebleeding / NOM failure', '~5–15%', 'Re-embolise or splenectomy'],
        ['Splenic infarction', 'Common after distal (segmental); 10–30% after proximal (usually small)', 'Mostly asymptomatic'],
        ['Splenic abscess', '1–4% (higher after PSE)', 'Drain, antibiotics'],
        ['Pleural effusion, left basal atelectasis', 'Common after PSE', ''],
        ['Post-embolisation syndrome (PSE)', 'Very common', 'Pain, fever; larger infarction volumes worsen it'],
        ['Coil migration', '<2%', 'Proper sizing; plugs'],
        ['Pancreatitis', 'Rare', 'Pancreatic branch embolisation'],
        ['Contrast nephropathy, access site', '1–3%', '']
      ] } },
      { h: 'Evidence', items: [
        'Angioembolisation as an adjunct to NOM increases splenic salvage, particularly in AAST grade III–V injuries, to ~85–95% in large series and meta-analyses.',
        'Proximal and distal embolisation have similar rates of major complications and salvage in meta-analyses; distal embolisation produces more infarcts, proximal slightly more minor complications in some series.',
        'Immune function (IgM memory B cells, response to vaccination) appears largely preserved after proximal SAE; practice on post-SAE vaccination varies.',
        'PSE raises platelet counts within 1–2 weeks with sustained benefit in most cirrhotic patients.'
      ] },
      { h: 'Follow-up', items: [
        'Serial haemoglobin and clinical examination (ICU/HDU initially); bed rest per trauma protocol.',
        'Repeat CT for clinical deterioration; some centres image routinely at 48–72 h for high-grade injuries (delayed pseudoaneurysm).',
        'Avoid contact sports for ~6–8 weeks (graded by injury severity) and consider imaging before return to high-risk activity.',
        'PSE: platelets at 1–2 weeks; watch for abscess (fever beyond the first week).'
      ] }
    ],
    refs: ['Stassen NA et al. Nonoperative management of blunt splenic injury: EAST practice management guideline. J Trauma Acute Care Surg 2012;73:S294–300.', 'Coccolini F et al. Splenic trauma: WSES classification and guidelines. World J Emerg Surg 2017;12:40.', 'Kozar RA et al. AAST Organ Injury Scale: spleen, liver and kidney 2018 update. J Trauma Acute Care Surg 2018;85:1119–22.', 'ACR Appropriateness Criteria: Major blunt trauma.']
  });

  /* ======================= Bronchial artery embolisation ======================= */
  IR.proc({
    id: 'bae', title: 'Bronchial artery embolisation (BAE)', cat: 'Thoracic',
    summary: 'Embolisation of hypertrophied bronchial and non-bronchial systemic arteries for massive or recurrent haemoptysis, with careful avoidance of the anterior spinal artery.',
    source: 'BTS/ACR Appropriateness Criteria on haemoptysis; CIRSE Standards of Practice on BAE; systematic reviews 2010–2023',
    tags: ['bae', 'bronchial artery', 'haemoptysis', 'hemoptysis', 'embolization', 'embolisation', 'bronchiectasis', 'tuberculosis', 'aspergilloma', 'cystic fibrosis', 'lung cancer', 'non-bronchial systemic'],
    related: ['hemoptysis', 'bronchial', 'spinal', 'hemostasis', 'egfr'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Indication', 'Massive (life-threatening) or recurrent/moderate haemoptysis from bronchial or non-bronchial systemic arteries'],
        ['Common causes', 'Bronchiectasis, cystic fibrosis, TB (active or post-TB), aspergilloma, lung cancer, chronic inflammatory disease'],
        ['Pre-procedure imaging', 'CTA chest (thoracic aorta to supra-aortic and upper abdominal arteries)'],
        ['Access', 'CFA, 4–5 Fr (Cobra, Simmons, MIK, Shepherd hook); 1.7–2.8 Fr microcatheter'],
        ['Embolic', 'Particles 300–500 µm (PVA or microspheres), sometimes up to 700 µm; avoid <300 µm (shunting, spinal and bronchial necrosis); coils only adjunctive'],
        ['Endpoint', 'Stasis/near-stasis in the abnormal vessel with stop before reflux'],
        ['Expected result', 'Immediate control 70–99%; recurrence 10–30% at 1 year (higher in aspergilloma, TB, CF)']
      ] } },
      { h: 'Indications', items: [
        '**Massive haemoptysis** (e.g. >100–600 mL/24 h, or any volume with airway compromise or haemodynamic instability) — BAE is first-line definitive therapy after airway stabilisation.',
        '**Recurrent or moderate haemoptysis** impairing quality of life or not controlled medically (tranexamic acid, antibiotics, antifungals).',
        'Temporising before surgery (e.g. aspergilloma, localised bronchiectasis) or definitive in non-surgical candidates.',
        'Pulmonary artery source (Rasmussen aneurysm, pulmonary artery pseudoaneurysm — ~5–10%): requires pulmonary artery embolisation instead.'
      ] },
      { h: 'Contraindications', items: [
        'No absolute contraindications in life-threatening haemoptysis.',
        'Relative: anterior spinal artery (artery of Adamkiewicz or other radiculomedullary branch) arising from the target vessel without safe distal catheter position; severe contrast allergy; renal impairment; uncorrectable coagulopathy.',
        'If the spinal artery is seen, embolise only from a position well beyond its origin, or abandon that vessel.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Airway first: position bleeding side down, intubation with large-bore tube or selective bronchial intubation/blocker; bronchoscopy to localise and temporise (cold saline, adrenaline, tranexamic acid, balloon tamponade).',
        '**CTA chest**: localises the bleeding side/lobe (ground glass, consolidation, underlying disease), maps bronchial artery origins and non-bronchial systemic collaterals (intercostal, internal mammary, inferior phrenic, thyrocervical, lateral thoracic), and identifies pulmonary artery pseudoaneurysms.',
        'FBC, coagulation, group and crossmatch, creatinine; reverse anticoagulants and stop antiplatelets where possible.',
        'Sputum cultures, TB testing; treat infection.'
      ] },
      { h: 'Relevant anatomy', items: [
        '**Bronchial arteries** usually arise from the descending thoracic aorta at T5–T6 (between upper endplate of T5 and lower endplate of T6 on fluoroscopy, carina level) in ~70%; ectopic origins (aortic arch, subclavian, internal mammary, thyrocervical, coronary) in up to ~30%.',
        '**Cauldwell patterns**: type I (two left, one right — the right from an intercostobronchial trunk, ~40%), type II (one left, one right ICBT), type III (two left, two right), type IV (one left, two right). See bronchial anatomy.',
        '**Non-bronchial systemic collaterals** (pleural adhesions, chronic inflammation): intercostal, internal mammary, lateral thoracic, inferior phrenic, thyrocervical and costocervical trunks — must be sought on CTA or angiography to avoid early recurrence.',
        '**Spinal danger**: radiculomedullary arteries (anterior spinal supply, hairpin configuration) can arise from the right intercostobronchial trunk or intercostal arteries (Adamkiewicz from T9–L2 intercostal/lumbar in most). See spinal cord vascular anatomy.',
        'Bronchial-to-pulmonary shunting can allow systemic emboli to pass to pulmonary circulation; bronchial-to-coronary and to oesophageal anastomoses also exist.'
      ] },
      { h: 'Technique', items: [
        'Thoracic aortogram (optional; CTA usually suffices) to identify origins; selective catheterisation of each bronchial artery and intercostobronchial trunk.',
        'Selective angiography: hypertrophied tortuous bronchial arteries, hypervascularity, bronchial–pulmonary shunting; extravasation is uncommon.',
        '**Look carefully** for the anterior spinal artery (thin, midline hairpin) in each run, including with the microcatheter in position.',
        'Advance a microcatheter distally, beyond intercostal and spinal branches; embolise with particles 300–500 µm (some use 500–700 µm) slowly until near-stasis; gelatin sponge adjunct.',
        'Avoid liquid embolics (glue, Onyx) except in experienced hands with safe distal positions; avoid proximal coils (prevent re-access).',
        'Embolise all abnormal vessels supplying the culprit lung region (bronchial and non-bronchial systemic) in the same session.',
        'If a pulmonary artery pseudoaneurysm is present, embolise it via the pulmonary artery (coils, plugs, glue).'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Chest pain', '24–91%', 'Transient ischaemia of intercostal/chest wall branches'],
        ['Dysphagia', '0.7–18%', 'Oesophageal branch ischaemia; transient'],
        ['Spinal cord ischaemia (transverse myelitis)', '0–1.4%', 'Avoid spinal artery; small particles and proximal positions increase risk'],
        ['Bronchial wall or oesophageal necrosis, bronchoesophageal fistula', 'Rare', 'Small particles or liquid embolics'],
        ['Non-target cerebral or systemic embolisation', 'Rare', 'Via bronchial–pulmonary vein shunting or reflux into aorta'],
        ['Subintimal dissection of bronchial artery', '1–6%', 'Usually without sequelae'],
        ['Recurrent haemoptysis', '10–30% at 1 year; up to ~50% long term', 'Incomplete embolisation, recanalisation, collateral recruitment, disease progression']
      ] } },
      { h: 'Evidence', items: [
        'Since Remy (1973/1977), BAE has become first-line treatment for massive haemoptysis; systematic reviews report immediate clinical success ~70–99% and recurrence 10–57% depending on aetiology and follow-up.',
        'Recurrence is higher with aspergilloma, active TB, cystic fibrosis and lung cancer, and when non-bronchial systemic feeders are not treated.',
        'Particle embolisation (≥300 µm) is the most common approach; glue and coils may lower recurrence in some series but carry higher non-target risk.',
        'Repeat BAE is safe and effective for recurrence; surgery is reserved for localised disease in fit patients.'
      ] },
      { h: 'Follow-up', items: [
        'Observe in HDU/ICU after massive haemoptysis; continue tranexamic acid only if bleeding persists (limited evidence).',
        'Neurological examination after the procedure (lower limb strength and sensation) to detect spinal ischaemia early.',
        'Treat the underlying cause (antibiotics, antifungals, TB treatment, oncology); surgical review for localised aspergilloma or bronchiectasis.',
        'Recurrence: repeat CTA to identify recruited or missed feeders, then repeat BAE.'
      ] }
    ],
    refs: ['Remy J et al. Treatment of hemoptysis by embolization of bronchial arteries. Radiology 1977;122:33–7.', 'Cauldwell EW et al. The bronchial arteries: an anatomic study of 150 human cadavers. Surg Gynecol Obstet 1948;86:395–412.', 'Chun JY, Morgan R, Belli AM. Radiological management of hemoptysis: a comprehensive review. Cardiovasc Intervent Radiol 2010;33:240–50.', 'ACR Appropriateness Criteria: Hemoptysis (2019).']
  });

})(window.IR);
