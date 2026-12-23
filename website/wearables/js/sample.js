// Synthetic demo data: 120 nights from a ring and a band worn together.
// Built-in patterns so every feature has something to show:
//   • weekend drinks (Fri/Sat): lower HRV, higher resting HR, later bedtimes
//   • slow fitness gain: resting HR drifts down ~3 bpm over four months
//   • a short illness ~3 weeks ago: temperature, resting HR and breathing rate up
//   • a stressful last 10 days: HRV below baseline, shorter sleep
// The two devices measure the same body differently (band RHR is an average,
// ring RHR is the lowest value; HRV windows differ), just like real devices.

import { addDays } from './engine.js';

function rng(seed) { return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296); }
function gauss(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

export function makeSampleData(endIso = new Date().toISOString().slice(0, 10), nDays = 120) {
  const r = rng(42);
  const ring = {}, band = {}, tags = {};
  const start = addDays(endIso, -(nDays - 1));
  for (let i = 0; i < nDays; i++) {
    const d = addDays(start, i);
    const dow = new Date(d + 'T12:00:00Z').getUTCDay(); // morning after: Sat=6, Sun=0
    const afterDrinks = (dow === 6 || dow === 0) && r() < 0.7;
    const daysFromEnd = nDays - 1 - i;
    const ill = daysFromEnd >= 19 && daysFromEnd <= 22;
    const stress = daysFromEnd < 10;
    const fitness = i / nDays; // 0 → 1

    // "True" physiology
    let rhr = 58 - 3 * fitness + gauss(r) * 1.6;
    let hrv = 46 + 4 * fitness + gauss(r) * 5;
    let resp = 14.6 + gauss(r) * 0.35;
    let temp = gauss(r) * 0.15;
    if (afterDrinks) { rhr += 4 + r() * 3; hrv -= 9 + r() * 5; temp += 0.25; }
    if (ill) { rhr += 7; hrv -= 14; resp += 1.8; temp += 0.7 + r() * 0.3; }
    if (stress) { hrv -= 11 + r() * 4; rhr += 3; }

    let bedtime = 23 * 60 + 5 + gauss(r) * 25 + ((dow === 6 || dow === 0) ? 75 : 0);
    let sleep = 405 + gauss(r) * 32 - (afterDrinks ? 25 : 0) - (stress ? 35 : 0) - (ill ? -40 : 0);
    const waso = Math.max(8, 32 + gauss(r) * 10 + (afterDrinks ? 15 : 0));
    const latency = Math.max(2, 14 + gauss(r) * 6 + (stress ? 10 : 0));
    const tib = sleep + waso + latency;
    const wake = bedtime + tib;
    const deep = Math.max(20, sleep * 0.17 + gauss(r) * 12);
    const rem = Math.max(20, sleep * 0.22 + gauss(r) * 14 - (afterDrinks ? 15 : 0));
    const steps = Math.max(1500, 6400 + 900 * fitness + gauss(r) * 2200 + ((dow === 0 || dow === 6) ? 1500 : 0) - (ill ? 3500 : 0));
    const strainDay = Math.max(2, 9 + gauss(r) * 3 + (dow === 3 ? 4 : 0));

    const t = [];
    if (afterDrinks) t.push('alcohol');
    if (ill) t.push('illness');
    if (stress && r() < 0.6) t.push('stress');
    if (dow === 4) t.push('hard_training'); // Wednesday intervals → Thursday morning
    if (afterDrinks && r() < 0.5) t.push('late_meal');
    if (t.length) tags[d] = t;
    if (dow === 4) { rhr += 1.5; hrv -= 4; }

    const wrap = (m) => ((Math.round(m) % 1440) + 1440) % 1440;
    ring[d] = {
      sleep_total: sleep + gauss(r) * 8, time_in_bed: tib, sleep_efficiency: (sleep / tib) * 100,
      sleep_latency: latency, waso, sleep_deep: deep, sleep_rem: rem, sleep_light: sleep - deep - rem,
      bedtime: wrap(bedtime), wake_time: wrap(wake),
      rhr: rhr - 2 + gauss(r) * 0.6, hrv_rmssd: hrv + gauss(r) * 2, resp_rate: resp + gauss(r) * 0.15,
      skin_temp_dev: temp + gauss(r) * 0.05, spo2: 96.5 + gauss(r) * 0.7,
      steps: steps + gauss(r) * 300, active_energy: steps * 0.045 + gauss(r) * 60,
      readiness: Math.max(30, Math.min(99, 78 + (hrv - 48) * 0.8 - (rhr - 57) * 1.5 - temp * 10 + gauss(r) * 3)),
      sleep_score: Math.max(40, Math.min(98, 76 + (sleep - 420) / 6 + gauss(r) * 4)),
    };
    if (r() > 0.08) band[d] = { // the band misses a few nights (charging)
      sleep_total: sleep + 12 + gauss(r) * 14, time_in_bed: tib + 5, sleep_efficiency: ((sleep + 12) / (tib + 5)) * 100,
      waso: waso - 4, sleep_deep: deep + 18 + gauss(r) * 20, sleep_rem: rem - 6 + gauss(r) * 18,
      sleep_light: sleep - deep - rem - 4, bedtime: wrap(bedtime + 3), wake_time: wrap(wake + 2),
      rhr: rhr + 1.5 + gauss(r) * 1.1, hrv_rmssd: hrv + 7 + gauss(r) * 4, resp_rate: resp + 0.3 + gauss(r) * 0.25,
      skin_temp_dev: temp + gauss(r) * 0.12, spo2: 95.8 + gauss(r) * 1.1,
      readiness: Math.max(5, Math.min(99, 62 + (hrv - 48) * 1.6 - (rhr - 57) * 2 + gauss(r) * 6)),
      strain: strainDay, vo2max: 41 + 2 * fitness + gauss(r) * 0.4,
    };
  }
  const round = (o) => { for (const day of Object.values(o)) for (const k of Object.keys(day)) day[k] = Math.round(day[k] * 100) / 100; return o; };
  return {
    tags,
    sources: {
      sample_ring: { label: 'Sample ring', vendor: 'sample_ring', device: 'Demo smart ring', importedAt: new Date().toISOString(), days: round(ring), sample: true },
      sample_band: { label: 'Sample band', vendor: 'sample_band', device: 'Demo fitness band', importedAt: new Date().toISOString(), days: round(band), sample: true },
    },
  };
}
