// Canonical, vendor-agnostic metric definitions.
// Every importer converts vendor data into these ids and units, so the rest of
// the app never needs to know which device a number came from.
//
// better: "higher" | "lower" | "range" (a middle band is best) | null (no direction;
//         context only). Used to word trends, never to judge a single night.
// plausible: values outside this range are dropped as sensor artefacts.
// comparableAcrossVendors: false when vendors compute it differently enough that
//         numbers from two brands should not be put on the same line.

export const METRICS = {
  sleep_total:    { label: 'Total sleep',        unit: 'min', fmt: 'duration', better: 'range', plausible: [60, 960],  group: 'sleep', comparableAcrossVendors: true },
  time_in_bed:    { label: 'Time in bed',        unit: 'min', fmt: 'duration', better: null,    plausible: [60, 1080], group: 'sleep', comparableAcrossVendors: true },
  sleep_efficiency:{ label: 'Sleep efficiency',  unit: '%',   fmt: 'int',      better: 'higher',plausible: [30, 100],  group: 'sleep', comparableAcrossVendors: true },
  sleep_latency:  { label: 'Time to fall asleep',unit: 'min', fmt: 'int',      better: 'range', plausible: [0, 240],   group: 'sleep', comparableAcrossVendors: true },
  waso:           { label: 'Awake after sleep onset', unit: 'min', fmt: 'int', better: 'lower', plausible: [0, 480],   group: 'sleep', comparableAcrossVendors: true },
  sleep_deep:     { label: 'Deep sleep',         unit: 'min', fmt: 'duration', better: null,    plausible: [0, 300],   group: 'sleep', comparableAcrossVendors: false },
  sleep_rem:      { label: 'REM sleep',          unit: 'min', fmt: 'duration', better: null,    plausible: [0, 300],   group: 'sleep', comparableAcrossVendors: false },
  sleep_light:    { label: 'Light sleep',        unit: 'min', fmt: 'duration', better: null,    plausible: [0, 720],   group: 'sleep', comparableAcrossVendors: false },
  bedtime:        { label: 'Sleep onset (clock)',unit: 'clock', fmt: 'clock',  better: null,    plausible: [0, 1440],  group: 'sleep', comparableAcrossVendors: true },
  wake_time:      { label: 'Wake time (clock)',  unit: 'clock', fmt: 'clock',  better: null,    plausible: [0, 1440],  group: 'sleep', comparableAcrossVendors: true },
  sleep_score:    { label: 'Sleep score (vendor)', unit: 'score', fmt: 'int',  better: 'higher',plausible: [0, 100],   group: 'scores', comparableAcrossVendors: false },
  rhr:            { label: 'Resting heart rate', unit: 'bpm', fmt: 'int',      better: 'lower', plausible: [30, 120],  group: 'heart', comparableAcrossVendors: true },
  hrv_rmssd:      { label: 'HRV (RMSSD)',        unit: 'ms',  fmt: 'int',      better: 'higher',plausible: [5, 250],   group: 'heart', comparableAcrossVendors: false },
  hrv_sdnn:       { label: 'HRV (SDNN)',         unit: 'ms',  fmt: 'int',      better: 'higher',plausible: [5, 250],   group: 'heart', comparableAcrossVendors: false },
  resp_rate:      { label: 'Breathing rate (sleep)', unit: 'br/min', fmt: 'dec1', better: null, plausible: [6, 30],    group: 'heart', comparableAcrossVendors: true },
  spo2:           { label: 'Blood oxygen (SpO₂)', unit: '%',  fmt: 'dec1',     better: 'higher',plausible: [80, 100],  group: 'heart', comparableAcrossVendors: true },
  skin_temp_dev:  { label: 'Skin temperature deviation', unit: '°C', fmt: 'dec2', better: null, plausible: [-3, 3],     group: 'heart', comparableAcrossVendors: false },
  readiness:      { label: 'Readiness / recovery (vendor)', unit: 'score', fmt: 'int', better: 'higher', plausible: [0, 100], group: 'scores', comparableAcrossVendors: false },
  strain:         { label: 'Strain / load (vendor)', unit: 'vendor', fmt: 'dec1', better: null, plausible: [0, 1000], group: 'scores', comparableAcrossVendors: false },
  steps:          { label: 'Steps',              unit: 'steps', fmt: 'int',    better: 'higher',plausible: [0, 80000], group: 'activity', comparableAcrossVendors: true },
  active_energy:  { label: 'Active calories',    unit: 'kcal', fmt: 'int',     better: null,    plausible: [0, 6000],  group: 'activity', comparableAcrossVendors: false },
  vo2max:         { label: 'VO₂max estimate',    unit: 'ml/kg/min', fmt: 'dec1', better: 'higher', plausible: [10, 90], group: 'activity', comparableAcrossVendors: false },
  glucose_avg:    { label: 'Average glucose (CGM)', unit: 'mg/dL', fmt: 'int', better: 'range', plausible: [40, 400],  group: 'metabolic', comparableAcrossVendors: true },
};

export const GROUPS = {
  sleep: 'Sleep',
  heart: 'Heart, breathing & temperature',
  activity: 'Activity & fitness',
  scores: 'Vendor composite scores',
  metabolic: 'Metabolic',
};

export const SOURCES = {
  oura: 'Oura',
  whoop: 'WHOOP',
  ultrahuman: 'Ultrahuman',
  apple: 'Apple Health',
  garmin: 'Garmin',
  fitbit: 'Fitbit / Google',
  samsung: 'Samsung Health',
  polar: 'Polar',
  other: 'Other device',
  sample_ring: 'Sample ring',
  sample_band: 'Sample band',
};

export function formatValue(metric, v) {
  if (v == null || Number.isNaN(v)) return '—';
  const m = METRICS[metric];
  switch (m?.fmt) {
    case 'duration': {
      const h = Math.floor(v / 60), mm = Math.round(v % 60);
      return h ? `${h}h ${String(mm).padStart(2, '0')}m` : `${mm}m`;
    }
    case 'clock': {
      const t = ((Math.round(v) % 1440) + 1440) % 1440;
      const h = Math.floor(t / 60), mm = t % 60;
      const ap = h < 12 ? 'am' : 'pm';
      return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${ap}`;
    }
    case 'dec1': return v.toFixed(1);
    case 'dec2': return (v > 0 ? '+' : '') + v.toFixed(2);
    default: return Math.round(v).toLocaleString();
  }
}

export function unitLabel(metric) {
  const m = METRICS[metric];
  if (!m || ['clock', 'score', 'vendor'].includes(m.unit) || m.fmt === 'duration') return '';
  return m.unit;
}

// Clock metrics wrap at midnight. Bedtime 23:30 and 00:30 are one hour apart,
// not 23. We analyse bedtime as minutes after 12:00 noon so the night is continuous.
export function toAnalysisSpace(metric, v) {
  if (metric === 'bedtime') return (v - 720 + 1440) % 1440; // noon → 0
  return v;
}
export function fromAnalysisSpace(metric, v) {
  if (metric === 'bedtime') return (v + 720) % 1440;
  return v;
}
