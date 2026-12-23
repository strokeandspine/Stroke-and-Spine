// Normalisers for vendor cloud APIs → canonical days map.
// Shared by the Cloudflare Worker (which fetches the data) and the tests.
// Pure functions: no network, no DOM.

import { parseOuraJSON, parseFitbitJSON, cleanDays, absoluteTempToDeviation } from './adapters.js';

// ── Oura API v2 ──────────────────────────────────────────────────────
// `collections` = { sleep: [...], daily_sleep: [...], daily_readiness: [...], daily_activity: [...], daily_spo2: [...] }
export function ouraApiToDays(collections) {
  return parseOuraJSON(collections);
}

// ── WHOOP API v2 ─────────────────────────────────────────────────────
// Times are UTC ISO strings with a separate timezone_offset like "-05:00".
function localParts(iso, offset = '+00:00') {
  const m = /^([+-])(\d{2}):?(\d{2})$/.exec(offset || '+00:00');
  const mins = m ? (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3]) : 0;
  const d = new Date(Date.parse(iso) + mins * 60000);
  return { date: d.toISOString().slice(0, 10), minutes: d.getUTCHours() * 60 + d.getUTCMinutes() };
}

export function whoopApiToDays({ recovery = [], sleep = [], cycle = [] }) {
  const days = {};
  const sleepById = {};
  for (const s of sleep) {
    if (s.nap || s.score_state !== 'SCORED' || !s.score) continue;
    const end = localParts(s.end, s.timezone_offset), start = localParts(s.start, s.timezone_offset);
    sleepById[s.id] = end.date;
    const st = s.score.stage_summary || {};
    const min = (ms) => (typeof ms === 'number' ? ms / 60000 : undefined);
    const light = min(st.total_light_sleep_time_milli), deep = min(st.total_slow_wave_sleep_time_milli), rem = min(st.total_rem_sleep_time_milli);
    const r = (days[end.date] ||= {});
    Object.assign(r, {
      time_in_bed: min(st.total_in_bed_time_milli),
      waso: min(st.total_awake_time_milli),
      sleep_light: light, sleep_deep: deep, sleep_rem: rem,
      sleep_total: [light, deep, rem].every((x) => typeof x === 'number') ? light + deep + rem : undefined,
      sleep_efficiency: s.score.sleep_efficiency_percentage,
      sleep_score: s.score.sleep_performance_percentage,
      resp_rate: s.score.respiratory_rate,
      bedtime: start.minutes, wake_time: end.minutes,
    });
  }
  for (const rc of recovery) {
    if (rc.score_state !== 'SCORED' || !rc.score) continue;
    const date = sleepById[rc.sleep_id] || (rc.created_at ? rc.created_at.slice(0, 10) : null);
    if (!date) continue;
    const r = (days[date] ||= {});
    r.readiness = rc.score.recovery_score;
    r.rhr = rc.score.resting_heart_rate;
    r.hrv_rmssd = rc.score.hrv_rmssd_milli;
    if (rc.score.spo2_percentage != null) r.spo2 = rc.score.spo2_percentage;
    if (rc.score.skin_temp_celsius != null) r._skin_temp_abs = rc.score.skin_temp_celsius;
  }
  for (const c of cycle) {
    if (!c.score || c.score.strain == null) continue;
    // A cycle runs from waking to the next sleep; attribute strain to the day it started.
    const { date } = localParts(c.start, c.timezone_offset);
    (days[date] ||= {}).strain = c.score.strain;
  }
  for (const r of Object.values(days)) for (const k of Object.keys(r)) if (r[k] == null) delete r[k];
  absoluteTempToDeviation(days);
  return cleanDays(days);
}

// ── Fitbit Web API ───────────────────────────────────────────────────
export function fitbitApiToDays({ sleep = [], heart = [], hrv = [], steps = [], br = [], spo2 = [], temp = [], vo2 = [] }) {
  const days = parseFitbitJSON(sleep, 'sleep');
  const put = (d, k, v) => { if (d && typeof v === 'number' && Number.isFinite(v)) (days[d] ||= {})[k] = v; };
  for (const h of heart) put(h.dateTime, 'rhr', h.value?.restingHeartRate);
  for (const h of hrv) put(h.dateTime, 'hrv_rmssd', h.value?.dailyRmssd);
  for (const s of steps) put(s.dateTime, 'steps', +s.value);
  for (const b of br) put(b.dateTime, 'resp_rate', b.value?.breathingRate);
  for (const o of spo2) put(o.dateTime, 'spo2', o.value?.avg);
  for (const t of temp) put(t.dateTime, 'skin_temp_dev', t.value?.nightlyRelative);
  for (const v of vo2) {
    const s = String(v.value?.vo2Max ?? '');
    const range = s.split('-').map(Number).filter(Number.isFinite);
    if (range.length) put(v.dateTime, 'vo2max', range.reduce((a, b) => a + b, 0) / range.length);
  }
  return cleanDays(days);
}

// Which connectors the server can offer, with their OAuth endpoints and scopes.
export const PROVIDERS = {
  oura: {
    name: 'Oura',
    authorize: 'https://cloud.ouraring.com/oauth/authorize',
    token: 'https://api.ouraring.com/oauth/token',
    scope: 'personal daily heartrate spo2',
    pkce: false,
  },
  whoop: {
    name: 'WHOOP',
    authorize: 'https://api.prod.whoop.com/oauth/oauth2/auth',
    token: 'https://api.prod.whoop.com/oauth/oauth2/token',
    scope: 'read:recovery read:cycles read:sleep offline',
    pkce: false,
  },
  fitbit: {
    name: 'Fitbit',
    authorize: 'https://www.fitbit.com/oauth2/authorize',
    token: 'https://api.fitbit.com/oauth2/token',
    scope: 'sleep heartrate activity oxygen_saturation respiratory_rate temperature cardio_fitness',
    pkce: true,
    basicAuth: true,
  },
};
