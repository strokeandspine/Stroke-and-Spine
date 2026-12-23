/* Vascular procedure deep dives: PE catheter-directed therapy, IVC filters, iliofemoral DVT, lower-limb revascularisation,
   EVAR/TEVAR, varicocele embolisation, dialysis access intervention and central venous access.
   Condensed from society standards and trials; verify against current documents and local protocols. */
(function (IR) {

  /* ======================= Catheter-directed therapy for PE ======================= */
  IR.proc({
    id: 'pecdt', title: 'Catheter-directed therapy for pulmonary embolism', cat: 'Venous',
    summary: 'Catheter-directed thrombolysis (standard or ultrasound-assisted) and mechanical aspiration thrombectomy for high-risk PE and selected intermediate-high-risk PE.',
    source: 'ESC 2019 PE guidelines; AHA scientific statement on PE (2019); ULTIMA, SEATTLE II, OPTALYSE, FLARE, EXTRACT-PE, PEERLESS; PERT consensus',
    tags: ['pe', 'pulmonary embolism', 'cdt', 'usat', 'ekos', 'thrombectomy', 'aspiration', 'flowtriever', 'indigo', 'thrombolysis', 'lysis', 'pert', 'catheter-directed'],
    related: ['pe', 'escpe', 'pesi', 'wellspe', 'bova', 'hestia', 'anticoag', 'caval'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Main indication', 'High-risk PE with contraindication to or failure of systemic lysis; intermediate-high-risk PE deteriorating on anticoagulation'],
        ['Decision', 'Multidisciplinary PE response team (PERT) with ESC risk class, RV/LV ratio, troponin, lactate and bleeding risk'],
        ['Access', 'Common femoral vein (or internal jugular); 5–6 Fr for infusion catheters, 16–24 Fr for large-bore aspiration'],
        ['Lytic dose (CDT/USCDT)', 'Alteplase 0.5–1 mg/h per catheter; total typically 8–24 mg over 6–24 h'],
        ['Endpoints', 'Haemodynamic stability, reduction in RV/LV ratio and PA pressure, reduced clot burden'],
        ['Setting', 'Cath lab with ICU or step-down monitoring'],
        ['Expected result', 'RV/LV ratio falls by ~0.3–0.4 at 24–48 h; major bleeding ~1–4% in registries and single-arm studies']
      ] } },
      { h: 'Indications', items: [
        '**High-risk (massive) PE** (cardiac arrest, obstructive shock or persistent hypotension): systemic thrombolysis is first line (ESC class I). Catheter-directed therapy or surgical embolectomy if lysis is contraindicated or has failed (ESC IIa).',
        '**Intermediate-high-risk PE** (RV dysfunction on imaging plus raised troponin): anticoagulation and monitoring. Rescue reperfusion if haemodynamic decompensation develops (ESC I for systemic lysis; IIa for catheter therapy as an alternative).',
        'Routine primary catheter therapy for normotensive intermediate-risk PE is under study (HI-PEITHO, PEERLESS II, PEERLESS). It may be considered by a PERT for severe RV strain, rising lactate, borderline blood pressure or high oxygen requirement.',
        'Clot-in-transit in the right heart: individualised (surgery, aspiration thrombectomy or lysis).'
      ] },
      { h: 'Contraindications', items: [
        '**Absolute for any lytic component**: prior intracranial haemorrhage, ischaemic stroke within 6 months (ESC), CNS neoplasm, major trauma, surgery or head injury within 3 weeks, active bleeding, known bleeding diathesis.',
        '**Relative for lysis**: TIA within 6 months, oral anticoagulation, pregnancy or first postpartum week, non-compressible punctures, traumatic resuscitation, refractory hypertension (SBP >180), advanced liver disease, infective endocarditis, active peptic ulcer.',
        'When lysis is contraindicated, mechanical aspiration thrombectomy without lytic is the usual catheter option.',
        'Caution: pre-existing left bundle branch block (catheter-induced right bundle branch block can cause complete heart block; have pacing available).',
        'IVC thrombus or filter may preclude femoral large-bore access: use jugular access.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'CTPA: clot distribution and RV/LV diameter ratio (>1.0 abnormal). Echo: RV dilatation and function, TAPSE, clot-in-transit, patent foramen ovale.',
        'Troponin, BNP/NT-proBNP, lactate, blood gas; ESC risk class with sPESI; BOVA or similar as adjuncts.',
        'CBC, fibrinogen, INR/aPTT, creatinine, blood group and save; review all bleeding risk factors.',
        'Bilateral leg duplex (residual DVT burden; IVC filter rarely needed).',
        'Anticoagulation: unfractionated heparin is preferred around catheter therapy (short half-life, reversible).'
      ] },
      { h: 'Relevant anatomy', items: [
        '**Route**: CFV → iliac veins → IVC → right atrium → tricuspid valve → RV → RV outflow tract → main pulmonary artery → right and left pulmonary arteries → lobar arteries.',
        'The **right PA** passes behind the ascending aorta and SVC; the **left PA** arches over the left main bronchus. Lower lobe arteries carry most clot.',
        'Use a pigtail or balloon-tipped catheter to cross the tricuspid valve and avoid chordae; a stiff wire in the RV can cause arrhythmia.',
        'Normal mean PA pressure is <20 mmHg; values above ~40 mmHg in acute PE suggest chronic disease (pre-existing CTEPH).'
      ] },
      { h: 'Technique', items: [
        '**Access**: ultrasound-guided CFV (or IJ) puncture; consider a micropuncture set and avoid arterial puncture (lytic).',
        '**Haemodynamics**: measure RA, RV and PA pressures; pulmonary angiography (selective, low-volume, hand injection or reduced rate) if needed.',
        '**Catheter-directed thrombolysis**: place multi-sidehole infusion catheters (standard or ultrasound-assisted, e.g. EKOS) across the clot in each affected main or lobar artery. Alteplase 0.5–1 mg/h per catheter (OPTALYSE showed similar RV/LV improvement with 4–12 mg total over 2–6 h). Low-intensity heparin during infusion; monitor fibrinogen (stop or reduce if <1.0–1.5 g/L) and haemoglobin every 6 h.',
        '**Mechanical aspiration thrombectomy**: large-bore catheters (FlowTriever 16–24 Fr, Indigo 12–16 Fr) aspirate clot directly with no or little lytic. Monitor blood loss; blood-return systems reduce it. Purse-string or figure-of-eight suture for venous haemostasis.',
        'Remeasure PA pressure at the end. Standard anticoagulation resumes (for lysis, typically 1–2 h after the infusion stops and catheters are removed).',
        'IVC filter only for PE with absolute contraindication to anticoagulation or recurrence despite adequate anticoagulation.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Major bleeding (CDT/USCDT)', '~1–4%', 'Mostly access-site; higher with systemic doses and older age'],
        ['Intracranial haemorrhage', '<1% with CDT; ~2% with full-dose systemic lysis (PEITHO)', 'The main reason for low-dose catheter strategies'],
        ['Blood loss with large-bore aspiration', 'Variable; transfusion in a minority', 'Use blood-return systems; limit aspiration runs'],
        ['Arrhythmia, heart block', 'Occasional', 'Pacing available if LBBB'],
        ['PA injury, perforation, haemoptysis', 'Rare (<1%)', 'Avoid aggressive wire or catheter use in segmental arteries'],
        ['Haemodynamic collapse during procedure', 'Rare', 'Have ECMO/cardiac surgery pathway agreed in advance'],
        ['Access-site haematoma, AV fistula', '~1–3%', 'Ultrasound guidance; venous closure by suture']
      ] } },
      { h: 'Evidence', items: [
        '**PEITHO** (systemic tenecteplase in intermediate-high-risk PE): fewer haemodynamic decompensations but more major bleeding and stroke (≈2% haemorrhagic stroke); no mortality benefit. This prompted catheter-based, lower-dose approaches.',
        '**ULTIMA** (RCT, 59 patients): USCDT plus heparin reduced RV/LV ratio at 24 h more than heparin alone.',
        '**SEATTLE II** and **OPTALYSE** (single-arm/dose-ranging): RV/LV ratio fell ~0.4 with 8–24 mg alteplase; major bleeding ~1–10% depending on dose and definition.',
        '**FLARE** (FlowTriever) and **EXTRACT-PE** (Indigo): single-arm; RV/LV reduction ~0.3–0.4 with little or no lytic and low major bleeding.',
        '**PEERLESS** (RCT, intermediate-risk): large-bore mechanical thrombectomy vs CDT; win-ratio benefit driven mainly by fewer clinical deteriorations and ICU stays, with no difference in mortality or major bleeding.',
        'No RCT yet shows a mortality benefit for catheter therapy in intermediate-risk PE; HI-PEITHO and other outcome trials are in progress.'
      ] },
      { h: 'Follow-up', items: [
        'ICU or step-down monitoring for 24 h; repeat echo at 24–48 h (RV function).',
        'Anticoagulation for at least 3 months; duration by provoked vs unprovoked event and ongoing risk.',
        'Review at 3–6 months: persistent dyspnoea or exercise limitation → echo and V/Q scan to screen for CTEPH or chronic thromboembolic disease.',
        'Retrieve any temporary IVC filter once anticoagulation is established.'
      ] }
    ],
    refs: ['Konstantinides SV et al. 2019 ESC Guidelines for the diagnosis and management of acute pulmonary embolism. Eur Heart J 2020;41:543–603.', 'Meyer G et al. PEITHO. N Engl J Med 2014;370:1402–11.', 'Kucher N et al. ULTIMA. Circulation 2014;129:479–86.', 'Piazza G et al. SEATTLE II. JACC Cardiovasc Interv 2015.', 'Tapson VF et al. OPTALYSE PE. JACC Cardiovasc Interv 2018.', 'Tu T et al. FLARE. JACC Cardiovasc Interv 2019.', 'Sista AK et al. EXTRACT-PE. JACC Cardiovasc Interv 2021.', 'Jaber WA et al. PEERLESS. Circulation 2025.']
  });

  /* ======================= IVC filter placement and retrieval ======================= */
  IR.proc({
    id: 'ivcfp', title: 'IVC filter placement and retrieval', cat: 'Venous',
    summary: 'Percutaneous placement of an inferior vena cava filter when anticoagulation is not possible, and planned retrieval once the indication has passed, including advanced retrieval techniques.',
    source: 'SIR clinical practice guideline on IVC filters (2020); ACCP/CHEST VTE guidelines; ESC 2019; FDA safety communications (2010, 2014); PREPIC and PREPIC2',
    tags: ['ivc filter', 'ivcf', 'filter', 'retrieval', 'vena cava', 'dvt', 'pe', 'vte', 'caval', 'megacava', 'snare'],
    related: ['ivcf', 'dvt', 'pe', 'caval', 'wellsdvt', 'anticoag', 'renal'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Main indication', 'Acute proximal DVT or PE with an absolute contraindication to (or major complication of) anticoagulation'],
        ['Device', 'Retrievable (optional) filter in almost all cases'],
        ['Access', 'Right IJ or right CFV; 6–10 Fr sheath depending on device'],
        ['Position', 'Infrarenal, apex at or just below the lowest renal vein'],
        ['Retrieval', 'As soon as anticoagulation is safe; usually within 1–3 months'],
        ['Setting', 'Outpatient or bedside-adjacent; local anaesthetic ± sedation, 20–40 min'],
        ['Technical success', 'Placement >98%; retrieval ~90–95% with standard and advanced techniques']
      ] } },
      { h: 'Indications', items: [
        '**Accepted**: acute proximal lower-limb DVT or PE with an absolute contraindication to anticoagulation (e.g. active bleeding, recent intracranial haemorrhage, imminent major surgery) or a major bleeding complication on anticoagulation.',
        '**Relative/debated**: recurrent PE despite therapeutic anticoagulation (check adherence and dosing first); massive PE with limited cardiopulmonary reserve; free-floating iliocaval thrombus; adjunct to venous thrombectomy.',
        '**Not recommended**: routine use with anticoagulation (PREPIC2: no reduction in recurrent PE at 3 months); routine prophylaxis in trauma or bariatric surgery without VTE.',
        'Suprarenal placement: renal vein or IVC thrombus extending to the renal veins, pregnancy or late reproductive age, gonadal vein thrombosis, failure of an infrarenal filter, anatomical variants.'
      ] },
      { h: 'Contraindications', items: [
        'Thrombus at the intended access route or deployment site (choose another route or position).',
        'IVC diameter above the device limit (most filters ≤28–30 mm): use a filter rated for megacava or bilateral common iliac filters.',
        'Uncorrectable severe coagulopathy is relative (low-bleeding-risk procedure, but avoid in active uncontrolled bleeding at the access site).',
        'Bacteraemia is relative (filter infection is rare).'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Confirm the indication and document a plan and owner for retrieval at the time of placement.',
        'Review cross-sectional imaging: IVC diameter, renal vein anatomy, duplicated or left-sided IVC, circumaortic or retroaortic left renal vein, thrombus extent.',
        'Retrieval: CT or cavogram if the filter has been in place for a long time (tilt, strut penetration, thrombus within the filter).',
        'Coagulation per SIR low-bleeding-risk thresholds; for retrieval, anticoagulation usually continues.'
      ] },
      { h: 'Relevant anatomy', items: [
        '**IVC**: formed at L5 by the common iliac veins; renal veins enter at about L1–L2. Normal infrarenal diameter ~20–25 mm; >28 mm is a megacava.',
        '**Variants**: duplicated IVC (~0.2–3%, left IVC joins the left renal vein), left-sided IVC (~0.2–0.5%), circumaortic (≈5–9%) or retroaortic (≈2–3%) left renal vein, azygos or hemiazygos continuation.',
        'A circumaortic renal collar or duplicated IVC can let emboli bypass an infrarenal filter: place the filter below the lowest renal vein inflow, in both IVCs, or suprarenally.',
        'See the Caval and renal anatomy pages for variants.'
      ] },
      { h: 'Technique', items: [
        '**Placement**: ultrasound-guided right IJ or CFV access; sheath into the IVC; cavogram with a marked pigtail in AP (and lateral if needed) to measure diameter, locate the renal veins (inflow of unopacified blood) and exclude thrombus and variants.',
        'Deploy with the apex at or just below the lowest renal vein inflow, centred in the IVC. Final cavogram or spot image to confirm position and tilt.',
        '**Retrieval (standard)**: jugular access; cavogram to check for thrombus within the filter (large trapped thrombus: defer, anticoagulate and re-image); engage the hook with a snare, advance the sheath over the filter to collapse it, and remove. Post-retrieval cavogram to exclude IVC injury.',
        '**Advanced retrieval** (embedded hook, tilt, strut penetration, long dwell): loop-snare technique, balloon-assisted sheath alignment, endobronchial forceps dissection, excimer laser sheath. Refer to experienced centres.',
        'Femoral-retrieval devices exist; check the instructions for use.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Access-site thrombosis', '2–28% (varies by definition and route)', 'Usually asymptomatic'],
        ['Recurrent DVT', '~5–20% at long term', 'PREPIC: more DVT at 2 years with filters'],
        ['IVC thrombosis or occlusion', '~2–10%', 'Can cause bilateral leg swelling; higher with long dwell'],
        ['Strut penetration >3 mm beyond IVC wall', 'Common on CT (up to ~20–80%)', 'Rarely symptomatic (duodenum, aorta, ureter, spine)'],
        ['Tilt >15°', '~5–10%', 'Reduces filtering and makes retrieval harder'],
        ['Fracture, strut embolisation', '~1–5% with long dwell', 'Central embolisation to heart or lung rarely needs removal'],
        ['Migration', 'Rare', 'Into the heart is an emergency'],
        ['Failed retrieval (standard technique)', '~5–15%', 'Rises with dwell time; advanced techniques succeed in most']
      ] } },
      { h: 'Evidence', items: [
        '**PREPIC** (permanent filters plus anticoagulation): fewer PE at 12 days and 8 years, more recurrent DVT at 2 years, no mortality difference.',
        '**PREPIC2** (retrievable filter plus anticoagulation, removed at 3 months): no reduction in recurrent PE at 3 months.',
        '**FDA safety communications (2010, 2014)**: adverse events rise with dwell time; remove retrievable filters as soon as protection is no longer needed. A decision analysis suggested a benefit window of about 29–54 days after placement.',
        '**SIR 2020 guideline**: filters for VTE with contraindication to anticoagulation; no routine filters for patients who can be anticoagulated; structured follow-up to improve retrieval rates.'
      ] },
      { h: 'Follow-up', items: [
        'Enter the patient in a filter registry or clinic with a named clinician responsible for retrieval.',
        'Start anticoagulation as soon as the contraindication resolves; once established, retrieve the filter.',
        'Retrieval rates improve markedly with dedicated filter clinics (from ~20–30% to >60–80%).',
        'Permanent filters: periodic clinical review for IVC thrombosis, fracture or penetration symptoms.'
      ] }
    ],
    refs: ['Kaufman JA et al. Society of Interventional Radiology Clinical Practice Guideline for Inferior Vena Cava Filters in the Treatment of Patients with Venous Thromboembolic Disease. J Vasc Interv Radiol 2020.', 'Decousus H et al. PREPIC. N Engl J Med 1998;338:409–15.', 'PREPIC Study Group. Circulation 2005;112:416–22.', 'Mismetti P et al. PREPIC2. JAMA 2015;313:1627–35.', 'Morales JP et al. Decision analysis of retrievable IVC filters. J Vasc Surg Venous Lymphat Disord 2013.', 'US FDA. Removing retrievable inferior vena cava filters: safety communication (2010; updated 2014).']
  });

  /* ======================= Iliofemoral DVT intervention ======================= */
  IR.proc({
    id: 'dvtt', title: 'Iliofemoral DVT thrombectomy and venous stenting', cat: 'Venous',
    summary: 'Early thrombus removal (pharmacomechanical or mechanical thrombectomy, catheter-directed lysis) for selected acute iliofemoral DVT, and stenting of iliac vein compression or obstruction.',
    source: 'ESVS 2021 venous thrombosis guidelines; ACCP/CHEST; SIR position statements; CaVenT, ATTRACT and CAVA trials',
    tags: ['dvt', 'deep vein thrombosis', 'iliofemoral', 'thrombectomy', 'cdt', 'pmt', 'angiojet', 'clottriever', 'may-thurner', 'iliac vein compression', 'venous stent', 'phlegmasia', 'pts'],
    related: ['dvt', 'villalta', 'ceap', 'wellsdvt', 'caval', 'pelvicvenous', 'anticoag', 'ivcfp'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Main indication', 'Symptomatic acute (<14 days) iliofemoral DVT with severe symptoms, low bleeding risk and good functional status; limb-threatening DVT'],
        ['Access', 'Ultrasound-guided popliteal vein (prone) or femoral/posterior tibial; jugular for caval extension'],
        ['Methods', 'Mechanical aspiration/extraction, rheolytic pharmacomechanical, catheter-directed lysis (alteplase 0.5–1 mg/h)'],
        ['Adjuncts', 'IVUS; dedicated self-expanding venous stents for residual iliac obstruction'],
        ['Aim', 'Restore patency, relieve symptoms and reduce moderate–severe post-thrombotic syndrome (PTS)'],
        ['Setting', 'Inpatient; single-session thrombectomy increasingly replaces overnight lysis'],
        ['Expected result', 'Technical success >85–90%; stent primary patency ~70–85% at 1 year in post-thrombotic disease, higher for non-thrombotic lesions']
      ] } },
      { h: 'Indications', items: [
        '**Phlegmasia cerulea dolens** or impending venous gangrene: urgent thrombus removal.',
        '**Acute symptomatic iliofemoral DVT** (<14 days): consider early thrombus removal in selected patients with severe symptoms, low bleeding risk and long life expectancy (ESVS 2021 IIa; not for femoropopliteal-only DVT).',
        'Progressive thrombus or worsening symptoms despite anticoagulation; IVC thrombosis.',
        '**Chronic iliocaval obstruction** (post-thrombotic) or **non-thrombotic iliac vein lesion** (May–Thurner) with significant symptoms (CEAP C3–C6, venous claudication, ulcer) after conservative treatment.'
      ] },
      { h: 'Contraindications', items: [
        'Lytic contraindications when thrombolytic is used (recent ICH, stroke, major surgery or trauma, active bleeding); mechanical-only methods widen eligibility.',
        'Limited life expectancy, poor baseline mobility, asymptomatic or minimally symptomatic DVT.',
        'Isolated femoropopliteal DVT (no proven benefit).',
        'Inability to continue anticoagulation after stenting.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Duplex of both legs; CT or MR venography of the iliocaval segment (extent, compression, IVC variants, pelvic mass).',
        'Bleeding risk, CBC, renal function, coagulation; assess thrombophilia only where it changes management.',
        'Baseline Villalta score and CEAP; quality of life measures.',
        'Malignancy review for unprovoked DVT if clinically indicated.',
        'Anticoagulate with heparin pre-procedure.'
      ] },
      { h: 'Relevant anatomy', items: [
        '**May–Thurner**: the right common iliac artery compresses the left common iliac vein against L5, causing intimal spurs and left-sided iliofemoral DVT.',
        '**Common femoral vein confluence**: the deep (profunda) femoral vein joins the femoral vein; good inflow from at least one of them is key to stent patency.',
        'The **inguinal ligament** crosses at the level of the inferior femoral head; stents must extend across compressed segments, often into the CFV.',
        'The **IVC confluence**: avoid extending stents far into the IVC, which can jail the contralateral common iliac vein.'
      ] },
      { h: 'Technique', items: [
        '**Access**: ultrasound-guided popliteal vein with the patient prone (or the femoral vein if the popliteal is spared; posterior tibial for extensive femoropopliteal clot).',
        '**Thrombus removal**: mechanical extraction (e.g. ClotTriever) or aspiration (e.g. Indigo) in one session; rheolytic pharmacomechanical thrombectomy with lytic power-pulse; or catheter-directed infusion of alteplase 0.5–1 mg/h with low-dose heparin and fibrinogen monitoring.',
        '**IVUS**: measure luminal area and identify residual compression or post-thrombotic disease (≥50% area reduction is significant); venography alone underestimates lesions.',
        '**Stenting**: dedicated self-expanding venous stents, typically 14–16 mm common iliac, 12–14 mm external iliac and CFV; cover the whole diseased segment with good landing zones; extend below the inguinal ligament if required.',
        'Temporary IVC filter is not routine; consider for free-floating caval thrombus during thrombectomy.',
        'Haemostasis with manual compression or figure-of-eight suture.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Major bleeding', '~1–2% (ATTRACT 1.7% vs 0.3%)', 'Higher with lytic infusion'],
        ['Symptomatic PE', '~1%', 'Mostly small'],
        ['Haemoglobinuria, AKI', 'Occasional with rheolytic devices', 'Hydrate; limit run time'],
        ['Bradyarrhythmia', 'Occasional with rheolytic devices', 'Atropine ready'],
        ['Early stent thrombosis', '~3–10% in post-thrombotic disease', 'Inflow problems, under-sizing, missed lesions'],
        ['Contralateral iliac DVT', 'Rare (~1–2%)', 'Jailing by stent extending into the IVC'],
        ['Back pain after stenting', 'Common, usually transient', 'Analgesia']
      ] } },
      { h: 'Evidence', items: [
        '**CaVenT** (CDT vs anticoagulation, iliofemoral or upper femoral DVT): absolute PTS reduction ~14% at 2 years and ~28% at 5 years; no QoL difference.',
        '**ATTRACT** (pharmacomechanical CDT, proximal DVT): no reduction in any PTS at 2 years (47% vs 48%); fewer moderate–severe PTS (18% vs 24%); more major bleeding. In the iliofemoral subgroup, fewer moderate–severe PTS and better early symptom relief and QoL.',
        '**CAVA** (ultrasound-assisted CDT, iliofemoral DVT): no PTS reduction at 1 year.',
        'Single-session mechanical thrombectomy (CLOUT registry and others) shows high patency without lytic; RCT data are awaited.',
        'Stenting non-thrombotic and post-thrombotic iliac lesions improves pain, swelling and ulcer healing in cohort studies; RCT data are limited.'
      ] },
      { h: 'Follow-up', items: [
        'Therapeutic anticoagulation for at least 3 months, typically 6–12 months after stenting for thrombotic disease; some add antiplatelet therapy.',
        'Duplex at 2–6 weeks, 6 months, 12 months, then annually; treat early in-stent stenosis or occlusion.',
        'Villalta score at 6 months and later; graduated compression for symptoms (SOX trial: no PTS prevention benefit).',
        'Early ambulation; avoid prolonged immobility.'
      ] }
    ],
    refs: ['Kakkos SK et al. ESVS 2021 Clinical Practice Guidelines on the Management of Venous Thrombosis. Eur J Vasc Endovasc Surg 2021;61:9–82.', 'Enden T et al. CaVenT. Lancet 2012;379:31–8.', 'Haig Y et al. CaVenT 5-year. Lancet Haematol 2016;3:e64–71.', 'Vedantham S et al. ATTRACT. N Engl J Med 2017;377:2240–52.', 'Comerota AJ et al. ATTRACT iliofemoral subgroup. Circulation 2019;139:1162–73.', 'Notten P et al. CAVA. Lancet Haematol 2020;7:e40–9.', 'Kahn SR et al. SOX. Lancet 2014;383:880–8.']
  });

  /* ======================= Lower-limb endovascular revascularisation ======================= */
  IR.proc({
    id: 'pta', title: 'Lower-limb angioplasty, stenting and atherectomy', cat: 'Arterial · PAD',
    summary: 'Endovascular revascularisation of aorto-iliac, femoropopliteal and infrapopliteal disease for lifestyle-limiting claudication and chronic limb-threatening ischaemia (CLTI).',
    source: '2024 ACC/AHA multisociety PAD guideline; Global Vascular Guidelines on CLTI (2019); ESC 2024 PAD guideline; BEST-CLI, BASIL-2, VOYAGER PAD',
    tags: ['pad', 'peripheral arterial disease', 'pta', 'angioplasty', 'stent', 'atherectomy', 'dcb', 'drug-coated balloon', 'clti', 'cli', 'claudication', 'sfa', 'tibial', 'iliac', 'revascularization', 'revascularisation'],
    related: ['pad', 'abi', 'rutherford', 'wifi', 'lowerlimb', 'access', 'egfr', 'contrast'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Indications', 'Lifestyle-limiting claudication after exercise and medical therapy; CLTI (rest pain, tissue loss)'],
        ['Staging', 'Rutherford/Fontaine, WIfI (limb), GLASS (anatomy), TASC II (lesion)'],
        ['Access', 'Contralateral retrograde CFA with crossover, ipsilateral antegrade CFA, brachial/radial, or retrograde pedal/tibial'],
        ['Anticoagulation', 'Heparin 70–100 U/kg (ACT ~200–250 s)'],
        ['Tools', 'Plain and drug-coated balloons, bare and covered stents, drug-eluting stents, atherectomy, intravascular lithotripsy'],
        ['Setting', 'Day case for claudication; inpatient often for CLTI'],
        ['Expected result', 'Technical success >90%; patency depends strongly on segment, lesion length and calcification']
      ] } },
      { h: 'Indications', items: [
        '**Claudication**: supervised exercise therapy and best medical therapy first (≥3 months). Revascularise if symptoms remain lifestyle-limiting and the anatomy has a favourable risk–benefit profile. Aorto-iliac disease responds best.',
        '**CLTI**: revascularise whenever feasible to relieve rest pain and heal wounds. Choose open or endovascular according to patient risk, limb severity (WIfI), anatomic complexity (GLASS) and availability of good autologous vein.',
        'Acute limb ischaemia: see thrombolysis/thrombectomy pathways (Rutherford acute classification).',
        'Not for asymptomatic PAD.'
      ] },
      { h: 'Contraindications', items: [
        'Non-salvageable limb (extensive necrosis, non-ambulatory with severe contracture) where primary amputation is preferred.',
        'Uncorrectable coagulopathy; severe contrast allergy without premedication options (consider CO₂ angiography).',
        'Advanced CKD is relative: minimise contrast, use CO₂ or IVUS.',
        'Untreated active infection or wet gangrene requiring source control first (debridement can precede or follow promptly).'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'ABI and toe-brachial index (toe pressure for diabetic or non-compressible vessels), duplex, and CTA or MRA for planning.',
        'Wound assessment with WIfI; infection and osteomyelitis evaluation; vascular surgery input.',
        'Antiplatelet (aspirin or clopidogrel), high-intensity statin, BP and diabetic control, smoking cessation.',
        'Renal function; contrast nephropathy prevention with isotonic hydration where indicated.',
        'Vein mapping if bypass is an alternative.'
      ] },
      { h: 'Relevant anatomy', items: [
        '**Aorto-iliac**: common iliac → external iliac → CFA at the inguinal ligament; internal iliac preservation matters for buttock perfusion and erectile function.',
        '**CFA bifurcation** into the SFA and profunda femoris (key collateral source); CFA disease is classically treated surgically (endarterectomy).',
        '**SFA → popliteal** at the adductor (Hunter) canal, a common site of disease; the popliteal trifurcates into the anterior tibial and tibioperoneal trunk (posterior tibial and peroneal).',
        '**Angiosomes**: anterior tibial → dorsum; posterior tibial → plantar/heel; peroneal → lateral ankle and heel. Direct angiosome revascularisation may help wound healing.',
        'See the Lower limb anatomy page.'
      ] },
      { h: 'Technique', items: [
        '**Access**: ultrasound-guided CFA puncture over the femoral head; antegrade access for infrainguinal work, crossover for iliac/ipsilateral CFA. Retrograde pedal or tibial access when antegrade crossing fails.',
        '**Crossing**: intraluminal or subintimal (Bolia) wire techniques; re-entry devices for failed subintimal re-entry.',
        '**Iliac**: primary stenting is common; covered balloon-expandable stents for complex or aorto-iliac bifurcation disease (kissing stents).',
        '**Femoropopliteal**: vessel preparation (plain balloon ± atherectomy or lithotripsy for calcium), then drug-coated balloon; bail-out or primary nitinol stenting for flow-limiting dissection or recoil; drug-eluting or covered stents for long lesions.',
        '**Infrapopliteal**: long, low-profile balloons with prolonged inflations; target the angiosome feeding the wound when possible; inline flow to the foot.',
        'Completion angiography including the foot; closure device or manual compression.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Access-site haematoma, pseudoaneurysm', '~1–5%', 'Higher with antegrade access and large sheaths'],
        ['Distal embolisation', '~1–5%', 'Higher with atherectomy; aspiration or embolic protection'],
        ['Flow-limiting dissection', '~5–20% after plain PTA', 'Prolonged inflation or stent'],
        ['Vessel perforation or rupture', '~1%', 'Balloon tamponade, covered stent'],
        ['Contrast-associated AKI', '~2–10% in CKD', 'Minimise contrast; CO₂'],
        ['Acute occlusion / thrombosis', '~1–3%', 'Thrombectomy, lysis'],
        ['Restenosis', 'Common', 'SFA 1-year primary patency ~30–60% with PTA alone; ~80–90% with DCB in trials']
      ] } },
      { h: 'Evidence', items: [
        '**BEST-CLI** (CLTI suitable for both): in patients with good single-segment great saphenous vein, surgical bypass had fewer major adverse limb events or deaths than endovascular therapy.',
        '**BASIL-2** (infrapopliteal CLTI): vein bypass first had worse amputation-free survival than best endovascular treatment first.',
        '**Drug-coated balloons** (e.g. IN.PACT SFA) improved femoropopliteal patency over plain PTA. A 2018 meta-analysis raised a late mortality signal for paclitaxel devices; later patient-level data did not confirm it and the FDA withdrew its concern in 2023.',
        '**VOYAGER PAD**: rivaroxaban 2.5 mg twice daily plus aspirin after lower-limb revascularisation reduced major adverse limb and cardiovascular events, with more bleeding.',
        'Claudication: supervised exercise improves walking distance as much as stenting for femoropopliteal disease; combining the two adds benefit for aorto-iliac disease.'
      ] },
      { h: 'Follow-up', items: [
        'Antiplatelet therapy: DAPT for 1–6 months after stenting or below-knee intervention, then single antiplatelet; consider rivaroxaban 2.5 mg twice daily plus aspirin when bleeding risk is acceptable.',
        'Lifelong statin, smoking cessation, glucose and BP control; foot care and wound programme for CLTI.',
        'Clinical review with ABI/TBI ± duplex at ~1, 6 and 12 months, then annually; re-intervene for recurrent symptoms or failing wounds.',
        'Track with Rutherford category and WIfI.'
      ] }
    ],
    refs: ['Gornik HL et al. 2024 ACC/AHA/multisociety guideline for the management of lower extremity peripheral artery disease. Circulation 2024.', 'Conte MS et al. Global Vascular Guidelines on the management of chronic limb-threatening ischemia. J Vasc Surg 2019;69:3S–125S.', 'Farber A et al. BEST-CLI. N Engl J Med 2022;387:2305–16.', 'Bradbury AW et al. BASIL-2. Lancet 2023;401:1798–809.', 'Bonaca MP et al. VOYAGER PAD. N Engl J Med 2020;382:1994–2004.', 'Tepe G et al. IN.PACT SFA. Circulation 2015;131:495–502.', 'Katsanos K et al. J Am Heart Assoc 2018;7:e011245.', 'Norgren L et al. TASC II. J Vasc Surg 2007;45 Suppl S:S5–67.']
  });

  /* ======================= EVAR / TEVAR ======================= */
  IR.proc({
    id: 'evar', title: 'EVAR, TEVAR and endoleak management', cat: 'Arterial · Aorta',
    summary: 'Endovascular stent-graft repair of abdominal and descending thoracic aortic aneurysms and dissections, with surveillance and treatment of endoleaks.',
    source: 'ESVS 2024 abdominal aorto-iliac aneurysm guideline; SVS 2018 AAA guideline; ESVS 2017 descending thoracic aorta guideline; EVAR-1, OVER, DREAM, IMPROVE, INSTEAD-XL',
    tags: ['evar', 'tevar', 'aaa', 'abdominal aortic aneurysm', 'thoracic aortic aneurysm', 'stent graft', 'endograft', 'endoleak', 'dissection', 'type b', 'aorta', 'translumbar'],
    related: ['aaa', 'endoleak', 'dissection', 'arch', 'egfr', 'access', 'spinal'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['AAA repair threshold', '≥5.5 cm (men), ≥5.0 cm (women), growth ≥1 cm/year, symptomatic or ruptured'],
        ['Anatomy (on-label EVAR)', 'Infrarenal neck ≥10–15 mm long, 18–32 mm diameter, angulation <60°; iliac access ≥6–7 mm'],
        ['Graft sizing', 'Oversize 10–20% in the neck'],
        ['Access', 'Percutaneous bilateral CFA with suture-mediated closure (pre-close) or cutdown'],
        ['TEVAR indications', 'Descending TAA ≥5.5–6 cm, complicated type B dissection, traumatic aortic injury grade II–IV'],
        ['Surveillance', 'CTA at ~1 month, then risk-stratified imaging (duplex/CEUS or CT)'],
        ['Expected result', '30-day mortality ~1–2% for elective EVAR vs ~3–5% open; reintervention ~15–20% over 5–10 years']
      ] } },
      { h: 'Indications', items: [
        '**AAA**: diameter ≥5.5 cm in men and ≥5.0 cm in women (ESVS 2024), rapid growth (≥1 cm/year), symptoms (tenderness, pain) or rupture. EVAR is preferred when anatomy is suitable, especially in older or higher-risk patients; open repair remains an option for younger fit patients.',
        '**Ruptured AAA**: endovascular-first strategy where anatomy and logistics allow (IMPROVE).',
        '**Descending thoracic aneurysm**: TEVAR preferred over open repair if anatomy is suitable, typically from ≥5.5–6 cm.',
        '**Type B dissection**: TEVAR for complicated disease (rupture, malperfusion, refractory pain or hypertension, rapid expansion); consider for uncomplicated disease with high-risk features in the subacute phase.',
        '**Blunt traumatic aortic injury** grade II–IV.'
      ] },
      { h: 'Contraindications', items: [
        'Hostile neck (short, wide, angulated, thrombus- or calcium-laden) outside the device instructions for use: consider fenestrated/branched EVAR, chimneys or open repair.',
        'Inadequate iliofemoral access (small, calcified, tortuous): iliac conduit or alternative access.',
        'Connective tissue disorders (Marfan, Loeys–Dietz): open repair generally preferred.',
        'Limited life expectancy (<2 years) for elective repair.',
        'Poor compliance with lifelong surveillance (relative).'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Thin-slice CTA from the arch to the femoral heads with centreline reconstruction: neck length, diameter and angulation, iliac diameters and landing zones, accessory renal arteries, IMA, internal iliacs.',
        'Cardiopulmonary assessment, renal function, antiplatelet and statin therapy, smoking cessation.',
        'TEVAR: left subclavian and vertebral anatomy (dominant left vertebral, LIMA graft), coverage of artery of Adamkiewicz territory; plan LSA revascularisation and spinal cord protection.',
        'Consent covering lifelong surveillance and the likelihood of reintervention.'
      ] },
      { h: 'Relevant anatomy', items: [
        '**Infrarenal neck**: segment between the lowest renal artery and the start of the aneurysm. Accessory renal arteries may be covered at the cost of a segmental renal infarct.',
        '**IMA and lumbar arteries**: sources of type II endoleak; the SMA → middle colic → arc of Riolan → IMA route allows transarterial access to the sac.',
        '**Internal iliac arteries**: preserve at least one where possible (buttock claudication, colonic and spinal ischaemia); iliac branch devices if needed.',
        '**Arch zones 0–4** (Ishimaru) for TEVAR landing; zone 2 coverage covers the left subclavian.',
        '**Spinal cord**: artery of Adamkiewicz usually T9–L2 (left in ~75%); collateral network from subclavian, intercostal, lumbar and internal iliac arteries.'
      ] },
      { h: 'Technique', items: [
        '**Access**: ultrasound-guided percutaneous CFA with suture-mediated pre-closure (two devices per large-bore access).',
        'Heparin to ACT >250 s. Calibrated angiography to mark the lowest renal artery.',
        'Deploy the main body below the lowest renal artery; cannulate the contralateral gate; deploy iliac limbs landing above the internal iliac origins (or embolise and extend if needed). Balloon mould the seal and overlap zones.',
        'Completion angiography to look for type I or III endoleak and limb kinks; treat type Ia/Ib with balloon moulding, proximal cuffs or extensions, large balloon-expandable stent, or endoanchors.',
        '**TEVAR**: stiff wire in the ascending aorta, controlled hypotension or rapid pacing for arch deployment. Spinal drain (CSF pressure ≤10–12 mmHg) for extensive coverage, prior AAA repair or occluded collaterals; keep MAP ≥80–90 mmHg.',
        '**Type II endoleak with sac growth**: transarterial (SMA → arc of Riolan to IMA, or internal iliac → iliolumbar to lumbar) or direct translumbar sac puncture with coils, glue or Onyx into the feeding vessels and nidus; transcaval approach as an alternative.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Endoleak (any)', '~20–30% over follow-up', 'Type II most common (~10–25%)'],
        ['Type I or III endoleak', '~2–5%', 'Pressurises the sac; treat promptly'],
        ['Limb occlusion', '~2–5%', 'Kinks, small or diseased iliacs; reline with stents'],
        ['Migration', '~1–2% (long-term)', 'Short or wide neck'],
        ['Access complications', '~2–5%', 'Dissection, thrombosis, pseudoaneurysm'],
        ['Post-implantation syndrome', 'Common (fever, raised CRP)', 'Self-limiting'],
        ['Spinal cord ischaemia (TEVAR)', '~2–8%', 'Drain, blood pressure augmentation'],
        ['Stroke (TEVAR)', '~3–5%', 'Higher with proximal arch landing'],
        ['Colonic ischaemia', '~1–3%', 'Bilateral internal iliac occlusion raises the risk']
      ] } },
      { h: 'Endoleak classification', table: { head: ['Type', 'Source', 'Management'], rows: [
        ['Ia / Ib', 'Proximal / distal seal zone', 'Treat (balloon, cuff, extension, stent, endoanchors, open conversion)'],
        ['II', 'Retrograde branch flow (IMA, lumbar)', 'Surveillance; treat if sac grows ≥5–10 mm'],
        ['III', 'Fabric tear or component separation', 'Treat (reline, bridging stent-graft)'],
        ['IV', 'Graft porosity (early)', 'Usually resolves'],
        ['V', 'Endotension (sac growth without visible leak)', 'Look hard for an occult leak; relining or conversion']
      ] } },
      { h: 'Evidence', items: [
        '**EVAR-1, DREAM, OVER**: elective EVAR roughly halved early mortality versus open repair; the survival advantage is lost by 2–4 years, and in EVAR-1 late aneurysm-related mortality was higher after EVAR beyond ~8 years (mostly older devices and sac growth without reintervention).',
        '**IMPROVE** (ruptured AAA): endovascular-first strategy did not reduce 30-day mortality overall but gave faster discharge, better QoL and was cost-effective; women appeared to benefit more.',
        '**INSTEAD-XL** (uncomplicated type B dissection): TEVAR plus medical therapy improved aortic remodelling and reduced aorta-specific mortality and progression at 5 years.',
        'Lifelong surveillance and timely reintervention are central to long-term EVAR outcomes.'
      ] },
      { h: 'Follow-up', items: [
        'CTA at ~30 days. If there is no endoleak and adequate seal and overlap, ESVS 2024 supports a risk-stratified, less frequent schedule (duplex or contrast-enhanced ultrasound, with CT if abnormal); otherwise repeat imaging at 1 year and annually.',
        'Sac growth ≥5–10 mm, new endoleak, migration or limb kinking → CTA and multidisciplinary review.',
        'Best medical therapy: antiplatelet, statin, BP control, smoking cessation.',
        'TEVAR for dissection: CTA at 1, 6 and 12 months, then annually (false lumen remodelling, distal aneurysmal degeneration).'
      ] }
    ],
    refs: ['Wanhainen A et al. ESVS 2024 Clinical Practice Guidelines on the Management of Abdominal Aorto-iliac Artery Aneurysms. Eur J Vasc Endovasc Surg 2024.', 'Chaikof EL et al. SVS practice guidelines on the care of patients with an abdominal aortic aneurysm. J Vasc Surg 2018;67:2–77.', 'Patel R et al. EVAR-1 long-term. Lancet 2016;388:2366–74.', 'Lederle FA et al. OVER. N Engl J Med 2012;367:1988–97.', 'IMPROVE Trial Investigators. BMJ 2014;348:f7661.', 'Nienaber CA et al. INSTEAD-XL. Circ Cardiovasc Interv 2013;6:407–16.', 'Riambau V et al. ESVS 2017 Management of Descending Thoracic Aorta Diseases. Eur J Vasc Endovasc Surg 2017;53:4–52.', 'Chaikof EL et al. Reporting standards for endovascular aortic aneurysm repair. J Vasc Surg 2002;35:1048–60.']
  });

  /* ======================= Varicocele embolisation ======================= */
  IR.proc({
    id: 'varicocele', title: 'Varicocele embolisation', cat: 'GU · Men’s health',
    summary: 'Transvenous coil and/or sclerosant occlusion of the incompetent internal spermatic (gonadal) vein for painful varicocele, subfertility with abnormal semen parameters, or adolescent testicular hypotrophy.',
    source: 'AUA/ASRM male infertility guideline (2020/2021); EAU sexual and reproductive health guidelines; CIRSE and SIR practice documents; Cochrane review 2012',
    tags: ['varicocele', 'gonadal vein', 'testicular vein', 'spermatic vein', 'infertility', 'subfertility', 'scrotal pain', 'embolization', 'embolisation', 'sclerotherapy', 'coil'],
    related: ['gonadal', 'pelvicvenous', 'caval', 'renal', 'contrast', 'radiation'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Indications', 'Palpable varicocele with infertility and abnormal semen parameters; scrotal pain or heaviness; adolescent with testicular volume asymmetry'],
        ['Grading', 'Dubin–Amelar: grade I palpable only with Valsalva, II palpable at rest, III visible'],
        ['Access', 'Right internal jugular, right basilic/brachial or right common femoral vein; 5–6 Fr'],
        ['Embolic', 'Coils and/or sclerosant (e.g. sodium tetradecyl sulfate or polidocanol foam), sometimes glue'],
        ['Endpoint', 'Occlusion of the internal spermatic vein and its parallel collaterals from the inguinal ligament to near the renal vein'],
        ['Setting', 'Outpatient, local anaesthetic, return to work in 1–2 days'],
        ['Expected result', 'Technical success ~90–97%; recurrence ~4–10%']
      ] } },
      { h: 'Indications', items: [
        '**Subfertility**: clinically palpable varicocele in a man of a couple trying to conceive, with abnormal semen parameters, and a female partner with normal or treatable fertility (AUA/ASRM). Not for subclinical (ultrasound-only) varicocele or normal semen analysis.',
        '**Pain**: dull scrotal ache or heaviness, worse on standing, after other causes are excluded.',
        '**Adolescents**: ipsilateral testicular hypotrophy (volume difference >20% or >2 mL), abnormal semen analysis or symptoms.',
        '**Recurrence after surgery**: embolisation is a first-choice option (maps the collateral anatomy).',
        'Embolisation is an alternative to microsurgical subinguinal varicocelectomy, with no risk of hydrocele or testicular artery injury.'
      ] },
      { h: 'Contraindications', items: [
        'Secondary varicocele from renal vein compression by tumour or nutcracker phenomenon: investigate and treat the cause; isolated right-sided or acute-onset varicocele needs imaging for a retroperitoneal mass.',
        'Severe contrast allergy (relative).',
        'Uncorrected coagulopathy (relative).'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Clinical examination standing and supine with Valsalva; scrotal Doppler ultrasound (vein diameter, reflux duration, testicular volumes).',
        'Two semen analyses if fertility is the indication; hormone profile (FSH, testosterone) as per andrology.',
        'Exclude a secondary cause (renal or retroperitoneal mass) in right-sided, non-decompressing or acute varicocele.',
        'Counsel on radiation (keep fluoroscopy low, collimate away from testes) and on timing of semen follow-up.'
      ] },
      { h: 'Relevant anatomy', items: [
        '**Left internal spermatic vein** drains into the left renal vein at a right angle; absent or incompetent valves explain the left-sided predominance (~90%).',
        '**Right internal spermatic vein** drains directly into the anterolateral IVC just below the right renal vein (sometimes into the right renal vein).',
        'Duplication and parallel collateral channels are common (≈20–30%); retroperitoneal, renal capsular, ureteric and lumbar collaterals can cause recurrence if missed.',
        'Distally the vein forms the **pampiniform plexus**; other scrotal drainage is via the cremasteric (external spermatic) and deferential veins.',
        'See the Gonadal veins anatomy page.'
      ] },
      { h: 'Technique', items: [
        'Access the right IJ, basilic or CFV; select the left renal vein and perform a renal venogram with Valsalva to show reflux into the internal spermatic vein.',
        'Catheterise the internal spermatic vein with a 4–5 Fr catheter (e.g. Cobra or angled hydrophilic) ± microcatheter; perform Valsalva venography down to the inguinal canal to map duplications and collaterals.',
        '**Embolise** from just above the inguinal ligament (superior pubic ramus) upward: sclerosant foam with manual compression of the pampiniform plexus at the external inguinal ring to prevent scrotal reflux, then coils at the proximal vein ("sandwich" technique). Coil-only and glue techniques are alternatives.',
        'Treat every collateral channel; check the right side if clinically affected (right IJ or femoral approach via the IVC).',
        'Minimise fluoroscopy and DSA; collimate away from the scrotum.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Pampiniform plexus phlebitis (painful swelling)', '~2–10%', 'Mostly with sclerosant; NSAIDs, resolves in days–weeks'],
        ['Flank or back pain', 'Common, mild', 'Short course of analgesia'],
        ['Venous perforation or contrast extravasation', 'Occasional', 'Usually inconsequential'],
        ['Coil migration', 'Rare (<1%)', 'Retrieve with snare'],
        ['Hydrocele', 'Very rare (vs ~3–7% after non-microsurgical surgery)', 'Lymphatics preserved'],
        ['Testicular atrophy', 'Very rare', 'Arteries are not involved'],
        ['Recurrence', '~4–10%', 'Missed collaterals; repeat embolisation or surgery']
      ] } },
      { h: 'Evidence', items: [
        'Semen parameters improve after varicocele treatment in most series; pregnancy benefit is supported mainly in men with palpable varicocele and abnormal semen analysis.',
        'A Cochrane review (2012) found some evidence that treating varicocele in subfertile men may improve pregnancy rates but the quality of evidence was low.',
        'Embolisation and surgery (microsurgical subinguinal) have similar efficacy for fertility and pain; microsurgery has the lowest recurrence (~1–2%), embolisation the fastest recovery and least invasiveness.'
      ] },
      { h: 'Follow-up', items: [
        'Return to normal activity in 1–2 days; avoid heavy exercise for about a week.',
        'Semen analysis at 3 and 6 months (spermatogenesis takes about 74 days).',
        'Clinical review for pain at 4–6 weeks; Doppler ultrasound if symptoms recur.'
      ] }
    ],
    refs: ['Schlegel PN et al. Diagnosis and treatment of infertility in men: AUA/ASRM guideline. J Urol 2021;205:36–43.', 'EAU Guidelines on Sexual and Reproductive Health (2024).', 'Kroese ACJ et al. Surgery or embolization for varicoceles in subfertile men. Cochrane Database Syst Rev 2012.', 'Halpern J et al. Percutaneous embolization of varicocele: technique, indications, relative contraindications, and complications. Asian J Androl 2016.', 'Dubin L, Amelar RD. Varicocele size and results of varicocelectomy in selected subfertile men with varicocele. Fertil Steril 1970;21:606–9.']
  });

  /* ======================= Dialysis access intervention ======================= */
  IR.proc({
    id: 'avfi', title: 'Dialysis access intervention (AVF/AVG)', cat: 'Venous · Access',
    summary: 'Fistulography, angioplasty, stent-graft placement and thrombectomy (declot) for dysfunctional or thrombosed arteriovenous fistulas and grafts, including central venous stenosis.',
    source: 'KDOQI vascular access guideline (2019 update); SIR quality improvement and reporting standards for dialysis access; IN.PACT AV Access; stent-graft RCTs',
    tags: ['dialysis', 'hemodialysis', 'haemodialysis', 'avf', 'avg', 'fistula', 'graft', 'fistulogram', 'fistulaplasty', 'declot', 'thrombectomy', 'central venous stenosis', 'esrd', 'ckd'],
    related: ['dialysis', 'upperlimb', 'venousaccess', 'egfr', 'anticoag', 'french', 'caval', 'port'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Indications', 'Clinical dysfunction with ≥50% stenosis, thrombosis, failure to mature, symptomatic central stenosis'],
        ['Access', 'Direct puncture of the circuit (antegrade toward outflow, retrograde toward arterial anastomosis); 6–7 Fr'],
        ['Main tools', 'High-pressure and ultra-high-pressure balloons, drug-coated balloons, covered stents, thrombectomy devices'],
        ['Anticoagulation', 'Heparin 3000–5000 U for declot'],
        ['Setting', 'Outpatient; return to dialysis the same day'],
        ['Expected result', 'Technical success ~90–95%; 6-month primary patency ~40–60% after PTA (higher for AVF than AVG)'],
        ['Rule', 'Treat clinical dysfunction, not imaging stenosis alone']
      ] } },
      { h: 'Indications', items: [
        '**Clinical dysfunction** with a haemodynamically significant (≥50%) stenosis: prolonged bleeding after needle removal, difficult cannulation, aspiration of clot, high venous or low arterial pressures, falling access flow (e.g. AVG <600 mL/min or >25% drop), reduced dialysis adequacy, recirculation, arm or face swelling.',
        '**Thrombosis** of an AVF or AVG: declot promptly, ideally before the next dialysis session to avoid a catheter.',
        '**Failure to mature** at 4–6 weeks: angioplasty of juxta-anastomotic stenosis, ligation or embolisation of competing side branches.',
        '**Symptomatic central venous stenosis or occlusion** (arm, breast or face swelling, dysfunction): angioplasty, stent-graft for recurrence.',
        'KDOQI 2019 does not recommend pre-emptive angioplasty of stenoses found on surveillance alone without clinical dysfunction.'
      ] },
      { h: 'Contraindications', items: [
        'Infected access (cellulitis, abscess or infected graft): surgery and antibiotics, not percutaneous intervention.',
        'Declot: large right-to-left shunt or severe pulmonary hypertension (relative; clot embolises to the lungs).',
        'Very early postoperative thrombosis (<2–4 weeks) of a new graft or fistula usually reflects a technical problem: surgical review.',
        'Severe steal syndrome (DASS) needs a different strategy (banding, DRIL, revision) rather than more inflow.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Physical examination of the access: thrill, pulse augmentation test, arm elevation test, collateral veins, aneurysms, skin over the access.',
        'Duplex ultrasound (flow volume, stenosis location) where available.',
        'Potassium and fluid status (dialysis before the procedure if needed; hyperkalaemia is common in thrombosed access).',
        'Dialysis schedule, prior interventions and operative notes (anastomosis type and location).'
      ] },
      { h: 'Relevant anatomy', items: [
        '**AVF types**: radiocephalic (wrist), brachiocephalic (elbow), brachiobasilic (transposed). **AVG**: loop forearm or straight upper-arm graft, typically brachial artery to axillary vein.',
        '**Stenosis sites**: juxta-anastomotic segment (radiocephalic AVF), cephalic arch (brachiocephalic AVF), swing point of a transposed basilic vein, graft–vein anastomosis (AVG, neointimal hyperplasia), central veins.',
        '**Central veins**: subclavian → brachiocephalic → SVC. Prior catheters (especially subclavian) cause stenosis; avoid stents covering the contralateral brachiocephalic or internal jugular inflow.',
        'See the Upper limb anatomy page.'
      ] },
      { h: 'Technique', items: [
        '**Fistulogram**: ultrasound-guided access of the outflow vein (antegrade); image the whole circuit from the arterial anastomosis (reflux with manual outflow occlusion or a retrograde catheter) to the right atrium.',
        '**Angioplasty**: size the balloon to the adjacent normal vein (e.g. 5–7 mm juxta-anastomotic AVF, 6–8 mm AVG–vein anastomosis, 8–12 mm cephalic arch, 10–14 mm central). High-pressure or ultra-high-pressure balloons; prolonged inflations; cutting or scoring balloons for resistant lesions.',
        '**Drug-coated balloon** after predilation improves target-lesion patency for AVF stenoses (IN.PACT AV Access).',
        '**Stent-graft**: AVG venous anastomotic stenosis, recurrent or resistant stenosis, rupture, cephalic arch recurrence, central stenosis after failed angioplasty. Avoid cannulation zones where possible.',
        '**Declot**: heparin; crossed-catheter technique; mechanical thrombectomy (rotational or aspiration) or pharmacomechanical; remove the arterial plug with a Fogarty or over-the-wire balloon; then treat the underlying stenosis. Confirm a thrill and flow at the end.',
        'Haemostasis with a purse-string suture; the access can be used for dialysis the same day (avoid the puncture sites).'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Venous rupture', '~2–5%', 'Prolonged low-pressure balloon tamponade; stent-graft if persistent'],
        ['Arterial embolisation of thrombus', '~1–5% (declot)', 'Aspiration, Fogarty retrieval, check hand perfusion'],
        ['Symptomatic PE', 'Rare (<1%)', 'Clot fragments usually subclinical'],
        ['Puncture-site haematoma, pseudoaneurysm', '~1–3%', 'Purse-string suture'],
        ['Early rethrombosis', '~5–15%', 'Residual stenosis, low inflow, hypotension'],
        ['Unmasked steal (DASS)', 'Occasional', 'Assess hand symptoms after improving flow']
      ] } },
      { h: 'Evidence', items: [
        '**Stent-graft vs angioplasty for AVG venous anastomotic stenosis** (Haskal et al. NEJM 2010, and RENOVA 2016): stent-grafts improved access circuit and target-lesion patency.',
        '**IN.PACT AV Access** (RCT): paclitaxel-coated balloons improved 6-month target-lesion primary patency for AVF stenoses versus plain angioplasty, with no mortality difference.',
        'Central stenosis: angioplasty first; stent-grafts for recurrence or elastic recoil give better patency than bare stents in several series.',
        'KDOQI 2019 emphasises the patient’s ESKD Life-Plan, appropriate access choice, and treating clinical dysfunction rather than surveillance findings.'
      ] },
      { h: 'Follow-up', items: [
        'Monthly physical examination by the dialysis team; refer early for clinical dysfunction.',
        'Repeat intervention is common; track the interval between procedures (short intervals suggest surgical revision or stent-graft).',
        'Antiplatelet therapy per nephrology and vascular surgery; anticoagulation only for specific indications.',
        'Protect veins: no PICCs or subclavian catheters in patients with CKD 3b–5 or on dialysis.'
      ] }
    ],
    refs: ['Lok CE et al. KDOQI Clinical Practice Guideline for Vascular Access: 2019 Update. Am J Kidney Dis 2020;75(4 Suppl 2):S1–164.', 'Haskal ZJ et al. Stent graft versus balloon angioplasty for failing dialysis-access grafts. N Engl J Med 2010;362:494–503.', 'Haskal ZJ et al. RENOVA: stent graft vs balloon angioplasty for failing dialysis-access grafts, long-term comparison. N Engl J Med 2016.', 'Lookstein RA et al. IN.PACT AV Access. N Engl J Med 2020;383:733–42.']
  });

  /* ======================= Central venous access ======================= */
  IR.proc({
    id: 'port', title: 'Central venous access: PICC, tunnelled catheter and port', cat: 'Venous · Access',
    summary: 'Choice and image-guided placement of PICCs, non-tunnelled and tunnelled central catheters (including haemodialysis catheters) and implanted ports, with management of dysfunction and infection.',
    source: 'MAGIC appropriateness criteria (2015); INS Infusion Therapy Standards of Practice (2021); KDOQI vascular access (2019); IDSA catheter-related infection guideline (2009); SIR periprocedural consensus (2019)',
    tags: ['picc', 'port', 'portacath', 'tunnelled', 'tunneled', 'hickman', 'cvc', 'central line', 'dialysis catheter', 'permcath', 'venous access', 'clabsi', 'crbsi', 'fibrin sheath'],
    related: ['venousaccess', 'hemostasis', 'caval', 'upperlimb', 'french', 'abx', 'avfi', 'anticoag'],
    sections: [
      { h: 'At a glance', table: { head: ['Device', 'Typical use'], rows: [
        ['Peripheral cannula / midline', 'Peripherally compatible therapy; midline for ~6–14 days (MAGIC)'],
        ['PICC', '≥15 days, or any duration for vesicants/irritants or TPN; avoid in CKD 3b–5'],
        ['Non-tunnelled CVC', 'Critically ill, short-term (days), multiple lumens, vasopressors'],
        ['Tunnelled cuffed catheter', 'Weeks to months: haemodialysis, apheresis, TPN, stem-cell transplant'],
        ['Implanted port', 'Intermittent therapy over months to years (chemotherapy); lowest infection rate'],
        ['Preferred vein', 'Right internal jugular for tunnelled lines and dialysis catheters'],
        ['Tip position', 'Lower SVC / cavoatrial junction (dialysis catheters: right atrium)']
      ] } },
      { h: 'Indications', items: [
        'Therapy that cannot be given peripherally: vesicant chemotherapy, TPN, vasopressors, hyperosmolar solutions.',
        'Poor peripheral access needing repeated or prolonged therapy (antibiotics, chemotherapy, blood sampling).',
        'Haemodialysis or plasmapheresis without a usable AV access (bridge to AVF or AVG).',
        'Choose the least invasive device with the fewest lumens for the expected duration (MAGIC).'
      ] },
      { h: 'Contraindications', items: [
        'Active bacteraemia before a tunnelled line or port: treat and clear cultures first unless no alternative (temporary line).',
        'Thrombosis or occlusion of the intended vein (choose another route; consider recanalisation).',
        'PICC: CKD stage 3b–5 or dialysis (preserve arm veins); small arm veins (vein-to-catheter ratio ≤45%).',
        'Skin infection or radiation damage at the planned site; ipsilateral to an AVF or planned AVF; ipsilateral to pacemaker leads if avoidable.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Indication, expected duration and number of lumens; prior lines and thromboses; any AV access plan.',
        'Coagulation per SIR 2019 low-bleeding-risk thresholds (INR ≤2.0–3.0, platelets ≥20×10⁹/L); anticoagulants usually continued for PICC and line placement.',
        'Ultrasound survey of target veins; review imaging for central stenosis in patients with many prior catheters.',
        'Routine prophylactic antibiotics are not recommended for most venous access procedures.'
      ] },
      { h: 'Relevant anatomy', items: [
        '**Internal jugular vein**: lateral to the common carotid in the carotid sheath; right IJ gives the straightest route to the SVC.',
        '**Subclavian vein**: higher stenosis rate and pinch-off risk between the clavicle and first rib; avoid in CKD.',
        '**Arm veins for PICC**: basilic (preferred, large and away from the brachial artery and median nerve), brachial (paired, beside the artery), cephalic (tortuous at the clavipectoral junction).',
        '**Cavoatrial junction**: about 2 vertebral bodies (≈4–5 cm) below the carina on chest radiograph.',
        'Variants: persistent left SVC (~0.3–0.5%) drains into the coronary sinus. See the Caval anatomy page.'
      ] },
      { h: 'Technique', items: [
        '**Access**: real-time ultrasound-guided puncture with a micropuncture set; full sterile barrier precautions and chlorhexidine skin preparation.',
        '**PICC**: upper-arm basilic or brachial vein; measure length to the cavoatrial junction; confirm the tip with fluoroscopy, ECG tip location or a chest radiograph.',
        '**Tunnelled catheter**: low IJ puncture; subcutaneous tunnel to an exit site on the chest wall with the cuff ~1–2 cm inside the exit; peel-away sheath (Valsalva or breath-hold to avoid air embolism); tip in the lower SVC (or RA for dialysis catheters).',
        '**Port**: subcutaneous pocket on the upper chest ~2–3 cm below the clavicle, over the pectoralis fascia, with the reservoir 0.5–2 cm below the skin; tunnel the catheter to the venotomy; close in layers; access with a non-coring (Huber) needle.',
        'Lock with saline or heparin per local protocol (dialysis catheters: heparin or citrate locks).',
        '**Removal**: tunnelled lines by dissection of the cuff; ports by reopening the pocket. Exchange over a wire for dysfunction, with fibrin-sheath disruption by balloon if needed.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Arterial puncture', '<1% with ultrasound', 'Compress; never dilate an arterial puncture'],
        ['Pneumothorax', '<0.5% with ultrasound-guided IJ', 'Higher with subclavian or landmark technique'],
        ['Air embolism', 'Rare', 'Trendelenburg, occlude sheath, left lateral decubitus, oxygen'],
        ['Malposition', '~1–5%', 'Reposition under fluoroscopy'],
        ['Catheter-related bloodstream infection', 'Ports ~0.1–0.2, tunnelled ~0.5–1.5, PICCs ~1–2 per 1000 catheter-days', 'Remove for S. aureus, Pseudomonas, Candida, tunnel or pocket infection, persistent bacteraemia'],
        ['Catheter-related DVT', 'Symptomatic ~2–10% (higher with PICCs)', 'Anticoagulate ≥3 months; keep a working catheter if still needed'],
        ['Occlusion, fibrin sheath', 'Common over time', 'Alteplase 2 mg dwell; linogram; exchange with sheath disruption'],
        ['Pinch-off, fracture, pocket erosion', 'Rare', 'Retrieve fragments with a snare']
      ] } },
      { h: 'Evidence', items: [
        '**MAGIC** (RAND/UCLA appropriateness method): defines device choice by infusate and duration; discourages PICCs for short courses and in CKD.',
        '**PICC thrombosis meta-analysis** (Chopra et al., Lancet 2013): PICCs carried a higher risk of DVT than other central catheters, especially in critically ill and cancer patients.',
        'Ultrasound guidance reduces failed attempts, arterial puncture and pneumothorax compared with landmark techniques (consistent across trials and meta-analyses).',
        'Ports have the lowest bloodstream infection rate of long-term devices for intermittent use.'
      ] },
      { h: 'Follow-up', items: [
        'Document device, length, tip position and lock solution; give patient information and an alert card for ports.',
        'Flush ports every 4–12 weeks when not in use (local protocol); dressings and site checks weekly for external catheters.',
        'Dysfunction: try repositioning and alteplase dwell; then linogram and exchange.',
        'Remove any central device promptly when no longer needed.'
      ] }
    ],
    refs: ['Chopra V et al. The Michigan Appropriateness Guide for Intravenous Catheters (MAGIC). Ann Intern Med 2015;163(6 Suppl):S1–40.', 'Gorski LA et al. Infusion Therapy Standards of Practice, 8th edition. J Infus Nurs 2021;44(1S):S1–224.', 'Chopra V et al. Risk of venous thromboembolism associated with PICCs: systematic review and meta-analysis. Lancet 2013;382:311–25.', 'Mermel LA et al. IDSA clinical practice guidelines for the diagnosis and management of intravascular catheter-related infection. Clin Infect Dis 2009;49:1–45.', 'Lok CE et al. KDOQI Clinical Practice Guideline for Vascular Access: 2019 Update. Am J Kidney Dis 2020.', 'Patel IJ et al. SIR consensus guidelines for the periprocedural management of thrombotic and bleeding risk, part II. J Vasc Interv Radiol 2019.']
  });

})(window.IR);
