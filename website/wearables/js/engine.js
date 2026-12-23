// Analysis engine. Pure functions, no DOM, so they can be unit-tested in Node.
//
// Data shape (the app's normalized store):
//   data.sources[sourceId] = { label, vendor, device, importedAt,
//                              days: { 'YYYY-MM-DD': { metricId: number } } }
// Dates are the calendar day you WOKE UP on (the convention Oura, WHOOP and most
// vendors use for "last night").

import { METRICS, toAnalysisSpace } from './schema.js';

// ── dates ────────────────────────────────────────────────────────────
export const dayNum = (iso) => Math.round(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86400000);
export const isoFromDayNum = (n) => new Date(n * 86400000).toISOString().slice(0, 10);
export const addDays = (iso, k) => isoFromDayNum(dayNum(iso) + k);

// ── basic statistics ─────────────────────────────────────────────────
export function mean(a) { return a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN; }
export function sd(a) {
  if (a.length < 2) return NaN;
  const m = mean(a);
  return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1));
}
export function median(a) {
  if (!a.length) return NaN;
  const s = [...a].sort((x, y) => x - y), k = s.length >> 1;
  return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2;
}
export function pearson(x, y) {
  const mx = mean(x), my = mean(y);
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < x.length; i++) { num += (x[i] - mx) * (y[i] - my); dx += (x[i] - mx) ** 2; dy += (y[i] - my) ** 2; }
  return dx && dy ? num / Math.sqrt(dx * dy) : NaN;
}
// Theil–Sen slope: median of pairwise slopes. Robust to the odd bad night.
export function theilSen(points) {
  const slopes = [];
  for (let i = 0; i < points.length; i++)
    for (let j = i + 1; j < points.length; j++)
      if (points[j].x !== points[i].x) slopes.push((points[j].y - points[i].y) / (points[j].x - points[i].x));
  return slopes.length ? median(slopes) : NaN;
}

// ── series helpers ───────────────────────────────────────────────────
export function allDates(data) {
  const s = new Set();
  for (const src of Object.values(data.sources || {})) for (const d of Object.keys(src.days || {})) s.add(d);
  return [...s].sort();
}
export function latestDate(data) { const d = allDates(data); return d[d.length - 1] || null; }

export function series(data, sourceId, metric) {
  const days = data.sources?.[sourceId]?.days || {};
  return Object.keys(days).sort()
    .filter((d) => typeof days[d][metric] === 'number' && Number.isFinite(days[d][metric]))
    .map((d) => ({ date: d, v: toAnalysisSpace(metric, days[d][metric]), raw: days[d][metric] }));
}

export function metricsInSource(data, sourceId) {
  const seen = new Set();
  for (const day of Object.values(data.sources?.[sourceId]?.days || {})) for (const k of Object.keys(day)) if (METRICS[k]) seen.add(k);
  return Object.keys(METRICS).filter((m) => seen.has(m));
}

// Keep only the last `n` days (counting back from the newest date in the data).
export function limitDays(data, n) {
  const last = latestDate(data);
  if (!last || !n) return data;
  const cutoff = addDays(last, -(n - 1));
  const out = { ...data, sources: {} };
  for (const [id, src] of Object.entries(data.sources || {})) {
    const days = {};
    for (const [d, v] of Object.entries(src.days || {})) if (d >= cutoff) days[d] = v;
    out.sources[id] = { ...src, days };
  }
  return out;
}

export function rollingMean(ser, window = 7, minN = 4) {
  return ser.map((p) => {
    const lo = dayNum(p.date) - window + 1, hi = dayNum(p.date);
    const vals = ser.filter((q) => { const n = dayNum(q.date); return n >= lo && n <= hi; }).map((q) => q.v);
    return { date: p.date, v: vals.length >= minN ? mean(vals) : null };
  });
}

// Values in [fromIso, toIso] inclusive.
function windowVals(ser, fromIso, toIso) { return ser.filter((p) => p.date >= fromIso && p.date <= toIso).map((p) => p.v); }

// ── baseline & single-day readout ────────────────────────────────────
// Baseline = the 28 days BEFORE the day being judged, so today can't vouch for itself.
export function baseline(ser, date, days = 28, minN = 10) {
  const vals = windowVals(ser, addDays(date, -days), addDays(date, -1));
  if (vals.length < minN) return null;
  const s = sd(vals);
  return { mean: mean(vals), sd: s > 0 ? s : 1e-6, n: vals.length };
}

export function readout(ser, date) {
  const today = ser.find((p) => p.date === date);
  if (!today) return null;
  const b = baseline(ser, date);
  if (!b) return { value: today.raw, v: today.v, baseline: null, z: null, band: 'learning' };
  const z = (today.v - b.mean) / b.sd;
  const az = Math.abs(z);
  const band = az < 1 ? 'usual' : az < 2 ? 'notable' : 'unusual';
  return { value: today.raw, v: today.v, baseline: b, z, band };
}

// ── weekly shift: the core "is this real?" test ──────────────────────
// 7-day mean vs the 28 days before that week. Thresholds use the smallest
// worthwhile change (0.5 × baseline SD). Requires 4 of the last 7 days.
export function weeklyShift(ser, endDate) {
  const recent = windowVals(ser, addDays(endDate, -6), endDate);
  if (recent.length < 4) return null;
  const startOfWeek = addDays(endDate, -6);
  const b = baseline(ser, startOfWeek, 28, 10);
  if (!b) return null;
  const m = mean(recent);
  const delta = m - b.mean;
  const d = delta / b.sd;
  const ad = Math.abs(d);
  const size = ad < 0.5 ? 'stable' : ad < 1 ? 'small' : 'clear';
  return { recentMean: m, baselineMean: b.mean, baselineSd: b.sd, delta, d, size, dir: delta > 0 ? 'up' : 'down', n: recent.length };
}

// Long-term trend (Premium window). Slope per 30 days via Theil–Sen over `days`.
export function longTrend(ser, endDate, days = 90) {
  const from = addDays(endDate, -(days - 1));
  const pts = ser.filter((p) => p.date >= from && p.date <= endDate).map((p) => ({ x: dayNum(p.date), y: p.v }));
  if (pts.length < Math.min(30, days * 0.5)) return null;
  // Subsample to keep Theil–Sen O(n²) cheap on long histories.
  const step = Math.max(1, Math.ceil(pts.length / 120));
  const sub = pts.filter((_, i) => i % step === 0);
  const slope = theilSen(sub);
  const spread = sd(pts.map((p) => p.y));
  const change = slope * (pts[pts.length - 1].x - pts[0].x);
  const rel = spread > 0 ? change / spread : 0;
  return { per30: slope * 30, change, rel, size: Math.abs(rel) < 0.5 ? 'flat' : Math.abs(rel) < 1 ? 'small' : 'clear', n: pts.length, days };
}

// Interpret a direction against a metric's "better" setting.
export function judge(metric, dir) {
  const b = METRICS[metric]?.better;
  if (b === 'higher') return dir === 'up' ? 'favourable' : 'unfavourable';
  if (b === 'lower') return dir === 'down' ? 'favourable' : 'unfavourable';
  return 'neutral';
}

// ── sleep regularity ─────────────────────────────────────────────────
export function regularity(data, sourceId, endDate, days = 14) {
  const from = addDays(endDate, -(days - 1));
  const bed = series(data, sourceId, 'bedtime').filter((p) => p.date >= from && p.date <= endDate).map((p) => p.v);
  const wake = series(data, sourceId, 'wake_time').filter((p) => p.date >= from && p.date <= endDate).map((p) => p.v);
  if (bed.length < 7 && wake.length < 7) return null;
  const bedSd = bed.length >= 7 ? sd(bed) : null;
  const wakeSd = wake.length >= 7 ? sd(wake) : null;
  const worst = Math.max(bedSd ?? 0, wakeSd ?? 0);
  return { bedSd, wakeSd, worst, rating: worst <= 30 ? 'very regular' : worst <= 45 ? 'fairly regular' : worst <= 75 ? 'irregular' : 'very irregular' };
}

// ── cross-device agreement (Bland–Altman) ────────────────────────────
export function agreement(data, srcA, srcB, metric) {
  const a = Object.fromEntries(series(data, srcA, metric).map((p) => [p.date, p.v]));
  const pairs = series(data, srcB, metric).filter((p) => a[p.date] != null).map((p) => [a[p.date], p.v]);
  if (pairs.length < 7) return null;
  const diffs = pairs.map(([x, y]) => x - y);
  const md = mean(diffs), s = sd(diffs);
  return {
    n: pairs.length, meanDiff: md, loaLow: md - 1.96 * s, loaHigh: md + 1.96 * s,
    r: pearson(pairs.map((p) => p[0]), pairs.map((p) => p[1])),
    meanA: mean(pairs.map((p) => p[0])), meanB: mean(pairs.map((p) => p[1])),
  };
}

// ── n-of-1 experiments ───────────────────────────────────────────────
// Compare the `baselineDays` before startDate with the `interventionDays` from it.
export function evaluateExperiment(ser, exp) {
  const bVals = windowVals(ser, addDays(exp.start, -exp.baselineDays), addDays(exp.start, -1));
  const iVals = windowVals(ser, exp.start, addDays(exp.start, exp.interventionDays - 1));
  if (bVals.length < 5) return { status: 'need-baseline', bN: bVals.length, iN: iVals.length };
  if (iVals.length < 5) return { status: 'running', bN: bVals.length, iN: iVals.length, baselineMean: mean(bVals) };
  const bm = mean(bVals), im = mean(iVals);
  const pooled = Math.sqrt(((bVals.length - 1) * sd(bVals) ** 2 + (iVals.length - 1) * sd(iVals) ** 2) / (bVals.length + iVals.length - 2)) || 1e-6;
  const d = (im - bm) / pooled;
  // Rough 95% interval for the difference in means (Welch).
  const se = Math.sqrt(sd(bVals) ** 2 / bVals.length + sd(iVals) ** 2 / iVals.length);
  const lo = im - bm - 1.96 * se, hi = im - bm + 1.96 * se;
  const clear = lo > 0 || hi < 0;
  return {
    status: 'done', bN: bVals.length, iN: iVals.length, baselineMean: bm, interventionMean: im,
    delta: im - bm, d, lo, hi,
    verdict: !clear ? 'no-clear-change' : Math.abs(d) < 0.5 ? 'small-change' : 'clear-change',
  };
}

// ── safety checks ────────────────────────────────────────────────────
// Deliberately conservative wording: prompts to check, never diagnoses.
export function safetyFlags(data, endDate) {
  const flags = [];
  for (const [id, src] of Object.entries(data.sources || {})) {
    const last = (metric, n) => series(data, id, metric).filter((p) => p.date > addDays(endDate, -n) && p.date <= endDate);
    const rhr = last('rhr', 7);
    if (rhr.length >= 4 && mean(rhr.map((p) => p.v)) > 100)
      flags.push({ level: 'see-doctor', source: src.label, text: 'Your overnight resting heart rate has averaged over 100 bpm this week. Please contact a clinician.' });
    if (rhr.length >= 4 && mean(rhr.map((p) => p.v)) < 40)
      flags.push({ level: 'check', source: src.label, text: 'Your resting heart rate has averaged under 40 bpm. This can be normal in trained athletes, but see a clinician if you feel dizzy, faint or breathless.' });
    const spo2 = last('spo2', 7);
    if (spo2.length >= 3 && mean(spo2.map((p) => p.v)) < 93)
      flags.push({ level: 'check', source: src.label, text: 'Overnight blood oxygen has averaged below 93% this week. Consumer readings are often off, but repeated low readings are worth discussing, especially with snoring or daytime sleepiness.' });
    // Possible illness pattern: temp up + RHR up + breathing rate up on the same night.
    const t = series(data, id, 'skin_temp_dev'), r = series(data, id, 'rhr'), br = series(data, id, 'resp_rate');
    const recentDays = [endDate, addDays(endDate, -1), addDays(endDate, -2)];
    for (const day of recentDays) {
      const tv = t.find((p) => p.date === day)?.v;
      const rr = readout(r, day), bb = readout(br, day);
      if (tv != null && tv >= 0.6 && rr?.z >= 1.5 && (bb?.z ?? 0) >= 1) {
        flags.push({ level: 'heads-up', source: src.label, text: `On ${day} your temperature, resting heart rate and breathing rate were all above your normal. This pattern often appears at the start of an infection, after alcohol, or in a very hot room. Rest, and check your temperature with a thermometer if you feel unwell.` });
        break;
      }
    }
  }
  return flags;
}

// ── personalised recommendations ─────────────────────────────────────
// Returns targets ranked by priority. Each says WHY it was chosen, from the
// person's own data, so the advice is traceable.
export function recommendations(data, sourceId, endDate) {
  const out = [];
  const push = (metric, priority, why) => out.push({ metric, priority, why });
  const avg = (metric, n = 14) => {
    const v = series(data, sourceId, metric).filter((p) => p.date > addDays(endDate, -n) && p.date <= endDate).map((p) => p.v);
    return v.length >= Math.min(5, n / 2) ? mean(v) : null;
  };

  const sleep = avg('sleep_total');
  if (sleep != null && sleep < 420) push('sleep_total', 3 + (420 - sleep) / 30, `You averaged ${Math.floor(sleep / 60)}h ${Math.round(sleep % 60)}m of sleep over the last two weeks, below the 7-hour minimum recommended for adults.`);

  const reg = regularity(data, sourceId, endDate);
  if (reg && reg.worst > 45) push('bedtime', 2 + reg.worst / 45, `Your sleep or wake time has varied by about ±${Math.round(reg.worst)} minutes over two weeks (${reg.rating}). Regular timing is linked to better health independent of sleep length.`);

  const eff = avg('sleep_efficiency');
  if (eff != null && eff < 85) push('sleep_efficiency', 2 + (85 - eff) / 5, `Your average sleep efficiency is ${Math.round(eff)}% (wearables usually overestimate this, so the real figure may be lower). 85% or higher is the usual benchmark.`);

  const steps = avg('steps');
  if (steps != null && steps < 7000) push('steps', 1.5 + (7000 - steps) / 2000, `You averaged ${Math.round(steps).toLocaleString()} steps a day. Health benefits keep growing up to roughly 7,000–10,000 a day.`);

  for (const [metric, label] of [['hrv_rmssd', 'HRV'], ['hrv_sdnn', 'HRV'], ['rhr', 'resting heart rate']]) {
    const ws = weeklyShift(series(data, sourceId, metric), endDate);
    if (ws && ws.size !== 'stable' && judge(metric, ws.dir) === 'unfavourable') {
      push(metric === 'hrv_sdnn' ? 'hrv_sdnn' : metric, 2 + Math.abs(ws.d),
        `Your 7-day average ${label} is ${ws.dir === 'up' ? 'above' : 'below'} your 4-week baseline by ${Math.abs(ws.delta).toFixed(metric === 'rhr' ? 1 : 0)} ${METRICS[metric].unit} (${ws.size === 'clear' ? 'a clear' : 'a small but real'} shift relative to your normal day-to-day noise).`);
    }
  }

  const vo2 = avg('vo2max', 60);
  if (vo2 != null) push('vo2max', 1, `Your latest estimated VO₂max averages ${vo2.toFixed(1)}. Cardio fitness is one of the strongest predictors of long-term health, and almost everyone can raise it.`);

  return out.sort((a, b) => b.priority - a.priority);
}

// ── journal tags: what affects this person ───────────────────────────
// Compares mornings after a tagged day with untagged mornings in the same
// window. Returns effects with a rough 95% interval; `clear` means the interval
// excludes zero. Observational: other things vary too.
export const INSIGHT_METRICS = ['hrv_rmssd', 'hrv_sdnn', 'rhr', 'sleep_total', 'sleep_efficiency', 'waso', 'resp_rate', 'skin_temp_dev', 'readiness', 'sleep_score'];

export function tagEffects(data, sourceId, tags, { days = 0, minTagged = 3, minUntagged = 7 } = {}) {
  const tagDates = {};
  for (const [d, ids] of Object.entries(tags || {})) for (const id of ids || []) (tagDates[id] ||= new Set()).add(d);
  const end = latestDate(data);
  const from = days && end ? addDays(end, -(days - 1)) : '0000-00-00';
  const out = [];
  for (const metric of INSIGHT_METRICS) {
    const ser = series(data, sourceId, metric).filter((p) => p.date >= from);
    if (ser.length < minTagged + minUntagged) continue;
    for (const [tag, set] of Object.entries(tagDates)) {
      const t = ser.filter((p) => set.has(p.date)).map((p) => p.v);
      const u = ser.filter((p) => !set.has(p.date)).map((p) => p.v);
      if (t.length < minTagged || u.length < minUntagged) continue;
      const diff = mean(t) - mean(u);
      const st = sd(t) || 0, su = sd(u) || 0;
      const se = Math.sqrt((st * st) / t.length + (su * su) / u.length) || 1e-6;
      const pooled = Math.sqrt(((t.length - 1) * st * st + (u.length - 1) * su * su) / (t.length + u.length - 2)) || 1e-6;
      const lo = diff - 1.96 * se, hi = diff + 1.96 * se;
      out.push({
        tag, metric, nTagged: t.length, nUntagged: u.length, taggedMean: mean(t), untaggedMean: mean(u),
        diff, pct: mean(u) ? (diff / Math.abs(mean(u))) * 100 : null, d: diff / pooled, lo, hi,
        clear: lo > 0 || hi < 0, direction: judge(metric, diff > 0 ? 'up' : 'down'),
      });
    }
  }
  return out.sort((a, b) => (b.clear - a.clear) || Math.abs(b.d) - Math.abs(a.d));
}
