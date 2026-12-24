/* Neurointerventional procedure deep dives: thrombectomy, aneurysm treatment, carotid stenting, diagnostic angiography,
   AVM/dAVF embolisation, MMA embolisation and venous sinus stenting.
   Condensed from society guidelines and trials; verify against current documents and local protocols. */
(function (IR) {

  /* ======================= Mechanical thrombectomy ======================= */
  IR.proc({
    id: 'mt', title: 'Mechanical thrombectomy (MT)', cat: 'Neuro · Stroke',
    summary: 'Endovascular clot retrieval for acute ischaemic stroke due to large vessel occlusion, using stent retrievers, aspiration or both.',
    source: 'AHA/ASA acute ischaemic stroke guideline (2019 update and later focused updates); ESO–ESMINT thrombectomy guideline (2019, 2023 expanded-window update); trials 2015–2025',
    tags: ['mt', 'evt', 'thrombectomy', 'stroke', 'lvo', 'large vessel occlusion', 'stent retriever', 'aspiration', 'adapt', 'basilar', 'm1', 'ica', 'mevo'],
    related: ['evt', 'ivt', 'nihss', 'aspects', 'mtici', 'mrs', 'ctpmismatch', 'lytic'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Main indication', 'Anterior circulation LVO (ICA, M1) with NIHSS ≥6, pre-stroke mRS 0–1, ASPECTS ≥6, groin puncture within 6 h'],
        ['Extended window', '6–24 h with clinical–imaging mismatch (DAWN, DEFUSE 3 criteria)'],
        ['Large core', 'ASPECTS 3–5 (or core ≥50–70 mL) benefit shown within 24 h in selected patients'],
        ['Posterior circulation', 'Basilar occlusion with NIHSS ≥10 within 24 h (ATTENTION, BAOCHE)'],
        ['Access', 'Transfemoral 8–9 Fr balloon guide or 6 Fr long sheath + aspiration catheter; transradial alternative'],
        ['Endpoint', 'eTICI 2b50 or better — aim for 2c/3 in as few passes as possible'],
        ['Expected result', 'Functional independence (mRS 0–2) at 90 days ~46% vs ~26% with medical care alone (HERMES); NNT ≈2.6 for one-point mRS shift']
      ] } },
      { h: 'Indications', items: [
        '**0–6 h, anterior circulation**: occlusion of the ICA or M1, pre-stroke mRS 0–1, NIHSS ≥6, ASPECTS ≥6, age ≥18 (Class I, AHA/ASA).',
        '**6–16 h**: meets DEFUSE 3 criteria (core <70 mL, mismatch ratio ≥1.8, mismatch volume ≥15 mL). **6–24 h**: meets DAWN clinical–core mismatch (age- and NIHSS-dependent core <21–51 mL).',
        '**Large core (ASPECTS 3–5 or core ≥50 mL)**: RESCUE-Japan LIMIT, SELECT2, ANGEL-ASPECT, TENSION and LASTE showed benefit up to 24 h in selected patients without significant mass effect.',
        '**Basilar artery occlusion**: NIHSS ≥10 (or ≥6 in some protocols), pc-ASPECTS ≥6, within 12–24 h of onset (ATTENTION, BAOCHE).',
        'Reasonable in selected M2 occlusions of the dominant trunk. **Medium and distal vessel occlusions (non-dominant M2, M3, ACA, PCA)**: ESCAPE-MeVO and DISTAL (2025) showed no benefit of routine EVT — individualise.',
        'Give IV thrombolysis to eligible patients without delaying thrombectomy (bridging).'
      ] },
      { h: 'Contraindications', items: [
        'Intracranial haemorrhage on imaging; established large infarct with mass effect or midline shift.',
        'No target occlusion on CTA (or occlusion not reachable); severe pre-stroke disability or terminal illness (individualise).',
        'Relative: extensive bilateral infarction, very tortuous or occluded access without alternative route, contrast anaphylaxis (premedicate — do not delay), severe uncorrected coagulopathy (MT itself is not contraindicated by anticoagulation).',
        'Unknown-onset or wake-up stroke is not a contraindication: select with perfusion or clinical–core mismatch.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        '**Time is brain**: target door-to-groin <60 min (transfer patients <30 min door-in-door-out-to-groin ideals). Activate the team on CTA, not after.',
        'Non-contrast CT (ASPECTS) + CTA head and neck from the arch (occlusion site, tandem lesion, access anatomy); CT perfusion or MRI DWI/PWI for late or unknown windows.',
        'NIHSS, pre-stroke mRS, last known well, weight, anticoagulant use, glucose. Do not wait for creatinine.',
        'IV thrombolysis decision (alteplase 0.9 mg/kg or tenecteplase 0.25 mg/kg) in parallel.',
        'Anaesthesia: conscious sedation or general anaesthesia per patient and local practice; RCTs (SIESTA, GOLIATH, ANSTROKE, AMETIS) found similar or better outcomes with GA when it is delivered quickly with tight BP control.',
        'Blood pressure ≤185/110 before and during the procedure.'
      ] },
      { h: 'Relevant anatomy', items: [
        'Assess the arch type (I–III, bovine arch) and great vessel tortuosity on CTA — it drives guide and access choice (radial for type III or severe tortuosity).',
        '**Tandem lesions** (extracranial ICA occlusion or stenosis + intracranial LVO): treat intracranial first (“distal first”) or stent/angioplasty the ICA first — both acceptable; acute stenting needs antiplatelet therapy with ICH risk.',
        'Collateral status (Tan, ASITN, multiphase CTA) predicts core growth and outcome; leptomeningeal ACA–MCA and PCA–MCA collaterals sustain the penumbra. See the pial collaterals page.',
        '**Fetal PCA** and posterior communicating artery size matter in ICA terminus and basilar occlusions.',
        'Intracranial atherosclerotic disease (ICAD) underlying occlusion: common in Asian populations; suspect when there is re-occlusion or a residual fixed stenosis.'
      ] },
      { h: 'Technique', items: [
        '**Access**: common femoral (micropuncture, ultrasound guided) with 8–9 Fr balloon guide catheter or 6 Fr long sheath; radial access with a 6–7 Fr system for difficult arches.',
        'Diagnostic run of the target vessel only (minimise time); confirm occlusion site and collaterals.',
        '**Stent retriever**: cross the clot with a 0.014 wire and 0.021–0.027 microcatheter; deploy the stent retriever covering the clot (proximal third of the device beyond it), wait 3–5 min, retrieve with proximal flow arrest (balloon guide) and aspiration.',
        '**Contact aspiration (ADAPT)**: advance a large-bore aspiration catheter (0.068–0.088 inch) to the face of the clot; aspirate for 60–90 s before slow withdrawal. ASTER and COMPASS showed non-inferiority to stent retrievers.',
        '**Combined (Solumbra/SAVE)**: stent retriever + aspiration catheter in tandem, common for large or firm clots and ICA terminus occlusions.',
        'Reassess after each pass with eTICI; limit passes (first-pass effect is strongest predictor; consider rescue after 3–5 failed passes).',
        '**Rescue for ICAD**: angioplasty ± stenting, or intra-arterial GPIIb/IIIa inhibitor in selected cases; balance against haemorrhage risk.',
        'Close the femoral puncture with a closure device or manual compression; post-procedure flat-panel CT for haemorrhage or contrast staining if concerned.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Symptomatic ICH', '~4–6% (similar to medical arm in early-window trials; higher in large core trials)', 'Stop antithrombotics, reverse thrombolysis, tight BP control'],
        ['Embolisation to a new territory (ENT)', '~1–9%', 'Reduced with balloon guide and aspiration; treat if accessible'],
        ['Vessel perforation or SAH', '~1–5%', 'Reverse heparin, balloon tamponade, coil or glue sacrifice in extreme cases'],
        ['Dissection or vasospasm', '~1–4%', 'Usually self-limiting; IA vasodilator for spasm'],
        ['Access-site complications', '~1–5%', 'Femoral haematoma, pseudoaneurysm; fewer with radial access'],
        ['Reperfusion injury / malignant oedema', 'Variable', 'Large cores; consider decompressive craniectomy'],
        ['Contrast nephropathy', 'Uncommon', 'Do not delay treatment for creatinine']
      ] } },
      { h: 'Evidence', items: [
        '**2015 trials** (MR CLEAN, ESCAPE, SWIFT PRIME, EXTEND-IA, REVASCAT) — pooled in **HERMES**: mRS 0–2 at 90 days 46% vs 26.5%; NNT 2.6 for one-point mRS shift.',
        '**DAWN** (6–24 h) and **DEFUSE 3** (6–16 h): large benefit with imaging selection, extending the window to 24 h.',
        '**Large core**: RESCUE-Japan LIMIT, SELECT2, ANGEL-ASPECT (2022–2023), TENSION and LASTE (2023–2024) — benefit with ASPECTS 3–5 and in some cases lower.',
        '**Basilar**: BEST and BASICS were inconclusive; ATTENTION and BAOCHE (2022) showed benefit within 12–24 h.',
        '**Bridging IVT**: SWIFT-DIRECT and DIRECT-SAFE did not show non-inferiority of direct MT; IVT remains recommended when eligible.',
        '**MeVO**: ESCAPE-MeVO and DISTAL (2025) found no benefit for routine EVT of medium or distal vessel occlusions.'
      ] },
      { h: 'Follow-up', items: [
        'Neuro checks every 15 min for 2 h, then hourly; BP targets per reperfusion (avoid aggressive lowering <140 systolic after successful recanalisation — ENCHANTED2/MT, OPTIMAL-BP, BP-TARGET).',
        'CT or MRI at 24 h before starting antithrombotics; groin and distal pulse checks.',
        'Stroke unit care, swallow screen, mechanism work-up (echo, ECG monitoring, vessel imaging) and secondary prevention.',
        'Record eTICI, number of passes, door-to-groin and groin-to-reperfusion times; NIHSS at 24 h and mRS at 90 days.'
      ] }
    ],
    refs: ['Powers WJ et al. Guidelines for the early management of acute ischemic stroke: 2019 update. Stroke 2019;50:e344–e418.', 'Goyal M et al. HERMES meta-analysis. Lancet 2016;387:1723–31.', 'Nogueira RG et al. DAWN. N Engl J Med 2018;378:11–21.', 'Albers GW et al. DEFUSE 3. N Engl J Med 2018;378:708–18.', 'Sarraj A et al. SELECT2. N Engl J Med 2023;388:1259–71.', 'Huo X et al. ANGEL-ASPECT. N Engl J Med 2023;388:1272–83.', 'Yoshimura S et al. RESCUE-Japan LIMIT. N Engl J Med 2022;386:1303–13.', 'Tao C et al. ATTENTION. N Engl J Med 2022;387:1361–72.', 'Jovin TG et al. BAOCHE. N Engl J Med 2022;387:1373–84.', 'Turc G et al. ESO–ESMINT guidelines on mechanical thrombectomy. J Neurointerv Surg 2019 / Eur Stroke J 2019.']
  });

  /* ======================= Aneurysm coiling ======================= */
  IR.proc({
    id: 'coil', title: 'Endovascular aneurysm coiling', cat: 'Neuro · Aneurysm',
    summary: 'Endosaccular occlusion of intracranial aneurysms with detachable coils, alone or with balloon or stent assistance, and intrasaccular flow disruption (WEB).',
    source: 'AHA/ASA aSAH guideline (2023); AHA/ASA unruptured aneurysm guideline (2015); ESO aSAH guideline (2013); ISAT and later series',
    tags: ['coil', 'coiling', 'aneurysm', 'sah', 'subarachnoid', 'balloon remodeling', 'balloon remodelling', 'stent-assisted', 'web', 'intrasaccular', 'raymond'],
    related: ['sah', 'uia', 'raymond', 'hunthess', 'wfns', 'mfisher', 'phases', 'fd'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Main indication', 'Ruptured aneurysm suitable for both clipping and coiling (coiling preferred, ISAT); selected unruptured aneurysms'],
        ['Timing', 'Ruptured: secure as early as feasible, ideally <24 h'],
        ['Access', 'Femoral or radial, 6 Fr guide (tri-axial with intermediate catheter for distal aneurysms)'],
        ['Devices', 'Detachable platinum coils; compliant remodelling balloon; neck-bridging stent; WEB for wide-neck bifurcation aneurysms'],
        ['Endpoint', 'Raymond–Roy class 1 (complete) or 2 (residual neck); avoid parent vessel compromise'],
        ['Setting', 'General anaesthesia, systemic heparin (after first coils in ruptured cases per practice)'],
        ['Expected result', 'Recurrence ~20% and retreatment ~10% over follow-up; higher for large, wide-neck and ruptured aneurysms']
      ] } },
      { h: 'Indications', items: [
        '**Ruptured aneurysm**: endovascular coiling is preferred when the aneurysm is suitable for both (ISAT: lower death or dependency at 1 year).',
        'Favour coiling in elderly patients, poor clinical grade (Hunt and Hess 4–5, WFNS 4–5), posterior circulation (basilar tip) and vasospasm.',
        'Favour clipping with large intraparenchymal haematoma needing evacuation, MCA aneurysms with complex branch incorporation, or very wide-neck lesions unsuitable for assisted techniques.',
        '**Unruptured aneurysm**: treat based on rupture risk (PHASES, ELAPSS for growth), symptoms (cranial nerve palsy), growth, and patient factors versus procedural risk (UIATS).',
        '**WEB**: wide-neck bifurcation aneurysms (MCA, basilar apex, ICA terminus, AComm), avoids antiplatelets in ruptured cases.'
      ] },
      { h: 'Contraindications', items: [
        'Unfavourable geometry for coils without stent or balloon options (e.g. very small <2 mm ruptured blister aneurysms — consider flow diversion or surgery).',
        'Stent-assisted coiling in acute SAH: relative contraindication because dual antiplatelets raise haemorrhage risk with EVD or surgery.',
        'Uncontrolled contrast allergy or access impossibility; mass-effect haematoma requiring surgery.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'CT, CTA ± DSA with 3D rotational angiography to define size, neck, dome-to-neck ratio (>2 favours simple coiling), branches and parent vessel.',
        'Ruptured: grade with Hunt and Hess or WFNS and modified Fisher; EVD if hydrocephalus; BP control (systolic <160 commonly), nimodipine, reversal of anticoagulants.',
        'Unruptured, stent or flow-diverter planned: dual antiplatelets 5–7 days with platelet function testing (P2Y12 reaction units) per local practice.',
        'Consent: thromboembolic events, intraprocedural rupture, incomplete occlusion, recurrence, need for retreatment and follow-up imaging.'
      ] },
      { h: 'Relevant anatomy', items: [
        'Common sites: AComm (~30–35%), PComm (~25%), MCA bifurcation (~20%), basilar apex (~5–10%), PICA, ICA ophthalmic and carotid cave.',
        'Assess the neck in working projections that separate the neck from parent vessel and branches (3D rotational angiography).',
        'Perforators near basilar apex (thalamoperforators), AComm (recurrent artery of Heubner, hypothalamic perforators) and PComm (anterior choroidal) are at risk.',
        'Bleb or daughter sac usually marks the rupture point.'
      ] },
      { h: 'Technique', items: [
        '**Guide**: 6 Fr guide in the distal cervical ICA or vertebral artery; intermediate catheter for support in tortuous anatomy.',
        '**Microcatheter**: shaped to aneurysm geometry (steam shaping), navigated over a 0.014 wire; position in the proximal-to-mid sac without tension.',
        '**Framing coil**: 3D coil sized to the sac diameter forms a basket that covers the neck; then filling and finishing coils of decreasing size.',
        '**Balloon remodelling**: inflate a compliant balloon across the neck during each coil deployment; deflate to check stability.',
        '**Stent-assisted coiling**: deploy a neck-bridging stent (laser-cut or braided; Y-stenting for bifurcations) then coil through the struts (jailing) or after crossing; requires DAPT.',
        '**WEB**: size to the sac width and height on 3D; the device sits in the aneurysm and disrupts inflow at the neck. Single antiplatelet often sufficient for unruptured cases.',
        'Check parent vessel and distal runs throughout; detect coil protrusion or thrombus early (IA GPIIb/IIIa inhibitor for thrombus).',
        '**Intraprocedural rupture**: do not withdraw the coil; continue coiling rapidly, reverse heparin with protamine, inflate the balloon if present, place EVD if needed.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Thromboembolic events', '~5–10% radiographic; ~2–5% symptomatic', 'Heparin, antiplatelets for stents; GPIIb/IIIa rescue'],
        ['Intraprocedural rupture', '~2–5% ruptured, <1% unruptured', 'Mortality up to ~30–40% in ruptured cases'],
        ['Coil protrusion or migration', '~1–2%', 'Snare retrieval or stent to pin the coil'],
        ['Parent or branch occlusion', '~1–3%', 'Higher in wide-neck and bifurcation aneurysms'],
        ['Aneurysm recurrence', '~20% (higher in ruptured, large, wide neck)', 'Retreatment ~10%'],
        ['Re-bleeding after coiling', '<1% per year after the first year', 'Higher with incomplete occlusion'],
        ['Access site complications', '~1–2%', '']
      ] } },
      { h: 'Evidence', items: [
        '**ISAT** (2002): ruptured aneurysms suitable for either: death or dependency at 1 year 23.7% coiling vs 30.6% clipping; long-term follow-up confirmed survival benefit with a small excess of late rebleeding after coiling.',
        '**BRAT**: higher crossover from coiling to clipping, similar long-term outcomes; anatomy dictates suitability.',
        '**CARAT**: rebleeding risk related to degree of occlusion after treatment.',
        '**WEB** prospective studies (WEBCAST, French Observatory, WEB-IT): adequate occlusion ~80–85% at 1 year with low morbidity.',
        'Stent-assisted coiling improves durable occlusion in wide-neck aneurysms at the cost of slightly higher thromboembolic risk.'
      ] },
      { h: 'Follow-up', items: [
        'Ruptured: neurocritical care for vasospasm (days 3–14): transcranial Doppler (Lindegaard ratio), euvolaemia, nimodipine for 21 days; IA vasodilators or angioplasty for refractory vasospasm.',
        'Imaging follow-up with MRA (TOF or contrast-enhanced) or DSA at ~6 months, then 12–24 months and longer for incomplete occlusion; record Raymond–Roy class.',
        'Stent cases: DAPT 3–6 months, then single antiplatelet long term (local protocol).',
        'Retreat significant recanalisation (Raymond–Roy 3 or growth of the remnant).'
      ] }
    ],
    refs: ['Hoh BL et al. 2023 Guideline for the management of patients with aneurysmal subarachnoid hemorrhage. Stroke 2023;54:e314–e370.', 'Molyneux A et al. ISAT. Lancet 2002;360:1267–74.', 'Molyneux AJ et al. ISAT long-term follow-up. Lancet 2015;385:691–7.', 'Thompson BG et al. Guidelines for the management of patients with unruptured intracranial aneurysms. Stroke 2015;46:2368–400.', 'Roy D, Milot G, Raymond J. Stroke 2001;32:1998–2004.']
  });

  /* ======================= Flow diversion ======================= */
  IR.proc({
    id: 'fd', title: 'Flow diversion for intracranial aneurysms', cat: 'Neuro · Aneurysm',
    summary: 'Low-porosity braided stents placed in the parent artery to redirect flow, promote intra-aneurysmal thrombosis and remodel the neck with endothelialisation.',
    source: 'Device trials (PUFS, PREMIER, ASPIRe, SCENT and others); ESMINT and SNIS position statements',
    tags: ['fd', 'flow diverter', 'flow diversion', 'pipeline', 'surpass', 'fred', 'aneurysm', 'wide neck', 'fusiform', 'dissecting'],
    related: ['uia', 'coil', 'raymond', 'okm', 'phases', 'anticoag'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Main indication', 'Large or giant, wide-neck, fusiform or dissecting aneurysms of the ICA (petrous to superior hypophyseal)'],
        ['Expanded use', 'Small wide-neck ICA aneurysms, posterior circulation, distal (MCA/ACA) and blister aneurysms in selected cases'],
        ['Access', 'Femoral or radial; 6 Fr guide + intermediate catheter + 0.027 microcatheter'],
        ['Antiplatelet', 'DAPT before and after (typically ≥6 months), then single antiplatelet'],
        ['Endpoint', 'Good wall apposition, full neck coverage; contrast stagnation in the sac (OKM grading)'],
        ['Expected result', 'Complete occlusion ~75–85% at 1 year, rising to ~90–95% at 5 years']
      ] } },
      { h: 'Indications', items: [
        'Unruptured large (≥10 mm) or giant (≥25 mm) wide-neck aneurysms of the ICA, where coiling has high recurrence.',
        'Fusiform, dissecting and blister aneurysms (careful in acute SAH because of DAPT).',
        'Recurrent aneurysms after coiling or clipping.',
        'Off-label or newer approvals: small aneurysms, posterior circulation saccular or fusiform aneurysms (higher risk of perforator infarction in basilar trunk), MCA bifurcation (branch occlusion risk).'
      ] },
      { h: 'Contraindications', items: [
        'Inability to take DAPT; active bleeding or planned major surgery.',
        'Acute SAH: relative — prefer coiling or clipping when feasible.',
        'Bifurcation aneurysms where a branch arises from the sac (risk of branch occlusion); severely tortuous anatomy preventing safe delivery.',
        'Giant aneurysms with significant mass effect: delayed rupture and worsening oedema reported; consider adjunctive coiling.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        '3D rotational angiography: parent vessel diameters proximal and distal, landing zones, neck, side branches (ophthalmic, PComm, anterior choroidal).',
        'DAPT (e.g. aspirin + clopidogrel, or ticagrelor/prasugrel) for 5–7 days; platelet function testing to identify clopidogrel non-responders.',
        'Baseline neurological and visual exam (ophthalmic segment aneurysms); MRI for baseline infarcts.',
        'Consent: thromboembolic stroke, delayed rupture, parenchymal haemorrhage, in-stent stenosis, branch occlusion, incomplete occlusion.'
      ] },
      { h: 'Relevant anatomy', items: [
        'ICA segments (Bouthillier C1–C7); ophthalmic and superior hypophyseal arteries arise from the paraclinoid segment and are usually covered safely.',
        'Anterior choroidal and lenticulostriate perforators: covering is generally tolerated but small infarct risk.',
        'Basilar trunk perforators (pontine) are at higher risk with flow diversion.',
        'PComm covered by the device may occlude if fetal-type PCA is absent; fetal PComm may keep the aneurysm patent.'
      ] },
      { h: 'Technique', items: [
        'Triaxial system: long sheath/guide, distal access catheter in the cavernous or petrous ICA, 0.027 microcatheter navigated past the aneurysm.',
        'Size the device to the larger landing zone diameter; length to cover the neck with ≥3–5 mm on each side (account for foreshortening).',
        'Deploy by unsheathing and pushing to achieve good wall apposition, especially at curves; avoid stretching across the neck.',
        'Confirm apposition with high-resolution cone-beam CT (contrast-enhanced VasoCT); balloon angioplasty or wire massage for malapposition.',
        'Adjunctive coils for large aneurysms or those at high rupture risk (lowers delayed rupture concern).',
        'Heparinise during the case (ACT 250–300 s); GPIIb/IIIa inhibitor ready for in-stent thrombus.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Ischaemic stroke', '~3–6%', 'Higher in posterior circulation and with DAPT non-response'],
        ['Delayed aneurysm rupture', '~1%', 'Mainly giant aneurysms; usually in first weeks'],
        ['Intraparenchymal haemorrhage (remote)', '~1–2%', 'Ipsilateral, often within days; DAPT-related'],
        ['In-stent stenosis', '~5–10%', 'Usually asymptomatic and regresses'],
        ['Side-branch occlusion', 'Variable', 'Usually asymptomatic for ophthalmic artery'],
        ['Mortality and major morbidity', '~4–6% overall (lower in small anterior aneurysms)', '']
      ] } },
      { h: 'Evidence', items: [
        '**PUFS**: large and giant ICA aneurysms — complete occlusion 73.6% at 180 days; 5-year occlusion 95%; major ipsilateral stroke or death 5.6%.',
        '**PREMIER** and later device registries: small and medium wide-neck ICA aneurysms with high occlusion (~76–82% at 1 year) and low morbidity (~2%).',
        'Meta-analyses: occlusion ~76% at follow-up; morbidity ~5% and mortality ~4%, higher for posterior circulation and fusiform lesions.',
        'Surface-modified devices aim to allow single antiplatelet therapy, including in acute SAH; evidence is emerging.'
      ] },
      { h: 'Follow-up', items: [
        'DAPT ≥6 months (some 3–12 months), then aspirin indefinitely or ≥1 year per local protocol.',
        'DSA or MRA/CTA at 6 and 12 months; grade occlusion (OKM or Raymond–Roy).',
        'Persistent filling at 12 months: consider retreatment (additional device or coils).',
        'Counsel about new headache or neurological change in the first weeks (delayed rupture or haemorrhage).'
      ] }
    ],
    refs: ['Becske T et al. Pipeline for uncoilable or failed aneurysms (PUFS). Radiology 2013;267:858–68.', 'Becske T et al. PUFS 5-year results. Neurosurgery 2017.', 'Hanel RA et al. PREMIER. J Neurointerv Surg 2020.', "O'Kelly CJ et al. A novel grading scale for the angiographic assessment of intracranial aneurysms treated using flow diverting stents. Interv Neuroradiol 2010."]
  });

  /* ======================= Carotid stenting ======================= */
  IR.proc({
    id: 'cas', title: 'Carotid artery stenting (CAS)', cat: 'Neuro · Carotid',
    summary: 'Transfemoral or transradial stenting of the cervical internal carotid artery with embolic protection, and transcarotid revascularisation (TCAR) with flow reversal.',
    source: 'ESVS carotid guidelines (2023); AHA/ASA secondary prevention guideline (2021); SVS carotid guidelines (2021); CREST, ICSS, ACST-2, CREST-2',
    tags: ['cas', 'carotid', 'stent', 'stenting', 'tcar', 'embolic protection', 'endarterectomy', 'cea', 'stenosis', 'nascet'],
    related: ['carotid', 'nascet', 'carotidus', 'arch', 'mt', 'anticoag'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Symptomatic', '50–99% NASCET stenosis with TIA or non-disabling stroke within 6 months; treat within 14 days'],
        ['Asymptomatic', '60/70–99% in selected patients with life expectancy >5 years and low procedural risk'],
        ['Choice vs CEA', 'CEA generally preferred if symptomatic and age >70; CAS favoured for high surgical risk anatomy'],
        ['Access', 'Femoral 6 Fr long sheath or 8 Fr guide; radial; TCAR via direct common carotid cut-down'],
        ['Embolic protection', 'Distal filter, proximal occlusion (flow arrest), or flow reversal (TCAR)'],
        ['Antiplatelet', 'DAPT (aspirin + clopidogrel) ≥3–5 days before and ≥1 month after'],
        ['Target risk', 'Stroke/death ≤6% symptomatic, ≤3% asymptomatic']
      ] } },
      { h: 'Indications', items: [
        '**Symptomatic 50–99%** stenosis when CEA is high risk: hostile neck (prior radiation, radical neck dissection, tracheostomy), restenosis after CEA, high lesion above C2, low lesion below the clavicle, contralateral laryngeal nerve palsy.',
        'Medical high risk for surgery (severe cardiac or pulmonary disease) — though TCAR and CEA under local anaesthetic are options.',
        '**Asymptomatic**: selected patients with 70–99% stenosis and features of higher stroke risk (silent infarcts, plaque progression, intraplaque haemorrhage on MRI, microemboli on TCD, contralateral occlusion); CREST-2 informs the role versus intensive medical therapy.',
        '**Acute**: tandem occlusion during thrombectomy; carotid dissection with flow-limiting stenosis or recurrent ischaemia despite medical therapy; carotid blowout syndrome (covered stent).'
      ] },
      { h: 'Contraindications', items: [
        'Age >70–80 with symptomatic disease (higher periprocedural stroke with transfemoral CAS; consider CEA or TCAR).',
        'Type III or heavily diseased arch, severe tortuosity of the CCA/ICA, heavy circumferential calcification, long or string-sign lesions, intraluminal thrombus (transfemoral route).',
        'Inability to take DAPT; recent large infarct (haemorrhagic transformation risk).',
        'Near occlusion with distal collapse: benefit of revascularisation uncertain.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Duplex ultrasound plus CTA or MRA arch to skull base (degree of stenosis by NASCET, plaque, arch type, tortuosity).',
        'Neurological assessment (NIHSS, mRS) by an independent assessor; MRI for recent infarct burden.',
        'DAPT load (e.g. clopidogrel 300–600 mg) if not on it; statin; BP control.',
        'Cardiac assessment for bradycardia/hypotension risk; atropine ready.'
      ] },
      { h: 'Relevant anatomy', items: [
        'Carotid bifurcation usually at C3–C4; the carotid sinus baroreceptors cause bradycardia and hypotension during balloon dilation.',
        'Arch types I–III and bovine variants change catheter choice; a type III arch raises transfemoral CAS stroke risk.',
        'Distal ICA landing zone for the filter needs a straight segment ~3–4 cm beyond the lesion.',
        'For TCAR: CCA ≥5 cm clavicle to bifurcation and CCA diameter ≥6 mm.'
      ] },
      { h: 'Technique', items: [
        'Heparin to ACT 250–300 s.',
        'Place a 6 Fr long sheath or 8 Fr guide in the distal CCA (exchange over a stiff wire in the ECA).',
        '**Embolic protection**: distal filter beyond the lesion, or proximal protection (CCA + ECA balloon occlusion) for symptomatic soft plaque, or TCAR flow reversal into the femoral vein.',
        'Pre-dilation with a small balloon (2.5–4 mm) for tight stenosis; give atropine before dilation for bradycardia.',
        'Self-expanding stent sized to the CCA (tapered or straight); closed-cell or mesh-covered (dual-layer) stents for embolic plaque.',
        'Post-dilate modestly (≤5 mm); accept ≤20–30% residual stenosis to limit embolisation and haemodynamic depression.',
        'Retrieve the filter; final cervical and intracranial angiography to exclude branch occlusion.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Stroke (any) at 30 days', '~2–4% asymptomatic; ~4–8% symptomatic', 'Higher in elderly and with transfemoral access'],
        ['Myocardial infarction', '~1%', 'Lower than CEA'],
        ['Haemodynamic depression', '~10–40% (bradycardia, hypotension)', 'Atropine, fluids, vasopressors; usually transient'],
        ['Hyperperfusion syndrome / ICH', '~1%', 'Strict BP control especially after high-grade stenosis'],
        ['Restenosis', '~5–10% at 2–5 years', 'Usually asymptomatic'],
        ['Cranial nerve injury', 'Rare with CAS (vs ~5% after CEA)', '']
      ] } },
      { h: 'Evidence', items: [
        '**CREST** (2010): composite stroke, MI or death similar for CAS and CEA; more periprocedural stroke with CAS and more MI with CEA; CEA better in patients >70.',
        '**ICSS** and **EVA-3S**: higher early stroke with CAS in symptomatic patients.',
        '**ACST-2** (2021): asymptomatic stenosis — CAS and CEA had similar long-term stroke rates.',
        '**CREST-2** (2025): asymptomatic high-grade stenosis — stenting plus intensive medical management lowered stroke versus medical therapy alone, whereas CEA did not show a significant difference; interpret with current guidance.',
        '**TCAR** registries (VQI-TSP, ROADSTER): low stroke rates (~1–2%), comparable to CEA in high-risk patients.'
      ] },
      { h: 'Follow-up', items: [
        'Haemodynamic monitoring for 6–24 h; target systolic BP per local protocol (avoid hyperperfusion).',
        'DAPT 1–3 months, then single antiplatelet lifelong; high-intensity statin.',
        'Duplex at 1 month, 6–12 months, then yearly.',
        'Independent neurological assessment within 30 days.'
      ] }
    ],
    refs: ['Naylor R et al. ESVS 2023 clinical practice guidelines on the management of atherosclerotic carotid and vertebral artery disease. Eur J Vasc Endovasc Surg 2023;65:7–111.', 'Brott TG et al. CREST. N Engl J Med 2010;363:11–23.', 'International Carotid Stenting Study investigators. Lancet 2010;375:985–97.', 'Halliday A et al. ACST-2. Lancet 2021;398:1065–73.', 'Kleindorfer DO et al. 2021 AHA/ASA secondary stroke prevention guideline. Stroke 2021;52:e364–e467.', 'CREST-2 investigators. N Engl J Med 2025.']
  });

  /* ======================= Diagnostic cerebral angiography ======================= */
  IR.proc({
    id: 'dca', title: 'Diagnostic cerebral angiography', cat: 'Neuro · Stroke',
    summary: 'Catheter digital subtraction angiography (DSA) of the cervical and intracranial vessels — the reference standard for aneurysms, AVMs, dAVFs, vasculitis and vasospasm.',
    source: 'ACR–ASNR–SIR–SNIS practice parameter for diagnostic cervicocerebral angiography; complication series 2003–2020',
    tags: ['dca', 'dsa', 'angiogram', 'angiography', 'cerebral', 'catheter', '4-vessel', 'six-vessel', 'diagnostic', '3d rotational'],
    related: ['cow', 'arch', 'segments', 'access', 'contrast', 'radiation', 'avme', 'coil'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Indications', 'Aneurysm, AVM, dAVF, vasculitis, vasospasm, pre-surgical planning, venous studies, follow-up after treatment'],
        ['Access', 'Femoral 4–5 Fr sheath; radial 5 Fr increasingly used'],
        ['Catheters', 'Vertebral/Berenstein for simple arches; Simmons 2 or Vitek for complex arches'],
        ['Vessels', '“Six-vessel” study: both ICAs, ECAs and vertebrals (or targeted)'],
        ['Setting', 'Local anaesthesia ± light sedation; day case'],
        ['Risk', 'Permanent neurological deficit ~0.1–0.5%; any neurological event ~0.3–1.3%']
      ] } },
      { h: 'Indications', items: [
        'Non-traumatic SAH with negative or equivocal CTA (and repeat DSA at 1–2 weeks if the first is negative in non-perimesencephalic pattern).',
        'Characterisation and treatment planning of AVMs (Spetzler–Martin), dAVFs (Cognard/Borden) and complex aneurysms.',
        'Suspected CNS vasculitis or RCVS; moyamoya assessment; vasospasm diagnosis and treatment.',
        'Follow-up after aneurysm coiling or flow diversion; spinal angiography for spinal dAVF.',
        'Pre-operative tumour assessment and embolisation; balloon test occlusion; venous sampling (petrosal).'
      ] },
      { h: 'Contraindications', items: [
        'Relative: severe contrast allergy (premedicate), renal impairment (minimise contrast), uncorrected coagulopathy, inability to lie flat or cooperate.',
        'Consider whether CTA or MRA would answer the question with less risk.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Review prior CTA/MRA for arch type, tortuosity and target; plan the minimal study that answers the question.',
        'Creatinine/eGFR, coagulation if on anticoagulants (low bleeding risk procedure by SIR 2019), allergy history.',
        'Baseline neurological exam; check groin pulses or radial patency (Barbeau test).',
        'Consent: stroke, dissection, groin or radial complications, contrast reaction, radiation.'
      ] },
      { h: 'Relevant anatomy', items: [
        'Aortic arch types I–III and variants (bovine arch, aberrant right subclavian, direct vertebral origin from arch).',
        'ICA segments (C1–C7), ECA branches and dangerous ECA–ICA anastomoses — see ECA–ICA anastomoses page.',
        'Circle of Willis variants: hypoplastic A1, fetal PCA, PComm infundibulum (≤3 mm, conical, vessel from apex) vs aneurysm.',
        'Standard views: AP and lateral; Towne for posterior fossa; oblique and 3D rotational for aneurysm necks.'
      ] },
      { h: 'Technique', items: [
        'Ultrasound-guided access; 4–5 Fr sheath; heparinised saline flush with meticulous air and clot management (double-flush technique).',
        'Select vessels over a hydrophilic wire with road-mapping; avoid wire advancement into a stenosed or diseased origin.',
        'Typical injections (rate/volume): CCA 6–8 mL at 4–5 mL/s; ICA 6–8 mL at 4–6 mL/s; ECA 4–6 mL at 2–3 mL/s; vertebral 5–6 mL at 3–4 mL/s.',
        'Frame rate 2–4 fps arterial, longer acquisition into the venous phase (≥10–15 s) for dAVF and venous disease.',
        '3D rotational angiography for aneurysms and treatment planning; reduce dose with low frame rate and collimation.',
        'Haemostasis with manual compression, closure device or radial band.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Transient neurological deficit', '~0.3–1%', 'Higher with age, atherosclerosis, long procedures'],
        ['Permanent neurological deficit', '~0.1–0.5%', ''],
        ['Arterial dissection', '~0.1–0.5%', 'Usually iatrogenic subintimal injection; antiplatelets'],
        ['Groin haematoma', '~1–4%', 'Pseudoaneurysm <1%'],
        ['Radial artery occlusion', '~1–5%', 'Patent haemostasis lowers risk'],
        ['Contrast reaction or nephropathy', 'Uncommon', '']
      ] } },
      { h: 'Evidence', items: [
        'Willinsky 2003 (2,899 procedures): neurological complications 1.3%, permanent 0.5%; risk higher in older patients and with cardiovascular disease.',
        '**Kaufmann 2007** (19,826 procedures): permanent neurological deficit ~0.1%; risk rose with age, atherosclerotic disease and longer procedures.',
        'Transradial cerebral angiography series show similar success with fewer access-site complications.'
      ] },
      { h: 'Follow-up', items: [
        'Bed rest 2–4 h after femoral access (1 h with closure device); neurological and access checks.',
        'Report: vessels studied, findings, injections and dose metrics, complications.',
        'Discharge same day with instructions on bleeding, groin swelling and neurological warning signs.'
      ] }
    ],
    refs: ['Willinsky RA et al. Neurologic complications of cerebral angiography: prospective analysis of 2,899 procedures. Radiology 2003;227:522–8.', 'Kaufmann TJ et al. Complications of diagnostic cerebral angiography: evaluation of 19,826 consecutive patients. Radiology 2007;243:812–9.', 'ACR–ASNR–SIR–SNIS practice parameter for the performance of diagnostic cervicocerebral catheter angiography in adults (latest revision).']
  });

  /* ======================= AVM and dAVF embolisation ======================= */
  IR.proc({
    id: 'avme', title: 'AVM and dural AV fistula embolisation', cat: 'Neuro · Malformations',
    summary: 'Transarterial or transvenous embolisation of brain arteriovenous malformations and dural arteriovenous fistulas, alone or before surgery or radiosurgery.',
    source: 'AHA scientific statement on brain AVMs (2017); ARUBA; SNIS standards; dAVF series',
    tags: ['avme', 'avm', 'arteriovenous malformation', 'davf', 'dural fistula', 'embolization', 'embolisation', 'onyx', 'nbca', 'glue', 'cognard', 'borden', 'ccf', 'carotid cavernous'],
    related: ['avm', 'spetzler', 'cognard', 'borden', 'barrow', 'ecaica', 'venous', 'dca'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Brain AVM', 'Adjunct before surgery or radiosurgery; curative alone mainly in small, few-feeder lesions; ruptured AVM treatment of high-risk features'],
        ['dAVF', 'Treat if cortical venous reflux (Borden II–III, Cognard IIb–V) or intolerable symptoms; curative embolisation common'],
        ['Embolics', 'Liquid: EVOH (Onyx, Squid, PHIL), n-BCA glue; coils for venous side; particles for pre-op tumour-like'],
        ['Access', 'Arterial femoral/radial; transvenous for many dAVFs (sinus or direct puncture)'],
        ['Endpoint', 'AVM: obliterate target compartments; dAVF: occlude the fistulous point and proximal draining vein'],
        ['Expected result', 'dAVF cure with EVOH ~70–90%; AVM cure with embolisation alone ~20–50% in selected lesions']
      ] } },
      { h: 'Indications', items: [
        '**Ruptured AVM**: treat haemorrhage source and associated aneurysms (intranidal or flow-related) to reduce early rebleeding.',
        '**Pre-surgical embolisation** of Spetzler–Martin grade II–III AVMs to reduce blood loss and occlude deep feeders.',
        '**Pre-radiosurgical** volume reduction (controversial — may reduce obliteration rates).',
        '**Unruptured AVM**: ARUBA favoured medical management for many; individualise for young patients with low-grade lesions (Spetzler–Martin I–II) or high-risk features.',
        '**dAVF**: cortical venous reflux, haemorrhage, venous hypertension, non-haemorrhagic neurological deficit, intolerable pulsatile tinnitus, ophthalmic symptoms (carotid–cavernous fistula).'
      ] },
      { h: 'Contraindications', items: [
        'AVM feeders that also supply eloquent cortex without safe distal access (en passage feeders).',
        'dAVF benign (Borden I) without symptoms: observe.',
        'Dangerous ECA–ICA or ECA–vertebral anastomoses that cannot be protected; cranial nerve supply (middle meningeal petrous branch to facial nerve, ascending pharyngeal neuromeningeal trunk).',
        'Uncorrectable coagulopathy; contrast allergy (premedicate).'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'MRI/MRA and 6-vessel DSA with 3D; superselective angiography to understand nidal compartments and venous drainage.',
        'Grading: Spetzler–Martin (and supplementary Lawton–Young) for AVMs; Cognard or Borden for dAVF; Barrow for CCF.',
        'Multidisciplinary decision with neurosurgery and radiosurgery.',
        'Consent: haemorrhage (venous outflow occlusion), stroke, cranial nerve palsy, catheter retention, incomplete treatment.'
      ] },
      { h: 'Relevant anatomy', items: [
        'AVM: arterial feeders (terminal, en passage, perforators), nidus (plexiform or fistulous), draining veins (superficial vs deep); deep drainage and venous stenosis increase rupture risk.',
        'dAVF: supplied by dural branches of the ECA (MMA, occipital, ascending pharyngeal), ICA (meningohypophyseal trunk, inferolateral trunk) and vertebral (posterior meningeal); drains into a sinus or cortical veins.',
        'Common dAVF sites: transverse–sigmoid sinus, cavernous sinus, tentorium (always high risk), anterior cranial fossa (ethmoidal, ophthalmic supply), superior sagittal sinus, craniocervical junction.',
        'Dangerous anastomoses: see ECA–ICA anastomoses page.'
      ] },
      { h: 'Technique', items: [
        '**Transarterial liquid embolisation (EVOH)**: DMSO-compatible microcatheter (detachable tip preferred) wedged in the feeder; slow injection with the plug-and-push technique; watch for reflux length and venous penetration.',
        '**n-BCA glue**: dilute with Lipiodol (e.g. 20–50%) depending on flow and distance; rapid single injection; withdraw the catheter promptly.',
        '**Pressure cooker technique**: coils or glue around the detachable tip to allow controlled EVOH injection with minimal reflux.',
        '**Transvenous dAVF embolisation**: navigate to the involved sinus or venous pouch; coils ± EVOH to occlude the fistulous compartment; sinus-preserving options include balloon-assisted transarterial injection.',
        '**AVM**: stage treatment (≤30–50% of nidus per session) to avoid perfusion pressure breakthrough; never occlude the draining vein before the nidus.',
        'Post-procedure CT to check for haemorrhage; BP control.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Haemorrhage', '~2–10% (AVM)', 'Venous outflow obstruction, pressure breakthrough, vessel perforation'],
        ['Ischaemic deficit', '~2–10% (AVM); ~2–5% (dAVF)', 'Reflux or non-target embolisation'],
        ['Cranial nerve palsy', '~1–5% (dAVF)', 'Facial (MMA petrosal branch), lower cranial nerves (APA)'],
        ['Retained microcatheter', 'Rare with detachable tips', 'Usually asymptomatic'],
        ['Overall permanent morbidity', '~5–10% AVM; ~2–4% dAVF', 'Higher with deep and eloquent lesions'],
        ['Venous thrombosis', 'Variable', 'After sinus occlusion']
      ] } },
      { h: 'Evidence', items: [
        '**ARUBA** (2014): unruptured brain AVMs — medical management had lower death or stroke at 33 months (10.1% vs 30.7%); criticised for short follow-up and mixed interventions.',
        'Cohorts report curative embolisation with EVOH in ~20–50% of selected small AVMs; transvenous curative approaches are being studied.',
        'dAVF: EVOH transarterial cure rates ~70–90%; cure rates differ by location and approach.'
      ] },
      { h: 'Follow-up', items: [
        'Neuro-ICU or HDU overnight with BP control after large AVM sessions.',
        'DSA after staged treatment and at 6–12 months to confirm obliteration; MRI for radiosurgery follow-up (obliteration may take 2–3 years).',
        'dAVF: DSA at 3–6 months; recurrence can occur with incomplete venous-side occlusion.'
      ] }
    ],
    refs: ['Mohr JP et al. ARUBA. Lancet 2014;383:614–21.', 'Derdeyn CP et al. Management of brain arteriovenous malformations: AHA/ASA scientific statement. Stroke 2017;48:e200–e224.', 'Spetzler RF, Martin NA. J Neurosurg 1986;65:476–83.', 'Cognard C et al. Radiology 1995;194:671–80.', 'Borden JA et al. J Neurosurg 1995;82:166–79.']
  });

  /* ======================= MMA embolisation ======================= */
  IR.proc({
    id: 'mmae', title: 'Middle meningeal artery embolisation (MMAE)', cat: 'Neuro · Hemorrhage',
    summary: 'Embolisation of the MMA to devascularise the membranes of chronic subdural haematoma, as an adjunct to surgery or as standalone treatment in selected patients.',
    source: 'EMBOLISE, MAGIC-MT and STEM randomised trials (2024); SNIS guidance',
    tags: ['mmae', 'mma', 'middle meningeal', 'subdural', 'csdh', 'chronic subdural', 'embolization', 'embolisation', 'onyx', 'particles'],
    related: ['mma', 'ecaica', 'anticoag', 'gcs', 'dca'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Main indication', 'Symptomatic chronic subdural haematoma (cSDH): adjunct to burr hole or craniotomy to reduce recurrence'],
        ['Standalone', 'Mild symptoms or non-surgical candidates (evidence evolving)'],
        ['Embolic', 'Liquid embolic (EVOH or n-BCA) or particles (150–300/250–355 µm) ± coils'],
        ['Access', 'Femoral or radial 5–6 Fr; microcatheter into the frontal and parietal MMA branches'],
        ['Endpoint', 'Occlusion of distal MMA branches with penetration into the membrane vessels'],
        ['Expected result', 'Recurrence or reoperation reduced roughly by half when added to surgery (~4–7% vs ~11–14% in RCTs)']
      ] } },
      { h: 'Indications', items: [
        '**Adjunct to surgical evacuation** of symptomatic cSDH (EMBOLISE, STEM) — lowers recurrence requiring retreatment.',
        '**Standalone or with surgery** in mild to moderate symptoms (MAGIC-MT included both); patients with high recurrence risk (antithrombotics, bilateral collections, recurrence).',
        'Recurrent cSDH after prior surgery.',
        'Patients needing to resume anticoagulation soon.'
      ] },
      { h: 'Contraindications', items: [
        'Severe or rapidly deteriorating neurological status needing immediate decompression (do not delay surgery).',
        'Dangerous anastomoses that cannot be protected: MMA–ophthalmic (recurrent meningeal or meningolacrimal artery), ophthalmic origin of the MMA, petrous branch supplying the facial nerve.',
        'Acute subdural haematoma; uncorrectable coagulopathy (relative).'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'CT head: thickness, midline shift, density pattern (mixed or layered density recurs more), bilateral collections.',
        'GCS and Markwalder grade; antithrombotic history and reversal or hold plan (see Anticoagulation guide).',
        'Coordinate timing with neurosurgery (same admission, before or after evacuation).',
        'Consent: stroke, visual loss (ophthalmic anastomosis), facial nerve palsy, failure or recurrence.'
      ] },
      { h: 'Relevant anatomy', items: [
        'MMA arises from the internal maxillary artery, enters the skull through the foramen spinosum, then divides into frontal (anterior) and parietal (posterior) branches.',
        'Petrous branch near the foramen spinosum supplies the facial nerve (geniculate ganglion) — embolise beyond it.',
        '**MMA–ophthalmic anastomoses** via the meningolacrimal (sphenoidal) artery and recurrent meningeal artery; in ~0.5–1% the ophthalmic artery arises from the MMA. Check ICA run for choroidal blush during MMA injection.',
        'See the ECA–ICA anastomoses page for detail.'
      ] },
      { h: 'Technique', items: [
        'Diagnostic ICA and ECA angiography of the side(s) to be treated; identify dangerous anastomoses.',
        'Guide in the ECA; microcatheter navigated into the MMA beyond the petrous branch; superselective run.',
        '**Liquid embolic**: EVOH or diluted n-BCA injected from the main trunk or individual branches to penetrate distal branches and membrane vessels.',
        '**Particles**: PVA or microspheres (often 150–300 µm or larger to avoid cranial nerve injury) until stasis, ± coils in the proximal trunk.',
        'Treat both frontal and parietal branches; bilateral cSDH may be treated in one session.',
        'Local anaesthesia ± sedation is usually sufficient.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Stroke or TIA', '~1–2%', 'Reflux into ICA via anastomoses'],
        ['Visual loss', 'Rare', 'MMA–ophthalmic anastomosis'],
        ['Facial nerve palsy', 'Rare', 'Petrous branch embolisation'],
        ['Access-site complications', '~1%', ''],
        ['Recurrence despite MMAE', '~4–7% adjunct; higher standalone', ''],
        ['Death', 'Similar to control arms in RCTs', 'Population is elderly with comorbidities']
      ] } },
      { h: 'Evidence', items: [
        '**EMBOLISE** (NEJM 2024): Onyx MMAE adjunctive to surgery — recurrence or progression requiring repeat surgery 4.1% vs 11.3%.',
        '**MAGIC-MT** (NEJM 2024): MMAE with or without surgery reduced symptomatic recurrence or progression at 90 days versus usual care.',
        '**STEM** (NEJM 2024): Squid MMAE with standard management reduced treatment failure (recurrence, retreatment or new neurological deficit) at 180 days.',
        'Earlier meta-analyses of observational studies: recurrence ~4% with MMAE vs ~20–27% with conventional management.'
      ] },
      { h: 'Follow-up', items: [
        'CT head at 2–6 weeks and 3 months; resolution usually gradual over 1–3 months.',
        'Neurological review; plan for restarting antithrombotics with neurosurgery.',
        'Repeat surgery for symptomatic progression.'
      ] }
    ],
    refs: ['Davies JM et al. Adjunctive middle meningeal artery embolization for subdural hematoma (EMBOLISE). N Engl J Med 2024.', 'Liu J et al. Middle meningeal artery embolization for nonacute subdural hematoma (MAGIC-MT). N Engl J Med 2024.', 'Fiorella D et al. Embolization of the middle meningeal artery for chronic subdural hematoma (STEM). N Engl J Med 2024.', 'Ban SP et al. Middle meningeal artery embolization for chronic subdural hematoma. Radiology 2018;286:992–9.']
  });

  /* ======================= Venous sinus stenting ======================= */
  IR.proc({
    id: 'vss', title: 'Venous sinus stenting (VSS) for IIH', cat: 'Neuro · Venous',
    summary: 'Stenting of a transverse–sigmoid sinus stenosis with a significant pressure gradient to lower intracranial pressure in idiopathic intracranial hypertension.',
    source: 'IIH consensus guidelines (Mollan 2018); SNIS standards and meta-analyses 2011–2024; IIH Intervention trials',
    tags: ['vss', 'venous sinus stenting', 'iih', 'idiopathic intracranial hypertension', 'pseudotumor', 'pseudotumour', 'transverse sinus', 'papilloedema', 'papilledema', 'pulsatile tinnitus', 'manometry'],
    related: ['iih', 'venous', 'cvt', 'dca', 'lpm', 'anticoag'],
    sections: [
      { h: 'At a glance', table: { head: ['Item', 'Typical'], rows: [
        ['Main indication', 'IIH with vision threat or refractory headache/papilloedema despite medical therapy, with transverse–sigmoid stenosis'],
        ['Gradient threshold', 'Trans-stenotic pressure gradient ≥8 mmHg (many centres use 6–10)'],
        ['Access', 'Femoral vein 6–8 Fr (plus arterial access for road-map from the venous phase)'],
        ['Device', 'Self-expanding stent (carotid or dedicated venous) 7–10 mm across the stenosis'],
        ['Antiplatelet', 'DAPT before and for ~3–6 months, then aspirin'],
        ['Expected result', 'Papilloedema improves in ~85–95%, headache in ~70–80%, pulsatile tinnitus in ~90%']
      ] } },
      { h: 'Indications', items: [
        'IIH (modified Dandy criteria/Friedman criteria) with **progressive visual loss** despite medical therapy, or **intolerable headache or tinnitus** refractory to weight loss and acetazolamide/topiramate.',
        'Imaging stenosis (bilateral transverse sinus stenosis or dominant-side stenosis) on MRV/CTV with a significant gradient on manometry.',
        'Pulsatile tinnitus attributed to transverse–sigmoid stenosis (with or without IIH).',
        'Alternative to CSF shunting or optic nerve sheath fenestration in selected patients; fulminant IIH needs urgent CSF diversion first in most centres.'
      ] },
      { h: 'Contraindications', items: [
        'No significant gradient or stenosis; secondary causes of raised ICP (venous sinus thrombosis, mass) not excluded.',
        'Inability to take DAPT; pregnancy.',
        'Intrinsic (arachnoid granulation) vs extrinsic stenosis does not exclude stenting but influences recurrence.'
      ] },
      { h: 'Pre-procedure work-up', items: [
        'Neuro-ophthalmology: visual fields, OCT, fundoscopy (Frisén grade).',
        'MRI with MRV or CTV; LP opening pressure (>25 cmH2O adults) and CSF analysis (see LP page).',
        'Catheter venography with manometry under local anaesthesia or light sedation (GA can alter gradients).',
        'Consent: subdural or intracerebral haemorrhage, stent thrombosis, in-stent stenosis, stent-adjacent stenosis needing restenting, ear fullness or headache for days–weeks.'
      ] },
      { h: 'Relevant anatomy', items: [
        'Venous outflow: superior sagittal sinus → torcula → transverse sinuses → sigmoid sinuses → internal jugular veins. Right transverse sinus is often dominant.',
        'Stenosis usually at the lateral transverse sinus near the transverse–sigmoid junction; vein of Labbé and superior petrosal sinus drain near this segment.',
        'Arachnoid granulations can cause focal intrinsic filling defects.',
        'See the cerebral venous anatomy page.'
      ] },
      { h: 'Technique', items: [
        'Femoral venous access; guide or long sheath into the jugular bulb; microcatheter to superior sagittal sinus.',
        '**Manometry**: pressures from SSS, torcula, transverse, sigmoid sinuses and jugular bulb (zero transducer at mid-axillary or external auditory meatus level consistently).',
        'Heparin during stenting.',
        'Self-expanding stent from the sigmoid sinus to beyond the stenosis in the transverse sinus; avoid jailing the vein of Labbé where possible (usually remains patent).',
        'Repeat manometry: gradient should drop to ≤2–4 mmHg.',
        'Post-dilation is rarely needed.'
      ] },
      { h: 'Complications', table: { head: ['Event', 'Frequency', 'Notes'], rows: [
        ['Major complications overall', '~2–6%', 'Pooled series'],
        ['Subdural or intracerebral haemorrhage', '~1–2%', 'Wire perforation; DAPT'],
        ['Stent thrombosis', '<1%', ''],
        ['Stent-adjacent stenosis (recurrence)', '~10–15%', 'Restenting in ~10%'],
        ['Ipsilateral headache or ear pain', 'Common, transient', 'Days to weeks'],
        ['Retroperitoneal or groin haematoma', 'Rare', 'Venous access']
      ] } },
      { h: 'Evidence', items: [
        'Meta-analyses of observational series: improvement in papilloedema ~87–94%, headache ~72–83%, tinnitus ~90%; major complications ~2–6%; retreatment ~10%.',
        'Compared with CSF shunting, VSS has fewer revisions in retrospective comparisons.',
        'Randomised trials (e.g. IIH Intervention) are comparing VSS with shunting and optic nerve sheath fenestration; until then evidence is mainly observational.'
      ] },
      { h: 'Follow-up', items: [
        'DAPT ~3–6 months then aspirin ≥6–12 months.',
        'Neuro-ophthalmology at 1, 3 and 6 months; continue weight management.',
        'MRV/CTV at 3–6 months or repeat venography with manometry for recurrent symptoms (stent-adjacent stenosis).'
      ] }
    ],
    refs: ['Mollan SP et al. Idiopathic intracranial hypertension: consensus guidelines on management. J Neurol Neurosurg Psychiatry 2018;89:1088–100.', 'Ahmed RM et al. Transverse sinus stenting for idiopathic intracranial hypertension: a review of 52 patients and of model predictions. AJNR Am J Neuroradiol 2011;32:1408–14.', 'Friedman DI et al. Revised diagnostic criteria for the pseudotumor cerebri syndrome in adults and children. Neurology 2013;81:1159–65.']
  });

})(window.IR);
