/* IR Atlas registry and calculator engine. No DOM access here so tests can run it in Node. */
(function (root) {
  const IR = root.IR = root.IR || { calcs: [], guides: [], anatomy: [], procs: [] };

  IR.calc = def => { IR.calcs.push(def); return def; };
  IR.guide = def => { IR.guides.push(def); return def; };
  IR.anat = def => { IR.anatomy.push(def); return def; };
  IR.proc = def => { IR.procs.push(def); return def; };

  /* Option helper: o(value, text, description) */
  IR.o = (v, t, d) => ({ v, t, d });

  /* Grading-system shorthand: a calculator with a single card-style choice. Each grade: [code, name, description, level] */
  IR.grading = def => {
    const grades = def.grades.map(g => ({ v: g[0], t: g[1], d: g[2], level: g[3] || 'info', extra: g[4] }));
    return IR.calc(Object.assign({
      kind: 'grade',
      fields: [{ id: 'g', type: 'choice', label: def.question || 'Select grade', options: grades.map(g => ({ v: g.v, t: (def.prefix || '') + g.v + ' — ' + g.t, d: g.d })), nodefault: true }],
      compute(v) {
        const g = grades.find(x => x.v === v.g);
        if (!g) return null;
        return { score: (def.short || '') + g.v, unit: def.unit || '', label: g.t, level: g.level, lines: [g.d, g.extra].filter(Boolean) };
      }
    }, def));
  };

  /* Default values for a calculator's fields */
  IR.defaults = calc => {
    const v = {};
    for (const f of calc.fields || []) {
      if (f.type === 'choice') v[f.id] = (f.nodefault || f.default === null) ? undefined : (f.default !== undefined ? f.default : f.options[0].v);
      else if (f.type === 'bool') v[f.id] = !!f.default;
      else if (f.type === 'number') v[f.id] = f.default !== undefined ? f.default : null;
    }
    return v;
  };

  /* Sum of points: numeric choice values + checked bool points */
  IR.total = (calc, v) => {
    let t = 0;
    for (const f of calc.fields || []) {
      if (f.nosum) continue;
      if (f.type === 'choice' && typeof v[f.id] === 'number') t += v[f.id];
      if (f.type === 'bool' && v[f.id]) t += (f.pts !== undefined ? f.pts : 1);
    }
    return Math.round(t * 100) / 100;
  };

  /* Run a calculator: returns {missing:[labels]} or the compute result */
  IR.run = (calc, v) => {
    const missing = [];
    for (const f of calc.fields || []) {
      if (f.optional || (f.showIf && !f.showIf(v))) continue;
      if (f.type === 'number' && (v[f.id] === null || v[f.id] === undefined || Number.isNaN(v[f.id]))) missing.push(f.label);
      if (f.type === 'choice' && v[f.id] === undefined) missing.push(f.label);
    }
    if (missing.length) return { missing };
    try {
      return calc.compute(v, IR.total(calc, v)) || { missing: ['inputs'] };
    } catch (e) {
      return { error: e.message };
    }
  };

  /* Band lookup: bands = [[max, label, level, extra], ...] ascending by max */
  IR.band = (x, bands) => {
    for (const b of bands) if (x <= b[0]) return { label: b[1], level: b[2] || 'info', extra: b[3] };
    const b = bands[bands.length - 1];
    return { label: b[1], level: b[2] || 'info', extra: b[3] };
  };

  IR.clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  IR.round = (x, d = 0) => { const p = Math.pow(10, d); return Math.round(x * p) / p; };

  if (typeof module !== 'undefined') module.exports = IR;
})(typeof window !== 'undefined' ? window : globalThis);
