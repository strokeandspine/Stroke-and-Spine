/* Procedural tools: sizing, dosimetry, radiation, volumes, lab thresholds */
(function (IR) {
  const o = IR.o;
  const yes = (id, label, pts) => ({ id, type: 'bool', label, pts });

  IR.calc({
    id: 'french', title: 'French ↔ mm ↔ inch', subtitle: 'Catheter, sheath and wire sizing', cat: 'Tools', tags: ['french', 'catheter', 'sheath', 'gauge', 'wire', 'size'],
    about: '1 Fr = 0.333 mm outer diameter. Sheaths are named by the largest catheter they accept (inner diameter); their outer diameter is roughly 1.5–2 Fr larger. Catheters are named by outer diameter.',
    fields: [
      { id: 'mode', type: 'choice', label: 'Convert from', compact: true, options: [o('fr', 'French'), o('mm', 'mm'), o('in', 'inch')] },
      { id: 'x', type: 'number', label: 'Value', unit: '', step: 0.001 }
    ],
    compute(v) {
      const mm = v.mode === 'fr' ? v.x / 3 : v.mode === 'mm' ? v.x : v.x * 25.4;
      const fr = mm * 3, inch = mm / 25.4;
      const gauges = [[14, 2.11], [16, 1.65], [17, 1.47], [18, 1.27], [19, 1.07], [20, 0.91], [21, 0.82], [22, 0.72], [25, 0.51]];
      const g = gauges.reduce((a, b) => Math.abs(b[1] - mm) < Math.abs(a[1] - mm) ? b : a);
      return { score: IR.round(fr, 2), unit: 'Fr', label: `${IR.round(mm, 2)} mm · ${IR.round(inch, 3)} in`, level: 'info', lines: [`Nearest needle: ${g[0]} G (${g[1]} mm OD).`, 'Common wires: 0.014″ = 0.36 mm, 0.018″ = 0.46 mm, 0.035″ = 0.89 mm, 0.038″ = 0.97 mm.'] };
    }
  });

  IR.calc({
    id: 'volume', title: 'Ellipsoid volume', subtitle: 'Prostate, fibroid, nodule, cavity', cat: 'Tools', tags: ['volume', 'prostate', 'pae', 'fibroid', 'ufe', 'thyroid'],
    about: 'V = length × width × height × π/6 (≈0.52). Prostate: 1 mL ≈ 1 g.',
    fields: [
      { id: 'l', type: 'number', label: 'Length', unit: 'cm', step: 0.1 },
      { id: 'w', type: 'number', label: 'Width', unit: 'cm', step: 0.1 },
      { id: 'h', type: 'number', label: 'Height', unit: 'cm', step: 0.1 },
      { id: 'pre', type: 'number', label: 'Previous volume (optional, for % change)', unit: 'mL', optional: true }
    ],
    compute(v) {
      const vol = v.l * v.w * v.h * Math.PI / 6; const lines = [];
      if (v.pre) lines.push(`Change ${IR.round((vol - v.pre) / v.pre * 100)}% from ${v.pre} mL.`);
      return { score: IR.round(vol, 1), unit: 'mL', label: 'Ellipsoid volume', level: 'info', lines };
    }
  });

  IR.calc({
    id: 'bsa', title: 'Body surface area', subtitle: 'Mosteller', cat: 'Tools', tags: ['bsa', 'y90', 'dose'],
    fields: [{ id: 'ht', type: 'number', label: 'Height', unit: 'cm' }, { id: 'wt', type: 'number', label: 'Weight', unit: 'kg' }],
    compute(v) { const b = Math.sqrt(v.ht * v.wt / 3600); return { score: IR.round(b, 2), unit: 'm²', label: 'Body surface area', level: 'info', lines: [] }; },
    refs: ['Mosteller RD. NEJM 1987;317:1098.']
  });

  IR.calc({
    id: 'y90', dosing: true, title: 'Y-90 activity and lung dose', subtitle: 'Resin BSA and glass MIRD methods', cat: 'Hepatic · Oncology', tags: ['y90', 'radioembolization', 'sirt', 'tare', 'dosimetry', 'lung shunt', 'segmentectomy'],
    about: 'Planning aid only. Final prescription must follow the device instructions for use and be confirmed with the authorised user and medical physicist. Partition or voxel dosimetry is preferred where available.',
    fields: [
      { id: 'dev', type: 'choice', label: 'Device / method', compact: true, options: [o('resin', 'Resin — BSA method'), o('glass', 'Glass — MIRD single compartment')] },
      { id: 'ht', type: 'number', label: 'Height', unit: 'cm', showIf: v => v.dev === 'resin' },
      { id: 'wt', type: 'number', label: 'Weight', unit: 'kg', showIf: v => v.dev === 'resin' },
      { id: 'tum', type: 'number', label: 'Tumour involvement of the liver', unit: '%', showIf: v => v.dev === 'resin' },
      { id: 'frac', type: 'number', label: 'Fraction of liver treated', unit: '%', default: 100, showIf: v => v.dev === 'resin', help: 'e.g. right lobe ≈ 60–65%' },
      { id: 'vol', type: 'number', label: 'Target (perfused) volume', unit: 'mL', showIf: v => v.dev === 'glass' },
      { id: 'dose', type: 'number', label: 'Target dose', unit: 'Gy', default: 120, showIf: v => v.dev === 'glass', help: 'Lobar typically 80–150 Gy; radiation segmentectomy ≥190 Gy' },
      { id: 'lsf', type: 'number', label: 'Lung shunt fraction', unit: '%', step: 0.1 },
      { id: 'prior', type: 'number', label: 'Prior cumulative lung dose', unit: 'Gy', default: 0, optional: true }
    ],
    compute(v) {
      const lsf = v.lsf / 100; let A, lines = [], reduce = 0, stop = false;
      if (v.dev === 'resin') {
        const bsa = Math.sqrt(v.ht * v.wt / 3600);
        A = ((bsa - 0.2) + v.tum / 100) * (v.frac / 100);
        if (v.lsf > 20) stop = true; else if (v.lsf > 15) reduce = 0.4; else if (v.lsf >= 10) reduce = 0.2;
        A = A * (1 - reduce);
        lines.push(`BSA ${IR.round(bsa, 2)} m². Activity = (BSA − 0.2 + tumour fraction) × treated fraction${reduce ? `, reduced ${reduce * 100}% for LSF` : ''}.`);
      } else {
        const m = v.vol * 1.03 / 1000;
        A = v.dose * m / (50 * (1 - lsf));
        lines.push(`Mass ${IR.round(m, 2)} kg (1.03 g/mL). A = D × M ÷ [50 × (1 − LSF)].`);
      }
      const lung = 50 * A * lsf; const cum = lung + (v.prior || 0);
      lines.push(`Estimated lung dose ${IR.round(lung, 1)} Gy (lung mass 1 kg)${v.prior ? `; cumulative ${IR.round(cum, 1)} Gy` : ''}. Limits: 30 Gy single, 50 Gy cumulative.`);
      if (stop) return { score: '—', unit: 'GBq', label: 'LSF >20%: resin Y-90 contraindicated', level: 'high', lines };
      const level = lung > 30 || cum > 50 ? 'high' : lung > 20 ? 'mid' : 'low';
      return { score: IR.round(A, 2), unit: 'GBq', label: level === 'high' ? 'Lung dose limit exceeded' : 'Planned activity', level, lines };
    },
    refs: ['Salem R et al. LEGACY study. Hepatology 2021;74:2342–52.', 'Kennedy A et al. Int J Radiat Oncol Biol Phys 2007;68:13–23 (REBOC).', 'SIR-Spheres and TheraSphere instructions for use.']
  });

  IR.calc({
    id: 'raddose', title: 'Radiation dose follow-up', subtitle: 'NCRP 168 substantial radiation dose levels', cat: 'Periprocedural', tags: ['radiation', 'skin dose', 'fluoroscopy', 'srdl', 'deterministic'],
    about: 'Flags patients who need dose documentation and skin follow-up. Enter what your system reports; leave unknowns blank.',
    fields: [
      { id: 'kar', type: 'number', label: 'Reference air kerma (Ka,r)', unit: 'Gy', step: 0.01, optional: true },
      { id: 'psd', type: 'number', label: 'Peak skin dose (if calculated)', unit: 'Gy', step: 0.01, optional: true },
      { id: 'kap', type: 'number', label: 'Kerma–area product (PKA)', unit: 'Gy·cm²', optional: true },
      { id: 'ft', type: 'number', label: 'Fluoroscopy time', unit: 'min', optional: true }
    ],
    compute(v) {
      const flags = [];
      if (v.kar >= 5) flags.push('Ka,r ≥5 Gy'); if (v.psd >= 3) flags.push('PSD ≥3 Gy'); if (v.kap >= 500) flags.push('PKA ≥500 Gy·cm²'); if (v.ft >= 60) flags.push('Fluoro time ≥60 min');
      const known = [v.kar, v.psd, v.kap, v.ft].some(x => x != null && !Number.isNaN(x));
      if (!known) return { missing: ['at least one dose metric'] };
      const lines = flags.length ? ['Document in the record, inform the patient, and arrange skin check at 2–4 weeks (and further follow-up per local policy). Report sentinel events (PSD >15 Gy) per Joint Commission.'] : ['Below NCRP 168 substantial radiation dose levels.'];
      const skin = v.psd || (v.kar ? v.kar * 0.6 : null);
      if (skin) lines.push(`Skin effects (single site): ~2 Gy transient erythema; 3 Gy epilation; 5–6 Gy main erythema; 10 Gy desquamation; >15 Gy ulceration/necrosis risk. ${v.psd ? '' : 'Estimated PSD ~60% of Ka,r assumed.'}`);
      return { score: flags.length ? 'Yes' : 'No', unit: 'follow-up', label: flags.length ? `Substantial dose: ${flags.join(', ')}` : 'No SRDL exceeded', level: flags.length ? 'high' : 'low', lines };
    },
    refs: ['NCRP Report No. 168 (2010).', 'Stecker MS et al. J Vasc Interv Radiol 2009;20:S263–73 (SIR guidelines for patient radiation dose management).', 'Balter S et al. Radiology 2010;254:326–41.']
  });

  IR.calc({
    id: 'hemostasis', title: 'Periprocedural lab thresholds', subtitle: 'SIR 2019 bleeding-risk consensus', cat: 'Periprocedural', tags: ['inr', 'platelets', 'coagulation', 'bleeding risk', 'fibrinogen', 'anticoagulation'],
    about: 'Checks INR and platelet count against SIR 2019 thresholds for the procedure’s bleeding risk. In chronic liver disease, INR does not reflect bleeding risk; correction is not routinely advised.',
    fields: [
      { id: 'risk', type: 'choice', label: 'Procedure bleeding risk', options: [o('low', 'Low risk', 'e.g. paracentesis, thoracentesis, PICC, dialysis access, IVC filter, superficial biopsy, tunnelled catheter, diagnostic arteriography/arterial access ≤6 Fr'), o('high', 'High risk', 'e.g. solid-organ biopsy, ablation, TIPS, nephrostomy, biliary drainage, gastrostomy, spine procedures, arterial access >6 Fr, embolisation, deep non-organ biopsy')] },
      yes('liver', 'Chronic liver disease', 0),
      { id: 'inr', type: 'number', label: 'INR', unit: 'ratio', step: 0.1, optional: true },
      { id: 'plt', type: 'number', label: 'Platelets', unit: '×10⁹/L', optional: true },
      { id: 'fib', type: 'number', label: 'Fibrinogen (optional)', unit: 'mg/dL', optional: true }
    ],
    compute(v) {
      const hi = v.risk === 'high'; const issues = [], lines = [];
      const inrMax = hi ? 1.8 : 3.0, pltMin = hi ? 50 : 20;
      if (v.inr != null && !Number.isNaN(v.inr) && v.inr > inrMax) issues.push(`INR ${v.inr} above ${hi ? '1.5–1.8' : '2.0–3.0'}`);
      if (v.plt != null && !Number.isNaN(v.plt) && v.plt < pltMin) issues.push(`platelets ${v.plt} below ${pltMin}`);
      if (hi && v.fib != null && !Number.isNaN(v.fib) && v.fib < 100) issues.push(`fibrinogen ${v.fib} below 100 mg/dL`);
      lines.push(hi ? 'High risk: INR correct to 1.5–1.8; transfuse platelets if <50×10⁹/L; cryoprecipitate if fibrinogen <100 mg/dL.' : 'Low risk: INR correct to 2.0–3.0; transfuse platelets if <20×10⁹/L.');
      if (v.liver) lines.push('Chronic liver disease: high risk — INR ≤2.5, platelets >30×10⁹/L, fibrinogen >100 mg/dL suggested; low risk — routine INR/platelet testing not recommended; FFP to correct INR not advised.');
      return { score: issues.length ? 'Below' : 'OK', unit: 'threshold', label: issues.length ? `Correct before procedure: ${issues.join('; ')}` : 'Within SIR thresholds', level: issues.length ? 'high' : 'low', lines };
    },
    refs: ['Patel IJ et al. J Vasc Interv Radiol 2019;30:1168–84 (SIR consensus, part II: recommendations).']
  });
})(window.IR);
