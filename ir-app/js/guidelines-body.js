/* Body, vascular and periprocedural guideline summaries. Condensed reading aids; check the full current guideline. */
(function (IR) {
  IR.guide({
    id: 'anticoag', title: 'Periprocedural anticoagulants and antiplatelets', cat: 'Periprocedural',
    source: 'SIR consensus guidelines 2019 (Patel et al.); ACCP 2022 perioperative guideline',
    summary: 'Typical hold times by bleeding risk. Always weigh thrombotic risk and consult the prescriber.',
    related: ['hemostasis', 'egfr'],
    sections: [
      { h: 'Procedure bleeding risk (SIR 2019)', table: { head: ['Risk', 'Examples'], rows: [
        ['Low', 'Dialysis access interventions, venography and venous interventions, IVC filter placement/removal, PICC, central line removal, tunnelled venous or drainage catheter, paracentesis, thoracentesis, superficial abscess drainage, superficial biopsy (thyroid, superficial nodes), diagnostic arteriography and arterial interventions with access ≤6 Fr, transjugular liver biopsy, joint injections'],
        ['High', 'Solid-organ biopsy, deep non-organ biopsy, ablation, TIPS, nephrostomy, biliary interventions, gastrostomy, arterial interventions >6 Fr, embolisation (most), catheter-directed thrombolysis, spinal procedures (vertebroplasty, kyphoplasty, epidural, lumbar puncture), portal vein interventions, deep abscess drainage, transarterial liver therapies']
      ] } },
      { h: 'Typical hold before high-bleeding-risk procedures', table: { head: ['Drug', 'Hold', 'Notes'], rows: [
        ['Warfarin', '5 days', 'Target INR ≤1.5–1.8; bridge only high thrombotic risk (mechanical mitral valve, recent VTE <3 months, recent stroke)'],
        ['Unfractionated heparin IV', '4–6 h', 'Check aPTT/anti-Xa if needed'],
        ['Enoxaparin (therapeutic)', '24 h (2 doses)', 'Prophylactic dose: 12 h'],
        ['Fondaparinux', '2–5 days', 'Longer with renal impairment'],
        ['Apixaban, rivaroxaban, edoxaban', '2 days', '3 days if CrCl <30 (rivaroxaban/edoxaban) or <25 (apixaban)'],
        ['Dabigatran', '2 days (CrCl ≥50)', '3–4 days CrCl 30–49; 4–5+ days CrCl <30'],
        ['Clopidogrel', '5 days', 'Do not stop within 6–12 months of coronary stent without cardiology input'],
        ['Prasugrel', '7 days', ''],
        ['Ticagrelor', '3–5 days', ''],
        ['Aspirin (low dose)', 'Usually continue', 'May hold 3–5 days for very high risk (e.g. spinal, renal biopsy) when given for primary prevention'],
        ['Cilostazol', 'Not usually held', '']
      ] } },
      { h: 'Low-bleeding-risk procedures', items: [
        'Most anticoagulants and antiplatelets can be continued or a single dose held; warfarin INR target ≤2.0–3.0.',
        'Restart: typically 6–24 h after low risk and 24–72 h after high risk, once hemostasis is secure.'
      ] },
      { h: 'Coagulation thresholds', items: [
        'Low risk: INR ≤2.0–3.0; platelets >20×10⁹/L.',
        'High risk: INR ≤1.5–1.8; platelets >50×10⁹/L; fibrinogen >100 mg/dL.',
        'Chronic liver disease: INR does not predict bleeding; high-risk procedures — platelets >30, fibrinogen >100, INR ≤2.5 suggested; avoid FFP to “correct” INR.'
      ] }
    ],
    refs: ['Patel IJ et al. J Vasc Interv Radiol 2019;30:1168–84.', 'Douketis JD et al. Chest 2022;162:e207–e243.']
  });

  IR.guide({
    id: 'contrast', title: 'Iodinated contrast safety', cat: 'Periprocedural',
    source: 'ACR Manual on Contrast Media (2024); ACR–NKF consensus 2020',
    summary: 'Kidney risk, metformin, premedication and treating reactions.',
    related: ['egfr', 'mehran', 'macd'],
    sections: [
      { h: 'Kidney', items: [
        'Contrast-associated AKI risk is negligible at eGFR ≥45 and low at 30–44.',
        '**IV isotonic fluids** for eGFR <30 not on dialysis, or AKI, unless contraindicated (e.g. 0.9% saline 1 mL/kg/h for 6–12 h before and after, or institutional protocol).',
        'Use the lowest dose for a diagnostic result; avoid repeated studies within 24–48 h where possible.',
        'N-acetylcysteine and bicarbonate do not add benefit (PRESERVE). Dialysis patients without residual function: no special timing needed.'
      ] },
      { h: 'Metformin', items: [
        'eGFR ≥30 and no AKI: continue metformin.',
        'eGFR <30 or AKI: withhold at the time of contrast and for 48 h; restart when renal function is stable.'
      ] },
      { h: 'Premedication after prior allergic-like reaction (elective)', items: [
        'Prednisone 50 mg PO 13, 7 and 1 h before contrast, plus diphenhydramine 50 mg IV/IM/PO 1 h before.',
        'Or methylprednisolone 32 mg PO 12 and 2 h before (± diphenhydramine).',
        'Urgent: methylprednisolone 40 mg or hydrocortisone 200 mg IV every 4 h until contrast, plus diphenhydramine 50 mg IV 1 h before (≥4–5 h course preferred).',
        'Prefer a different contrast agent; breakthrough reactions still occur.'
      ] },
      { h: 'Treating reactions (adult)', table: { head: ['Reaction', 'Treatment'], rows: [
        ['Urticaria (bothersome)', 'Diphenhydramine 25–50 mg PO/IV/IM, or cetirizine/fexofenadine'],
        ['Bronchospasm', 'O₂ 6–10 L/min; albuterol 2–3 puffs; if severe, epinephrine IM 0.5 mg (1 mg/mL)'],
        ['Anaphylaxis / hypotension with tachycardia', 'Call for help; epinephrine IM 0.5 mg (1 mg/mL) into the thigh, repeat every 5–15 min; legs up; 1 L isotonic fluid rapidly; O₂'],
        ['Laryngeal oedema', 'O₂; epinephrine IM 0.5 mg; consider airway team'],
        ['Vasovagal (hypotension with bradycardia)', 'Legs up; O₂; IV fluids; atropine 0.6–1 mg IV, repeat to 3 mg total'],
        ['Hypertensive crisis', 'Labetalol 20 mg IV, or nitroglycerin 0.4 mg SL']
      ] } }
    ],
    refs: ['ACR Manual on Contrast Media, ACR Committee on Drugs and Contrast Media, 2024.', 'Davenport MS et al. Radiology 2020;294:660–8.', 'Weisbord SD et al. PRESERVE. NEJM 2018;378:603–14.']
  });

  IR.guide({
    id: 'abx', title: 'Antibiotic prophylaxis', cat: 'Periprocedural',
    source: 'SIR practice parameter / position statements (Venkatesan et al. 2010, Chehab et al. 2018); local antibiograms',
    summary: 'Common single-dose regimens within 60 min before skin puncture.',
    sections: [
      { h: 'Typical regimens', table: { head: ['Procedure', 'Common regimen', 'Penicillin allergy'], rows: [
        ['Vascular, angioplasty/stent, diagnostic angiography', 'Not routinely required', '—'],
        ['Stent graft (EVAR, TEVAR)', 'Cefazolin 2 g IV', 'Vancomycin or clindamycin'],
        ['Port, tunnelled line', 'Not routinely required (cefazolin 2 g optional)', 'Vancomycin'],
        ['TIPS', 'Ceftriaxone 1 g IV', 'Vancomycin + aminoglycoside / fluoroquinolone'],
        ['Biliary drainage, stent', 'Ceftriaxone 1 g IV, or ampicillin–sulbactam 1.5–3 g', 'Vancomycin/clindamycin + aminoglycoside'],
        ['Nephrostomy, urinary', 'Ceftriaxone 1 g IV (routine change: only if risk factors)', 'Fluoroquinolone or aminoglycoside'],
        ['Gastrostomy (push)', 'Cefazolin 1–2 g IV', 'Clindamycin or vancomycin'],
        ['TACE, Y-90', 'Often none; consider ampicillin–sulbactam or cefazolin + metronidazole if prior biliary intervention or sphincterotomy', 'Vancomycin + aminoglycoside'],
        ['Hepatic ablation', 'Cefazolin or ampicillin–sulbactam; extended course if bilioenteric anastomosis', '—'],
        ['Uterine fibroid embolisation', 'Cefazolin 1–2 g IV', 'Clindamycin + gentamicin'],
        ['Prostate artery embolisation', 'Fluoroquinolone or cephalosporin (local practice)', '—']
      ] } },
      { note: 'Bilioenteric anastomosis or sphincterotomy before liver-directed therapy strongly increases abscess risk; consider an extended prophylaxis regimen with bowel preparation.', tone: 'warn' }
    ],
    refs: ['Venkatesan AM et al. J Vasc Interv Radiol 2010;21:1611–30.', 'Chehab MA et al. J Vasc Interv Radiol 2018;29:1483–1501.e2.']
  });

  IR.guide({
    id: 'sedation', title: 'Moderate sedation and fasting', cat: 'Periprocedural',
    source: 'ASA practice guidelines for moderate procedural sedation (2018) and preoperative fasting (2023)',
    summary: 'Depth definitions, monitoring and fasting times.',
    related: ['asa'],
    sections: [
      { h: 'Continuum of sedation', table: { head: ['Level', 'Responsiveness', 'Airway / ventilation'], rows: [
        ['Minimal (anxiolysis)', 'Normal to verbal command', 'Unaffected'],
        ['Moderate (“conscious”)', 'Purposeful to verbal or light tactile stimulation', 'No intervention needed; adequate ventilation'],
        ['Deep', 'Purposeful after repeated or painful stimulation', 'Intervention may be required'],
        ['General anaesthesia', 'Unarousable', 'Intervention often required']
      ] } },
      { h: 'Fasting (healthy patients, elective)', items: ['Clear liquids 2 h; breast milk 4 h; infant formula and non-human milk 6 h; light meal 6 h; fried/fatty food or meat 8 h.', 'GLP-1 receptor agonists: follow current multisociety guidance (risk-based, consider liquid diet 24 h before); point-of-care gastric ultrasound if uncertain.'] },
      { h: 'Monitoring and reversal', items: [
        'Continuous pulse oximetry, ECG, BP every 5 min, and **capnography** for moderate sedation.',
        'Midazolam 0.5–1 mg IV increments; fentanyl 25–50 µg increments; titrate to effect.',
        'Reversal: naloxone 0.04–0.4 mg IV (repeat); flumazenil 0.2 mg IV (repeat to 1 mg; seizure risk in chronic benzodiazepine use).'
      ] }
    ],
    refs: ['Practice Guidelines for Moderate Procedural Sedation and Analgesia 2018. Anesthesiology 2018;128:437–79.', 'ASA Practice Guideline for Preoperative Fasting. Anesthesiology 2023;138:132–51.']
  });

  IR.guide({
    id: 'radiation', title: 'Radiation safety', cat: 'Periprocedural',
    source: 'NCRP Report 168; SIR/CIRSE patient dose and occupational guidelines; ICRP 118',
    summary: 'Dose thresholds, follow-up and operator protection.',
    related: ['raddose'],
    sections: [
      { h: 'Patient', items: [
        'Substantial radiation dose levels (NCRP 168): Ka,r 5 Gy, PSD 3 Gy, PKA 500 Gy·cm², fluoroscopy time 60 min — document, inform the patient and arrange follow-up.',
        'Sentinel event: PSD >15 Gy to a single field (Joint Commission).',
        'Reduce dose: low-dose fluoroscopy and frame rates, collimation, maximum table height with detector close to patient, avoid magnification, last-image hold and stored fluoro instead of DSA runs, rotate the beam angle.'
      ] },
      { h: 'Operator', items: [
        'Annual occupational limits: effective dose 50 mSv (20 mSv averaged over 5 years per ICRP); lens of the eye 20 mSv/year (ICRP 118).',
        'Stand on the image-receptor side for lateral projections; use ceiling-suspended shields, table skirts, lead glasses and thyroid shields.',
        'Inverse square law: doubling distance cuts dose to a quarter. Keep hands out of the beam.',
        'Pregnant staff: 0.5 mSv/month to the fetus (NCRP); wear a second dosimeter under the apron at waist level.'
      ] }
    ],
    refs: ['NCRP Report No. 168 (2010).', 'Stecker MS et al. J Vasc Interv Radiol 2009;20:S263–73.', 'ICRP Publication 118 (2012).']
  });

  IR.guide({
    id: 'pe', title: 'Pulmonary embolism intervention', cat: 'Venous',
    source: 'ESC/ERS 2019 PE guideline; AHA 2019/2023 statements; PERT consensus',
    summary: 'Risk-stratified reperfusion: systemic lysis, catheter-directed therapy and mechanical thrombectomy.',
    related: ['pesi', 'escpe', 'wellspe'],
    sections: [
      { h: 'By risk class', items: [
        '**High risk** (shock, arrest, sustained SBP <90): systemic thrombolysis (alteplase 100 mg over 2 h, or 0.6 mg/kg over 15 min in arrest). Surgical embolectomy or percutaneous catheter-directed therapy if lysis contraindicated or failed. Consider VA-ECMO.',
        '**Intermediate–high** (RV dysfunction + troponin): anticoagulate and monitor; rescue reperfusion for decompensation. Routine full-dose systemic lysis is not recommended (PEITHO: fewer decompensations but more major/intracranial bleeding).',
        '**Intermediate–low / low**: anticoagulation alone.'
      ] },
      { h: 'Catheter-directed therapy (CDT)', items: [
        'Ultrasound-assisted or standard CDT: alteplase 0.5–1 mg/h per catheter for 6–24 h (OPTALYSE: lower doses and shorter durations effective).',
        'Large-bore aspiration thrombectomy (e.g. FlowTriever, Penumbra) avoids lytics; PEERLESS (vs CDT) favoured large-bore thrombectomy on a hierarchical composite; HI-PEITHO and PEERLESS II are evaluating hard endpoints.',
        'Measure PA pressures before and after; RV/LV ratio improvement is the usual surrogate.',
        'A multidisciplinary PE response team (PERT) is recommended.'
      ] }
    ],
    refs: ['Konstantinides SV et al. Eur Heart J 2020;41:543–603.', 'Meyer G et al. PEITHO. NEJM 2014;370:1402–11.', 'Tapson VF et al. OPTALYSE. JACC Cardiovasc Interv 2018;11:1401–10.']
  });

  IR.guide({
    id: 'dvt', title: 'Deep vein thrombosis and venous obstruction', cat: 'Venous',
    source: 'SIR 2020 position on DVT; ESVS 2021 venous thrombosis guideline; ATTRACT, CAVA',
    summary: 'Who benefits from catheter-directed or mechanical thrombus removal.',
    related: ['wellsdvt', 'villalta', 'ceap'],
    sections: [
      { h: 'Indications for intervention', items: [
        '**Phlegmasia cerulea dolens** or limb-threatening DVT: urgent thrombus removal.',
        'Acute iliofemoral DVT with severe symptoms, low bleeding risk and good life expectancy: consider early thrombus removal (ATTRACT subgroup: improved severity scores; CAVA did not reduce PTS).',
        'Femoropopliteal-only DVT: anticoagulation alone (ATTRACT showed no benefit and more bleeding).',
        'Symptom progression despite anticoagulation.'
      ] },
      { h: 'Venous stenting', items: [
        'Treat underlying iliac vein compression (May–Thurner) after thrombus removal; use dedicated venous stents, land in the IVC, cover the full lesion to healthy vein.',
        'Chronic post-thrombotic obstruction with disabling symptoms (CEAP C3–C6, venous claudication): recanalisation and stenting improve QoL in observational data.',
        'Anticoagulation after stenting usually ≥6–12 months; adjunctive antiplatelet variably used.'
      ] }
    ],
    refs: ['Vedantham S et al. ATTRACT. NEJM 2017;377:2240–52.', 'Notten P et al. CAVA. Lancet Haematol 2020;7:e40–e49.', 'Kakkos SK et al. Eur J Vasc Endovasc Surg 2021;61:9–82.']
  });

  IR.guide({
    id: 'ivcf', title: 'IVC filters', cat: 'Venous',
    source: 'SIR 2020 multisociety consensus (PRESERVE context); ACCP; FDA safety communication 2014',
    summary: 'Indications, retrieval and complications.',
    sections: [
      { h: 'Indications', items: [
        '**Acute proximal DVT or PE with contraindication to anticoagulation** (e.g. active bleeding, recent neurosurgery).',
        'Recurrent VTE despite therapeutic anticoagulation — reasonable after verifying adherence and therapeutic levels.',
        'Not recommended routinely with anticoagulation (PREPIC 2) or as primary prophylaxis in trauma (Ho et al.).'
      ] },
      { h: 'Retrieval', items: [
        'Remove once no longer indicated, ideally within 29–54 days (FDA modelling) — establish a filter registry and follow-up clinic.',
        'Advanced retrieval (forceps, laser sheath, snares) for embedded filters at experienced centres.',
        'Complications: IVC penetration, filter fracture/embolisation, IVC thrombosis, recurrent DVT.'
      ] },
      { h: 'Placement', items: ['Infrarenal, apex at or just below the lowest renal vein. Suprarenal for renal vein/IVC thrombus or pregnancy. Check for duplicated or left-sided IVC and circumaortic renal vein on cavogram.'] }
    ],
    refs: ['Kaufman JA et al. J Vasc Interv Radiol 2020;31:1529–44.', 'Mismetti P et al. PREPIC2. JAMA 2015;313:1627–35.', 'Ho KM et al. NEJM 2019;381:328–37.']
  });

  IR.guide({
    id: 'pad', title: 'Peripheral artery disease and CLTI', cat: 'Arterial · PAD',
    source: '2024 ACC/AHA multisociety PAD guideline; Global Vascular Guidelines on CLTI 2019; BEST-CLI, BASIL-2',
    summary: 'Claudication management and revascularisation strategy for limb threat.',
    related: ['abi', 'rutherford', 'wifi'],
    sections: [
      { h: 'Claudication', items: [
        'Guideline-directed medical therapy: antiplatelet (or rivaroxaban 2.5 mg BID + aspirin for high-risk), high-intensity statin, BP and diabetes control, smoking cessation, supervised exercise (first line).',
        'Revascularise for lifestyle-limiting claudication despite GDMT and exercise, when the anatomy gives durable results. Avoid prophylactic intervention for asymptomatic disease.',
        'Cilostazol improves walking distance (avoid in heart failure).'
      ] },
      { h: 'Chronic limb-threatening ischemia (GVG “PLAN”)', items: [
        '**P**atient risk, **L**imb stage (WIfI), **AN**atomy (GLASS) guide the approach.',
        '**BEST-CLI**: with adequate single-segment great saphenous vein, surgical bypass outperformed endovascular therapy (fewer major adverse limb events/death).',
        '**BASIL-2**: for infrapopliteal disease, best endovascular treatment had better amputation-free survival than vein bypass.',
        'Angiosome-directed revascularisation when possible; wound care, infection control and offloading are essential.',
        'Drug-coated devices are acceptable (FDA 2023 removed the paclitaxel mortality concern).'
      ] },
      { h: 'Acute limb ischemia (Rutherford ALI)', table: { head: ['Class', 'Description', 'Action'], rows: [
        ['I — Viable', 'No sensory loss or weakness; audible arterial Doppler', 'Urgent imaging; CDT or surgery'],
        ['IIa — Marginally threatened', 'Minimal sensory loss (toes), no weakness; inaudible arterial Doppler', 'Prompt revascularisation (CDT or mechanical)'],
        ['IIb — Immediately threatened', 'Sensory loss beyond toes, rest pain, mild–moderate weakness', 'Emergency revascularisation (often surgical or rapid mechanical)'],
        ['III — Irreversible', 'Anaesthetic, paralysed; inaudible arterial and venous Doppler', 'Primary amputation']
      ] } }
    ],
    refs: ['Gornik HL et al. Circulation 2024;149:e1313–e1410.', 'Conte MS et al. J Vasc Surg 2019;69:3S–125S.', 'Farber A et al. BEST-CLI. NEJM 2022;387:2305–16.', 'Bradbury AW et al. BASIL-2. Lancet 2023;401:1798–809.']
  });

  IR.guide({
    id: 'aaa', title: 'Abdominal aortic aneurysm and EVAR', cat: 'Arterial · Aorta',
    source: 'SVS 2018 AAA guideline; ESVS 2024 guideline',
    summary: 'Repair thresholds, surveillance and endoleak management.',
    related: ['endoleak'],
    sections: [
      { h: 'Repair thresholds', items: [
        'Men ≥5.5 cm; women ≥5.0 cm; growth >1 cm/year (or ≥0.5 cm in 6 months); symptomatic or ruptured aneurysm at any size.',
        'Saccular aneurysms: consider repair at a smaller size.',
        'EVAR preferred with suitable anatomy (neck length ≥10–15 mm, angulation <60°, diameter within IFU; adequate access).'
      ] },
      { h: 'Surveillance of untreated AAA (SVS)', table: { head: ['Diameter', 'Interval'], rows: [['2.6–2.9 cm', '10 years'], ['3.0–3.9 cm', '3 years'], ['4.0–4.9 cm', '12 months'], ['5.0–5.4 cm', '6 months']] } },
      { h: 'After EVAR', items: [
        'CTA at 1 month and 12 months; if no endoleak and stable sac, duplex ultrasound annually thereafter.',
        'Type I and III endoleaks: treat promptly. Type II: treat if sac growth ≥5–10 mm (transarterial, translumbar or transcaval embolisation).',
        'Lifelong surveillance: sac enlargement, migration, limb kinking or occlusion.'
      ] }
    ],
    refs: ['Chaikof EL et al. J Vasc Surg 2018;67:2–77.e2.', 'Wanhainen A et al. Eur J Vasc Endovasc Surg 2024;67:192–331.']
  });

  IR.guide({
    id: 'hcc', title: 'HCC locoregional therapy', cat: 'Hepatic · Oncology',
    source: 'BCLC 2022; AASLD 2023 HCC guidance; EASL 2025',
    summary: 'Ablation, TACE and Y-90 by stage, with response assessment.',
    related: ['bclc', 'milan', 'childpugh', 'albi', 'y90', 'recist', 'ecog'],
    sections: [
      { h: 'Treatment by stage', table: { head: ['BCLC', 'Profile', 'First-line'], rows: [
        ['0', 'Single ≤2 cm, PS 0, Child–Pugh A', 'Ablation (resection if not a transplant candidate)'],
        ['A', 'Single any size, or ≤3 nodules ≤3 cm', 'Resection, transplant, ablation (≤3 cm); Y-90 segmentectomy or TACE when others not feasible'],
        ['B', 'Multinodular, PS 0, preserved liver function', 'Transplant (extended criteria), TACE, systemic therapy if diffuse/bilobar'],
        ['C', 'Portal invasion or extrahepatic spread, or PS 1–2', 'Systemic therapy (atezolizumab–bevacizumab; durvalumab–tremelimumab)'],
        ['D', 'PS 3–4 or end-stage liver function', 'Best supportive care']
      ] } },
      { h: 'Ablation', items: [
        'Microwave or RFA for tumours ≤3 cm (≤5 cm with combination TACE + ablation); aim for 5–10 mm ablative margin.',
        'Caution: subcapsular, perivascular (heat sink for RFA), near bile ducts, bowel or diaphragm — hydrodissection or alternative.'
      ] },
      { h: 'TACE', items: [
        'Conventional (Lipiodol + chemo) or drug-eluting beads; comparable survival. Superselective treatment where possible.',
        'Relative contraindications: Child–Pugh B8+, main portal vein thrombosis without hepatopetal collaterals, bilirubin >3 mg/dL, biliary obstruction or bilioenteric anastomosis, tumour >50% of liver.',
        'Post-embolisation syndrome (fever, pain, nausea) is expected; distinguish from abscess.',
        'Repeat “on demand”; TACE refractoriness → systemic therapy. TACE plus systemic therapy (EMERALD-1, LEAP-012) improved PFS.'
      ] },
      { h: 'Y-90 radioembolisation', items: [
        'Radiation segmentectomy (≥190 Gy to perfused volume, LEGACY) for solitary ≤8 cm tumour: high response, can bridge to transplant.',
        'Lobar Y-90 for unilobar disease, including segmental/lobar portal vein invasion; boosts future liver remnant (radiation lobectomy).',
        'Mapping angiography with Tc-99m MAA: lung shunt fraction and extrahepatic deposition; coil or avoid hepatoenteric arteries.',
        'Lung dose limit: 30 Gy single, 50 Gy cumulative.'
      ] },
      { h: 'Response', items: ['mRECIST or LI-RADS treatment response (LR-TR viable / nonviable / equivocal) at 4–6 weeks (TACE) or 1–3 months (Y-90, slower).'] }
    ],
    refs: ['Reig M et al. J Hepatol 2022;76:681–93.', 'Singal AG et al. Hepatology 2023;78:1922–65.', 'Salem R et al. LEGACY. Hepatology 2021;74:2342–52.']
  });

  IR.guide({
    id: 'tips', title: 'TIPS and portal hypertension', cat: 'Hepatic · Portal',
    source: 'Baveno VII consensus 2022; AASLD 2024 risk stratification of portal hypertension; ACR Appropriateness Criteria',
    summary: 'Indications, contraindications, BRTO for gastric varices.',
    related: ['meld', 'meld3', 'childpugh', 'westhaven'],
    sections: [
      { h: 'Indications', items: [
        '**Pre-emptive TIPS** within 72 h (ideally 24 h) of acute variceal bleeding in Child–Pugh C 10–13, or Child–Pugh B >7 with active bleeding at endoscopy despite vasoactive therapy.',
        'Rescue TIPS for refractory variceal bleeding despite endoscopic and medical therapy (balloon tamponade as a bridge).',
        'Refractory or recurrent ascites (improves survival in selected patients); hepatic hydrothorax.',
        'Budd–Chiari syndrome not responding to anticoagulation and angioplasty; portal vein thrombosis recanalisation in selected cases.'
      ] },
      { h: 'Contraindications', items: [
        'Absolute: heart failure (especially right-sided), severe pulmonary hypertension (mPAP >45 mmHg), uncontrolled sepsis, unrelieved biliary obstruction, severe tricuspid regurgitation.',
        'Relative: MELD >18–20 (elective), bilirubin >3–5 mg/dL, recurrent/refractory hepatic encephalopathy, age >70, hepatic tumour in the tract, polycystic liver disease.'
      ] },
      { h: 'Technique', items: [
        'Covered stent grafts (e.g. VIATORR) preferred; target **portosystemic gradient <12 mmHg** (bleeding) — avoid over-dilation (8 mm initial, controlled expansion) to reduce encephalopathy.',
        'Embolise large competing varices/shunts if they persist after TIPS.',
        'Follow-up duplex: baseline 1–4 weeks (after covered stent air clears), then 6–12 monthly.'
      ] },
      { h: 'Gastric varices and BRTO', items: [
        'GOV2/IGV1 bleeding with a gastrorenal shunt: **BRTO** (balloon-occluded retrograde transvenous obliteration), PARTO or CARTO are alternatives to TIPS, especially with encephalopathy or high MELD.',
        'BRTO increases portal pressure: watch for ascites and oesophageal variceal progression; endoscopic surveillance afterwards.'
      ] }
    ],
    refs: ['de Franchis R et al. J Hepatol 2022;76:959–74 (Baveno VII).', 'Kaplan DE et al. Hepatology 2024;79:1180–211 (AASLD).']
  });

  IR.guide({
    id: 'gib', title: 'GI bleeding embolisation', cat: 'GI · Bleeding',
    source: 'ACG 2021 UGIB; ACG 2023 LGIB; ACR Appropriateness Criteria; ESGE',
    summary: 'When to go to angiography, and targets for empiric embolisation.',
    related: ['gbs'],
    sections: [
      { h: 'Upper GI', items: [
        'Endoscopy within 24 h is first line. Transcatheter arterial embolisation (TAE) for failed endoscopic hemostasis, as an alternative to surgery.',
        'Empiric embolisation of the GDA (duodenal ulcer) or left gastric artery (gastric ulcer) is reasonable when the culprit is identified endoscopically but angiography is negative; clip marking helps.',
        'Embolise both sides of the bleeding point (front and back door) in the GDA to prevent backfilling from the pancreaticoduodenal arcades.'
      ] },
      { h: 'Lower GI', items: [
        'Haemodynamically unstable or ongoing hematochezia: CTA first to localise (detects ≥0.3–0.5 mL/min); then catheter angiography and superselective embolisation within the hour.',
        'Superselective (vasa recta) microcoil or particle embolisation; ischemia risk ~1–5% (higher in colon than small bowel without superselection).',
        'Negative angiography: provocative angiography in selected cases with multidisciplinary planning.'
      ] }
    ],
    refs: ['Laine L et al. Am J Gastroenterol 2021;116:899–917.', 'Sengupta N et al. Am J Gastroenterol 2023;118:208–31.']
  });

  IR.guide({
    id: 'trauma', title: 'Trauma embolisation', cat: 'Trauma',
    source: 'WSES 2017/2020 splenic, liver and kidney trauma guidelines; EAST; ACR Appropriateness Criteria',
    summary: 'Non-operative management with angioembolisation for solid organ and pelvic injury.',
    related: ['aastspleen', 'aastliver', 'aastkidney'],
    sections: [
      { h: 'Spleen and liver', items: [
        'Haemodynamically stable or responders: non-operative management (NOM) with angioembolisation for contrast extravasation (blush), pseudoaneurysm or AV fistula, regardless of grade.',
        'Splenic: consider prophylactic angioembolisation in AAST IV–V without vascular injury (variable practice). Proximal (splenic artery main trunk) vs distal (selective) embolisation have similar success; proximal lowers perfusion pressure and preserves the spleen via collaterals (short gastrics, gastroepiploics).',
        'Unstable non-responders: operating room (or hybrid room / REBOA in selected centres).'
      ] },
      { h: 'Pelvis', items: [
        'Pelvic fracture with arterial extravasation on CT, or ongoing haemorrhage after pelvic binder and resuscitation: angioembolisation (gelfoam ± coils), bilateral internal iliac empiric if unstable and no clear source.',
        'Preperitoneal packing for refractory instability, especially venous bleeding.'
      ] },
      { h: 'Kidney', items: ['Angioembolisation for active bleeding or pseudoaneurysm in stable patients; ureteric stent for persistent urinoma.'] }
    ],
    refs: ['Coccolini F et al. World J Emerg Surg 2017;12:40 (spleen).', 'Coccolini F et al. World J Emerg Surg 2020;15:24 (liver).', 'Coccolini F et al. World J Emerg Surg 2017;12:5 (pelvis).']
  });

  IR.guide({
    id: 'hemoptysis', title: 'Hemoptysis and bronchial artery embolisation', cat: 'Thoracic',
    source: 'ACR Appropriateness Criteria; BTS and CIRSE standards of practice',
    summary: 'CTA first; embolise bronchial and nonbronchial systemic culprits.',
    sections: [
      { h: 'Approach', items: [
        'Massive or recurrent hemoptysis: secure airway (lateral decubitus with bleeding side down; selective intubation), CTA chest (with aortic phase) to map bronchial and nonbronchial systemic arteries.',
        'BAE with particles ≥300–500 µm (avoid smaller particles and liquid in shared spinal territories); coils proximal only as adjunct.',
        'Always search for **nonbronchial systemic collaterals**: intercostal, internal mammary, inferior phrenic, thyrocervical, lateral thoracic, costocervical.',
        'Pulmonary artery pseudoaneurysm (Rasmussen) needs pulmonary arterial embolisation.',
        'Immediate success ~85–95%; rebleeding 10–30% (higher with aspergilloma, TB).'
      ] },
      { note: '**Spinal cord ischemia risk.** Identify the anterior spinal artery arising from an intercostobronchial trunk (hairpin loop of Adamkiewicz) before embolising.', tone: 'bad' }
    ],
    refs: ['Panda A et al. Diagn Interv Radiol 2017;23:307–17.', 'ACR Appropriateness Criteria: Hemoptysis (2019).']
  });

  IR.guide({
    id: 'ufe', title: 'Uterine fibroid embolisation', cat: 'GU · Women’s health',
    source: 'SIR, ACOG and CIRSE standards; FEMME, REST, EMMY trials',
    summary: 'Patient selection, imaging and technique.',
    related: ['figo', 'volume'],
    sections: [
      { h: 'Selection', items: [
        'Symptomatic fibroids (bleeding, bulk) in patients who want uterine preservation or avoid surgery. ACOG supports UFE as a safe option, including for patients considering future fertility after counselling.',
        'Pre-procedure contrast MRI: fibroid number, size, FIGO type, enhancement; exclude adenomyosis (also treatable) and suspicious features (leiomyosarcoma).',
        'Contraindications: pregnancy, active infection, suspected malignancy.'
      ] },
      { h: 'Technique and outcomes', items: [
        'Bilateral uterine artery embolisation with calibrated microspheres (500–900 µm) to near-stasis; spare the ovarian anastomoses.',
        'Look for ovarian artery supply if residual perfusion; utero-ovarian anastomoses increase ovarian failure risk (age >45).',
        'Symptom improvement 80–90%; FEMME showed myomectomy slightly better QoL; reintervention ~15–20% at 5 years.',
        'Post-embolisation syndrome is expected; fibroid expulsion with submucosal types.'
      ] }
    ],
    refs: ['Daniels J et al. FEMME. NEJM 2020;383:440–51.', 'Dariushnia SR et al. J Vasc Interv Radiol 2014;25:1737–47 (SIR quality improvement guideline).']
  });

  IR.guide({
    id: 'pae', title: 'Prostate artery embolisation', cat: 'GU · Prostate',
    source: 'AUA BPH guideline (2023 amendment); SIR, CIRSE and NICE guidance',
    summary: 'PAE for BPH-related lower urinary tract symptoms.',
    related: ['ipss', 'volume'],
    sections: [
      { h: 'Selection', items: [
        'Moderate–severe LUTS (IPSS ≥8–12, QoL ≥3) refractory to medical therapy, typically prostate volume ≥40 mL; also urinary retention and hematuria of prostatic origin.',
        'AUA: PAE may be offered with counselling that improvement is less than surgical options; good for large glands, anticoagulated or high-surgical-risk patients, and those prioritising ejaculatory function.',
        'Pre-procedure CTA mapping of prostatic arteries (de Assis types) and atherosclerosis.'
      ] },
      { h: 'Technique', items: [
        'Bilateral selective embolisation with 100–300 µm or 300–500 µm particles; PErFecTED technique (proximal then distal injection).',
        'Protect against non-target embolisation: rectal (middle rectal), bladder (vesical), penile (accessory pudendal) — coil protective branches if needed.',
        'Cone-beam CT confirms prostatic parenchymal enhancement.'
      ] }
    ],
    refs: ['Sandhu JS et al. J Urol 2024 (AUA BPH guideline amendment).', 'Carnevale FC et al. J Vasc Interv Radiol 2014 (PErFecTED technique).']
  });

  IR.guide({
    id: 'pelvicvenous', title: 'Varicocele and pelvic venous disorders', cat: 'Venous',
    source: 'AUA/ASRM 2020 male infertility; SVF/AVF pelvic venous disorder consensus (SVP classification)',
    summary: 'Gonadal vein embolisation indications.',
    sections: [
      { h: 'Varicocele', items: [
        'Treat clinical (palpable) varicocele in infertile men with abnormal semen parameters, or with pain or testicular atrophy (adolescents).',
        'Percutaneous embolisation (coils ± sclerosant) of the internal spermatic vein; similar efficacy to microsurgical ligation with faster recovery.',
        'Left gonadal vein drains into the left renal vein; right into the IVC — search for collaterals and duplications.'
      ] },
      { h: 'Pelvic venous disorders', items: [
        'Chronic pelvic pain, vulvar or atypical leg varices with gonadal/internal iliac reflux: ovarian vein and internal iliac tributary embolisation in symptomatic patients.',
        'Exclude and treat proximal obstruction first (left renal vein compression — nutcracker; iliac vein compression — May–Thurner).',
        'SVP classification (Symptoms–Varices–Pathophysiology) is recommended for reporting.'
      ] }
    ],
    refs: ['Schlegel PN et al. J Urol 2021;205:36–43 (AUA/ASRM).', 'Meissner MH et al. J Vasc Surg Venous Lymphat Disord 2021;9:568–84 (SVP).']
  });

  IR.guide({
    id: 'dialysis', title: 'Dialysis access interventions', cat: 'Venous',
    source: 'KDOQI vascular access guideline 2019 update; SIR reporting standards',
    summary: 'Patient-centred access planning; treating dysfunctional AVF and AVG.',
    sections: [
      { h: 'Principles (KDOQI 2019)', items: [
        'ESKD Life-Plan: individualised access choice; “fistula first” is no longer absolute — AVG or catheter may be appropriate.',
        'Preserve veins in CKD patients: avoid PICCs and forearm venepuncture in the non-dominant arm; prefer tunnelled small-bore central catheters (via internal jugular) when needed.'
      ] },
      { h: 'Intervention', items: [
        'Treat clinically significant stenosis (≥50% with clinical or physiological abnormality: low flow, high venous pressure, prolonged bleeding, arm swelling, failure to mature). Do not treat stenosis based on surveillance imaging alone.',
        'Angioplasty first line; high-pressure or drug-coated balloons for AVF stenosis (IN.PACT AV Access: improved patency); stent grafts for AVG venous anastomotic stenosis, recoil or rupture.',
        'Thrombosed access: percutaneous mechanical or pharmacomechanical thrombectomy, treating the underlying stenosis.',
        'Central vein stenosis: treat only when symptomatic; stent grafts may improve patency.'
      ] }
    ],
    refs: ['Lok CE et al. Am J Kidney Dis 2020;75(4 Suppl 2):S1–S164.', 'Lookstein RA et al. NEJM 2020;383:733–42 (IN.PACT AV Access).']
  });

  IR.guide({
    id: 'venousaccess', title: 'Central venous access and ports', cat: 'Venous',
    source: 'SIR, ASA and INS standards; KDOQI; MAGIC appropriateness criteria',
    summary: 'Device choice and tip position.',
    sections: [
      { h: 'Key points', items: [
        'Right internal jugular vein is preferred (straightest course, lowest stenosis and thrombosis risk). Real-time ultrasound guidance for all punctures.',
        'Tip at the **cavoatrial junction** (≈2 vertebral bodies below the carina on chest radiograph); for haemodialysis catheters, the tip in the right atrium is acceptable.',
        'MAGIC: avoid PICCs for infusions <5 days or in CKD stage 3b+; prefer tunnelled catheters for >14 days of non-peripherally compatible infusions.',
        'Ports for intermittent long-term therapy (chemotherapy); chest or arm placement.',
        'Catheter-related thrombosis: anticoagulate ≥3 months; remove only if no longer needed, infected or non-functioning.'
      ] }
    ],
    refs: ['Chopra V et al. Ann Intern Med 2015;163:S1–S40 (MAGIC).', 'Gorski LA et al. J Infus Nurs 2021;44:S1–S224 (INS standards).']
  });
})(window.IR);
