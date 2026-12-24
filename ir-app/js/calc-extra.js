/* Additional calculators: prehospital LVO scales, perfusion mismatch, thrombolytic and heparin dosing, ICH-after-lysis and outcome scores,
   PE risk and outpatient selection, GI bleeding scores, pancreatitis CT severity, renal tumour complexity, HCC/TACE selection scores and Oswestry. */
(function (IR) {
  const o = IR.o;
  const yes = (id, label, pts, d) => ({ id, type: 'bool', label, pts, d });
  const WT = [{ u: 'kg', f: 1 }, { u: 'lb', f: 0.45359237 }];
  const HB = [{ u: 'g/L', f: 1 }, { u: 'g/dL', f: 10 }];
  const fmt = (x, d = 0) => IR.round(x, d).toLocaleString('en-GB');

  /* ======================= Stroke ======================= */
  IR.calc({
    id: 'race', title: 'RACE scale', subtitle: 'Rapid Arterial oCclusion Evaluation — prehospital LVO screen', cat: 'Neuro · Stroke', related: ['lams', 'nihss', 'mt', 'evt'],
    tags: ['race', 'lvo', 'large vessel occlusion', 'prehospital', 'triage', 'thrombectomy', 'stroke'],
    about: 'Prehospital scale derived from NIHSS items. Score aphasia if the right side is weak, agnosia if the left side is weak. A score ≥5 suggests a large vessel occlusion (sensitivity ~85%, specificity ~68% in the derivation cohort).',
    fields: [
      { id: 'face', type: 'choice', label: 'Facial palsy', compact: true, options: [o(0, 'Absent'), o(1, 'Mild'), o(2, 'Moderate–severe')] },
      { id: 'arm', type: 'choice', label: 'Arm motor', options: [o(0, 'Normal or mild', 'Holds limb >10 s'), o(1, 'Moderate', 'Drifts down <10 s'), o(2, 'Severe', 'Cannot resist gravity')] },
      { id: 'leg', type: 'choice', label: 'Leg motor', options: [o(0, 'Normal or mild', 'Holds limb >5 s'), o(1, 'Moderate', 'Drifts down <5 s'), o(2, 'Severe', 'Cannot resist gravity')] },
      { id: 'gaze', type: 'choice', label: 'Head and gaze deviation', compact: true, options: [o(0, 'Absent'), o(1, 'Present')] },
      { id: 'side', type: 'choice', label: 'Weak side', compact: true, nosum: true, nopts: true, options: [o('r', 'Right (test aphasia)'), o('l', 'Left (test agnosia)')] },
      { id: 'aph', type: 'choice', label: 'Aphasia — follows “close your eyes” and “make a fist”', nosum: true, showIf: v => v.side === 'r', options: [o(0, 'Performs both'), o(1, 'Performs one'), o(2, 'Performs neither')] },
      { id: 'agn', type: 'choice', label: 'Agnosia — recognises own arm and the deficit', nosum: true, showIf: v => v.side === 'l', options: [o(0, 'Recognises both'), o(1, 'Does not recognise one'), o(2, 'Recognises neither')] }
    ],
    compute(v) {
      const s = v.face + v.arm + v.leg + v.gaze + (v.side === 'r' ? (v.aph || 0) : (v.agn || 0));
      return { score: s, unit: '/ 9', label: s >= 5 ? 'LVO likely' : 'LVO less likely', level: s >= 5 ? 'high' : 'low',
        lines: [s >= 5 ? 'Consider direct transfer to a thrombectomy-capable centre per regional protocol.' : 'A low score does not exclude LVO; image according to protocol.'] };
    },
    refs: ['Pérez de la Ossa N et al. Stroke 2014;45:87–91.']
  });

  IR.calc({
    id: 'lams', title: 'Los Angeles Motor Scale (LAMS)', subtitle: 'Prehospital LVO screen', cat: 'Neuro · Stroke', related: ['race', 'nihss', 'mt', 'evt'],
    tags: ['lams', 'lvo', 'large vessel occlusion', 'prehospital', 'triage', 'thrombectomy', 'stroke'],
    about: 'Three motor items scored by paramedics. LAMS ≥4 suggests a large vessel occlusion (sensitivity ~81%, specificity ~89% in validation).',
    fields: [
      { id: 'face', type: 'choice', label: 'Facial droop', compact: true, options: [o(0, 'Absent'), o(1, 'Present')] },
      { id: 'arm', type: 'choice', label: 'Arm drift', options: [o(0, 'Absent'), o(1, 'Drifts down'), o(2, 'Falls rapidly')] },
      { id: 'grip', type: 'choice', label: 'Grip strength', options: [o(0, 'Normal'), o(1, 'Weak grip'), o(2, 'No grip')] }
    ],
    compute(v, t) { return { score: t, unit: '/ 5', label: t >= 4 ? 'LVO likely' : 'LVO less likely', level: t >= 4 ? 'high' : 'low', lines: [] }; },
    refs: ['Llanes JN et al. Prehosp Emerg Care 2004;8:46–50.', 'Nazliel B et al. Stroke 2008;39:2264–7.']
  });

  IR.calc({
    id: 'ctpmismatch', title: 'CT perfusion mismatch', subtitle: 'DEFUSE 3, EXTEND and DAWN criteria', cat: 'Neuro · Stroke', related: ['aspects', 'evt', 'mt', 'ivt'],
    tags: ['ctp', 'perfusion', 'mismatch', 'core', 'penumbra', 'tmax', 'defuse', 'defuse 3', 'extend', 'dawn', 'late window', 'thrombectomy', 'thrombolysis'],
    about: 'Core = rCBF <30%; hypoperfusion = Tmax >6 s (RAPID definitions). DEFUSE 3 (thrombectomy 6–16 h): core <70 mL, mismatch ratio ≥1.8 and mismatch volume ≥15 mL. EXTEND (alteplase 4.5–9 h or wake-up): core <70 mL, ratio >1.2 and mismatch volume >10 mL. DAWN (thrombectomy 6–24 h) uses clinical–core mismatch. Large-core trials (e.g. SELECT2, ANGEL-ASPECT) now support thrombectomy beyond these limits in selected patients.',
    fields: [
      { id: 'core', type: 'number', label: 'Ischaemic core (rCBF <30%)', unit: 'mL' },
      { id: 'tmax', type: 'number', label: 'Hypoperfusion (Tmax >6 s)', unit: 'mL' },
      { id: 'age', type: 'number', label: 'Age (for DAWN)', unit: 'years', optional: true },
      { id: 'nihss', type: 'number', label: 'NIHSS (for DAWN)', unit: 'points', optional: true }
    ],
    compute(v) {
      if (v.core < 0 || v.tmax <= 0 || v.tmax < v.core) return { missing: ['a hypoperfusion volume at least as large as the core'] };
      const mm = v.tmax - v.core, ratio = v.core > 0 ? v.tmax / v.core : Infinity;
      const d3 = v.core < 70 && ratio >= 1.8 && mm >= 15, ex = v.core < 70 && ratio > 1.2 && mm > 10;
      const lines = [`Mismatch volume ${fmt(mm)} mL · ratio ${ratio === Infinity ? '∞' : fmt(ratio, 1)}.`,
        `DEFUSE 3 imaging criteria: ${d3 ? 'met' : 'not met'}.`, `EXTEND imaging criteria: ${ex ? 'met' : 'not met'}.`];
      if (v.age != null && v.nihss != null) {
        const g = (v.age >= 80 && v.nihss >= 10 && v.core < 21) ? 'A' : (v.age < 80 && v.nihss >= 10 && v.core < 31) ? 'B' : (v.age < 80 && v.nihss >= 20 && v.core >= 31 && v.core < 51) ? 'C' : null;
        lines.push(g ? `DAWN clinical–core mismatch: group ${g}.` : 'DAWN clinical–core mismatch: not met.');
      }
      lines.push('Trial criteria also required a proximal anterior circulation occlusion and pre-stroke independence.');
      return { score: fmt(mm), unit: 'mL mismatch', label: d3 ? 'Target mismatch (DEFUSE 3)' : ex ? 'Mismatch meets EXTEND only' : 'No target mismatch', level: d3 ? 'low' : ex ? 'mid' : 'high', lines };
    },
    refs: ['Albers GW et al. DEFUSE 3. NEJM 2018;378:708–18.', 'Ma H et al. EXTEND. NEJM 2019;380:1795–803.', 'Nogueira RG et al. DAWN. NEJM 2018;378:11–21.']
  });

  IR.calc({
    id: 'lytic', dosing: true, title: 'Thrombolytic dose — stroke', subtitle: 'Alteplase and tenecteplase', cat: 'Neuro · Stroke', related: ['ivt', 'nihss', 'hat', 'mt'],
    tags: ['lytic', 'thrombolysis', 'alteplase', 'tpa', 'rtpa', 'tenecteplase', 'tnk', 'ivt', 'dose', 'stroke'],
    about: 'Acute ischaemic stroke doses only (not the cardiac or PE regimens). Use measured or best-estimate weight. Confirm against your local protocol and the product label.',
    fields: [
      { id: 'agent', type: 'choice', label: 'Agent', compact: true, options: [o('alt', 'Alteplase 0.9 mg/kg'), o('tnk', 'Tenecteplase 0.25 mg/kg')] },
      { id: 'wt', type: 'number', label: 'Weight', units: WT, step: 0.1 }
    ],
    compute(v) {
      if (v.wt <= 0) return { missing: ['weight'] };
      if (v.agent === 'tnk') {
        const d = Math.min(0.25 * v.wt, 25);
        return { score: fmt(d, 1), unit: 'mg', label: 'Tenecteplase single IV bolus over 5–10 s', level: 'info',
          lines: [`${fmt(d / 5, 1)} mL at 5 mg/mL.`, v.wt * 0.25 >= 25 ? 'Maximum dose 25 mg reached (weight ≥100 kg).' : 'Maximum 25 mg.', 'Some protocols use weight bands; follow local practice.'] };
      }
      const d = Math.min(0.9 * v.wt, 90), b = d * 0.1;
      return { score: fmt(d, 1), unit: 'mg total', label: 'Alteplase', level: 'info',
        lines: [`Bolus ${fmt(b, 1)} mg IV over 1 min, then ${fmt(d - b, 1)} mg infused over 60 min.`, `1 mg/mL: ${fmt(b, 1)} mL bolus, ${fmt(d - b, 1)} mL infusion.`, v.wt * 0.9 >= 90 ? 'Maximum dose 90 mg reached (weight ≥100 kg).' : 'Maximum 90 mg.'] };
    },
    refs: ['Powers WJ et al. AHA/ASA guidelines for early management of acute ischaemic stroke. Stroke 2019;50:e344–e418.', 'Campbell BCV et al. EXTEND-IA TNK. NEJM 2018;378:1573–82.', 'Menon BK et al. AcT. Lancet 2022;400:161–9.']
  });

  IR.calc({
    id: 'hat', title: 'HAT score', subtitle: 'Haemorrhage After Thrombolysis', cat: 'Neuro · Stroke', related: ['lytic', 'ivt', 'heidelberg'],
    tags: ['hat', 'sich', 'symptomatic ich', 'hemorrhage', 'haemorrhage', 'thrombolysis', 'alteplase', 'tpa'],
    about: 'Predicts symptomatic intracerebral haemorrhage after IV alteplase. Risk stratification only — not a reason on its own to withhold treatment.',
    fields: [
      yes('dm', 'History of diabetes or baseline glucose >200 mg/dL (11.1 mmol/L)', 1),
      { id: 'nihss', type: 'choice', label: 'Pre-treatment NIHSS', compact: true, options: [o(0, '<15'), o(1, '15–19'), o(2, '≥20')] },
      { id: 'ct', type: 'choice', label: 'Early hypodensity on CT', options: [o(0, 'None'), o(1, '<⅓ of MCA territory'), o(2, '≥⅓ of MCA territory')] }
    ],
    compute(v, t) {
      const r = ['2%', '5%', '10%', '15%'][t] || '44%';
      return { score: t, unit: '/ 5', label: `Symptomatic ICH risk ~${r}`, level: t <= 1 ? 'low' : t <= 3 ? 'mid' : 'high', lines: ['Derivation cohort risks by score 0, 1, 2, 3, >3: 2%, 5%, 10%, 15%, 44%.'] };
    },
    refs: ['Lou M et al. Neurology 2008;71:1417–23.']
  });

  IR.calc({
    id: 'dragon', title: 'DRAGON score', subtitle: 'Outcome after IV thrombolysis', cat: 'Neuro · Stroke', related: ['lytic', 'ivt', 'mrs'],
    tags: ['dragon', 'prognosis', 'outcome', 'thrombolysis', 'alteplase', 'tpa', 'mrs'],
    about: 'Predicts 3-month modified Rankin Scale after IV alteplase for anterior circulation stroke.',
    fields: [
      { id: 'd', type: 'choice', label: 'Hyperdense cerebral artery sign or early infarct signs on CT', options: [o(0, 'Neither'), o(1, 'Either'), o(2, 'Both')] },
      yes('r', 'Pre-stroke mRS >1', 1),
      { id: 'a', type: 'choice', label: 'Age', compact: true, options: [o(0, '<65'), o(1, '65–79'), o(2, '≥80')] },
      yes('g', 'Baseline glucose >8 mmol/L (144 mg/dL)', 1),
      yes('o', 'Onset-to-treatment time >90 min', 1),
      { id: 'n', type: 'choice', label: 'Baseline NIHSS', compact: true, options: [o(0, '0–4'), o(1, '5–9'), o(2, '10–15'), o(3, '>15')] }
    ],
    compute(v, t) {
      const lab = t <= 1 ? 'Good outcome (mRS 0–2) ~96%' : t === 2 ? 'Good outcome ~88%' : t === 3 ? 'Good outcome ~74%' : t <= 7 ? 'Intermediate prognosis' : t === 8 ? 'Miserable outcome (mRS 5–6) ~70%' : 'Miserable outcome ~100%';
      return { score: t, unit: '/ 10', label: lab, level: t <= 3 ? 'low' : t <= 7 ? 'mid' : 'high', lines: ['Do not use to withhold thrombolysis or thrombectomy.'] };
    },
    refs: ['Strbian D et al. Neurology 2012;78:427–32.']
  });

  /* ======================= Venous thromboembolism ======================= */
  IR.calc({
    id: 'bova', title: 'Bova score', subtitle: 'Normotensive PE — risk of PE-related complications', cat: 'Venous',
    tags: ['bova', 'pe', 'pulmonary embolism', 'intermediate risk', 'submassive', 'pert', 'troponin', 'rv dysfunction', 'catheter-directed'],
    about: 'For haemodynamically stable PE. Complications = PE-related death, haemodynamic collapse or recurrent PE within 30 days.',
    fields: [
      yes('sbp', 'Systolic BP 90–100 mmHg', 2), yes('trop', 'Elevated cardiac troponin', 2), yes('rv', 'RV dysfunction on echo or CT', 2), yes('hr', 'Heart rate ≥110 /min', 1)
    ],
    compute(v, t) {
      const st = t <= 2 ? ['I', '4.2%', '3.1%', 'low'] : t <= 4 ? ['II', '10.8%', '6.8%', 'mid'] : ['III', '29.2%', '15.5%', 'high'];
      return { score: t, unit: '/ 7', label: `Stage ${st[0]}`, level: st[3], lines: [`30-day PE-related complications ${st[1]}; PE-related mortality ${st[2]}.`, st[0] === 'III' ? 'High-risk feature set — close monitoring; discuss rescue reperfusion with the PE response team.' : ''].filter(Boolean) };
    },
    refs: ['Bova C et al. Eur Respir J 2014;44:694–703.', 'Fernández C et al. Chest 2015;148:211–8.']
  });

  IR.calc({
    id: 'hestia', title: 'Hestia criteria', subtitle: 'Selection for outpatient PE treatment', cat: 'Venous', related: ['pesi', 'escpe', 'pe'],
    tags: ['hestia', 'pe', 'pulmonary embolism', 'outpatient', 'discharge', 'home treatment'],
    about: 'Any “yes” means the patient is not suitable for outpatient treatment.',
    fields: [
      yes('hd', 'Haemodynamically unstable', 1), yes('lys', 'Thrombolysis or embolectomy needed', 1), yes('bl', 'Active bleeding or high bleeding risk', 1),
      yes('o2', 'Oxygen needed >24 h to keep SaO₂ >90%', 1), yes('ac', 'PE diagnosed while on anticoagulation', 1), yes('pain', 'Severe pain needing IV analgesia >24 h', 1),
      yes('soc', 'Medical or social reason for admission >24 h', 1), yes('crcl', 'Creatinine clearance <30 mL/min', 1), yes('liv', 'Severe liver impairment', 1),
      yes('preg', 'Pregnancy', 1), yes('hit', 'Documented history of heparin-induced thrombocytopenia', 1)
    ],
    compute(v, t) { return { score: t, unit: 'criteria', label: t === 0 ? 'Eligible for outpatient treatment' : 'Not eligible — admit', level: t === 0 ? 'low' : 'high', lines: ['Hestia study: 3-month recurrent VTE 2.0%, major bleeding 0.7%, mortality 1.0% in treated outpatients.'] }; },
    refs: ['Zondag W et al. J Thromb Haemost 2011;9:1500–7.']
  });

  IR.calc({
    id: 'heparin', dosing: true, title: 'Unfractionated heparin dosing', subtitle: 'Weight-based VTE nomogram and procedural bolus', cat: 'Periprocedural', related: ['anticoag', 'hemostasis', 'pecdt', 'dvt'],
    tags: ['heparin', 'ufh', 'anticoagulation', 'act', 'aptt', 'nomogram', 'bolus', 'infusion', 'dvt', 'pe'],
    about: 'VTE: Raschke weight-based nomogram (80 U/kg bolus, 18 U/kg/h), adjusted by aPTT or anti-Xa every 6 h. Procedural: intra-arterial work commonly uses 50–100 U/kg (often ~70 U/kg) titrated to ACT. Follow local protocols and caps.',
    fields: [
      { id: 'ind', type: 'choice', label: 'Use', compact: true, options: [o('vte', 'VTE treatment'), o('proc', 'Procedural (ACT-guided)')] },
      { id: 'wt', type: 'number', label: 'Weight', units: WT, step: 0.1 }
    ],
    compute(v) {
      if (v.wt <= 0) return { missing: ['weight'] };
      if (v.ind === 'vte') {
        const b = Math.round(80 * v.wt / 100) * 100, r = Math.round(18 * v.wt / 10) * 10;
        return { score: fmt(b), unit: 'U bolus', label: `Then ${fmt(r)} U/h`, level: 'info',
          lines: ['80 U/kg IV bolus, 18 U/kg/h infusion (rounded).', 'Check aPTT or anti-Xa 6 h after start and after each change; target per local lab (anti-Xa ~0.3–0.7 IU/mL).', 'Many protocols cap the bolus and initial rate; use actual body weight unless local policy differs.'] };
      }
      const lo = Math.round(50 * v.wt / 100) * 100, mid = Math.round(70 * v.wt / 100) * 100, hi = Math.round(100 * v.wt / 100) * 100;
      return { score: fmt(mid), unit: 'U bolus (70 U/kg)', label: `Range ${fmt(lo)}–${fmt(hi)} U (50–100 U/kg)`, level: 'info',
        lines: ['Check ACT 5–10 min after the bolus and every 30–60 min; redose ~1000–2000 U as needed.', 'Typical ACT targets: 250–300 s for neuro- and peripheral interventions; 200–250 s with GP IIb/IIIa inhibitors.', 'Lower or no heparin is often used for diagnostic angiography; consider reversal (protamine 1 mg per 100 U given in the last ~2 h) if bleeding.'] };
    },
    refs: ['Raschke RA et al. Ann Intern Med 1993;119:874–81.', 'Garcia DA et al. Parenteral anticoagulants: ACCP guidelines. Chest 2012;141:e24S–e43S.']
  });

  /* ======================= GI bleeding ======================= */
  IR.calc({
    id: 'rockall', title: 'Rockall score', subtitle: 'Upper GI bleeding — pre-endoscopy and complete', cat: 'GI · Bleeding', related: ['gbs', 'aims65', 'gib', 'gibe'],
    tags: ['rockall', 'ugib', 'upper gi bleed', 'gastrointestinal bleeding', 'mortality', 'rebleeding'],
    about: 'Pre-endoscopy (clinical) Rockall uses age, shock and comorbidity (0–7). The complete score adds endoscopic diagnosis and stigmata of recent haemorrhage (0–11). Complete score ≤2 = low risk of rebleeding and death.',
    fields: [
      { id: 'age', type: 'choice', label: 'Age', compact: true, options: [o(0, '<60'), o(1, '60–79'), o(2, '≥80')] },
      { id: 'shock', type: 'choice', label: 'Shock', options: [o(0, 'None', 'SBP ≥100 and HR <100'), o(1, 'Tachycardia', 'SBP ≥100 and HR ≥100'), o(2, 'Hypotension', 'SBP <100')] },
      { id: 'com', type: 'choice', label: 'Comorbidity', options: [o(0, 'No major comorbidity'), o(2, 'Cardiac failure, ischaemic heart disease or other major comorbidity'), o(3, 'Renal failure, liver failure or disseminated malignancy')] },
      { id: 'dx', type: 'choice', label: 'Endoscopic diagnosis', options: [o('na', 'Not yet scoped'), o(0, 'Mallory–Weiss tear or no lesion and no stigmata'), o(1, 'All other diagnoses'), o(2, 'Upper GI malignancy')] },
      { id: 'srh', type: 'choice', label: 'Stigmata of recent haemorrhage', showIf: v => v.dx !== 'na', options: [o(0, 'None or dark spot only'), o(2, 'Blood, adherent clot, visible or spurting vessel')] }
    ],
    compute(v) {
      const pre = v.age + v.shock + v.com;
      if (v.dx === 'na') return { score: pre, unit: '/ 7 (pre-endoscopy)', label: pre === 0 ? 'Low risk' : 'Not low risk', level: pre === 0 ? 'low' : pre <= 3 ? 'mid' : 'high', lines: ['Add endoscopic findings for the complete score.'] };
      const s = pre + v.dx + (v.srh || 0);
      return { score: s, unit: '/ 11', label: s <= 2 ? 'Low risk' : s <= 7 ? 'Intermediate risk' : 'High risk', level: s <= 2 ? 'low' : s <= 7 ? 'mid' : 'high', lines: [`Pre-endoscopy component ${pre}/7.`, s >= 8 ? 'Mortality in the derivation cohort was ~40% at scores ≥8.' : ''].filter(Boolean) };
    },
    refs: ['Rockall TA et al. Gut 1996;38:316–21.']
  });

  IR.calc({
    id: 'aims65', title: 'AIMS65', subtitle: 'Upper GI bleeding — in-hospital mortality', cat: 'GI · Bleeding', related: ['gbs', 'rockall', 'gib', 'gibe'],
    tags: ['aims65', 'ugib', 'upper gi bleed', 'gastrointestinal bleeding', 'mortality'],
    fields: [
      yes('a', 'Albumin <3.0 g/dL (30 g/L)', 1), yes('i', 'INR >1.5', 1), yes('m', 'Altered mental status (GCS <14 or new disorientation)', 1),
      yes('s', 'Systolic BP ≤90 mmHg', 1), yes('e', 'Age ≥65', 1)
    ],
    compute(v, t) {
      const m = ['0.3%', '1.2%', '5.3%', '10.3%', '16.5%', '24.5%'][t];
      return { score: t, unit: '/ 5', label: `In-hospital mortality ~${m}`, level: t <= 1 ? 'low' : t === 2 ? 'mid' : 'high', lines: ['Derivation cohort figures. Glasgow–Blatchford is preferred for deciding who needs intervention.'] };
    },
    refs: ['Saltzman JR et al. Gastrointest Endosc 2011;74:1215–24.']
  });

  IR.calc({
    id: 'oakland', title: 'Oakland score', subtitle: 'Lower GI bleeding — safe discharge', cat: 'GI · Bleeding', related: ['shockindex', 'gib', 'gibe'],
    tags: ['oakland', 'lgib', 'lower gi bleed', 'gastrointestinal bleeding', 'discharge', 'bsg'],
    about: 'BSG 2019: score ≤8 with no other indication for admission → discharge for outpatient investigation. Unstable patients (shock index >1) need CT angiography first.',
    fields: [
      { id: 'age', type: 'number', label: 'Age', unit: 'years' },
      { id: 'sex', type: 'choice', label: 'Sex', compact: true, nosum: true, options: [o(0, 'Female'), o(1, 'Male')] },
      yes('prev', 'Previous admission with lower GI bleeding', 1),
      yes('dre', 'Blood on digital rectal examination', 1),
      { id: 'hr', type: 'number', label: 'Heart rate', unit: '/min' },
      { id: 'sbp', type: 'number', label: 'Systolic BP', unit: 'mmHg' },
      { id: 'hb', type: 'number', label: 'Haemoglobin', units: HB, step: 0.1 }
    ],
    compute(v, t) {
      const a = v.age < 40 ? 0 : v.age < 70 ? 1 : 2;
      const h = v.hr < 70 ? 0 : v.hr < 90 ? 1 : v.hr < 110 ? 2 : 3;
      const s = v.sbp < 90 ? 5 : v.sbp < 120 ? 4 : v.sbp < 130 ? 3 : v.sbp < 160 ? 2 : 0;
      const b = v.hb < 70 ? 22 : v.hb < 90 ? 17 : v.hb < 110 ? 13 : v.hb < 130 ? 8 : v.hb < 160 ? 4 : 0;
      const sc = a + v.sex + t + h + s + b;
      return { score: sc, unit: 'points', label: sc <= 8 ? 'Low risk — suitable for discharge' : 'Admit', level: sc <= 8 ? 'low' : 'high',
        lines: [`Age ${a} · sex ${v.sex} · previous LGIB/DRE ${t} · HR ${h} · SBP ${s} · Hb ${b}.`, `Shock index ${fmt(v.hr / v.sbp, 2)}${v.hr / v.sbp > 1 ? ' — unstable: CTA before endoscopy or embolisation.' : '.'}`] };
    },
    refs: ['Oakland K et al. Lancet Gastroenterol Hepatol 2017;2:635–43.', 'Oakland K et al. BSG guideline on acute lower GI bleeding. Gut 2019;68:776–89.']
  });

  IR.calc({
    id: 'shockindex', title: 'Shock index', subtitle: 'Heart rate ÷ systolic BP', cat: 'GI · Bleeding', related: ['oakland', 'trauma', 'gib'],
    tags: ['shock index', 'si', 'haemorrhage', 'hemorrhage', 'trauma', 'gi bleed', 'cta', 'embolisation', 'embolization'],
    about: 'Normal ~0.5–0.7. A shock index >1 marks haemodynamic instability in lower GI bleeding (BSG) and predicts active extravasation on CTA and need for transfusion in trauma.',
    fields: [{ id: 'hr', type: 'number', label: 'Heart rate', unit: '/min' }, { id: 'sbp', type: 'number', label: 'Systolic BP', unit: 'mmHg' }],
    compute(v) {
      if (v.sbp <= 0) return { missing: ['systolic BP'] };
      const si = v.hr / v.sbp;
      return { score: fmt(si, 2), unit: '', label: si > 1 ? 'Unstable' : si >= 0.7 ? 'Borderline' : 'Normal', level: si > 1 ? 'high' : si >= 0.7 ? 'mid' : 'low',
        lines: [si > 1 ? 'Resuscitate and obtain CT angiography; alert IR for possible embolisation.' : 'Interpret with trend, age, beta-blockade and pacing.'] };
    },
    refs: ['Oakland K et al. BSG guideline on acute lower GI bleeding. Gut 2019;68:776–89.', 'Allgöwer M, Burri C. Dtsch Med Wochenschr 1967;92:1947–50.']
  });

  /* ======================= Pancreas / drainage ======================= */
  IR.calc({
    id: 'ctsi', title: 'CT severity index (Balthazar)', subtitle: 'Acute pancreatitis', cat: 'Non-vascular · Drainage', related: ['drain', 'biopsy'],
    tags: ['ctsi', 'balthazar', 'pancreatitis', 'necrosis', 'walled-off necrosis', 'won', 'collection', 'drainage'],
    about: 'Best assessed on contrast CT ≥72 h after onset. Revised Atlanta: acute necrotic collections become walled-off necrosis after ~4 weeks; intervention (step-up: percutaneous or endoscopic drainage, then necrosectomy) is usually deferred until then unless infected and deteriorating.',
    fields: [
      { id: 'g', type: 'choice', label: 'Balthazar grade', options: [o(0, 'A — normal pancreas'), o(1, 'B — focal or diffuse enlargement'), o(2, 'C — pancreatic or peripancreatic inflammation'), o(3, 'D — single fluid collection'), o(4, 'E — two or more collections and/or gas')] },
      { id: 'n', type: 'choice', label: 'Pancreatic necrosis', compact: true, options: [o(0, 'None'), o(2, '≤30%'), o(4, '30–50%'), o(6, '>50%')] }
    ],
    compute(v, t) {
      const b = t <= 3 ? ['Mild', '~3%', '~8%', 'low'] : t <= 6 ? ['Moderate', '~6%', '~35%', 'mid'] : ['Severe', '~17%', '~92%', 'high'];
      return { score: t, unit: '/ 10', label: `${b[0]} pancreatitis`, level: b[3], lines: [`Original series: mortality ${b[1]}, morbidity ${b[2]}.`, 'Modified CTSI (Mortele 2004) simplifies grading and adds extrapancreatic complications.'] };
    },
    refs: ['Balthazar EJ et al. Radiology 1990;174:331–6.', 'Banks PA et al. Revised Atlanta classification. Gut 2013;62:102–11.', 'van Santvoort HC et al. PANTER. NEJM 2010;362:1491–502.']
  });

  /* ======================= Renal tumour ======================= */
  IR.calc({
    id: 'nephrometry', title: 'R.E.N.A.L. nephrometry score', subtitle: 'Renal tumour anatomical complexity', cat: 'GU · Renal', related: ['ablation', 'bosniak', 'renal'],
    tags: ['renal', 'nephrometry', 'kidney', 'rcc', 'renal mass', 'ablation', 'cryoablation', 'partial nephrectomy'],
    about: 'Higher scores predict more complications and incomplete treatment after ablation or partial nephrectomy. Percutaneous ablation works best for T1a (≤3–4 cm), exophytic, posterior lesions away from the collecting system.',
    fields: [
      { id: 'r', type: 'choice', label: 'R — maximal diameter', compact: true, options: [o(1, '≤4 cm'), o(2, '>4 to <7 cm'), o(3, '≥7 cm')] },
      { id: 'e', type: 'choice', label: 'E — exophytic/endophytic', options: [o(1, '≥50% exophytic'), o(2, '<50% exophytic'), o(3, 'Entirely endophytic')] },
      { id: 'n', type: 'choice', label: 'N — nearness to collecting system or sinus', compact: true, options: [o(1, '≥7 mm'), o(2, '>4 to <7 mm'), o(3, '≤4 mm')] },
      { id: 'a', type: 'choice', label: 'A — anterior/posterior', compact: true, nosum: true, nopts: true, options: [o('a', 'Anterior'), o('p', 'Posterior'), o('x', 'Neither')] },
      { id: 'l', type: 'choice', label: 'L — location relative to polar lines', options: [o(1, 'Entirely above the upper or below the lower polar line'), o(2, 'Crosses a polar line'), o(3, '>50% across a polar line, crosses the axial midline, or entirely between the polar lines')] },
      yes('h', 'Touches the main renal artery or vein (hilar, suffix h)', 0)
    ],
    compute(v) {
      const s = v.r + v.e + v.n + v.l;
      return { score: `${s}${v.a}${v.h ? 'h' : ''}`, unit: '', label: s <= 6 ? 'Low complexity' : s <= 9 ? 'Moderate complexity' : 'High complexity', level: s <= 6 ? 'low' : s <= 9 ? 'mid' : 'high',
        lines: [v.n === 3 ? 'Central lesion: risk of collecting system injury — consider pyeloperfusion (ablation) or cryoablation.' : '', v.a === 'a' ? 'Anterior lesion: may need hydrodissection to displace bowel.' : ''].filter(Boolean) };
    },
    refs: ['Kutikov A, Uzzo RG. J Urol 2009;182:844–53.']
  });

  /* ======================= HCC ======================= */
  IR.calc({
    id: 'upto7', title: 'Up-to-seven criteria', subtitle: 'HCC: largest tumour (cm) + number of tumours', cat: 'Hepatic · Oncology', related: ['milan', 'bclc', 'tace', 'hcc'],
    tags: ['up to 7', 'up-to-seven', 'hcc', 'transplant', 'tace', 'bclc', 'intermediate', 'metroticket'],
    about: 'Within up-to-seven (sum ≤7) without microvascular invasion: 5-year survival after transplantation ~71%, similar to Milan. Also used to subdivide BCLC-B: beyond up-to-seven predicts poorer response to TACE.',
    fields: [{ id: 'd', type: 'number', label: 'Largest tumour diameter', unit: 'cm', step: 0.1 }, { id: 'n', type: 'number', label: 'Number of tumours', unit: '' }],
    compute(v) { const s = v.d + v.n; return { score: fmt(s, 1), unit: '', label: s <= 7 ? 'Within up-to-seven' : 'Beyond up-to-seven', level: s <= 7 ? 'low' : 'high', lines: [] }; },
    refs: ['Mazzaferro V et al. Lancet Oncol 2009;10:35–43.', 'Yamakado K et al. Oncology 2014;87 Suppl 1:78–82.']
  });

  IR.calc({
    id: 'hap', title: 'HAP score', subtitle: 'Hepatoma Arterial-embolisation Prognostic score — before first TACE', cat: 'Hepatic · Oncology', related: ['tace', 'childpugh', 'bclc'],
    tags: ['hap', 'tace', 'hcc', 'prognosis', 'chemoembolization', 'chemoembolisation'],
    fields: [
      yes('alb', 'Albumin <36 g/L (3.6 g/dL)', 1), yes('afp', 'AFP >400 ng/mL', 1), yes('bil', 'Bilirubin >17 µmol/L (1.0 mg/dL)', 1), yes('sz', 'Largest tumour >7 cm', 1)
    ],
    compute(v, t) {
      const c = ['A', 'B', 'C'][t] || 'D', os = { A: '27.6', B: '18.5', C: '9.0', D: '3.6' }[c];
      return { score: c, unit: `(${t} points)`, label: `Median survival ~${os} months`, level: c === 'A' ? 'low' : c === 'B' ? 'mid' : 'high', lines: [c === 'D' ? 'HAP D patients derive little benefit from TACE; consider systemic therapy or best supportive care.' : 'Derivation cohort survival.'] };
    },
    refs: ['Kadalayil L et al. Ann Oncol 2013;24:2565–70.']
  });

  IR.calc({
    id: 'art', title: 'ART score', subtitle: 'Assessment for Retreatment with TACE — before the second session', cat: 'Hepatic · Oncology', related: ['tace', 'childpugh', 'hap'],
    tags: ['art', 'tace', 'hcc', 'retreatment', 'repeat tace', 'chemoembolization', 'chemoembolisation'],
    about: 'Compares findings after the first TACE with baseline.',
    fields: [
      yes('rad', 'No radiological tumour response (EASL/mRECIST)', 1),
      yes('ast', 'AST increase >25%', 4),
      { id: 'cp', type: 'choice', label: 'Child–Pugh score increase', compact: true, options: [o(0, 'None'), o(1.5, '1 point'), o(3, '≥2 points')] }
    ],
    compute(v, t) {
      const good = t <= 1.5;
      return { score: t, unit: 'points', label: good ? 'ART 0–1.5' : 'ART ≥2.5', level: good ? 'low' : 'high', lines: [good ? 'Repeat TACE reasonable (median OS ~23.7 months in derivation).' : 'Poor prognosis with further TACE (median OS ~6.6 months); consider switching to systemic therapy.'] };
    },
    refs: ['Sieghart W et al. Hepatology 2013;57:2261–73.']
  });

  /* ======================= Spine ======================= */
  const ODI = [
    ['pain', 'Pain intensity', 'none now → worst imaginable'], ['care', 'Personal care', 'normal → cannot dress or wash'], ['lift', 'Lifting', 'heavy weights → cannot lift anything'],
    ['walk', 'Walking', 'any distance → in bed most of the time'], ['sit', 'Sitting', 'any chair → cannot sit'], ['stand', 'Standing', 'as long as I like → cannot stand'],
    ['sleep', 'Sleeping', 'never disturbed → cannot sleep'], ['sex', 'Sex life', 'normal → none because of pain'], ['social', 'Social life', 'normal → none'], ['travel', 'Travelling', 'anywhere → only to receive treatment']
  ];
  IR.calc({
    id: 'odi', title: 'Oswestry Disability Index', subtitle: 'Low back pain disability (ODI)', cat: 'Spine', related: ['vpkp', 'spinj', 'sins'],
    tags: ['odi', 'oswestry', 'back pain', 'disability', 'vertebroplasty', 'kyphoplasty', 'spinal injection', 'outcome'],
    about: 'Ten sections, each scored 0 (no limitation) to 5 (most severe). Score = total ÷ (5 × sections answered) × 100. A change of ~10 points is commonly taken as clinically important. Use the licensed questionnaire wording with patients.',
    fields: ODI.map(([id, label, help]) => ({ id, type: 'choice', label, compact: true, nosum: true, help: `0–5: ${help}`, options: [o(0, '0'), o(1, '1'), o(2, '2'), o(3, '3'), o(4, '4'), o(5, '5'), o('na', 'N/A')] })),
    compute(v) {
      const ans = ODI.map(([id]) => v[id]).filter(x => typeof x === 'number');
      if (!ans.length) return { missing: ['at least one section'] };
      const p = ans.reduce((a, b) => a + b, 0) / (5 * ans.length) * 100;
      const b = IR.band(p, [[20, 'Minimal disability', 'low'], [40, 'Moderate disability', 'mid'], [60, 'Severe disability', 'high'], [80, 'Crippling back pain', 'high'], [100, 'Bed-bound (or symptom magnification)', 'high']]);
      return { score: fmt(p), unit: '%', label: b.label, level: b.level, lines: [`${ans.length} of 10 sections answered.`] };
    },
    refs: ['Fairbank JCT, Pynsent PB. Spine 2000;25:2940–52.', 'Ostelo RW et al. Spine 2008;33:90–4.']
  });

})(window.IR);
