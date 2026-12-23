// Vendor adapters: turn whatever a device exports into the canonical
// { 'YYYY-MM-DD': { metricId: value } } map defined in schema.js.
//
// Supported today (no account or API key needed, the file never leaves the browser):
//   • Any daily CSV export (Oura, WHOOP, Ultrahuman, Garmin, Polar, Samsung, Coros…)
//     via header recognition + a column-mapping screen the user can correct.
//   • Oura JSON (account data download, v1 and v2 API shapes).
//   • Fitbit / Google Takeout JSON (sleep-*.json, resting_heart_rate-*.json, steps-*.json).
//   • Apple Health export.xml (from the Health app: profile → Export All Health Data).
//   • Open Wearable Record JSON: this app's own vendor-neutral interchange format
//     (see schema/open-wearable-record.schema.json). Any app or script can send data
//     in this format: by file, by window.postMessage, or via window.Readout.ingest().
//
// Pure functions only (no DOM) so they can be tested in Node.

import { METRICS } from './schema.js';

// ── small parsers ────────────────────────────────────────────────────
export function parseCSV(text) {
  text = text.replace(/^﻿/, '');
  const firstLine = text.slice(0, text.indexOf('\n') >>> 0);
  const delim = (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length ? ';'
    : (firstLine.match(/\t/g) || []).length > (firstLine.match(/,/g) || []).length ? '\t' : ',';
  const rows = [];
  let row = [], field = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else q = false; }
      else field += c;
    } else if (c === '"') q = true;
    else if (c === delim) { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((f) => f.trim() !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((f) => f.trim() !== '')) rows.push(row);
  const headers = (rows.shift() || []).map((h) => h.trim());
  return { headers, rows };
}

export const normHeader = (h) => h.toLowerCase().replace(/[°º]/g, ' deg ').replace(/[^a-z0-9%]+/g, ' ').trim();

export function parseDate(s) {
  if (s == null) return null;
  s = String(s).trim();
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/);
  if (m) {
    let [a, b, y] = [+m[1], +m[2], m[3]];
    if (y.length === 2) y = '20' + y;
    // Assume month/day (US) unless the first number can only be a day.
    const [mo, d] = a > 12 ? [b, a] : [a, b];
    return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }
  if (/^\d{10,13}$/.test(s)) { // unix seconds / ms
    const n = +s; return new Date(s.length === 13 ? n : n * 1000).toISOString().slice(0, 10);
  }
  return null;
}

// Clock time as written (local), in minutes after midnight.
export function parseClock(s) {
  if (s == null) return null;
  const m = String(s).match(/(?:^|[T\s])(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?\s*([ap]\.?m\.?)?/i);
  if (!m) return null;
  let h = +m[1];
  const ap = m[3]?.toLowerCase();
  if (ap?.startsWith('p') && h < 12) h += 12;
  if (ap?.startsWith('a') && h === 12) h = 0;
  return h * 60 + +m[2];
}

const shiftIso = (iso, k) => new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10) + k)).toISOString().slice(0, 10);

export function parseNumber(s) {
  if (typeof s === 'number') return s;
  if (s == null) return null;
  const str = String(s).trim();
  if (!str || /^(na|n\/a|null|none|-|—)$/i.test(str)) return null;
  const hm = str.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/); // h:mm duration
  if (hm) return { hm: +hm[1] * 60 + +hm[2] + (hm[3] ? +hm[3] / 60 : 0) };
  const hmText = str.match(/^(?:(\d+)\s*h)?\s*(?:(\d+)\s*m(?:in)?)?$/i);
  if (hmText && (hmText[1] || hmText[2])) return { hm: (+hmText[1] || 0) * 60 + (+hmText[2] || 0) };
  const n = parseFloat(str.replace(/,(?=\d{3}\b)/g, '').replace(',', '.').replace(/[^0-9.+-eE]/g, ''));
  return Number.isFinite(n) ? n : null;
}

// ── header recognition ───────────────────────────────────────────────
// Ordered: first matching rule wins. `null` metric = recognised but ignored.
const RULES = [
  [/\b(nap)\b/, null],
  [/(sleep need|sleep debt|needed|consistency|contributor|balance|timing score|disturbance|nap )/, null],
  [/(sleep score|sleep performance|sleep index|sleep quality score)/, 'sleep_score'],
  [/(readiness|recovery|body battery|energy score|nightly recharge)/, 'readiness'],
  [/(day strain|strain|training load|acute load|movement index)/, 'strain'],
  [/\bscore\b/, null], // contributor sub-scores (e.g. "Sleep Latency Score") are not raw values
  [/(latency|time to fall asleep|minutes to fall asleep)/, 'sleep_latency'],
  [/efficiency/, 'sleep_efficiency'],
  [/(sleep onset|bedtime start|sleep start|fell asleep|went to bed|^bedtime$|bed time$)/, 'bedtime'],
  [/(wake onset|bedtime end|sleep end|wake time|woke up|wake up time)/, 'wake_time'],
  [/(in bed|time in bed|bed duration)/, 'time_in_bed'],
  [/(deep|\bsws\b|slow wave)/, 'sleep_deep'],
  [/\brem\b/, 'sleep_rem'],
  [/(light|\bcore\b)/, 'sleep_light'],
  [/(awake|wake after sleep|\bwaso\b|minutes awake)/, 'waso'],
  [/(total sleep|asleep|sleep duration|actual sleep|hours of sleep|sleep time|^sleep$|sleep min)/, 'sleep_total'],
  [/sdnn/, 'hrv_sdnn'],
  [/(hrv|heart rate variability|rmssd)/, 'hrv_rmssd'],
  [/(resting heart rate|resting hr|lowest heart rate|\brhr\b|resting pulse)/, 'rhr'],
  [/(respiratory rate|breathing rate|respiration|breath)/, 'resp_rate'],
  [/(spo2|sp o2|blood oxygen|oxygen saturation|pulse ox)/, 'spo2'],
  [/(temp|temperature)/, 'skin_temp_dev'],
  [/(vo2|cardio fitness|cardio capacity)/, 'vo2max'],
  [/(active calories|active energy|activity calories|active kcal|cal active)/, 'active_energy'],
  [/\bsteps?\b/, 'steps'],
  [/glucose/, 'glucose_avg'],
];

export function guessMetric(header) {
  const h = normHeader(header);
  for (const [re, metric] of RULES) if (re.test(h)) return metric;
  return null;
}

const DATE_HEADERS = /^(date|day|summary date|calendar date|cycle start time|sleep date|datetime|timestamp|start|start time|time|period|record date)$/;

export function detectVendor(headers) {
  const h = headers.map(normHeader).join('|');
  if (/cycle start time|recovery score|day strain/.test(h)) return 'whoop';
  if (/readiness score|total sleep duration|temperature deviation deg c/.test(h)) return 'oura';
  if (/movement index|sleep index|ultrahuman/.test(h)) return 'ultrahuman';
  if (/body battery|training readiness|avg overnight hrv/.test(h)) return 'garmin';
  if (/nightly recharge|ans charge/.test(h)) return 'polar';
  if (/fitbit|minutes asleep/.test(h)) return 'fitbit';
  if (/samsung|energy score/.test(h)) return 'samsung';
  return 'other';
}

export function guessMapping(headers) {
  const norm = headers.map(normHeader);
  let dateCol = headers.find((_, i) => /^(wake onset)$/.test(norm[i]));
  if (!dateCol) dateCol = headers.find((_, i) => DATE_HEADERS.test(norm[i]));
  if (!dateCol) dateCol = headers.find((_, i) => /date|day/.test(norm[i]));
  const columns = {};
  const taken = new Set();
  headers.forEach((h) => {
    const m = guessMetric(h);
    if (h === dateCol && m !== 'wake_time' && m !== 'bedtime') return;
    // First column wins for each metric (e.g. "Lowest RHR" over "Average RHR" if it comes first).
    if (m && !taken.has(m)) { columns[h] = m; taken.add(m); }
  });
  return { dateCol, columns, vendor: detectVendor(headers) };
}

// ── unit handling ────────────────────────────────────────────────────
const DURATIONS = new Set(['sleep_total', 'time_in_bed', 'sleep_deep', 'sleep_rem', 'sleep_light', 'waso', 'sleep_latency']);
const PERCENTS = new Set(['sleep_efficiency', 'spo2']);

function medianOf(a) { const s = a.filter((x) => typeof x === 'number').sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; }

// Decide a multiplier for a column once, from its header and typical value.
export function columnScale(metric, header, values) {
  const h = normHeader(header);
  const nums = values.map((v) => (typeof v === 'object' && v ? v.hm : v)).filter((v) => typeof v === 'number');
  const med = medianOf(nums);
  if (DURATIONS.has(metric)) {
    if (values.some((v) => v && typeof v === 'object')) return 1; // h:mm already in minutes
    if (/\b(sec|secs|seconds|s)\b/.test(h)) return 1 / 60;
    if (/\b(min|mins|minutes)\b/.test(h)) return 1;
    if (/\b(h|hr|hrs|hours)\b/.test(h)) return 60;
    const max = METRICS[metric].plausible[1];
    if (med > max) return 1 / 60;            // must be seconds
    if (['sleep_total', 'time_in_bed'].includes(metric) && med < 24) return 60; // hours
    return 1;
  }
  if (PERCENTS.has(metric) && med <= 1) return 100;
  if (metric === 'active_energy' && /\bkj\b|kilojoule/.test(h)) return 1 / 4.184;
  return 1;
}

// Absolute skin temperatures (e.g. 33.8 °C) become deviations from a rolling
// 28-day median, so every source speaks "deviation from your normal".
export function absoluteTempToDeviation(days, key = '_skin_temp_abs') {
  const dates = Object.keys(days).filter((d) => typeof days[d][key] === 'number').sort();
  for (let i = 0; i < dates.length; i++) {
    const prior = dates.slice(Math.max(0, i - 28), i).map((d) => days[d][key]);
    const ref = prior.length >= 3 ? medianOf(prior) : medianOf(dates.map((d) => days[d][key]));
    days[dates[i]].skin_temp_dev = +(days[dates[i]][key] - ref).toFixed(3);
  }
  for (const d of dates) delete days[d][key];
  return days;
}

// Drop implausible values (sensor artefacts, wrong units) and empty days.
export function cleanDays(days) {
  const out = {};
  for (const [d, rec] of Object.entries(days)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) continue;
    const r = {};
    for (const [k, v] of Object.entries(rec)) {
      const m = METRICS[k];
      if (!m || typeof v !== 'number' || !Number.isFinite(v)) continue;
      if (v < m.plausible[0] || v > m.plausible[1]) continue;
      r[k] = Math.round(v * 1000) / 1000;
    }
    if (Object.keys(r).length) out[d] = r;
  }
  return out;
}

const SUMMED = new Set(['steps', 'active_energy']);

// Turn parsed CSV rows into days using a (possibly user-edited) mapping.
export function csvToDays(headers, rows, mapping) {
  const di = headers.indexOf(mapping.dateCol);
  if (di < 0) throw new Error('Choose which column holds the date.');
  const nh = normHeader(mapping.dateCol);
  const dateIsSleepStart = /start|onset|bedtime/.test(nh) && !/wake/.test(nh);
  const napIdx = headers.findIndex((h) => /^nap$/.test(normHeader(h)));
  const cols = Object.entries(mapping.columns).filter(([, m]) => m).map(([h, m]) => ({ h, m, i: headers.indexOf(h) })).filter((c) => c.i >= 0);

  for (const c of cols) {
    const vals = rows.map((r) => parseNumber(r[c.i]));
    c.scale = columnScale(c.m, c.h, vals);
    const hn = normHeader(c.h);
    c.fahrenheit = c.m === 'skin_temp_dev' && /\b(f|fahrenheit|deg f)\b/.test(hn);
    const med = medianOf(vals.filter((v) => typeof v === 'number'));
    c.absoluteTemp = c.m === 'skin_temp_dev' && med > 20;
  }

  const acc = {}; // date -> metric -> [values]
  for (const r of rows) {
    if (napIdx >= 0 && /^(true|yes|1)$/i.test((r[napIdx] || '').trim())) continue;
    let date = parseDate(r[di]);
    if (!date) continue;
    if (dateIsSleepStart) { const t = parseClock(r[di]); if (t != null && t >= 12 * 60) date = shiftIso(date, 1); }
    for (const c of cols) {
      const raw = r[c.i];
      let v;
      if (c.m === 'bedtime' || c.m === 'wake_time') {
        v = parseClock(raw);
      } else {
        const p = parseNumber(raw);
        if (p == null) continue;
        v = typeof p === 'object' ? p.hm : p * c.scale;
        if (c.m === 'skin_temp_dev') {
          if (c.absoluteTemp && v > 60) v = (v - 32) / 1.8;      // absolute °F → °C
          else if (c.fahrenheit && !c.absoluteTemp) v = v / 1.8; // deviation in °F
        }
      }
      if (v == null || Number.isNaN(v)) continue;
      const key = c.absoluteTemp ? '_skin_temp_abs' : c.m;
      ((acc[date] ||= {})[key] ||= []).push(v);
    }
  }
  const days = {};
  for (const [d, rec] of Object.entries(acc)) {
    days[d] = {};
    for (const [k, vals] of Object.entries(rec)) {
      days[d][k] = SUMMED.has(k) || DURATIONS.has(k) ? vals.reduce((s, x) => s + x, 0) : vals.reduce((s, x) => s + x, 0) / vals.length;
    }
  }
  if (cols.some((c) => c.absoluteTemp)) absoluteTempToDeviation(days);
  return cleanDays(days);
}

// ── Oura JSON (account export & API v1/v2 shapes) ────────────────────
const OURA_KEYS = {
  total_sleep_duration: ['sleep_total', 1 / 60], total: ['sleep_total', 1 / 60],
  deep_sleep_duration: ['sleep_deep', 1 / 60], deep: ['sleep_deep', 1 / 60],
  rem_sleep_duration: ['sleep_rem', 1 / 60], rem: ['sleep_rem', 1 / 60],
  light_sleep_duration: ['sleep_light', 1 / 60], light: ['sleep_light', 1 / 60],
  awake_time: ['waso', 1 / 60], awake: ['waso', 1 / 60],
  time_in_bed: ['time_in_bed', 1 / 60], duration: ['time_in_bed', 1 / 60],
  efficiency: ['sleep_efficiency', 1], latency: ['sleep_latency', 1 / 60], onset_latency: ['sleep_latency', 1 / 60],
  lowest_heart_rate: ['rhr', 1], hr_lowest: ['rhr', 1],
  average_hrv: ['hrv_rmssd', 1], rmssd: ['hrv_rmssd', 1],
  average_breath: ['resp_rate', 1], breath_average: ['resp_rate', 1],
  temperature_deviation: ['skin_temp_dev', 1], temperature_delta: ['skin_temp_dev', 1],
  steps: ['steps', 1], active_calories: ['active_energy', 1], cal_active: ['active_energy', 1],
};

export function parseOuraJSON(obj) {
  const days = {};
  const put = (d, k, v) => { if (d && typeof v === 'number') (days[d] ||= {})[k] = v; };
  const handle = (item, ctx) => {
    if (!item || typeof item !== 'object') return;
    const date = parseDate(item.day || item.summary_date || item.date);
    if (!date) return;
    if (item.type && !['long_sleep', 'sleep'].includes(item.type) && 'total_sleep_duration' in item) return; // skip naps/rest
    if (item.type === 'sleep' && 'total_sleep_duration' in item && days[date]?.sleep_total) return; // prefer long_sleep
    for (const [k, [metric, scale]] of Object.entries(OURA_KEYS)) if (typeof item[k] === 'number') put(date, metric, item[k] * scale);
    if (item.bedtime_start) put(date, 'bedtime', parseClock(item.bedtime_start));
    if (item.bedtime_end) put(date, 'wake_time', parseClock(item.bedtime_end));
    if (item.spo2_percentage?.average != null) put(date, 'spo2', item.spo2_percentage.average);
    if (item.readiness && typeof item.readiness === 'object') {
      put(date, 'readiness', item.readiness.score);
      put(date, 'skin_temp_dev', item.readiness.temperature_deviation);
    }
    if (typeof item.score === 'number') {
      const c = item.contributors || {};
      if (/readiness/.test(ctx) || 'resting_heart_rate' in c || 'recovery_index' in c || 'temperature_deviation' in item) put(date, 'readiness', item.score);
      else if (/sleep/.test(ctx) || 'deep_sleep' in c || 'rem_sleep' in c) put(date, 'sleep_score', item.score);
    }
  };
  const walk = (node, ctx) => {
    if (Array.isArray(node)) node.forEach((x) => handle(x, ctx));
    else if (node && typeof node === 'object') for (const [k, v] of Object.entries(node)) if (typeof v === 'object') walk(v, k === 'data' ? ctx : k.toLowerCase());
  };
  walk(obj, '');
  return cleanDays(days);
}

// ── Fitbit / Google Takeout JSON ─────────────────────────────────────
export function parseFitbitJSON(arr, filename = '') {
  const days = {};
  const f = filename.toLowerCase();
  if (!Array.isArray(arr)) return days;
  for (const it of arr) {
    if (it && it.dateOfSleep) {
      if (it.mainSleep === false || it.isMainSleep === false) continue;
      const d = parseDate(it.dateOfSleep), r = (days[d] ||= {});
      r.sleep_total = it.minutesAsleep; r.waso = it.minutesAwake; r.time_in_bed = it.timeInBed;
      r.sleep_efficiency = it.efficiency; r.sleep_latency = it.minutesToFallAsleep;
      r.bedtime = parseClock(it.startTime); r.wake_time = parseClock(it.endTime);
      const s = it.levels?.summary;
      if (s?.deep) { r.sleep_deep = s.deep.minutes; r.sleep_rem = s.rem?.minutes; r.sleep_light = s.light?.minutes; }
    } else if (it && it.dateTime != null) {
      const d = parseDate(it.value?.date || it.dateTime);
      if (!d) continue;
      if (/resting_heart_rate/.test(f)) { const v = it.value?.value; if (v) (days[d] ||= {}).rhr = v; }
      else if (/steps/.test(f)) { const r = (days[d] ||= {}); r.steps = (r.steps || 0) + (+it.value || 0); }
    }
  }
  for (const r of Object.values(days)) for (const k of Object.keys(r)) if (r[k] == null) delete r[k];
  return cleanDays(days);
}

// ── Apple Health export.xml (streamed) ───────────────────────────────
const APPLE_Q = {
  HKQuantityTypeIdentifierRestingHeartRate: ['rhr', 'mean'],
  HKQuantityTypeIdentifierHeartRateVariabilitySDNN: ['hrv_sdnn', 'mean'],
  HKQuantityTypeIdentifierRespiratoryRate: ['resp_rate', 'mean'],
  HKQuantityTypeIdentifierOxygenSaturation: ['spo2', 'mean'],
  HKQuantityTypeIdentifierVO2Max: ['vo2max', 'mean'],
  HKQuantityTypeIdentifierStepCount: ['steps', 'sum'],
  HKQuantityTypeIdentifierActiveEnergyBurned: ['active_energy', 'sum'],
  HKQuantityTypeIdentifierAppleSleepingWristTemperature: ['_skin_temp_abs', 'mean'],
  HKQuantityTypeIdentifierBloodGlucose: ['glucose_avg', 'mean'],
};

export class AppleHealthParser {
  constructor() { this.buf = ''; this.q = {}; this.sleep = {}; this.count = 0; }
  attrs(tag) { const o = {}; for (const m of tag.matchAll(/(\w+)="([^"]*)"/g)) o[m[1]] = m[2]; return o; }
  feed(chunk) {
    this.buf += chunk;
    const re = /<Record\b[^>]*>/g;
    let m, end = 0;
    while ((m = re.exec(this.buf))) { this.record(this.attrs(m[0])); end = re.lastIndex; }
    let rest = this.buf.slice(end);
    const open = rest.lastIndexOf('<Record');
    this.buf = open >= 0 ? rest.slice(open) : rest.slice(-20);
  }
  record(a) {
    this.count++;
    const t = a.type;
    if (t === 'HKCategoryTypeIdentifierSleepAnalysis') return this.sleepRec(a);
    const spec = APPLE_Q[t];
    if (!spec || !a.startDate) return;
    let v = parseFloat(a.value);
    if (!Number.isFinite(v)) return;
    if (t === 'HKQuantityTypeIdentifierOxygenSaturation' && v <= 1) v *= 100;
    if (t === 'HKQuantityTypeIdentifierActiveEnergyBurned' && a.unit === 'kJ') v /= 4.184;
    if (t === 'HKQuantityTypeIdentifierBloodGlucose' && /mmol/i.test(a.unit || '')) v *= 18;
    if (t === 'HKQuantityTypeIdentifierAppleSleepingWristTemperature' && a.unit === 'degF') v = (v - 32) / 1.8;
    const d = a.startDate.slice(0, 10), src = a.sourceName || '?';
    const slot = (((this.q[spec[0]] ||= {})[d] ||= {})[src] ||= { s: 0, n: 0 });
    slot.s += v; slot.n++;
  }
  sleepRec(a) {
    if (!a.startDate || !a.endDate) return;
    const toMin = (s) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10), +s.slice(11, 13), +s.slice(14, 16)) / 60000;
    const st = toMin(a.startDate), en = toMin(a.endDate);
    if (!(en > st)) return;
    // Night = calendar date 6 h after the segment ends (an 11:50 pm end belongs to tomorrow).
    const night = new Date((en + 360) * 60000).toISOString().slice(0, 10);
    const kind = a.value.replace('HKCategoryValueSleepAnalysis', '');
    const n = (((this.sleep[night] ||= {})[a.sourceName || '?']) ||= { core: 0, deep: 0, rem: 0, unspec: 0, awake: 0, inbed: 0, first: Infinity, last: -Infinity, staged: false });
    const dur = en - st;
    if (kind === 'InBed') { n.inbed += dur; return; }
    if (kind === 'Awake') { n.awake += dur; return; }
    if (kind === 'AsleepCore') { n.core += dur; n.staged = true; }
    else if (kind === 'AsleepDeep') { n.deep += dur; n.staged = true; }
    else if (kind === 'AsleepREM') { n.rem += dur; n.staged = true; }
    else n.unspec += dur;
    n.first = Math.min(n.first, st); n.last = Math.max(n.last, en);
  }
  finish() {
    const days = {};
    for (const [metric, byDay] of Object.entries(this.q)) {
      const mode = Object.values(APPLE_Q).find(([m]) => m === metric)[1];
      for (const [d, bySrc] of Object.entries(byDay)) {
        const vals = Object.values(bySrc).map((x) => (mode === 'sum' ? x.s : x.s / x.n));
        // Phone and watch both count steps; Apple de-duplicates in the app but not in the export.
        // Taking the largest single source avoids double counting.
        (days[d] ||= {})[metric] = mode === 'sum' ? Math.max(...vals) : vals.reduce((s, x) => s + x, 0) / vals.length;
      }
    }
    for (const [d, bySrc] of Object.entries(this.sleep)) {
      const cands = Object.values(bySrc).filter((n) => n.first < Infinity);
      if (!cands.length) continue;
      const total = (n) => n.core + n.deep + n.rem + n.unspec;
      cands.sort((a, b) => (b.staged - a.staged) || (total(b) - total(a)));
      const n = cands[0], r = (days[d] ||= {});
      r.sleep_total = total(n);
      if (n.staged) { r.sleep_deep = n.deep; r.sleep_rem = n.rem; r.sleep_light = n.core; r.waso = n.awake; }
      const span = n.last - n.first;
      r.time_in_bed = n.inbed > span ? n.inbed : span;
      r.sleep_efficiency = (r.sleep_total / r.time_in_bed) * 100;
      r.bedtime = ((n.first % 1440) + 1440) % 1440;
      r.wake_time = ((n.last % 1440) + 1440) % 1440;
    }
    absoluteTempToDeviation(days);
    return cleanDays(days);
  }
}

export function parseAppleHealthXML(text) { const p = new AppleHealthParser(); p.feed(text); return p.finish(); }

// ── Open Wearable Record (this app's interchange format) ─────────────
export const OWR_SCHEMA_ID = 'open-wearable-record/1';

export function parseOWR(obj) {
  if (!obj || obj.schema !== OWR_SCHEMA_ID) throw new Error(`Expected "schema": "${OWR_SCHEMA_ID}".`);
  const days = {};
  if (Array.isArray(obj.records)) {
    for (const r of obj.records) {
      const d = parseDate(r.date);
      if (d && METRICS[r.metric] && typeof r.value === 'number') (days[d] ||= {})[r.metric] = r.value;
    }
  }
  if (obj.days && typeof obj.days === 'object') {
    for (const [d, rec] of Object.entries(obj.days)) for (const [k, v] of Object.entries(rec)) if (METRICS[k]) ((days[parseDate(d)] ||= {})[k] = v);
  }
  return { vendor: obj.source?.vendor || 'other', device: obj.source?.device || '', label: obj.source?.name || obj.source?.device || 'Imported data', days: cleanDays(days) };
}

export function toOWR(data) {
  return {
    schema: OWR_SCHEMA_ID,
    exportedAt: new Date().toISOString(),
    sources: Object.entries(data.sources || {}).map(([id, s]) => ({
      schema: OWR_SCHEMA_ID,
      source: { id, vendor: s.vendor, device: s.device, name: s.label },
      records: Object.entries(s.days).sort().flatMap(([date, rec]) => Object.entries(rec).map(([metric, value]) => ({ date, metric, value, unit: METRICS[metric]?.unit }))),
    })),
  };
}

// ── file sniffing ────────────────────────────────────────────────────
// Returns { type: 'csv', headers, rows, guess } (needs user confirmation)
//      or { type: 'ready', vendor, label, days } (structured formats).
export function sniffText(name, text) {
  const lower = name.toLowerCase();
  const trimmed = text.trimStart();
  if (lower.endsWith('.xml') || trimmed.startsWith('<?xml') || trimmed.startsWith('<HealthData')) {
    return { type: 'ready', vendor: 'apple', label: 'Apple Health', days: parseAppleHealthXML(text) };
  }
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    const obj = JSON.parse(text);
    if (obj && obj.schema === OWR_SCHEMA_ID) { const r = parseOWR(obj); return { type: 'ready', ...r }; }
    if (obj && Array.isArray(obj.sources) && obj.schema === OWR_SCHEMA_ID) return { type: 'bundle', items: obj.sources.map(parseOWR) };
    if (Array.isArray(obj) && (obj[0]?.dateOfSleep || obj[0]?.dateTime)) return { type: 'ready', vendor: 'fitbit', label: 'Fitbit', days: parseFitbitJSON(obj, name) };
    return { type: 'ready', vendor: 'oura', label: 'Oura', days: parseOuraJSON(obj) };
  }
  const { headers, rows } = parseCSV(text);
  if (!headers.length) throw new Error('This file looks empty.');
  return { type: 'csv', headers, rows, guess: guessMapping(headers) };
}
