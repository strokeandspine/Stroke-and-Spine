// Run with: node --test tests/wearables/
import test from 'node:test';
import assert from 'node:assert/strict';
import * as A from '../../website/wearables/js/adapters.js';
import * as E from '../../website/wearables/js/engine.js';
import { makeSampleData } from '../../website/wearables/js/sample.js';
import { MARKERS, MARKER_BY_METRIC } from '../../website/wearables/js/knowledge.js';
import { METRICS, formatValue } from '../../website/wearables/js/schema.js';

test('every canonical metric with data has an explainer', () => {
  for (const m of Object.keys(METRICS)) assert.ok(MARKER_BY_METRIC[m], `missing explainer for ${m}`);
  for (const mk of MARKERS) {
    assert.ok(mk.reliability.single >= 1 && mk.reliability.single <= 5, mk.id);
    assert.ok(mk.reliability.trend >= 1 && mk.reliability.trend <= 5, mk.id);
    assert.ok(mk.single && mk.trend && mk.what && mk.how, mk.id);
  }
});

test('WHOOP-style CSV: units, absolute temperature, wake-date convention, naps', () => {
  const header = 'Cycle start time,Cycle end time,Recovery score %,Resting heart rate (bpm),Heart rate variability (ms),Skin temp (celsius),Blood oxygen %,Day Strain,Sleep onset,Wake onset,Sleep performance %,Respiratory rate (rpm),Asleep duration (min),In bed duration (min),Light sleep duration (min),Deep (SWS) duration (min),REM duration (min),Awake duration (min),Sleep need (min),Sleep efficiency %,Sleep consistency %';
  const rows = [];
  for (let i = 1; i <= 9; i++) {
    const d = `2025-03-0${i}`, n = `2025-03-0${i + 1 > 9 ? 9 : i + 1}`;
    rows.push(`${d} 22:50:00,${n} 22:40:00,${60 + i},${55 + (i % 3)},${50 + i},${33.5 + (i === 9 ? 1 : 0)},96.1,${10 + i / 10},${d} 23:05:00,${n} 06:55:00,85,15.1,420,470,210,90,100,40,480,91,80`);
  }
  const { headers, rows: r } = A.parseCSV([header, ...rows].join('\n'));
  const g = A.guessMapping(headers);
  assert.equal(g.vendor, 'whoop');
  assert.equal(g.dateCol, 'Wake onset');
  assert.equal(g.columns['Recovery score %'], 'readiness');
  assert.equal(g.columns['Sleep need (min)'], undefined);
  assert.equal(g.columns['Sleep consistency %'], undefined);
  assert.equal(g.columns['Wake onset'], 'wake_time');
  const days = A.csvToDays(headers, r, g);
  const first = days['2025-03-02'];
  assert.equal(first.sleep_total, 420);
  assert.equal(first.sleep_deep, 90);
  assert.equal(first.bedtime, 23 * 60 + 5);
  assert.equal(first.wake_time, 6 * 60 + 55);
  assert.ok(Math.abs(first.skin_temp_dev) < 0.01, 'absolute skin temp converted to deviation');
});

test('Oura-style CSV with durations in seconds and contributor scores ignored', () => {
  const csv = [
    'date,Sleep Score,Total Sleep Score,Sleep Latency Score,Total Sleep Duration,Deep Sleep Duration,Sleep Latency,Average HRV,Lowest Resting Heart Rate,Temperature Deviation (°C),Readiness Score,Steps,Bedtime Start',
    '2025-01-01,80,77,90,27000,5400,900,45,52,0.12,81,8000,2024-12-31T23:10:00+01:00',
    '2025-01-02,75,70,85,25200,4800,720,41,54,-0.10,70,6500,2025-01-01T23:40:00+01:00',
  ].join('\n');
  const { headers, rows } = A.parseCSV(csv);
  const g = A.guessMapping(headers);
  assert.equal(g.vendor, 'oura');
  assert.equal(g.columns['Sleep Latency Score'], undefined);
  assert.equal(g.columns['Sleep Latency'], 'sleep_latency');
  const days = A.csvToDays(headers, rows, g);
  assert.equal(days['2025-01-01'].sleep_total, 450);
  assert.equal(days['2025-01-01'].sleep_deep, 90);
  assert.equal(days['2025-01-01'].sleep_latency, 15);
  assert.equal(days['2025-01-01'].sleep_score, 80);
  assert.equal(days['2025-01-01'].bedtime, 23 * 60 + 10);
});

test('Oura API v2 JSON', () => {
  const obj = {
    sleep: [{ day: '2025-02-01', type: 'long_sleep', total_sleep_duration: 27000, deep_sleep_duration: 4000, average_hrv: 50, lowest_heart_rate: 51, average_breath: 14.5, bedtime_start: '2025-01-31T23:00:00-05:00', bedtime_end: '2025-02-01T07:00:00-05:00', readiness: { score: 80, temperature_deviation: 0.1 } },
            { day: '2025-02-01', type: 'late_nap', total_sleep_duration: 1800 }],
    daily_sleep: [{ day: '2025-02-01', score: 82, contributors: { deep_sleep: 90 } }],
    daily_activity: [{ day: '2025-02-01', steps: 9000, active_calories: 400 }],
  };
  const d = A.parseOuraJSON(obj)['2025-02-01'];
  assert.equal(d.sleep_total, 450);
  assert.equal(d.hrv_rmssd, 50);
  assert.equal(d.readiness, 80);
  assert.equal(d.sleep_score, 82);
  assert.equal(d.steps, 9000);
  assert.equal(d.wake_time, 7 * 60);
});

test('Apple Health XML: steps de-duplicated, sleep stages, SpO2 fraction', () => {
  const xml = `<?xml version="1.0"?><HealthData>
  <Record type="HKQuantityTypeIdentifierStepCount" sourceName="Watch" unit="count" startDate="2025-04-01 09:00:00 -0700" endDate="2025-04-01 09:10:00 -0700" value="4000"/>
  <Record type="HKQuantityTypeIdentifierStepCount" sourceName="Watch" unit="count" startDate="2025-04-01 18:00:00 -0700" endDate="2025-04-01 18:10:00 -0700" value="3000"/>
  <Record type="HKQuantityTypeIdentifierStepCount" sourceName="iPhone" unit="count" startDate="2025-04-01 09:00:00 -0700" endDate="2025-04-01 09:10:00 -0700" value="5000"/>
  <Record type="HKQuantityTypeIdentifierOxygenSaturation" sourceName="Watch" unit="%" startDate="2025-04-01 03:00:00 -0700" endDate="2025-04-01 03:00:00 -0700" value="0.96"/>
  <Record type="HKQuantityTypeIdentifierHeartRateVariabilitySDNN" sourceName="Watch" unit="ms" startDate="2025-04-01 03:00:00 -0700" endDate="2025-04-01 03:00:00 -0700" value="40"/>
  <Record type="HKCategoryTypeIdentifierSleepAnalysis" sourceName="Watch" startDate="2025-03-31 23:30:00 -0700" endDate="2025-04-01 02:00:00 -0700" value="HKCategoryValueSleepAnalysisAsleepCore"/>
  <Record type="HKCategoryTypeIdentifierSleepAnalysis" sourceName="Watch" startDate="2025-04-01 02:00:00 -0700" endDate="2025-04-01 03:00:00 -0700" value="HKCategoryValueSleepAnalysisAsleepDeep"/>
  <Record type="HKCategoryTypeIdentifierSleepAnalysis" sourceName="Watch" startDate="2025-04-01 03:00:00 -0700" endDate="2025-04-01 03:20:00 -0700" value="HKCategoryValueSleepAnalysisAwake"/>
  <Record type="HKCategoryTypeIdentifierSleepAnalysis" sourceName="Watch" startDate="2025-04-01 03:20:00 -0700" endDate="2025-04-01 06:30:00 -0700" value="HKCategoryValueSleepAnalysisAsleepREM"/>
  </HealthData>`;
  // Feed in awkward chunks to exercise the streaming parser.
  const p = new A.AppleHealthParser();
  for (let i = 0; i < xml.length; i += 37) p.feed(xml.slice(i, i + 37));
  const d = p.finish()['2025-04-01'];
  assert.equal(d.steps, 7000);
  assert.equal(d.spo2, 96);
  assert.equal(d.hrv_sdnn, 40);
  assert.equal(d.sleep_total, 150 + 60 + 190);
  assert.equal(d.waso, 20);
  assert.equal(d.bedtime, 23 * 60 + 30);
  assert.equal(d.wake_time, 6 * 60 + 30);
});

test('Fitbit Takeout sleep JSON', () => {
  const d = A.parseFitbitJSON([{ dateOfSleep: '2025-05-02', mainSleep: true, minutesAsleep: 400, minutesAwake: 50, timeInBed: 460, efficiency: 88, startTime: '2025-05-01T23:00:00.000', endTime: '2025-05-02T06:40:00.000', levels: { summary: { deep: { minutes: 70 }, rem: { minutes: 90 }, light: { minutes: 240 } } } }], 'sleep-2025-05-01.json')['2025-05-02'];
  assert.equal(d.sleep_total, 400);
  assert.equal(d.sleep_deep, 70);
  assert.equal(d.bedtime, 23 * 60);
});

test('Open Wearable Record round trip and plausibility filter', () => {
  const owr = { schema: 'open-wearable-record/1', source: { vendor: 'polar', device: 'Polar Loop', name: 'My Polar' }, records: [
    { date: '2025-06-01', metric: 'rhr', value: 55 }, { date: '2025-06-01', metric: 'rhr_bogus', value: 1 }, { date: '2025-06-02', metric: 'rhr', value: 400 },
  ] };
  const r = A.parseOWR(owr);
  assert.deepEqual(r.days, { '2025-06-01': { rhr: 55 } });
  const out = A.toOWR({ sources: { x: { label: 'My Polar', vendor: 'polar', device: 'Polar Loop', days: r.days } } });
  assert.equal(A.parseOWR(out.sources[0]).days['2025-06-01'].rhr, 55);
});

test('engine: readout, weekly shift, agreement and experiments on sample data', () => {
  const data = makeSampleData('2025-10-31');
  const end = E.latestDate(data);
  assert.equal(end, '2025-10-31');
  const hrv = E.series(data, 'sample_ring', 'hrv_rmssd');
  const ws = E.weeklyShift(hrv, end);
  assert.equal(ws.dir, 'down', 'built-in stress period lowers HRV');
  assert.notEqual(ws.size, 'stable');
  const ro = E.readout(hrv, end);
  assert.ok(['usual', 'notable', 'unusual'].includes(ro.band));
  const ag = E.agreement(data, 'sample_ring', 'sample_band', 'rhr');
  assert.ok(ag.meanDiff < -2 && ag.meanDiff > -6, `ring reads lower than band: ${ag.meanDiff}`);
  const recs = E.recommendations(data, 'sample_ring', end);
  assert.ok(recs.some((r) => r.metric === 'hrv_rmssd'));
  assert.ok(recs.some((r) => r.metric === 'sleep_total'));
  const flags = E.safetyFlags(data, E.addDays(end, -19));
  assert.ok(flags.some((f) => f.level === 'heads-up'), 'illness pattern detected');
  const exp = E.evaluateExperiment(E.series(data, 'sample_ring', 'rhr'), { start: E.addDays(end, -13), baselineDays: 14, interventionDays: 14 });
  assert.equal(exp.status, 'done');
  const limited = E.limitDays(data, 30);
  assert.equal(Object.keys(limited.sources.sample_ring.days).length, 30);
  const lt = E.longTrend(E.series(data, 'sample_ring', 'rhr'), end, 120);
  assert.ok(lt.per30 < 0, 'resting HR trends down with fitness');
});

test('bedtime wraps around midnight correctly', () => {
  const days = {};
  ['2025-01-01', '2025-01-02', '2025-01-03', '2025-01-04', '2025-01-05', '2025-01-06', '2025-01-07'].forEach((d, i) => { days[d] = { bedtime: i % 2 ? 15 : 1425, wake_time: 420 }; });
  const reg = E.regularity({ sources: { s: { days } } }, 's', '2025-01-07');
  assert.ok(reg.bedSd < 20, `23:45 vs 00:15 is 30 min apart, sd=${reg.bedSd}`);
  assert.equal(formatValue('bedtime', 1425), '11:45 pm');
});

test('journal tags: effects found in sample data', async () => {
  const { makeSampleData } = await import('../../website/wearables/js/sample.js');
  const E = await import('../../website/wearables/js/engine.js');
  const s = makeSampleData('2026-12-01', 120);
  const fx = E.tagEffects({ sources: s.sources }, 'sample_ring', s.tags);
  const alc = fx.find((x) => x.tag === 'alcohol' && x.metric === 'hrv_rmssd');
  assert.ok(alc, 'alcohol vs HRV computed');
  assert.ok(alc.clear && alc.diff < 0 && alc.direction === 'unfavourable', JSON.stringify(alc));
  const rhr = fx.find((x) => x.tag === 'alcohol' && x.metric === 'rhr');
  assert.ok(rhr.diff > 0);
});
