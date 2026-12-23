// Reference values for js/calc-extra.js. Loaded by tests/run.mjs.
export default ({ IR, ok, near, run, calc }) => {
  // RACE
  ok(run('race', { face: 2, arm: 2, leg: 1, gaze: 1, side: 'r', aph: 2 }).score === 8, 'RACE 8');
  ok(run('race', { face: 2, arm: 2, leg: 1, gaze: 1, side: 'r', aph: 2 }).level === 'high', 'RACE ≥5 LVO likely');
  ok(run('race', { side: 'l', agn: 1, aph: 2 }).score === 1, 'RACE uses agnosia on the left');
  // LAMS
  ok(run('lams', { face: 1, arm: 2, grip: 2 }).score === 5, 'LAMS 5');
  ok(run('lams', { face: 1, arm: 1, grip: 1 }).label === 'LVO less likely', 'LAMS 3');
  // CTP mismatch
  ok(run('ctpmismatch', { core: 20, tmax: 80 }).label === 'Target mismatch (DEFUSE 3)', 'CTP DEFUSE 3');
  ok(run('ctpmismatch', { core: 30, tmax: 45 }).label === 'Mismatch meets EXTEND only', 'CTP EXTEND only');
  ok(run('ctpmismatch', { core: 80, tmax: 200 }).level === 'high', 'CTP core ≥70');
  ok(run('ctpmismatch', { core: 15, tmax: 60, age: 85, nihss: 12 }).lines.some(l => l.includes('group A')), 'DAWN group A');
  ok(run('ctpmismatch', { core: 50, tmax: 20 }).missing, 'CTP tmax < core');
  // Thrombolytic dose
  ok(run('lytic', { agent: 'alt', wt: 70 }).score === '63', 'Alteplase 70 kg 63 mg');
  ok(run('lytic', { agent: 'alt', wt: 70 }).lines[0].includes('6.3 mg') && run('lytic', { agent: 'alt', wt: 70 }).lines[0].includes('56.7 mg'), 'Alteplase bolus/infusion');
  ok(run('lytic', { agent: 'alt', wt: 120 }).score === '90', 'Alteplase cap 90');
  ok(run('lytic', { agent: 'tnk', wt: 70 }).score === '17.5', 'TNK 17.5');
  ok(run('lytic', { agent: 'tnk', wt: 130 }).score === '25', 'TNK cap 25');
  // HAT
  ok(run('hat', { dm: true, nihss: 2, ct: 2 }).score === 5 && run('hat', { dm: true, nihss: 2, ct: 2 }).label.includes('44%'), 'HAT 5');
  ok(run('hat').label.includes('2%'), 'HAT 0');
  // DRAGON
  ok(run('dragon', { d: 2, r: true, a: 2, g: true, o: true, n: 3 }).score === 10, 'DRAGON max 10');
  ok(run('dragon', { n: 1 }).label.includes('96%'), 'DRAGON 1');
  // Bova
  ok(run('bova', { sbp: true, trop: true, rv: true, hr: true }).label === 'Stage III', 'Bova 7 stage III');
  ok(run('bova', { trop: true, hr: true }).label === 'Stage II', 'Bova 3 stage II');
  ok(run('bova', { trop: true }).label === 'Stage I', 'Bova 2 stage I');
  // Hestia
  ok(run('hestia').level === 'low', 'Hestia eligible');
  ok(run('hestia', { preg: true }).level === 'high', 'Hestia not eligible');
  ok(calc('hestia').fields.length === 11, 'Hestia 11 criteria');
  // Heparin
  ok(run('heparin', { ind: 'vte', wt: 80 }).score === '6,400' && run('heparin', { ind: 'vte', wt: 80 }).label === 'Then 1,440 U/h', 'UFH VTE 80 kg');
  ok(run('heparin', { ind: 'proc', wt: 80 }).score === '5,600', 'UFH procedural 70 U/kg');
  // Rockall
  ok(run('rockall', { age: 1, shock: 2, com: 2, dx: 1, srh: 2 }).score === 8, 'Rockall complete 8');
  ok(run('rockall', { age: 1, shock: 2, com: 2, dx: 'na' }).score === 5, 'Rockall pre-endoscopy 5');
  ok(run('rockall', { age: 0, shock: 0, com: 0, dx: 0, srh: 0 }).label === 'Low risk', 'Rockall 0');
  // AIMS65
  ok(run('aims65', { a: true, i: true, m: true, s: true, e: true }).label.includes('24.5%'), 'AIMS65 5');
  ok(run('aims65').label.includes('0.3%'), 'AIMS65 0');
  // Oakland
  ok(run('oakland', { age: 30, sex: 0, hr: 65, sbp: 135, hb: 140 }).score === 6, 'Oakland 6 low risk');
  ok(run('oakland', { age: 30, sex: 0, hr: 65, sbp: 135, hb: 140 }).level === 'low', 'Oakland ≤8 discharge');
  ok(run('oakland', { age: 75, sex: 1, prev: true, dre: true, hr: 115, sbp: 85, hb: 65 }).score === 35, 'Oakland max 35');
  // Shock index
  ok(run('shockindex', { hr: 120, sbp: 100 }).score === '1.2' && run('shockindex', { hr: 120, sbp: 100 }).label === 'Unstable', 'Shock index 1.2');
  ok(run('shockindex', { hr: 60, sbp: 120 }).label === 'Normal', 'Shock index 0.5');
  // CTSI
  ok(run('ctsi', { g: 4, n: 4 }).score === 8 && run('ctsi', { g: 4, n: 4 }).label === 'Severe pancreatitis', 'CTSI 8 severe');
  ok(run('ctsi', { g: 2, n: 0 }).label === 'Mild pancreatitis', 'CTSI 2 mild');
  // RENAL
  ok(run('nephrometry', { r: 2, e: 2, n: 3, a: 'p', l: 2 }).score === '9p', 'RENAL 9p');
  ok(run('nephrometry', { r: 1, e: 1, n: 1, a: 'a', l: 1, h: true }).score === '4ah', 'RENAL 4ah');
  ok(run('nephrometry', { r: 3, e: 3, n: 3, a: 'x', l: 3 }).label === 'High complexity', 'RENAL 12 high');
  // Up-to-seven
  ok(run('upto7', { d: 5, n: 2 }).label === 'Within up-to-seven', 'Up-to-7 = 7 within');
  ok(run('upto7', { d: 6, n: 2 }).label === 'Beyond up-to-seven', 'Up-to-7 = 8 beyond');
  // HAP
  ok(run('hap', { alb: true, afp: true }).score === 'C', 'HAP C');
  ok(run('hap', { alb: true, afp: true, bil: true }).score === 'D', 'HAP D');
  ok(run('hap').score === 'A', 'HAP A');
  // ART
  ok(run('art', { rad: true, ast: true }).score === 5 && run('art', { rad: true, ast: true }).level === 'high', 'ART 5');
  ok(run('art', { cp: 1.5 }).label === 'ART 0–1.5', 'ART 1.5');
  ok(run('art', { rad: true, cp: 1.5 }).label === 'ART ≥2.5', 'ART 2.5');
  // ODI
  const odiAll = v => Object.fromEntries(calc('odi').fields.map(f => [f.id, v]));
  ok(run('odi', odiAll(2)).score === '40', 'ODI 40%');
  ok(run('odi', Object.assign(odiAll(0), { pain: 5, travel: 'na' })).score === '11', 'ODI with one section skipped');
  ok(run('odi', odiAll(5)).label.startsWith('Bed-bound'), 'ODI 100%');
  ok(run('odi', odiAll('na')).missing, 'ODI none answered');
};
