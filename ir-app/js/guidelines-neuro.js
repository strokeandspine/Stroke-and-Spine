/* Neurointerventional guideline summaries. Each is a condensed reading aid; always check the current full guideline. */
(function (IR) {
  IR.guide({
    id: 'evt', title: 'Endovascular thrombectomy selection', cat: 'Neuro · Stroke',
    source: 'AHA/ASA acute ischemic stroke guideline; ESO-ESMINT thrombectomy guidelines; pivotal RCTs through 2025',
    summary: 'Who gets mechanical thrombectomy, by occlusion site, time window and core size.',
    related: ['nihss', 'aspects', 'pcaspects', 'mtici', 'mpcta', 'mrs'],
    sections: [
      { h: 'Anterior circulation LVO (ICA or M1), 0–6 h', items: [
        '**Recommended** (Class I, LOE A): pre-stroke mRS 0–1, causative ICA or M1 occlusion, age ≥18, NIHSS ≥6, ASPECTS ≥6, groin puncture within 6 h of last known well.',
        'Do not delay EVT to observe a response to IV thrombolysis; give IVT to eligible patients in parallel.',
        'Pre-stroke disability (mRS 2–4) is not an absolute exclusion; benefit is plausible and decisions are individualised.'
      ] },
      { h: 'Late window, 6–24 h', items: [
        '**6–16 h**: DEFUSE 3 criteria — core <70 mL, mismatch ratio ≥1.8, mismatch volume ≥15 mL on CTP/MRI.',
        '**6–24 h**: DAWN clinical–core mismatch — age ≥80 with NIHSS ≥10 and core <21 mL; age <80 with NIHSS ≥10 and core <31 mL, or NIHSS ≥20 and core <51 mL.',
        'Non-contrast CT with ASPECTS ≥6 is acceptable for selection in the late window in many centres (MR CLEAN-LATE, observational data); perfusion imaging is not mandatory when it would delay treatment.'
      ] },
      { h: 'Large ischemic core', items: [
        '**ASPECTS 3–5** (or core ≥50 mL) within 24 h: EVT improves functional outcome (SELECT2, ANGEL-ASPECT, RESCUE-Japan LIMIT, TENSION, TESLA). Most trial patients were <80 years with NIHSS ≥6 and little mass effect.',
        '**ASPECTS 0–2**: LASTE showed benefit including very low ASPECTS in selected patients ≤80; decide case by case.',
        'Expect higher rates of symptomatic ICH than in small-core cohorts; mortality was not increased.'
      ] },
      { h: 'Basilar artery occlusion', items: [
        'EVT within 12 h (ATTENTION) and 6–24 h (BAOCHE) improves outcomes for NIHSS ≥10 (ATTENTION ≥10, BAOCHE ≥6 with trial adjustments) and pc-ASPECTS ≥6.',
        'Benefit is less certain for NIHSS <10; consider individually (trials ongoing).'
      ] },
      { h: 'Medium and distal vessel occlusion (MeVO)', items: [
        '**ESCAPE-MeVO and DISTAL (2025)**: no benefit of routine EVT over best medical care for M2 (non-dominant/codominant), M3, A1–A3 and P1–P3 occlusions.',
        'Proximal dominant M2 occlusions behave like M1 and are generally treated; individualise other MeVO cases (e.g. disabling deficit, IVT ineligible).'
      ] },
      { h: 'Technique and endpoints', items: [
        'Target mTICI 2b–3 (eTICI ≥2b50); aim for 2c/3 — first-pass complete reperfusion predicts better outcomes.',
        'Stent retriever, contact aspiration or combination: equivalent primary outcomes in trials (ASTER, COMPASS); choose per anatomy and operator experience.',
        'Conscious sedation or general anaesthesia are both acceptable; avoid hypotension (SBP <140) and delays.',
        'Tandem lesions: acute cervical stenting is reasonable; weigh antiplatelet loading against hemorrhage risk (TITAN, EASI-TOC data).',
        'Underlying ICAD: consider rescue angioplasty/stenting or GP IIb/IIIa inhibitors for reocclusion (individualised; ANGEL-REBOOT neutral).'
      ] },
      { h: 'Workflow targets', items: [
        'Door-to-imaging ≤20 min; door-to-needle ≤60 min (aim ≤45); door-to-groin ≤90 min (transfers ≤60 min door-in-door-out).',
        'CTA head and neck at the same session as non-contrast CT for suspected LVO; do not wait for creatinine.'
      ] }
    ],
    refs: ['Powers WJ et al. Stroke 2019;50:e344–e418 (AHA/ASA; update in progress — check the latest edition).', 'Turc G et al. J Neurointerv Surg 2023 (ESO-ESMINT).', 'Nogueira RG et al. DAWN. NEJM 2018;378:11–21.', 'Albers GW et al. DEFUSE 3. NEJM 2018;378:708–18.', 'Goyal M et al. ESCAPE-MeVO. NEJM 2025.', 'Psychogios M et al. DISTAL. NEJM 2025.']
  });

  IR.guide({
    id: 'ivt', title: 'IV thrombolysis and peri-EVT care', cat: 'Neuro · Stroke',
    source: 'AHA/ASA acute ischemic stroke guideline; ESO guidelines; tenecteplase RCTs',
    summary: 'Dosing, blood pressure targets and antithrombotics around thrombectomy.',
    related: ['nihss', 'heidelberg'],
    sections: [
      { h: 'Thrombolytic dosing', table: { head: ['Agent', 'Dose', 'Notes'], rows: [
        ['Alteplase', '0.9 mg/kg (max 90 mg); 10% bolus over 1 min, rest over 60 min', 'Within 4.5 h of last known well'],
        ['Tenecteplase', '0.25 mg/kg single bolus (max 25 mg)', 'Non-inferior to alteplase (AcT, ORIGINAL, ATTEST-2); preferred in many EVT pathways (EXTEND-IA TNK)']
      ] } },
      { h: 'Extended windows for IVT', items: [
        'Wake-up / unknown onset: MRI DWI–FLAIR mismatch (WAKE-UP) or perfusion mismatch up to 9 h (EXTEND).',
        'Tenecteplase 4.5–24 h with perfusion mismatch: TIMELESS (with most patients getting EVT) neutral; TRACE-III positive in patients without EVT access.'
      ] },
      { h: 'Blood pressure', items: [
        'Before IVT: lower to <185/110 mmHg. After IVT: keep <180/105 for 24 h.',
        'After successful EVT: **avoid intensive SBP lowering to <140 mmHg** — harmful or no benefit in ENCHANTED2/MT, OPTIMAL-BP and BEST-II. Keep ≤180/105.',
        'Avoid hypotension during the procedure, particularly under general anaesthesia.'
      ] },
      { h: 'Antithrombotics and imaging', items: [
        'No antiplatelets or anticoagulants for 24 h after IVT, unless needed for an emergent stent (individualise).',
        'Follow-up CT or MRI at 24 h (earlier with any deterioration) before starting antithrombotics.',
        'Intraprocedural IV heparin or aspirin during EVT increased sICH (MR CLEAN-MED) — avoid routine use.'
      ] },
      { h: 'sICH after IVT', items: [
        'Stop the infusion; urgent CT; send CBC, PT/INR, aPTT, fibrinogen.',
        'Cryoprecipitate 10 units (target fibrinogen ≥150 mg/dL); tranexamic acid 1 g IV over 10 min (or aminocaproic acid) as alternative.',
        'Neurosurgery and haematology consultation.'
      ] }
    ],
    refs: ['Powers WJ et al. Stroke 2019;50:e344–e418.', 'Menon BK et al. AcT. Lancet 2022;400:161–9.', 'Yang P et al. ENCHANTED2/MT. Lancet 2022.', 'Mazighi M et al. BP-TARGET. Lancet Neurol 2021;20:265–74.']
  });

  IR.guide({
    id: 'sah', title: 'Aneurysmal subarachnoid hemorrhage', cat: 'Neuro · Hemorrhage',
    source: 'AHA/ASA guideline for aneurysmal SAH, 2023',
    summary: 'Securing the aneurysm, vasospasm prevention and DCI management.',
    related: ['hunthess', 'wfns', 'mfisher', 'lindegaard', 'gcs', 'raymond'],
    sections: [
      { h: 'Diagnosis', items: [
        'Non-contrast CT within 6 h of headache onset is highly sensitive; LP if negative beyond 6 h with high suspicion.',
        'CTA to identify the aneurysm; DSA with 3D rotational angiography if CTA is negative or for treatment planning.'
      ] },
      { h: 'Securing the aneurysm', items: [
        'Treat as early as feasible, ideally within 24 h, to reduce rebleeding.',
        'When equally suitable for both, **endovascular coiling is preferred** over clipping (ISAT, BRAT).',
        'Clipping is reasonable for large intraparenchymal hematoma, MCA aneurysms with wide necks or branch incorporation.',
        'Complete obliteration is the goal; follow up incompletely treated aneurysms.',
        'Before securing: BP control to reduce rebleeding is reasonable (commonly SBP <160); short-course tranexamic acid does not improve outcomes (ULTRA).'
      ] },
      { h: 'Delayed cerebral ischemia (DCI)', items: [
        '**Nimodipine 60 mg orally every 4 h for 21 days** (reduce to 30 mg q2h if hypotension).',
        'Maintain euvolaemia; prophylactic hypervolaemia or triple-H therapy is not recommended.',
        'Monitor with TCD and/or CTA/CTP; serial neurological exams.',
        'For symptomatic vasospasm: induced hypertension is reasonable; intra-arterial vasodilators (verapamil, nicardipine, milrinone) and/or balloon angioplasty for refractory or focal spasm.',
        'Statins, magnesium infusion and clazosentan are not recommended for routine use to improve outcome.'
      ] },
      { h: 'Hydrocephalus and seizures', items: [
        'Acute symptomatic hydrocephalus: EVD or lumbar drainage; lumbar drain after securing may reduce DCI (EARLYDRAIN).',
        'Routine prophylactic antiseizure drugs are not recommended beyond a short course in selected patients.'
      ] }
    ],
    refs: ['Hoh BL et al. Stroke 2023;54:e314–e370.', 'Molyneux A et al. ISAT. Lancet 2002;360:1267–74.']
  });

  IR.guide({
    id: 'uia', title: 'Unruptured intracranial aneurysms', cat: 'Neuro · Aneurysm',
    source: 'AHA/ASA 2015 guideline; ESO 2022 guideline; PHASES/ELAPSS/UIATS tools',
    summary: 'When to treat, how to follow and which device to consider.',
    related: ['phases', 'raymond', 'okm'],
    sections: [
      { h: 'Factors favouring treatment', items: [
        'Size ≥7 mm, growth on serial imaging, irregular shape or daughter sac, posterior circulation or Pcom location, symptomatic aneurysm (cranial nerve palsy, mass effect).',
        'Prior SAH from another aneurysm, family history (≥2 first-degree relatives), younger age and long life expectancy, patient anxiety.',
        'Smoking and hypertension increase rupture and growth risk: stop smoking and treat BP regardless of treatment choice.'
      ] },
      { h: 'Surveillance', items: [
        'Untreated aneurysms: first follow-up imaging (MRA or CTA) at 6–12 months, then every 1–2 years if stable; extend intervals after years of stability.',
        'Growth is a strong predictor of rupture — offer treatment.'
      ] },
      { h: 'Endovascular options', items: [
        'Coiling (± balloon or stent assistance) for suitable necks; dome-to-neck ratio <2 or neck ≥4 mm usually needs adjunctive devices.',
        'Flow diverters for large, wide-neck, fusiform or blister aneurysms of the ICA and increasingly beyond; require dual antiplatelet therapy (check P2Y12 response).',
        'Intrasaccular devices (e.g. WEB) for wide-neck bifurcation aneurysms without DAPT.',
        'Follow-up: DSA or MRA at 6–12 months; Raymond–Roy (coils) or OKM (flow diverters) for reporting.'
      ] }
    ],
    refs: ['Thompson BG et al. Stroke 2015;46:2368–400.', 'Etminan N et al. Eur Stroke J 2022;7:LXXXI–CXL.', 'Etminan N et al. UIATS. Neurology 2015;85:881–9.']
  });

  IR.guide({
    id: 'ich', title: 'Spontaneous intracerebral hemorrhage', cat: 'Neuro · Hemorrhage',
    source: 'AHA/ASA guideline for spontaneous ICH, 2022',
    summary: 'BP targets, anticoagulant reversal and when to look for a vascular cause.',
    related: ['ichscore', 'abc2', 'gcs'],
    sections: [
      { h: 'Blood pressure', items: [
        'For SBP 150–220 mmHg and mild–moderate ICH: target **SBP 140 mmHg** (130–150) started within 2 h and reached within 1 h; avoid dropping below 130.',
        'Smooth, sustained control; avoid large variability.'
      ] },
      { h: 'Reversal', table: { head: ['Agent', 'Reversal'], rows: [
        ['Warfarin (INR ≥1.3)', '4-factor PCC (preferred over FFP) + IV vitamin K 10 mg'],
        ['Dabigatran', 'Idarucizumab 5 g IV; PCC if unavailable'],
        ['Factor Xa inhibitors', 'Andexanet alfa or 4F-PCC 50 U/kg (ANNEXA-I: better hemostasis, more thrombotic events)'],
        ['Heparin', 'Protamine 1 mg per 100 U given in previous 2–3 h'],
        ['Antiplatelets', 'Platelet transfusion not beneficial (PATCH) unless neurosurgery planned']
      ] } },
      { h: 'Vascular imaging (look for a cause)', items: [
        'CTA ± CTV early for lobar ICH, age <70, IVH, no hypertension history, or suspected venous thrombosis.',
        'DSA is reasonable for lobar ICH in age <70, deep or posterior fossa ICH in age <45, or deep ICH age 45–70 without hypertension, when CTA/MRA is non-diagnostic.',
        'CTA spot sign predicts hematoma expansion.'
      ] },
      { h: 'Surgery', items: [
        'Minimally invasive evacuation may be considered for supratentorial ICH >20–30 mL (MISTIE III, ENRICH for lobar).',
        'Cerebellar ICH with deterioration, brainstem compression or hydrocephalus: surgical evacuation ± EVD.'
      ] }
    ],
    refs: ['Greenberg SM et al. Stroke 2022;53:e282–e361.', 'Connolly SJ et al. ANNEXA-I. NEJM 2024.', 'Pradilla G et al. ENRICH. NEJM 2024.']
  });

  IR.guide({
    id: 'carotid', title: 'Carotid stenosis revascularisation', cat: 'Neuro · Carotid',
    source: 'SVS 2021; ESVS 2023; AHA/ASA 2021 secondary prevention; CREST-2 (2025)',
    summary: 'CEA vs CAS by symptom status, timing and anatomy.',
    related: ['nascet', 'carotidus'],
    sections: [
      { h: 'Symptomatic (TIA or non-disabling stroke within 6 months)', items: [
        '**70–99% (NASCET)**: revascularise; **50–69%**: revascularise in selected patients (men, recent hemispheric events, low procedural risk).',
        'Ideally **within 14 days** of the event; benefit falls rapidly with delay.',
        'CEA preferred over CAS, especially age >70 (higher periprocedural stroke with stenting). CAS reasonable for hostile neck, high surgical risk, restenosis or radiation-induced stenosis.',
        'TCAR (transcarotid artery revascularisation with flow reversal) is an alternative for high-risk patients.',
        'Procedural stroke/death benchmark: <6% symptomatic.'
      ] },
      { h: 'Asymptomatic', items: [
        '**CREST-2 (2025)**: in 60–99% asymptomatic stenosis, CAS plus intensive medical management reduced 4-year stroke versus intensive medical management alone; CEA plus intensive management did not reach significance.',
        'Revascularisation reasonable for 60/70–99% with life expectancy >5 years and procedural stroke/death risk <3%, particularly with high-risk features (silent infarcts, plaque progression, intraplaque hemorrhage, impaired cerebrovascular reserve).',
        'All patients: high-intensity statin, antiplatelet, BP and diabetes control, smoking cessation.'
      ] },
      { h: 'Peri-CAS medication', items: [
        'Dual antiplatelet therapy (aspirin + clopidogrel) ≥3 days before and for at least 1 month after; lifelong single antiplatelet.',
        'Embolic protection device (distal filter or proximal flow reversal) recommended.'
      ] }
    ],
    refs: ['AbuRahma AF et al. J Vasc Surg 2022;75:4S–22S (SVS).', 'Naylor R et al. Eur J Vasc Endovasc Surg 2023;65:7–111 (ESVS).', 'Brott TG et al. CREST-2. NEJM 2025.']
  });

  IR.guide({
    id: 'icad', title: 'Intracranial atherosclerotic stenosis', cat: 'Neuro · Stroke',
    source: 'AHA/ASA 2021 secondary prevention guideline; SAMMPRIS, VISSIT, CASSISS',
    summary: 'Medical therapy first; stenting only in selected refractory cases.',
    sections: [
      { h: 'Recommendations', items: [
        'Stroke or TIA due to 70–99% intracranial stenosis: **aspirin + clopidogrel for 90 days**, then single antiplatelet; high-intensity statin (LDL <70 mg/dL); SBP <140; lifestyle intervention.',
        'Stenting is **not recommended** as first-line treatment (SAMMPRIS, VISSIT: higher early stroke and death).',
        'Angioplasty/stenting may be considered for recurrent events despite optimal medical therapy, by experienced operators (CASSISS neutral; WEAVE on-label safety data).',
        'Acute LVO with underlying ICAD: rescue angioplasty/stenting may be needed to maintain patency.'
      ] }
    ],
    refs: ['Kleindorfer DO et al. Stroke 2021;52:e364–e467.', 'Chimowitz MI et al. SAMMPRIS. NEJM 2011;365:993–1003.', 'Gao P et al. CASSISS. JAMA 2022.']
  });

  IR.guide({
    id: 'cvt', title: 'Cerebral venous thrombosis', cat: 'Neuro · Venous',
    source: 'AHA scientific statement 2024; ESO guideline 2017',
    summary: 'Anticoagulate first; endovascular therapy for deterioration.',
    sections: [
      { h: 'Management', items: [
        'Anticoagulate with LMWH or UFH **even with hemorrhagic venous infarction**.',
        'Then oral anticoagulation for 3–12 months; DOACs (dabigatran — RE-SPECT CVT; observational apixaban/rivaroxaban data) are reasonable alternatives to warfarin.',
        'Endovascular thrombectomy/thrombolysis did not improve outcome in TO-ACT; consider for deterioration despite anticoagulation, at experienced centres.',
        'Decompressive craniectomy for large lesions with impending herniation.',
        'Search for causes: prothrombotic states, oral contraceptives, pregnancy, infection, malignancy, recent vaccination (VITT).'
      ] }
    ],
    refs: ['Saposnik G et al. Stroke 2024;55:e77–e90.', 'Coutinho JM et al. TO-ACT. JAMA Neurol 2020;77:966–73.']
  });

  IR.guide({
    id: 'avm', title: 'Brain AVM and dural AV fistula', cat: 'Neuro · Malformations',
    source: 'AHA scientific statement 2017; ARUBA; society consensus',
    summary: 'Ruptured lesions are treated; unruptured AVM treatment is individualised.',
    related: ['spetzler', 'cognard', 'borden', 'barrow'],
    sections: [
      { h: 'Brain AVM', items: [
        'Annual hemorrhage risk ~2–4% unruptured; higher after prior rupture, deep location, exclusively deep drainage and associated aneurysms.',
        'ARUBA: for unruptured AVMs, medical management was superior to intervention at short-to-medium follow-up; criticised for heterogeneous treatment and short follow-up. Low-grade (SM I–II) lesions may still benefit from surgery.',
        'Embolisation is mostly adjunctive (pre-surgery or pre-radiosurgery) or targeted (intranidal and flow-related aneurysms); curative embolisation in selected small lesions.',
        'Radiosurgery for small (<3 cm) deep or eloquent lesions; obliteration takes 2–3 years.'
      ] },
      { h: 'Dural AV fistula', items: [
        'Cortical venous reflux (Borden II–III, Cognard IIb–V) — annual hemorrhage or deficit risk up to ~15% when symptomatic: treat.',
        'Benign types (Borden I, Cognard I/IIa): treat for intolerable symptoms (bruit, orbital signs); follow for change in drainage.',
        'Transarterial embolisation with liquid embolics (Onyx, PHIL, Squid) or transvenous coiling; aim for occlusion of the fistulous point and the proximal draining vein.',
        'Beware dangerous ECA–ICA/vertebral anastomoses and cranial nerve vasa nervorum (see Anatomy).'
      ] }
    ],
    refs: ['Derdeyn CP et al. Stroke 2017;48:e200–e224.', 'Mohr JP et al. ARUBA. Lancet 2014;383:614–21.']
  });

  IR.guide({
    id: 'mma', title: 'Middle meningeal artery embolisation', cat: 'Neuro · Hemorrhage',
    source: 'EMBOLISE, MAGIC-MT and STEM trials (2024–2025)',
    summary: 'Adjunct to reduce chronic subdural hematoma recurrence.',
    sections: [
      { h: 'Evidence', items: [
        '**EMBOLISE** (Onyx; adjunct to surgery): recurrence or progression needing repeat surgery 4.1% vs 11.3%.',
        '**STEM** (Squid; with or without surgery): composite treatment failure 15.2% vs 39.2%.',
        '**MAGIC-MT** (particles or liquid; China): symptomatic recurrence or progression 6.7% vs 12.3%.',
        'Reasonable as an adjunct to surgery, or as standalone treatment in selected patients with symptomatic or recurrent cSDH.'
      ] },
      { h: 'Technical points', items: [
        'Embolise frontal and parietal branches; penetrate distal branches and the membrane.',
        'Check for dangerous anastomoses: MMA–ophthalmic (recurrent meningeal / meningo-lacrimal artery) and the petrous branch supplying the facial nerve.',
        'Hold or adjust antithrombotics per indication; follow-up CT at 1–3 months.'
      ] }
    ],
    refs: ['Davies JM et al. EMBOLISE. NEJM 2024.', 'Fiorella D et al. STEM. NEJM 2024.', 'Liu J et al. MAGIC-MT. NEJM 2024.']
  });

  IR.guide({
    id: 'vertaug', title: 'Vertebral augmentation', cat: 'Spine',
    source: 'Multisociety position statements (SIR, ASNR, ACR, SNIS, ASSR, AANS/CNS); VERTOS IV, VAPOUR, EVOLVE',
    summary: 'Vertebroplasty or kyphoplasty for painful compression fractures.',
    related: ['genant', 'sins'],
    sections: [
      { h: 'Indications', items: [
        'Painful osteoporotic VCF with marrow oedema on MRI (STIR) or uptake on bone scan, with pain refractory to or intolerable with medical management, or acute fracture with severe pain needing hospitalisation.',
        'Painful pathological fractures (myeloma, metastases), in combination with radiotherapy and systemic therapy; consider radiofrequency ablation for posterior wall involvement.',
        'Earlier treatment (within 6 weeks) is associated with better pain outcomes in VAPOUR and observational data.'
      ] },
      { h: 'Contraindications', items: [
        'Asymptomatic or healed fracture; local or systemic infection; uncorrectable coagulopathy.',
        'Retropulsion with myelopathy or cord compression (surgical evaluation). Posterior wall defect is a relative contraindication — use high-viscosity cement and careful fluoroscopy.'
      ] },
      { h: 'Evidence notes', items: [
        'Sham-controlled trials (INVEST, Buchbinder 2009; VERTOS IV) showed no difference vs sham in less selected populations; VAPOUR (acute, hospitalised) and data from registries show benefit.',
        'Cement leakage is usually asymptomatic; pulmonary cement embolism is rare.',
        'Start osteoporosis treatment and refer to a fracture liaison service.'
      ] }
    ],
    refs: ['Hirsch JA et al. J Neurointerv Surg 2014;6:7–15.', 'Clark W et al. VAPOUR. Lancet 2016;388:1408–16.', 'Firanescu CE et al. VERTOS IV. BMJ 2018;361:k1551.']
  });

  IR.guide({
    id: 'iih', title: 'Venous sinus stenting for IIH', cat: 'Neuro · Venous',
    source: 'SNIS standards and position statements; observational meta-analyses',
    summary: 'For refractory idiopathic intracranial hypertension with a transverse sinus stenosis gradient.',
    sections: [
      { h: 'Selection', items: [
        'Confirmed IIH (modified Dandy criteria) refractory to or intolerant of acetazolamide and weight loss, with vision threat or disabling headache.',
        'Transverse–sigmoid stenosis with a trans-stenotic pressure gradient (commonly ≥8 mmHg) on venography and manometry.',
        'Papilloedema improvement in ~85–90% in pooled series; severe complications ~2%. Requires DAPT for 3–6 months.',
        'Randomised data (e.g. SIGHT, IIH Intervene) are in progress — discuss alternatives (optic nerve sheath fenestration, CSF shunting).'
      ] }
    ],
    refs: ['Nicholson P et al. J Neurointerv Surg 2019 (systematic review and meta-analysis).']
  });
})(window.IR);
