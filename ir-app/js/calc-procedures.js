/* Calculators supporting the embolisation procedure pages (GAE, UFE, PAE) */
(function (IR) {
  const o = IR.o;

  IR.grading({
    id: 'kl', title: 'Kellgren–Lawrence grade', subtitle: 'Radiographic knee osteoarthritis', cat: 'MSK · Knee', tags: ['gae', 'genicular', 'knee', 'osteoarthritis', 'oa', 'embolization', 'embolisation'], short: 'KL ',
    about: 'Grade on weight-bearing radiographs. Most GAE studies enrolled KL 1–3; responses are less reliable in KL 4 with bone-on-bone disease.',
    grades: [
      ['0', 'None', 'No radiographic features of osteoarthritis.', 'low'],
      ['1', 'Doubtful', 'Doubtful joint space narrowing and possible osteophytic lipping.', 'low', 'Within the range studied for GAE.'],
      ['2', 'Minimal', 'Definite osteophytes and possible joint space narrowing.', 'low', 'Within the range studied for GAE.'],
      ['3', 'Moderate', 'Multiple osteophytes, definite joint space narrowing, some sclerosis and possible bony deformity.', 'mid', 'Within the range studied for GAE.'],
      ['4', 'Severe', 'Large osteophytes, marked joint space narrowing, severe sclerosis and definite bony deformity.', 'high', 'Lower and less durable GAE response; discuss arthroplasty if a candidate.']
    ],
    refs: ['Kellgren JH, Lawrence JS. Ann Rheum Dis 1957;16:494–502.']
  });

  IR.calc({
    id: 'painresponse', title: 'Pain response (VAS/NRS)', subtitle: 'Follow-up after GAE or other pain procedures', cat: 'MSK · Knee', tags: ['gae', 'genicular', 'vas', 'nrs', 'pain', 'response', 'embolization', 'embolisation'],
    about: 'Percentage change from baseline. IMMPACT: ≥30% reduction is moderately important and ≥50% substantial. Most GAE studies define clinical success as ≥50% reduction.',
    fields: [
      { id: 'scale', type: 'choice', label: 'Scale', compact: true, options: [o(10, '0–10 NRS'), o(100, '0–100 mm VAS')] },
      { id: 'base', type: 'number', label: 'Baseline pain', unit: 'score' },
      { id: 'now', type: 'number', label: 'Follow-up pain', unit: 'score' }
    ],
    compute(v) {
      if (v.base <= 0 || v.base > v.scale || v.now < 0 || v.now > v.scale) return { missing: [`scores between 0 and ${v.scale}`] };
      const pct = (v.base - v.now) / v.base * 100;
      const lab = pct >= 50 ? 'Substantial improvement (clinical success)' : pct >= 30 ? 'Moderately important improvement' : pct > 0 ? 'Minimal improvement' : 'No improvement or worse';
      return { score: IR.round(pct), unit: '% reduction', label: lab, level: pct >= 50 ? 'low' : pct >= 30 ? 'mid' : 'high', lines: [`Absolute change ${IR.round(v.base - v.now, 1)} points on the ${v.scale === 10 ? '0–10' : '0–100'} scale.`] };
    },
    refs: ['Dworkin RH et al. J Pain 2008;9:105–21 (IMMPACT).']
  });

  IR.calc({
    id: 'fibroidinfarct', title: 'Fibroid infarction rate', subtitle: 'Post-UFE contrast MRI', cat: 'GU · Women’s health', tags: ['ufe', 'fibroid', 'uterine', 'mri', 'infarction', 'embolization', 'embolisation'],
    about: 'Share of fibroid tissue that no longer enhances on contrast-enhanced MRI, usually at 3–6 months. Volumes by ellipsoid (L × W × H × 0.52) or segmentation.',
    fields: [
      { id: 'tot', type: 'number', label: 'Fibroid volume (total or dominant)', unit: 'mL', step: 0.1 },
      { id: 'enh', type: 'number', label: 'Residual enhancing volume', unit: 'mL', step: 0.1 },
      { id: 'pre', type: 'number', label: 'Pre-UFE volume (optional)', unit: 'mL', step: 0.1, optional: true }
    ],
    compute(v) {
      if (v.enh > v.tot) return { missing: ['an enhancing volume no larger than the total'] };
      const pct = (1 - v.enh / v.tot) * 100;
      const lines = [pct >= 90 ? 'Complete or near-complete infarction (≥90%) is associated with durable symptom control and fewer reinterventions.' : 'Incomplete infarction (<90%) predicts regrowth and symptom recurrence; look for ovarian or other collateral supply before repeat embolisation.'];
      if (v.pre) lines.push(`Volume change ${IR.round((v.tot - v.pre) / v.pre * 100)}% from ${v.pre} mL (typical 40–60% reduction by 6–12 months).`);
      return { score: IR.round(pct), unit: '% infarcted', label: pct >= 99.5 ? 'Complete infarction' : pct >= 90 ? 'Near-complete infarction' : pct >= 50 ? 'Partial infarction' : 'Poor infarction', level: pct >= 90 ? 'low' : pct >= 50 ? 'mid' : 'high', lines };
    },
    refs: ['Pelage JP et al. Radiology 2004;230:803–9.', 'Kroencke TJ et al. Radiology 2010;255:834–41 (percentage of infarction predicts outcome).']
  });

  IR.calc({
    id: 'paeresponse', title: 'PAE follow-up response', subtitle: 'IPSS, QoL, Qmax and volume change', cat: 'GU · Prostate', tags: ['pae', 'prostate', 'bph', 'ipss', 'qmax', 'embolization', 'embolisation'],
    about: 'Definitions of clinical success vary between studies. A common one: IPSS reduction ≥25% (or ≥3 points) and QoL ≤3, with no further invasive BPH treatment.',
    fields: [
      { id: 'i0', type: 'number', label: 'Baseline IPSS', unit: '0–35' },
      { id: 'i1', type: 'number', label: 'Follow-up IPSS', unit: '0–35' },
      { id: 'q1', type: 'number', label: 'Follow-up QoL', unit: '0–6' },
      { id: 'f0', type: 'number', label: 'Baseline Qmax (optional)', unit: 'mL/s', step: 0.1, optional: true },
      { id: 'f1', type: 'number', label: 'Follow-up Qmax (optional)', unit: 'mL/s', step: 0.1, optional: true },
      { id: 'v0', type: 'number', label: 'Baseline prostate volume (optional)', unit: 'mL', optional: true },
      { id: 'v1', type: 'number', label: 'Follow-up prostate volume (optional)', unit: 'mL', optional: true }
    ],
    compute(v) {
      if (v.i0 <= 0 || v.i0 > 35 || v.i1 < 0 || v.i1 > 35 || v.q1 < 0 || v.q1 > 6) return { missing: ['IPSS 0–35 and QoL 0–6'] };
      const d = v.i0 - v.i1, pct = d / v.i0 * 100;
      const success = pct >= 25 && v.q1 <= 3;
      const lines = [`IPSS ${v.i0} → ${v.i1} (−${IR.round(d)} points, ${IR.round(pct)}%). Follow-up QoL ${v.q1}.`];
      const has = x => x != null && !Number.isNaN(x);
      if (has(v.f0) && has(v.f1)) lines.push(`Qmax ${v.f0} → ${v.f1} mL/s (${v.f1 - v.f0 >= 0 ? '+' : ''}${IR.round(v.f1 - v.f0, 1)}).`);
      if (has(v.v0) && has(v.v1)) lines.push(`Prostate volume ${IR.round((v.v1 - v.v0) / v.v0 * 100)}% (typical 20–35% reduction).`);
      lines.push('Typical results at 12 months: IPSS −10 to −15 points, QoL −2 to −3, Qmax +3 to +5 mL/s.');
      return { score: IR.round(pct), unit: '% IPSS drop', label: success ? 'Clinical success' : pct >= 25 ? 'Symptoms improved, QoL still poor' : 'Clinical failure', level: success ? 'low' : pct >= 25 ? 'mid' : 'high', lines };
    },
    refs: ['Pisco JM et al. Eur Urol 2020;77:354–62.', 'McWilliams JP et al. J Vasc Interv Radiol 2019 (SIR research reporting standards for PAE).']
  });
})(window.IR);
