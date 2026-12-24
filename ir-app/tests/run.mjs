// Run with: node ir-app/tests/run.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'js');
const ctx = { console, Math, module: undefined };
ctx.window = ctx; ctx.globalThis = ctx;
vm.createContext(ctx);
// Load every data script in the order index.html lists them (app.js needs a DOM)
const scripts = [...readFileSync(join(dir, '..', 'index.html'), 'utf8').matchAll(/src="js\/([^"]+)"/g)].map(m => m[1]).filter(f => f !== 'app.js');
for (const f of scripts) {
  vm.runInContext(readFileSync(join(dir, f), 'utf8'), ctx, { filename: f });
}
const IR = ctx.IR;
let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.error('FAIL:', msg); } };
const calc = id => IR.calcs.find(c => c.id === id);
const run = (id, over) => { const c = calc(id); const v = Object.assign(IR.defaults(c), over); return IR.run(c, v); };
const near = (a, b, tol, msg) => ok(Math.abs(Number(a) - b) <= tol, `${msg}: got ${a}, expected ${b}±${tol}`);

// Unique ids
for (const list of [IR.calcs, IR.guides, IR.anatomy, IR.procs]) {
  const ids = list.map(x => x.id); ok(new Set(ids).size === ids.length, 'duplicate ids: ' + ids.filter((x, i) => ids.indexOf(x) !== i));
}

// NIHSS: all defaults → 0; maximal → 42
ok(run('nihss').score === 0, 'NIHSS default 0');
{ const c = calc('nihss'); const v = {}; for (const f of c.fields) v[f.id] = Math.max(...f.options.map(o => o.v)); ok(IR.run(c, v).score === 42, 'NIHSS max 42'); }

// ASPECTS
ok(run('aspects').score === 10, 'ASPECTS 10');
ok(run('aspects', { c: true, l: true, ic: true, i: true, m1: true }).score === 5, 'ASPECTS 5');
ok(run('aspects', { c: true, l: true, ic: true, i: true, m1: true }).level === 'mid', 'ASPECTS 5 large core');
ok(run('pcaspects', { mb: true, po: true }).score === 6, 'pc-ASPECTS 6');

// GCS / ICH
ok(run('gcs').score === 15, 'GCS 15');
ok(run('ichscore', { gcs: 1, vol: true, ivh: true }).label.startsWith('72%'), 'ICH score 3 → 72%');
near(run('abc2', { a: 5, b: 4, c: 3 }).score, 30, 0.01, 'ABC/2');

// WFNS
ok(run('wfns', { gcs: 15 }).score === 'I', 'WFNS I'); ok(run('wfns', { gcs: 14, def: true }).score === 'III', 'WFNS III'); ok(run('wfns', { gcs: 6 }).score === 'V', 'WFNS V');

// PHASES: Japanese(3)+HTN(1)+7–9.9(3)+MCA(2) = 9 → 4.3%
ok(run('phases', { pop: 3, htn: true, size: 3, site: 2 }).score === 9, 'PHASES 9');
ok(run('phases', { pop: 3, htn: true, size: 3, site: 2 }).label.startsWith('4.3%'), 'PHASES 9 → 4.3%');
ok(run('phases', { pop: 5, size: 10 }).label.startsWith('17.8%'), 'PHASES ≥12');

// Spetzler–Martin
{ const r = run('spetzler', { size: 2, elo: true, deep: true, age: 3, rupt: 1, diff: 1 }); ok(r.score === 'IV', 'SM IV'); ok(r.label.includes('Supplemented SM 9'), 'supplemented 9'); }

// NASCET
near(run('nascet', { n: 1.5, d: 5 }).score, 70, 0.5, 'NASCET 70%');

// SINS: junctional 3 + mechanical 3 + lytic 2 + normal 0 + >50% collapse 3 + bilateral 3 = 14
ok(run('sins', { loc: 3, pain: 3, bone: 2, align: 0, col: 3, post: 3 }).score === 14, 'SINS 14');
ok(run('sins', { loc: 3, pain: 3, bone: 2, align: 0, col: 3, post: 3 }).label === 'Unstable', 'SINS unstable');

// Child–Pugh
ok(run('childpugh').score === 'A5', 'Child A5');
ok(run('childpugh', { bili: 3, alb: 3, inr: 2, asc: 2, he: 1 }).score === 'C11', 'Child C11');

// MELD: bili 2, INR 1.5, Cr 1.2 → 15.3 → MELD 15; Na 130 → MELD-Na 15.3+9.24-3.53 = 21.0
{ const r = run('meld', { bili: 2, inr: 1.5, cr: 1.2, na: 130 }); ok(r.lines[0] === 'MELD (without Na): 15', 'MELD 15 ' + r.lines[0]); near(r.score, 21, 0, 'MELD-Na 21'); }
// MELD 3.0 reference (manual): female, bili 2, INR 1.5, Cr 1.2, Na 130, alb 3.0
{ const lb = Math.log(2), li = Math.log(1.5), lc = Math.log(1.2);
  const exp = 1.33 + 4.56 * lb + 0.82 * 7 - 0.24 * 7 * lb + 9.09 * li + 11.14 * lc + 1.85 * 0.5 - 1.83 * 0.5 * lc + 6;
  near(run('meld3', { sex: 1, bili: 2, inr: 1.5, cr: 1.2, na: 130, alb: 3.0 }).score, Math.round(exp), 0, 'MELD 3.0'); }

// ALBI: bili 1 mg/dL (17.1 µmol), alb 4.0 g/dL (40 g/L) → 0.66*log10(17.1) − 3.4 = −2.586 → grade 2
{ const r = run('albi', { bili: 1, alb: 4 }); near(r.score, -2.59, 0.01, 'ALBI'); ok(r.label === 'Grade 2', 'ALBI grade 2'); }

// eGFR CKD-EPI 2021: female 60 y, Cr 1.0 → ~64
near(run('egfr', { cr: 1.0, age: 60, sex: 'f' }).score, 64, 1, 'eGFR female'); near(run('egfr', { cr: 1.0, age: 60, sex: 'm' }).score, 86, 1, 'eGFR male');

// BCLC
ok(run('bclc', { size: 1.8 }).score === '0', 'BCLC 0'); ok(run('bclc', { size: 4 }).score === 'A', 'BCLC A single');
ok(run('bclc', { n: 4, size: 3 }).score === 'B', 'BCLC B'); ok(run('bclc', { mvi: true, size: 3 }).score === 'C', 'BCLC C'); ok(run('bclc', { ps: 3, size: 3 }).score === 'D', 'BCLC D');

// Milan
ok(run('milan', { n: 1, max: 5 }).score === 'In', 'Milan single 5'); ok(run('milan', { n: 3, max: 3.5, sum: 7 }).label.includes('UCSF'), 'UCSF');

// RECIST
ok(run('recist', { base: 100, now: 65 }).score === 'PR', 'RECIST PR'); ok(run('recist', { base: 100, nadir: 50, now: 61 }).score === 'PD', 'RECIST PD from nadir');
ok(run('recist', { base: 100, nadir: 20, now: 24 }).score !== 'PD', 'RECIST <5 mm absolute not PD');

// Wells, PESI, ESC
ok(run('wellsdvt', { ca: true, leg: true, alt: true }).score === 0, 'Wells DVT 0');
ok(run('wellspe', { dvt: true, hr: true }).score === 4.5, 'Wells PE 4.5');
{ const r = run('pesi', { age: 70, sex: 10, hr: true }); ok(r.score === 100 && r.label.startsWith('Class III'), 'PESI 100 class III'); }
ok(run('escpe', { pesi: true, rv: true, trop: true }).score === 'Int-High', 'ESC int-high');

// GBS: BUN 4 + Hb male<10 6 + SBP<90 3 + HR 1 = 14
ok(run('gbs', { bun: 4, sex: 'm', hbm: 6, sbp: 3, hr: true }).score === 14, 'GBS 14');

// ABI, Mehran, MACD
near(run('abi', { ankle: 80, arm: 160 }).score, 0.5, 0.001, 'ABI 0.5');
ok(run('mehran', { age: true, dm: true, vol: 250, gfr: 2 }).score === 11, 'Mehran 11');
near(run('macd', { wt: 70, cr: 1.4 }).score, 250, 0, 'MACD 250');

// Villalta, IPSS
ok(run('villalta', { sy0: 2, sy2: 2, si0: 3 }).label === 'Mild PTS', 'Villalta 7 mild');

// Tools
near(run('french', { mode: 'fr', x: 6 }).score, 6, 0, 'French'); ok(run('french', { mode: 'fr', x: 6 }).label.startsWith('2 mm'), '6 Fr = 2 mm');
near(run('volume', { l: 5, w: 4, h: 4 }).score, 41.9, 0.1, 'Ellipsoid');
near(run('bsa', { ht: 180, wt: 80 }).score, 2.0, 0.01, 'BSA');
// Y-90 glass: 150 mL, 120 Gy, LSF 5% → 120*0.1545/(50*0.95) = 0.39 GBq
near(run('y90', { dev: 'glass', vol: 150, dose: 120, lsf: 5 }).score, 0.39, 0.01, 'Y-90 glass');
// Resin: BSA 2.0, tumour 20%, whole liver, LSF 12% → (1.8+0.2)*0.8 = 1.6 GBq
near(run('y90', { dev: 'resin', ht: 180, wt: 80, tum: 20, frac: 100, lsf: 12 }).score, 1.6, 0.01, 'Y-90 resin LSF reduction');
ok(run('y90', { dev: 'resin', ht: 180, wt: 80, tum: 20, frac: 100, lsf: 25 }).level === 'high', 'Y-90 resin LSF >20');
ok(run('raddose', { kar: 6 }).score === 'Yes', 'Radiation SRDL');
ok(run('hemostasis', { risk: 'high', inr: 2.0, plt: 120 }).score === 'Below', 'Hemostasis high-risk INR 2.0');
ok(run('hemostasis', { risk: 'low', inr: 2.0, plt: 30 }).score === 'OK', 'Hemostasis low-risk OK');

// Procedure calculators
near(run('painresponse', { scale: 10, base: 8, now: 3 }).score, 63, 0, 'Pain response 63%');
ok(run('painresponse', { scale: 10, base: 8, now: 3 }).level === 'low', 'Pain response success');
ok(run('painresponse', { scale: 10, base: 8, now: 12 }).missing, 'Pain response range check');
near(run('fibroidinfarct', { tot: 200, enh: 10 }).score, 95, 0, 'Fibroid infarction 95%');
ok(run('fibroidinfarct', { tot: 200, enh: 10 }).label === 'Near-complete infarction', 'Near-complete');
ok(run('paeresponse', { i0: 24, i1: 10, q1: 2 }).label === 'Clinical success', 'PAE success');
ok(run('paeresponse', { i0: 24, i1: 20, q1: 4 }).label === 'Clinical failure', 'PAE failure');
ok(IR.procs.length >= 3 && IR.procs.every(p => p.sections.length >= 8), 'Procedure pages complete');

// Extra test modules: tests/extra-*.mjs export default (h) => { ... }
for (const f of readdirSync(join(dir, '..', 'tests')).filter(f => /^extra-.*\.mjs$/.test(f)).sort()) {
  const mod = await import('./' + f); mod.default({ IR, ok, near, run, calc });
}

// Every grading system returns a result for every grade; every calc handles defaults without throwing
for (const c of IR.calcs) {
  const r = IR.run(c, IR.defaults(c));
  ok(!r.error, `${c.id} defaults threw: ${r.error}`);
  if (c.kind === 'grade') for (const op of c.fields[0].options) { const g = IR.run(c, { g: op.v }); ok(g && g.score !== undefined && !g.error, `${c.id} grade ${op.v}`); }
}
// Every related link resolves
const keys = new Set([...IR.calcs, ...IR.guides, ...IR.anatomy, ...IR.procs].map(x => x.id));
for (const d of [...IR.guides, ...IR.anatomy, ...IR.calcs, ...IR.procs]) for (const r of d.related || []) ok(keys.has(r), `${d.id} related → ${r}`);

console.log(`${pass} passed, ${fail} failed · ${IR.calcs.length} calculators, ${IR.guides.length} guidelines, ${IR.anatomy.length} anatomy topics, ${IR.procs.length} procedures`);
process.exit(fail ? 1 : 0);
