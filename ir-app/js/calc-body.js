/* Body, vascular, oncology, venous, trauma calculators and grading systems */
(function (IR) {
  const o = IR.o;
  const yes = (id, label, pts, d) => ({ id, type: 'bool', label, pts, d });
  const BILI = [{ u: 'mg/dL', f: 1 }, { u: 'µmol/L', f: 1 / 17.1 }];
  const CREAT = [{ u: 'mg/dL', f: 1 }, { u: 'µmol/L', f: 1 / 88.4 }];
  const ALB = [{ u: 'g/dL', f: 1 }, { u: 'g/L', f: 0.1 }];

  /* ---------------- Hepatic ---------------- */
  IR.calc({
    id: 'childpugh', title: 'Child–Pugh', subtitle: 'Cirrhosis severity', cat: 'Hepatic · Portal', tags: ['cirrhosis', 'liver', 'tips', 'hcc', 'tace'],
    fields: [
      { id: 'bili', type: 'choice', label: 'Total bilirubin', options: [o(1, '<2 mg/dL (<34 µmol/L)'), o(2, '2–3 mg/dL (34–50 µmol/L)'), o(3, '>3 mg/dL (>50 µmol/L)')] },
      { id: 'alb', type: 'choice', label: 'Albumin', options: [o(1, '>3.5 g/dL'), o(2, '2.8–3.5 g/dL'), o(3, '<2.8 g/dL')] },
      { id: 'inr', type: 'choice', label: 'INR', options: [o(1, '<1.7'), o(2, '1.7–2.3'), o(3, '>2.3')] },
      { id: 'asc', type: 'choice', label: 'Ascites', options: [o(1, 'None'), o(2, 'Mild or controlled with diuretics'), o(3, 'Moderate to severe or refractory')] },
      { id: 'he', type: 'choice', label: 'Hepatic encephalopathy', options: [o(1, 'None'), o(2, 'Grade 1–2 or controlled with medication'), o(3, 'Grade 3–4 or refractory')] }
    ],
    compute(v, t) {
      const c = t <= 6 ? 'A' : t <= 9 ? 'B' : 'C';
      const sv = { A: '1-yr survival ~100%, 2-yr ~85%', B: '1-yr ~80%, 2-yr ~60%', C: '1-yr ~45%, 2-yr ~35%' }[c];
      return { score: c + t, unit: 'Child–Pugh', label: `Class ${c}`, level: c === 'A' ? 'low' : c === 'B' ? 'mid' : 'high', lines: [sv, c === 'C' ? 'TACE/Y-90 generally not advised in Child–Pugh C (BCLC D) outside transplant bridging.' : c === 'B' && t >= 8 ? 'Child–Pugh B8+: caution with TACE and Y-90; select carefully.' : ''].filter(Boolean) };
    },
    refs: ['Pugh RN et al. Br J Surg 1973;60:646–9.']
  });

  IR.calc({
    id: 'meld', title: 'MELD-Na', subtitle: 'UNOS MELD (2016) with sodium', cat: 'Hepatic · Portal', tags: ['tips', 'cirrhosis', 'transplant', 'liver'],
    about: 'Bilirubin, INR and creatinine below 1.0 are set to 1.0; creatinine capped at 4.0 (and set to 4.0 with dialysis ≥2×/week or CVVHD in the past week); sodium bounded 125–137.',
    fields: [
      { id: 'bili', type: 'number', label: 'Bilirubin', units: BILI, step: 0.1 },
      { id: 'inr', type: 'number', label: 'INR', unit: 'ratio', step: 0.1 },
      { id: 'cr', type: 'number', label: 'Creatinine', units: CREAT, step: 0.1 },
      { id: 'na', type: 'number', label: 'Sodium', unit: 'mmol/L' },
      yes('hd', 'Dialysis ≥2× in past week or CVVHD ≥24 h', 0)
    ],
    compute(v) {
      const b = Math.max(1, v.bili), i = Math.max(1, v.inr); let c = IR.clamp(v.cr, 1, 4); if (v.hd) c = 4;
      const na = IR.clamp(v.na, 125, 137);
      let m = 10 * (0.957 * Math.log(c) + 0.378 * Math.log(b) + 1.120 * Math.log(i) + 0.643);
      m = IR.round(m, 1);
      let mn = m > 11 ? m + 1.32 * (137 - na) - 0.033 * m * (137 - na) : m;
      mn = Math.min(40, Math.round(mn)); const mi = Math.min(40, Math.round(m));
      const mort = mn <= 9 ? '1.9%' : mn <= 19 ? '6.0%' : mn <= 29 ? '19.6%' : mn <= 39 ? '52.6%' : '71.3%';
      return { score: mn, unit: 'MELD-Na', label: `~${mort} 3-month mortality`, level: mn < 15 ? 'low' : mn < 20 ? 'mid' : 'high', lines: [`MELD (without Na): ${mi}`, mn > 18 ? 'MELD >18: higher early mortality after elective TIPS; weigh carefully.' : 'Elective TIPS risk lower when MELD ≤18 (individualise).'] };
    },
    refs: ['Kim WR et al. NEJM 2008;359:1018–26.', 'Wiesner R et al. Gastroenterology 2003;124:91–6 (mortality bands, original MELD).']
  });

  IR.calc({
    id: 'meld3', title: 'MELD 3.0', subtitle: 'OPTN allocation score (2023)', cat: 'Hepatic · Portal', tags: ['tips', 'cirrhosis', 'transplant', 'liver'],
    about: 'Adds sex and albumin to MELD-Na. Bounds: bilirubin, INR, creatinine ≥1.0; creatinine ≤3.0 (3.0 with dialysis); sodium 125–137; albumin 1.5–3.5 g/dL.',
    fields: [
      { id: 'sex', type: 'choice', label: 'Sex', compact: true, options: [o(0, 'Male'), o(1, 'Female')] },
      { id: 'bili', type: 'number', label: 'Bilirubin', units: BILI, step: 0.1 },
      { id: 'inr', type: 'number', label: 'INR', unit: 'ratio', step: 0.1 },
      { id: 'cr', type: 'number', label: 'Creatinine', units: CREAT, step: 0.1 },
      { id: 'na', type: 'number', label: 'Sodium', unit: 'mmol/L' },
      { id: 'alb', type: 'number', label: 'Albumin', units: ALB, step: 0.1 },
      yes('hd', 'Dialysis ≥2× in past week or CVVHD ≥24 h', 0)
    ],
    compute(v) {
      const b = Math.max(1, v.bili), i = Math.max(1, v.inr); let c = IR.clamp(v.cr, 1, 3); if (v.hd) c = 3;
      const na = IR.clamp(v.na, 125, 137), a = IR.clamp(v.alb, 1.5, 3.5);
      const s = 1.33 * v.sex + 4.56 * Math.log(b) + 0.82 * (137 - na) - 0.24 * (137 - na) * Math.log(b) + 9.09 * Math.log(i) + 11.14 * Math.log(c) + 1.85 * (3.5 - a) - 1.83 * (3.5 - a) * Math.log(c) + 6;
      const m = Math.min(40, Math.round(s));
      return { score: m, unit: 'MELD 3.0', label: m < 15 ? 'Lower risk' : m < 20 ? 'Intermediate' : m < 30 ? 'High risk' : 'Very high risk', level: m < 15 ? 'low' : m < 20 ? 'mid' : 'high', lines: [`Estimated 90-day survival ≈ ${IR.round(100 * Math.pow(0.946, Math.exp(0.17698 * s - 3.56)))}%.`] };
    },
    refs: ['Kim WR et al. Gastroenterology 2021;161:1887–95.']
  });

  IR.calc({
    id: 'albi', title: 'ALBI grade', subtitle: 'Albumin–bilirubin liver function', cat: 'Hepatic · Oncology', tags: ['hcc', 'tace', 'y90', 'liver function'],
    about: 'Objective liver-function grade for HCC; refines Child–Pugh A into ALBI 1 and 2.',
    fields: [
      { id: 'bili', type: 'number', label: 'Bilirubin', units: BILI, step: 0.1 },
      { id: 'alb', type: 'number', label: 'Albumin', units: ALB, step: 0.1 }
    ],
    compute(v) {
      const bu = v.bili * 17.1, ag = v.alb * 10;
      const s = Math.log10(bu) * 0.66 + ag * -0.085;
      const g = s <= -2.60 ? 1 : s <= -1.39 ? 2 : 3;
      return { score: IR.round(s, 2), unit: 'ALBI', label: `Grade ${g}`, level: g === 1 ? 'low' : g === 2 ? 'mid' : 'high', lines: ['Grade 1 ≤ −2.60; grade 2 > −2.60 to ≤ −1.39; grade 3 > −1.39.'] };
    },
    refs: ['Johnson PJ et al. J Clin Oncol 2015;33:550–8.']
  });

  IR.calc({
    id: 'bclc', title: 'BCLC staging', subtitle: 'Barcelona Clinic Liver Cancer (2022)', cat: 'Hepatic · Oncology', tags: ['hcc', 'tace', 'ablation', 'y90', 'staging'],
    about: 'Simplified BCLC 2022 staging with first-line treatment. Final treatment choice is made by a multidisciplinary tumour board (treatment stage migration is allowed).',
    fields: [
      { id: 'ps', type: 'choice', label: 'ECOG performance status', nopts: true, options: [o(0, '0 — Fully active'), o(1, '1–2 — Cancer-related symptoms'), o(3, '3–4 — Bedbound or severely limited')] },
      { id: 'liver', type: 'choice', label: 'Liver function', nopts: true, options: [o(0, 'Preserved (Child–Pugh A, no ascites)'), o(1, 'Child–Pugh B, transplant candidate status considered'), o(2, 'End-stage (Child–Pugh C, not transplant candidate)')] },
      { id: 'n', type: 'choice', label: 'Number of nodules', nopts: true, options: [o(1, 'Single'), o(3, '2–3'), o(4, '>3 (multinodular)')] },
      { id: 'size', type: 'number', label: 'Largest nodule', unit: 'cm', step: 0.1 },
      yes('mvi', 'Macrovascular (portal) invasion', 0), yes('ehs', 'Extrahepatic spread', 0)
    ],
    compute(v) {
      let st, tx, level;
      if (v.ps === 3 || v.liver === 2) { st = 'D'; tx = 'Best supportive care (transplant only if eligible on liver grounds and PS 0).'; level = 'high'; }
      else if (v.mvi || v.ehs || v.ps === 1) { st = 'C'; tx = 'Systemic therapy: atezolizumab–bevacizumab or durvalumab–tremelimumab first line; lenvatinib/sorafenib alternatives. Y-90 may be considered for selected unilobar portal vein invasion.'; level = 'high'; }
      else if (v.n === 1 && v.size <= 2) { st = '0'; tx = 'Very early: ablation (or resection if not a transplant candidate and suitable).'; level = 'low'; }
      else if (v.n === 1 || (v.n === 3 && v.size <= 3)) { st = 'A'; tx = v.n === 1 ? 'Early: resection if portal pressure/bilirubin normal; otherwise transplant (within Milan) or ablation ≤3 cm. Radiation segmentectomy (Y-90) or TACE if these are not feasible.' : 'Early multinodular (≤3 nodules ≤3 cm): transplant or ablation.'; level = 'low'; }
      else { st = 'B'; tx = 'Intermediate: transplant if within extended criteria; TACE for well-defined nodules with preserved portal flow; systemic therapy for diffuse, infiltrative or extensive bilobar disease.'; level = 'mid'; }
      return { score: st, unit: 'BCLC', label: { '0': 'Very early stage', A: 'Early stage', B: 'Intermediate stage', C: 'Advanced stage', D: 'Terminal stage' }[st], level, lines: [tx] };
    },
    refs: ['Reig M et al. J Hepatol 2022;76:681–93.']
  });

  IR.calc({
    id: 'milan', title: 'Milan and UCSF criteria', subtitle: 'HCC transplant eligibility', cat: 'Hepatic · Oncology', tags: ['hcc', 'transplant', 'downstaging'],
    fields: [
      { id: 'n', type: 'number', label: 'Number of tumours', unit: 'count', step: 1 },
      { id: 'max', type: 'number', label: 'Largest tumour diameter', unit: 'cm', step: 0.1 },
      { id: 'sum', type: 'number', label: 'Total tumour diameter', unit: 'cm', step: 0.1, optional: true, help: 'Needed for UCSF when 2–3 tumours' },
      yes('mvi', 'Macrovascular invasion', 0), yes('ehs', 'Extrahepatic spread', 0)
    ],
    compute(v) {
      const ok = !v.mvi && !v.ehs;
      const milan = ok && ((v.n === 1 && v.max <= 5) || (v.n >= 2 && v.n <= 3 && v.max <= 3));
      const ucsf = ok && ((v.n === 1 && v.max <= 6.5) || (v.n >= 2 && v.n <= 3 && v.max <= 4.5 && (v.sum || v.max * v.n) <= 8));
      return { score: milan ? 'In' : 'Out', unit: 'Milan', label: milan ? 'Within Milan criteria' : ucsf ? 'Outside Milan, within UCSF' : 'Outside Milan and UCSF', level: milan ? 'low' : ucsf ? 'mid' : 'high', lines: ['Milan: single ≤5 cm, or 2–3 tumours each ≤3 cm; no vascular invasion or extrahepatic spread.', 'UCSF: single ≤6.5 cm, or 2–3 tumours with largest ≤4.5 cm and total ≤8 cm.', !milan ? 'Consider downstaging with TACE/Y-90/ablation (UNOS-DS: ≤8 cm single, or 2–3 ≤5 cm with total ≤8 cm, or 4–5 ≤3 cm with total ≤8 cm).' : ''].filter(Boolean) };
    },
    refs: ['Mazzaferro V et al. NEJM 1996;334:693–9.', 'Yao FY et al. Hepatology 2001;33:1394–403.']
  });

  IR.grading({
    id: 'westhaven', title: 'West Haven criteria', subtitle: 'Hepatic encephalopathy grade', cat: 'Hepatic · Portal', tags: ['tips', 'encephalopathy', 'he'], short: 'Grade ',
    grades: [
      ['0', 'Minimal or none', 'Only psychometric or neurophysiological changes.', 'low'],
      ['1', 'Grade 1', 'Trivial lack of awareness, euphoria or anxiety, shortened attention span, impaired addition or subtraction.', 'mid'],
      ['2', 'Grade 2', 'Lethargy or apathy, disorientation for time, obvious personality change, inappropriate behaviour, asterixis.', 'mid'],
      ['3', 'Grade 3', 'Somnolence to semistupor but responsive to stimuli, confusion, gross disorientation, bizarre behaviour.', 'high'],
      ['4', 'Grade 4', 'Coma.', 'high']
    ],
    refs: ['Vilstrup H et al. Hepatology 2014;60:715–35 (AASLD/EASL).']
  });

  /* ---------------- Oncology & response ---------------- */
  IR.grading({
    id: 'ecog', title: 'ECOG performance status', subtitle: 'Eastern Cooperative Oncology Group', cat: 'Oncology', tags: ['performance status', 'zubrod', 'bclc'], short: 'ECOG ',
    grades: [
      ['0', 'Fully active', 'Able to carry on all pre-disease activity without restriction.', 'low'],
      ['1', 'Restricted strenuous activity', 'Ambulatory and able to carry out light or sedentary work.', 'low'],
      ['2', 'Ambulatory, no work', 'Capable of all self-care; up and about more than 50% of waking hours.', 'mid'],
      ['3', 'Limited self-care', 'Confined to bed or chair more than 50% of waking hours.', 'high'],
      ['4', 'Completely disabled', 'Cannot carry on any self-care; totally confined to bed or chair.', 'high'],
      ['5', 'Dead', '', 'high']
    ],
    refs: ['Oken MM et al. Am J Clin Oncol 1982;5:649–55.']
  });

  IR.calc({
    id: 'recist', title: 'RECIST 1.1 / mRECIST', subtitle: 'Tumour response', cat: 'Oncology', tags: ['response', 'hcc', 'tace', 'y90', 'ablation', 'easl'],
    about: 'Up to 5 target lesions (2 per organ); sums of longest diameters (short axis for nodes). For mRECIST (HCC) measure only the arterially enhancing viable tumour.',
    fields: [
      { id: 'mode', type: 'choice', label: 'Criteria', compact: true, options: [o('r', 'RECIST 1.1'), o('m', 'mRECIST (HCC)')] },
      { id: 'base', type: 'number', label: 'Baseline sum', unit: 'mm' },
      { id: 'nadir', type: 'number', label: 'Smallest sum on study (nadir)', unit: 'mm', optional: true, help: 'Leave blank if this is the first follow-up' },
      { id: 'now', type: 'number', label: 'Current sum', unit: 'mm' },
      yes('cr', 'All target lesions disappeared (nodes <10 mm short axis) / no viable enhancement', 0),
      yes('newl', 'New lesion or unequivocal non-target progression', 0)
    ],
    compute(v) {
      const nadir = v.nadir != null && !Number.isNaN(v.nadir) ? Math.min(v.nadir, v.base) : v.base;
      const fromBase = (v.now - v.base) / v.base * 100, fromNadir = nadir > 0 ? (v.now - nadir) / nadir * 100 : 0;
      let r;
      if (v.newl || (fromNadir >= 20 && v.now - nadir >= 5)) r = ['PD', 'Progressive disease', 'high'];
      else if (v.cr) r = ['CR', 'Complete response', 'low'];
      else if (fromBase <= -30) r = ['PR', 'Partial response', 'low'];
      else r = ['SD', 'Stable disease', 'mid'];
      return { score: r[0], unit: v.mode === 'm' ? 'mRECIST' : 'RECIST 1.1', label: r[1], level: r[2], lines: [`Change from baseline ${IR.round(fromBase)}%; from nadir ${IR.round(fromNadir)}%.`, 'PR ≥30% decrease from baseline; PD ≥20% (and ≥5 mm) increase from nadir.'] };
    },
    refs: ['Eisenhauer EA et al. Eur J Cancer 2009;45:228–47.', 'Lencioni R, Llovet JM. Semin Liver Dis 2010;30:52–60.']
  });

  /* ---------------- Venous thromboembolism ---------------- */
  IR.calc({
    id: 'wellsdvt', title: 'Wells score — DVT', subtitle: 'Pre-test probability', cat: 'Venous', tags: ['dvt', 'thrombosis', 'pretest'],
    fields: [
      yes('ca', 'Active cancer (treatment within 6 months or palliative)', 1), yes('par', 'Paralysis, paresis or recent leg cast', 1), yes('bed', 'Bedridden ≥3 days or major surgery within 12 weeks', 1),
      yes('ten', 'Localised tenderness along the deep veins', 1), yes('leg', 'Entire leg swollen', 1), yes('calf', 'Calf swelling >3 cm vs other leg', 1), yes('pit', 'Pitting oedema confined to the symptomatic leg', 1),
      yes('coll', 'Collateral superficial (non-varicose) veins', 1), yes('prev', 'Previously documented DVT', 1), yes('alt', 'Alternative diagnosis at least as likely', -2)
    ],
    compute(v, t) { return { score: t, unit: 'points', label: t >= 2 ? 'DVT likely' : 'DVT unlikely', level: t >= 2 ? 'high' : 'low', lines: [t >= 2 ? 'Proceed to compression ultrasound (D-dimer alone cannot exclude).' : 'High-sensitivity D-dimer; image if positive.', 'Three-tier: ≤0 low, 1–2 moderate, ≥3 high.'] }; },
    refs: ['Wells PS et al. NEJM 2003;349:1227–35.']
  });

  IR.calc({
    id: 'wellspe', title: 'Wells score — PE', subtitle: 'Pre-test probability', cat: 'Venous', tags: ['pe', 'pulmonary embolism', 'pretest'],
    fields: [
      yes('dvt', 'Clinical signs and symptoms of DVT', 3), yes('alt', 'PE is the most likely diagnosis', 3), yes('hr', 'Heart rate >100', 1.5),
      yes('imm', 'Immobilisation ≥3 days or surgery in previous 4 weeks', 1.5), yes('prev', 'Previous DVT or PE', 1.5), yes('hem', 'Hemoptysis', 1), yes('ca', 'Malignancy (treated within 6 months or palliative)', 1)
    ],
    compute(v, t) { const tier = t < 2 ? 'low' : t <= 6 ? 'moderate' : 'high'; return { score: t, unit: 'points', label: t > 4 ? 'PE likely' : 'PE unlikely', level: t > 4 ? 'high' : 'low', lines: [`Three-tier probability: ${tier}.`, t > 4 ? 'CTPA.' : 'D-dimer (age-adjusted after 50); CTPA if positive.'] }; },
    refs: ['Wells PS et al. Thromb Haemost 2000;83:416–20.']
  });

  IR.calc({
    id: 'pesi', title: 'PESI and sPESI', subtitle: 'Pulmonary Embolism Severity Index', cat: 'Venous', tags: ['pe', 'mortality', 'esc', 'pert'],
    fields: [
      { id: 'age', type: 'number', label: 'Age', unit: 'years' },
      { id: 'sex', type: 'choice', label: 'Sex', compact: true, options: [o(10, 'Male'), o(0, 'Female')] },
      yes('ca', 'Cancer', 30), yes('hf', 'Chronic heart failure', 10), yes('lung', 'Chronic lung disease', 10), yes('hr', 'Heart rate ≥110', 20), yes('sbp', 'Systolic BP <100 mmHg', 30),
      yes('rr', 'Respiratory rate ≥30', 20), yes('temp', 'Temperature <36 °C', 20), yes('ams', 'Altered mental status', 60), yes('sat', 'SaO₂ <90%', 20)
    ],
    compute(v, t) {
      const p = t + v.age; const cls = p <= 65 ? 'I' : p <= 85 ? 'II' : p <= 105 ? 'III' : p <= 125 ? 'IV' : 'V';
      const mort = { I: '0–1.6%', II: '1.7–3.5%', III: '3.2–7.1%', IV: '4.0–11.4%', V: '10.0–24.5%' }[cls];
      const s = (v.age > 80 ? 1 : 0) + (v.ca ? 1 : 0) + ((v.hf || v.lung) ? 1 : 0) + (v.hr ? 1 : 0) + (v.sbp ? 1 : 0) + (v.sat ? 1 : 0);
      return { score: p, unit: 'PESI', label: `Class ${cls} · 30-day mortality ${mort}`, level: (cls === 'I' || cls === 'II') ? 'low' : cls === 'III' ? 'mid' : 'high', lines: [`sPESI ${s} — ${s === 0 ? 'low risk (30-day mortality ~1%)' : 'not low risk (~10.9%)'}.`] };
    },
    refs: ['Aujesky D et al. Am J Respir Crit Care Med 2005;172:1041–6.', 'Jiménez D et al. Arch Intern Med 2010;170:1383–9.']
  });

  IR.calc({
    id: 'escpe', title: 'ESC PE risk class', subtitle: 'Early mortality risk (ESC 2019)', cat: 'Venous', tags: ['pe', 'thrombolysis', 'catheter-directed', 'pert', 'mechanical thrombectomy'],
    about: 'Combines haemodynamics, PESI/sPESI, RV dysfunction (echo or CTPA RV/LV ≥1.0) and troponin to guide reperfusion therapy.',
    fields: [
      yes('shock', 'Haemodynamic instability (cardiac arrest, obstructive shock or persistent hypotension SBP <90)', 0),
      yes('pesi', 'PESI class III–V or sPESI ≥1', 0), yes('rv', 'RV dysfunction on TTE or CTPA', 0), yes('trop', 'Elevated cardiac troponin', 0)
    ],
    compute(v) {
      if (v.shock) return { score: 'High', unit: 'ESC', label: 'High risk (massive PE)', level: 'high', lines: ['Systemic thrombolysis (alteplase 100 mg over 2 h). Surgical embolectomy or catheter-directed therapy if thrombolysis is contraindicated or has failed. Activate PERT.'] };
      if (v.rv && v.trop) return { score: 'Int-High', unit: 'ESC', label: 'Intermediate–high risk', level: 'high', lines: ['Anticoagulation and monitoring; rescue thrombolysis or catheter-directed therapy if decompensation. CDT/mechanical thrombectomy under evaluation (HI-PEITHO, PEERLESS II, PEITHO-3).'] };
      if (v.pesi || v.rv || v.trop) return { score: 'Int-Low', unit: 'ESC', label: 'Intermediate–low risk', level: 'mid', lines: ['Anticoagulation; hospital admission.'] };
      return { score: 'Low', unit: 'ESC', label: 'Low risk', level: 'low', lines: ['Consider early discharge and home treatment if circumstances allow.'] };
    },
    refs: ['Konstantinides SV et al. Eur Heart J 2020;41:543–603.']
  });

  IR.calc({
    id: 'villalta', title: 'Villalta score', subtitle: 'Post-thrombotic syndrome', cat: 'Venous', tags: ['pts', 'dvt', 'venous stenting', 'attract'],
    about: 'Score each item 0 (none), 1 (mild), 2 (moderate) or 3 (severe). A venous ulcer means severe PTS regardless of score.',
    fields: [
      { type: 'heading', label: 'Symptoms' },
      ...['Pain', 'Cramps', 'Heaviness', 'Paresthesia', 'Pruritus'].map((t, i) => ({ id: 'sy' + i, type: 'choice', label: t, compact: true, options: [o(0, '0'), o(1, '1'), o(2, '2'), o(3, '3')] })),
      { type: 'heading', label: 'Signs' },
      ...['Pretibial oedema', 'Skin induration', 'Hyperpigmentation', 'Redness', 'Venous ectasia', 'Pain on calf compression'].map((t, i) => ({ id: 'si' + i, type: 'choice', label: t, compact: true, options: [o(0, '0'), o(1, '1'), o(2, '2'), o(3, '3')] })),
      yes('ulcer', 'Venous ulcer present', 0)
    ],
    compute(v, t) {
      if (v.ulcer) return { score: t, unit: 'of 33', label: 'Severe PTS (ulcer)', level: 'high', lines: [] };
      const b = IR.band(t, [[4, 'No PTS', 'low'], [9, 'Mild PTS', 'mid'], [14, 'Moderate PTS', 'mid'], [33, 'Severe PTS', 'high']]);
      return { score: t, unit: 'of 33', label: b.label, level: b.level, lines: ['Diagnose PTS ≥3–6 months after the acute DVT.'] };
    },
    refs: ['Kahn SR et al. J Thromb Haemost 2009;7:879–83.']
  });

  IR.grading({
    id: 'ceap', title: 'CEAP clinical class', subtitle: 'Chronic venous disease (2020)', cat: 'Venous', tags: ['varicose veins', 'venous insufficiency', 'ablation'], short: 'C',
    grades: [
      ['0', 'No visible or palpable signs', '', 'low'], ['1', 'Telangiectasias or reticular veins', '', 'low'], ['2', 'Varicose veins', '≥3 mm diameter. C2r = recurrent.', 'low'],
      ['3', 'Oedema', '', 'mid'], ['4a', 'Pigmentation or eczema', '', 'mid'], ['4b', 'Lipodermatosclerosis or atrophie blanche', '', 'mid'], ['4c', 'Corona phlebectatica', '', 'mid'],
      ['5', 'Healed venous ulcer', '', 'high'], ['6', 'Active venous ulcer', 'C6r = recurrent active ulcer.', 'high']
    ],
    refs: ['Lurie F et al. J Vasc Surg Venous Lymphat Disord 2020;8:342–52.']
  });

  /* ---------------- Arterial ---------------- */
  IR.calc({
    id: 'abi', title: 'Ankle–brachial index', subtitle: 'ABI', cat: 'Arterial · PAD', tags: ['pad', 'claudication', 'clti', 'pvd'],
    about: 'Per leg: higher of the dorsalis pedis or posterior tibial pressure ÷ higher of the two brachial pressures.',
    fields: [
      { id: 'ankle', type: 'number', label: 'Higher ankle pressure (DP or PT)', unit: 'mmHg' },
      { id: 'arm', type: 'number', label: 'Higher brachial pressure', unit: 'mmHg' }
    ],
    compute(v) {
      const r = v.ankle / v.arm; let lab, lv;
      if (r > 1.4) { lab = 'Non-compressible'; lv = 'mid'; } else if (r >= 1.0) { lab = 'Normal'; lv = 'low'; } else if (r >= 0.91) { lab = 'Borderline'; lv = 'mid'; } else if (r > 0.4) { lab = 'PAD (mild–moderate)'; lv = 'high'; } else { lab = 'Severe PAD'; lv = 'high'; }
      return { score: IR.round(r, 2), unit: 'ABI', label: lab, level: lv, lines: [r > 1.4 ? 'Calcified vessels: use toe–brachial index (TBI <0.70 abnormal) or toe pressure.' : '', 'WIfI ischemia: grade 0 ≥0.80, 1 0.6–0.79, 2 0.4–0.59, 3 ≤0.39.'].filter(Boolean) };
    },
    refs: ['Gornik HL et al. 2024 ACC/AHA multisociety PAD guideline. Circulation 2024;149:e1313–e1410.']
  });

  IR.calc({
    id: 'rutherford', title: 'Rutherford and Fontaine', subtitle: 'Chronic limb ischemia', cat: 'Arterial · PAD', tags: ['pad', 'claudication', 'clti', 'rest pain', 'tissue loss'], kind: 'grade',
    fields: [{ id: 'g', type: 'choice', label: 'Select Rutherford category', nodefault: true, options: [
      o(0, '0 — Asymptomatic'), o(1, '1 — Mild claudication'), o(2, '2 — Moderate claudication'), o(3, '3 — Severe claudication'),
      o(4, '4 — Ischemic rest pain'), o(5, '5 — Minor tissue loss', 'Non-healing ulcer, focal gangrene with diffuse pedal ischemia'), o(6, '6 — Major tissue loss', 'Extending above the transmetatarsal level; foot no longer salvageable')] }],
    compute(v) { const g = v.g; const f = g === 0 ? 'I' : g <= 1 ? 'IIa' : g <= 3 ? 'IIb' : g === 4 ? 'III' : 'IV'; return { score: g, unit: 'Rutherford', label: `Fontaine ${f}`, level: g <= 1 ? 'low' : g <= 3 ? 'mid' : 'high', lines: [g >= 4 ? 'Chronic limb-threatening ischemia: urgent vascular evaluation and revascularisation planning (WIfI, GLASS).' : 'Claudication: supervised exercise, risk-factor control; revascularise for lifestyle-limiting symptoms despite therapy.'] }; },
    refs: ['Rutherford RB et al. J Vasc Surg 1997;26:517–38.']
  });

  IR.calc({
    id: 'wifi', title: 'WIfI classification', subtitle: 'Wound, Ischemia, foot Infection (SVS)', cat: 'Arterial · PAD', tags: ['clti', 'diabetic foot', 'amputation'],
    about: 'Grades each component 0–3. Look up the clinical stage (1–4) and amputation/revascularisation benefit on the SVS WIfI chart.',
    fields: [
      { id: 'w', type: 'choice', label: 'Wound', nopts: true, options: [o(0, '0 — No ulcer or gangrene (rest pain)'), o(1, '1 — Small shallow ulcer, no exposed bone (unless distal phalanx), no gangrene'), o(2, '2 — Deeper ulcer with exposed bone, joint or tendon; or gangrene limited to digits'), o(3, '3 — Extensive deep ulcer of forefoot/midfoot or heel; extensive gangrene')] },
      { id: 'i', type: 'choice', label: 'Ischemia', nopts: true, options: [o(0, '0 — ABI ≥0.80, toe pressure/TcPO₂ ≥60'), o(1, '1 — ABI 0.6–0.79, TP 40–59'), o(2, '2 — ABI 0.4–0.59, TP 30–39'), o(3, '3 — ABI ≤0.39, TP <30')] },
      { id: 'fi', type: 'choice', label: 'Foot infection', nopts: true, options: [o(0, '0 — Uninfected'), o(1, '1 — Mild: local skin/subcutaneous, erythema 0.5–2 cm'), o(2, '2 — Moderate: erythema >2 cm or deeper structures, no SIRS'), o(3, '3 — Severe: SIRS present')] }
    ],
    compute(v) { const m = Math.max(v.w, v.i, v.fi); return { score: `W${v.w} I${v.i} fI${v.fi}`, unit: 'WIfI', label: m >= 3 ? 'High-risk limb' : m === 2 ? 'Moderate-risk limb' : 'Lower-risk limb', level: m >= 3 ? 'high' : m === 2 ? 'mid' : 'low', lines: [v.i >= 2 ? 'Ischemia grade ≥2: revascularisation likely to benefit.' : '', 'Use the SVS WIfI chart for the stage-based 1-year amputation risk.'].filter(Boolean) }; },
    refs: ['Mills JL et al. J Vasc Surg 2014;59:220–34.']
  });

  IR.grading({
    id: 'endoleak', title: 'Endoleak classification', subtitle: 'After EVAR/TEVAR', cat: 'Arterial · Aorta', tags: ['evar', 'aaa', 'aneurysm', 'tevar'], short: 'Type ',
    grades: [
      ['Ia', 'Proximal attachment site', 'Inadequate proximal seal. Treat promptly.', 'high'], ['Ib', 'Distal attachment site', 'Inadequate iliac/distal seal. Treat promptly.', 'high'], ['Ic', 'Iliac occluder plug', 'Leak at an occluder in aorto-uni-iliac repair.', 'high'],
      ['II', 'Branch backflow', 'Retrograde flow from lumbar arteries or IMA. Treat if sac grows >5–10 mm.', 'mid'],
      ['IIIa', 'Junctional separation', 'Separation between modular components. Treat promptly.', 'high'], ['IIIb', 'Fabric tear', 'Graft fabric disruption. Treat promptly.', 'high'],
      ['IV', 'Graft porosity', 'Seen within 30 days of placement; usually self-limiting.', 'low'],
      ['V', 'Endotension', 'Sac expansion without a visible leak.', 'mid']
    ],
    refs: ['Chaikof EL et al. J Vasc Surg 2018;67:2–77 (SVS AAA guideline).']
  });

  IR.grading({
    id: 'dissection', title: 'Aortic dissection classification', subtitle: 'Stanford, DeBakey and TEM', cat: 'Arterial · Aorta', tags: ['tevar', 'aorta', 'type b'], short: '',
    grades: [
      ['A', 'Stanford A', 'Involves the ascending aorta regardless of entry. Surgical emergency. DeBakey I (ascending to beyond arch) or II (ascending only).', 'high'],
      ['B', 'Stanford B', 'Does not involve the ascending aorta. DeBakey IIIa (descending thoracic) or IIIb (extends below diaphragm). Complicated (rupture, malperfusion, refractory pain or hypertension, rapid expansion): TEVAR.', 'mid'],
      ['Non-A non-B', 'Arch involvement without ascending aorta', 'Entry in the arch or descending aorta with retrograde arch extension (SVS/STS 2020: type B with zone 0 sparing).', 'mid']
    ],
    refs: ['Lombardi JV et al. J Vasc Surg 2020;71:723–47 (SVS/STS reporting standards).']
  });

  /* ---------------- GI bleeding ---------------- */
  IR.calc({
    id: 'gbs', title: 'Glasgow–Blatchford', subtitle: 'Upper GI bleeding risk', cat: 'GI · Bleeding', tags: ['gi bleed', 'hemorrhage', 'embolization', 'ugib'],
    fields: [
      { id: 'bun', type: 'choice', label: 'Blood urea', options: [o(0, '<6.5 mmol/L (<18.2 mg/dL BUN)'), o(2, '6.5–7.9 mmol/L (18.2–22.3)'), o(3, '8.0–9.9 mmol/L (22.4–27.9)'), o(4, '10.0–24.9 mmol/L (28–69.9)'), o(6, '≥25 mmol/L (≥70)')] },
      { id: 'sex', type: 'choice', label: 'Sex', compact: true, options: [o('m', 'Male'), o('f', 'Female')], nosum: true },
      { id: 'hbm', type: 'choice', label: 'Hemoglobin (g/dL)', options: [o(0, '≥13'), o(1, '12–12.9'), o(3, '10–11.9'), o(6, '<10')], showIf: v => v.sex === 'm' },
      { id: 'hbf', type: 'choice', label: 'Hemoglobin (g/dL)', options: [o(0, '≥12'), o(1, '10–11.9'), o(6, '<10')], showIf: v => v.sex === 'f' },
      { id: 'sbp', type: 'choice', label: 'Systolic BP', options: [o(0, '≥110 mmHg'), o(1, '100–109'), o(2, '90–99'), o(3, '<90')] },
      yes('hr', 'Pulse ≥100/min', 1), yes('mel', 'Melena', 1), yes('syn', 'Syncope', 2), yes('liv', 'Hepatic disease', 2), yes('hf', 'Cardiac failure', 2)
    ],
    compute(v) {
      const t = v.bun + (v.sex === 'm' ? v.hbm : v.hbf) + v.sbp + (v.hr ? 1 : 0) + (v.mel ? 1 : 0) + (v.syn ? 2 : 0) + (v.liv ? 2 : 0) + (v.hf ? 2 : 0);
      return { score: t, unit: 'GBS', label: t <= 1 ? 'Very low risk' : t <= 7 ? 'Intermediate risk' : 'High risk', level: t <= 1 ? 'low' : t <= 7 ? 'mid' : 'high', lines: [t <= 1 ? 'Score 0–1: consider outpatient management (ACG 2021).' : 'Admit; endoscopy within 24 h after resuscitation. Score ≥8 suggests higher need for intervention.'] };
    },
    refs: ['Blatchford O et al. Lancet 2000;356:1318–21.', 'Laine L et al. Am J Gastroenterol 2021;116:899–917.']
  });

  /* ---------------- Trauma ---------------- */
  const aast = (id, organ, grades) => IR.grading({ id, title: `AAST ${organ} injury`, subtitle: 'Organ Injury Scale (2018 revision)', cat: 'Trauma', tags: ['trauma', 'embolization', organ.toLowerCase(), 'laceration', 'pseudoaneurysm'], short: 'Grade ', about: 'Vascular injury = pseudoaneurysm or AV fistula; active bleeding = contrast extravasation. Advance one grade for multiple injuries up to grade III.', grades, refs: ['Kozar RA et al. J Trauma Acute Care Surg 2018;85:1119–22.'] });
  aast('aastspleen', 'Spleen', [
    ['I', 'Minor', 'Subcapsular hematoma <10% surface area; laceration <1 cm depth; capsular tear.', 'low'],
    ['II', 'Moderate', 'Subcapsular hematoma 10–50%; intraparenchymal hematoma <5 cm; laceration 1–3 cm depth.', 'low'],
    ['III', 'Significant', 'Subcapsular hematoma >50% or ruptured; intraparenchymal hematoma ≥5 cm; laceration >3 cm depth.', 'mid'],
    ['IV', 'Vascular injury, contained', 'Any splenic vascular injury or active bleeding confined within the capsule; laceration of segmental or hilar vessels with >25% devascularisation. Angioembolisation often considered.', 'high'],
    ['V', 'Shattered / extracapsular bleeding', 'Shattered spleen; any vascular injury with active bleeding extending beyond the spleen into the peritoneum.', 'high']
  ]);
  aast('aastliver', 'Liver', [
    ['I', 'Minor', 'Subcapsular hematoma <10% surface area; laceration <1 cm depth.', 'low'],
    ['II', 'Moderate', 'Subcapsular hematoma 10–50%; intraparenchymal hematoma <10 cm; laceration 1–3 cm depth and ≤10 cm length.', 'low'],
    ['III', 'Significant', 'Subcapsular hematoma >50% or ruptured; intraparenchymal hematoma >10 cm; laceration >3 cm depth; any vascular injury or active bleeding contained within the parenchyma.', 'mid'],
    ['IV', 'Lobar disruption', 'Parenchymal disruption of 25–75% of a lobe; active bleeding extending beyond the liver into the peritoneum.', 'high'],
    ['V', 'Massive / juxtahepatic venous', 'Parenchymal disruption >75% of a lobe; juxtahepatic venous injury (retrohepatic IVC, central major hepatic veins).', 'high']
  ]);
  aast('aastkidney', 'Kidney', [
    ['I', 'Contusion', 'Subcapsular hematoma and/or parenchymal contusion without laceration.', 'low'],
    ['II', 'Minor laceration', 'Perirenal hematoma confined to Gerota fascia; laceration ≤1 cm without urinary extravasation.', 'low'],
    ['III', 'Major laceration', 'Laceration >1 cm without collecting system rupture; any vascular injury or active bleeding contained within Gerota fascia.', 'mid'],
    ['IV', 'Collecting system / segmental vessel', 'Laceration into the collecting system with extravasation; renal pelvis laceration or UPJ disruption; segmental artery or vein injury; active bleeding beyond Gerota fascia; segmental or complete infarction from vessel thrombosis without active bleeding.', 'high'],
    ['V', 'Hilar avulsion / shattered', 'Main renal artery or vein laceration or hilar avulsion; devascularised kidney with active bleeding; shattered kidney.', 'high']
  ]);

  /* ---------------- Renal / GU / women’s ---------------- */
  IR.grading({
    id: 'bosniak', title: 'Bosniak classification', subtitle: 'Cystic renal masses (v2019)', cat: 'GU · Renal', tags: ['renal cyst', 'kidney', 'ablation', 'ct', 'mri'], short: '',
    grades: [
      ['I', 'Simple cyst', 'Well-defined, thin (≤2 mm) smooth wall; homogeneous simple fluid (−9 to 20 HU); no septa, calcification or enhancement. Benign.', 'low'],
      ['II', 'Benign', 'Few (1–3) thin septa; thin calcification; homogeneously hyperattenuating (≥70 HU) on non-contrast CT; non-enhancing masses >20 HU at renal-mass CT; etc. Benign.', 'low'],
      ['IIF', 'Follow-up', 'Smooth minimally thickened (3 mm) enhancing wall or septa, or many (≥4) smooth thin enhancing septa; heterogeneously T1-hyperintense cyst on MRI. Follow-up imaging (~10% malignant).', 'mid'],
      ['III', 'Indeterminate', 'One or more enhancing thick (≥4 mm) walls or septa, or irregular walls/septa with obtuse protrusions ≤3 mm (~50% malignant).', 'high'],
      ['IV', 'Likely malignant', 'One or more enhancing nodules (≥4 mm obtuse or any size acute-margin protrusion) (~90% malignant).', 'high']
    ],
    refs: ['Silverman SG et al. Radiology 2019;292:475–88.']
  });

  IR.grading({
    id: 'figo', title: 'FIGO leiomyoma subclassification', subtitle: 'Fibroid location (PALM-COEIN)', cat: 'GU · Women’s health', tags: ['fibroid', 'ufe', 'uterine', 'embolization', 'mri'], short: 'FIGO ',
    about: 'Location affects UFE outcomes: pedunculated subserosal (7) and submucosal (0–1) fibroids carry specific risks (detachment, transcervical expulsion).',
    grades: [
      ['0', 'Pedunculated intracavitary', 'Submucosal, on a stalk.', 'mid'], ['1', 'Submucosal, <50% intramural', '', 'mid'], ['2', 'Submucosal, ≥50% intramural', '', 'info'],
      ['3', 'Contacts endometrium, 100% intramural', '', 'info'], ['4', 'Intramural', '', 'info'], ['5', 'Subserosal, ≥50% intramural', '', 'info'], ['6', 'Subserosal, <50% intramural', '', 'info'],
      ['7', 'Subserosal pedunculated', 'Stalk diameter matters for UFE; very narrow stalks risk detachment.', 'mid'], ['8', 'Other', 'Cervical, parasitic, broad ligament.', 'info'],
      ['2-5', 'Hybrid (transmural)', 'Submucosal and subserosal, each less than half the diameter in the endometrial and peritoneal cavities.', 'info']
    ],
    refs: ['Munro MG et al. Int J Gynaecol Obstet 2018;143:393–408.']
  });

  IR.calc({
    id: 'ipss', title: 'IPSS', subtitle: 'International Prostate Symptom Score', cat: 'GU · Prostate', tags: ['pae', 'bph', 'prostate artery embolization', 'luts'],
    about: 'Over the past month. Each symptom question 0 (not at all) to 5 (almost always); nocturia 0–5 times.',
    fields: [
      ...[['ie', 'Incomplete emptying'], ['fr', 'Frequency (again within 2 h)'], ['in', 'Intermittency'], ['ur', 'Urgency'], ['ws', 'Weak stream'], ['st', 'Straining']].map(([id, t]) => ({ id, type: 'choice', label: t, compact: true, options: [o(0, '0'), o(1, '1'), o(2, '2'), o(3, '3'), o(4, '4'), o(5, '5')] })),
      { id: 'no', type: 'choice', label: 'Nocturia (times per night)', compact: true, options: [o(0, '0'), o(1, '1'), o(2, '2'), o(3, '3'), o(4, '4'), o(5, '5+')] },
      { id: 'qol', type: 'choice', label: 'Quality of life due to urinary symptoms', nosum: true, options: [o(0, '0 — Delighted'), o(1, '1 — Pleased'), o(2, '2 — Mostly satisfied'), o(3, '3 — Mixed'), o(4, '4 — Mostly dissatisfied'), o(5, '5 — Unhappy'), o(6, '6 — Terrible')] }
    ],
    compute(v, t) { const b = IR.band(t, [[7, 'Mild symptoms', 'low'], [19, 'Moderate symptoms', 'mid'], [35, 'Severe symptoms', 'high']]); return { score: t, unit: 'of 35', label: b.label, level: b.level, lines: [`QoL ${v.qol}/6.`, 'PAE trials typically enrolled IPSS ≥12–18 with QoL ≥3 and prostate volume ≥40 mL.'] }; },
    refs: ['Barry MJ et al. J Urol 1992;148:1549–57.']
  });

  /* ---------------- Periprocedural ---------------- */
  IR.calc({
    id: 'egfr', title: 'eGFR (CKD-EPI 2021)', subtitle: 'Race-free creatinine equation, with contrast guidance', cat: 'Periprocedural', tags: ['contrast', 'kidney', 'renal function', 'cin', 'pc-aki', 'metformin'],
    fields: [
      { id: 'cr', type: 'number', label: 'Serum creatinine', units: CREAT, step: 0.01 },
      { id: 'age', type: 'number', label: 'Age', unit: 'years' },
      { id: 'sex', type: 'choice', label: 'Sex', compact: true, options: [o('m', 'Male'), o('f', 'Female')] },
      yes('aki', 'Acute kidney injury present', 0)
    ],
    compute(v) {
      const f = v.sex === 'f'; const k = f ? 0.7 : 0.9, a = f ? -0.241 : -0.302;
      const e = 142 * Math.pow(Math.min(v.cr / k, 1), a) * Math.pow(Math.max(v.cr / k, 1), -1.2) * Math.pow(0.9938, v.age) * (f ? 1.012 : 1);
      const g = IR.round(e);
      const stage = g >= 90 ? 'G1' : g >= 60 ? 'G2' : g >= 45 ? 'G3a' : g >= 30 ? 'G3b' : g >= 15 ? 'G4' : 'G5';
      let lines, level;
      if (v.aki || g < 30) { level = 'high'; lines = ['ACR–NKF: eGFR <30 (not on dialysis) or AKI — IV isotonic volume expansion is indicated unless contraindicated; use the lowest necessary dose; consider alternatives.', 'Metformin: withhold for 48 h after contrast and restart once renal function is stable.']; }
      else if (g < 45) { level = 'mid'; lines = ['eGFR 30–44: prophylaxis not routinely required for IV contrast; consider for high-risk individuals and intra-arterial first-pass exposure.', 'Metformin: no need to stop (ACR) when eGFR ≥30 and no AKI.']; }
      else { level = 'low'; lines = ['eGFR ≥45: risk of contrast-associated AKI is very low; no prophylaxis needed.', 'Metformin: continue.']; }
      return { score: g, unit: 'mL/min/1.73 m²', label: `CKD stage ${stage}`, level, lines };
    },
    refs: ['Inker LA et al. NEJM 2021;385:1737–49.', 'Davenport MS et al. Radiology 2020;294:660–8 (ACR–NKF consensus).', 'ACR Manual on Contrast Media, 2024.']
  });

  IR.calc({
    id: 'mehran', title: 'Mehran score', subtitle: 'Contrast-induced nephropathy after intra-arterial contrast', cat: 'Periprocedural', tags: ['contrast', 'cin', 'kidney', 'angiography'],
    fields: [
      yes('hypo', 'Hypotension (SBP <80 for ≥1 h needing inotropes or IABP within 24 h)', 5), yes('iabp', 'Intra-aortic balloon pump', 5), yes('chf', 'Congestive heart failure (NYHA III–IV or pulmonary oedema)', 5),
      yes('age', 'Age >75 years', 4), yes('anem', 'Anaemia (Hct <39% men, <36% women)', 3), yes('dm', 'Diabetes mellitus', 3),
      { id: 'vol', type: 'number', label: 'Contrast volume', unit: 'mL', help: '1 point per 100 mL' },
      { id: 'gfr', type: 'choice', label: 'eGFR', options: [o(0, '≥60'), o(2, '40–59'), o(4, '20–39'), o(6, '<20')] }
    ],
    compute(v, t) {
      const s = t + Math.floor(v.vol / 100);
      const r = s <= 5 ? ['7.5%', '0.04%', 'low'] : s <= 10 ? ['14.0%', '0.12%', 'mid'] : s <= 15 ? ['26.1%', '1.09%', 'high'] : ['57.3%', '12.6%', 'high'];
      return { score: s, unit: 'points', label: `CIN risk ${r[0]}`, level: r[2], lines: [`Risk of dialysis ${r[1]}.`, 'Derived in PCI; extrapolate to IR arterial work with caution.'] };
    },
    refs: ['Mehran R et al. J Am Coll Cardiol 2004;44:1393–9.']
  });

  IR.calc({
    id: 'macd', dosing: true, title: 'Maximum contrast dose', subtitle: 'Cigarroa formula (MACD)', cat: 'Periprocedural', tags: ['contrast', 'kidney', 'volume'],
    fields: [
      { id: 'wt', type: 'number', label: 'Weight', unit: 'kg' },
      { id: 'cr', type: 'number', label: 'Serum creatinine', units: CREAT, step: 0.01 },
      { id: 'crcl', type: 'number', label: 'Creatinine clearance (optional, for V/CrCl ratio)', unit: 'mL/min', optional: true }
    ],
    compute(v) {
      const m = Math.min(300, 5 * v.wt / v.cr);
      const lines = ['MACD = 5 mL × weight (kg) ÷ creatinine (mg/dL), maximum 300 mL.'];
      if (v.crcl) lines.push(`Volume keeping contrast/CrCl ratio <2: ${Math.round(2 * v.crcl)} mL (<3.7: ${Math.round(3.7 * v.crcl)} mL).`);
      return { score: Math.round(m), unit: 'mL', label: 'Maximum acceptable contrast dose', level: 'info', lines };
    },
    refs: ['Cigarroa RG et al. Am J Med 1989;86:649–52.', 'Laskey WK et al. J Am Coll Cardiol 2007;50:584–90.']
  });

  IR.grading({
    id: 'asa', title: 'ASA physical status', subtitle: 'American Society of Anesthesiologists', cat: 'Periprocedural', tags: ['sedation', 'anesthesia', 'risk'], short: 'ASA ',
    about: 'Add “E” for emergency procedures.',
    grades: [
      ['I', 'Normal healthy patient', 'Non-smoker, no or minimal alcohol use.', 'low'], ['II', 'Mild systemic disease', 'Controlled HTN or DM, smoker, BMI 30–40, pregnancy.', 'low'],
      ['III', 'Severe systemic disease', 'Poorly controlled DM/HTN, COPD, BMI ≥40, ESRD on dialysis, MI/CVA >3 months ago.', 'mid'],
      ['IV', 'Severe disease, constant threat to life', 'Recent (<3 months) MI/CVA/TIA, ongoing ischemia, severe valve dysfunction, sepsis, DIC.', 'high'],
      ['V', 'Moribund, not expected to survive without the operation', 'Ruptured AAA, massive trauma, ICH with mass effect.', 'high'], ['VI', 'Brain-dead organ donor', '', 'high']
    ],
    refs: ['ASA Physical Status Classification System, amended 2020.']
  });

  IR.grading({
    id: 'siriae', title: 'SIR adverse event classification', subtitle: 'SIR 2017', cat: 'Periprocedural', tags: ['complication', 'quality', 'adverse event'], short: '',
    grades: [
      ['Mild', 'Mild', 'No therapy or nominal therapy; or observation, including overnight admission for observation only.', 'low'],
      ['Moderate', 'Moderate', 'Moderate escalation of care requiring substantial treatment (e.g. intervention under sedation, blood transfusion, extended dressing care) or prolonged hospital stay <48 h.', 'mid'],
      ['Severe', 'Severe', 'Marked escalation of care: hospital admission or prolongation >48 h, transfer to a higher level of care, or intervention under general anaesthesia.', 'high'],
      ['Life-threatening', 'Life-threatening or disabling', 'E.g. cardiopulmonary arrest, shock, organ failure, unplanned major amputation.', 'high'],
      ['Death', 'Death', '', 'high']
    ],
    refs: ['Khalilzadeh O et al. J Vasc Interv Radiol 2017;28:1432–7.']
  });

  IR.grading({
    id: 'clavien', title: 'Clavien–Dindo', subtitle: 'Postprocedural complication grade', cat: 'Periprocedural', tags: ['complication', 'surgery', 'quality'], short: '',
    grades: [
      ['I', 'Grade I', 'Any deviation from the normal course without pharmacological, surgical, endoscopic or radiological intervention (allowed: antiemetics, antipyretics, analgesics, diuretics, electrolytes, physiotherapy).', 'low'],
      ['II', 'Grade II', 'Requires pharmacological treatment beyond grade I, including transfusion and TPN.', 'low'],
      ['IIIa', 'Grade IIIa', 'Requires surgical, endoscopic or radiological intervention not under general anaesthesia.', 'mid'],
      ['IIIb', 'Grade IIIb', 'Intervention under general anaesthesia.', 'mid'],
      ['IVa', 'Grade IVa', 'Life-threatening, single organ dysfunction requiring ICU care.', 'high'], ['IVb', 'Grade IVb', 'Multiorgan dysfunction.', 'high'], ['V', 'Grade V', 'Death.', 'high']
    ],
    refs: ['Dindo D et al. Ann Surg 2004;240:205–13.']
  });
})(window.IR);
