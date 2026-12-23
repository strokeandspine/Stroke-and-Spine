// Readout: a vendor-agnostic guide to wearable data.
// Hash-routed single-page app. No build step, no tracking, no server.

import { METRICS, GROUPS, SOURCES, formatValue, unitLabel, fromAnalysisSpace } from './schema.js';
import { MARKERS, MARKER_BY_ID, MARKER_BY_METRIC, CATEGORIES, GLOSSARY, PRINCIPLES, VENDORS, RELIABILITY_LABELS, TAGS, TAG_BY_ID } from './knowledge.js';
import * as API from './api.js';
import * as E from './engine.js';
import * as A from './adapters.js';
import { makeSampleData } from './sample.js';
import { trendChart, sparkline, esc } from './charts.js';
import * as S from './store.js';

let state = S.load();
const $ = (sel, root = document) => root.querySelector(sel);
const main = () => $('#main');
const persist = () => { S.save(state); renderPlanPill(); };
const ent = () => S.entitlements(state);

function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.append(t); setTimeout(() => t.remove(), 3200);
}

// ── shared bits ──────────────────────────────────────────────────────
const relDots = (n, label) => `<span class="rel" title="${RELIABILITY_LABELS[n]} reliability"><span class="dots" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>${label ? `${label}: ` : ''}${RELIABILITY_LABELS[n]}</span>`;
const evChip = (e) => `<span class="chip ev-${e}">${{ strong: 'Strong evidence', moderate: 'Moderate evidence', emerging: 'Emerging evidence' }[e]}</span>`;
const fv = (metric, v) => `${formatValue(metric, v)}${unitLabel(metric) ? ` <small>${unitLabel(metric)}</small>` : ''}`;
// Differences and spreads (not positions): clock metrics become minutes.
function fDelta(metric, v) {
  const k = METRICS[metric]?.fmt, neg = v < 0 ? '−' : '', a = Math.abs(v);
  if (k === 'clock') return `${neg}${Math.round(a)} min`;
  if (k === 'duration') return neg + formatValue(metric, a);
  if (k === 'dec2') return neg + a.toFixed(2);
  return neg + formatValue(metric, a);
}
const sourceName = (id) => esc(state.data.sources[id]?.label || SOURCES[id] || id);
const lockChip = '<span class="chip lock">🔒 Premium</span>';
const upsell = (what) => `<div class="upsell"><div><strong>${what}</strong><br><span class="small muted">Included with Premium. Try it free for ${S.PRICING.trialDays} days.</span></div><a class="btn small" href="#/premium">See Premium</a></div>`;

function analysisData() {
  const e = ent();
  return e.historyDays ? E.limitDays(state.data, e.historyDays) : state.data;
}
function sourceIds() { return Object.keys(state.data.sources || {}); }
function activeSource() {
  const ids = sourceIds();
  if (!ids.includes(state.activeSource)) state.activeSource = ids[0] || null;
  return state.activeSource;
}

function bandChip(ro, metric) {
  if (!ro) return '';
  if (ro.band === 'learning') return '<span class="chip">◌ Learning your normal</span>';
  const dir = ro.z > 0 ? 'higher' : 'lower';
  if (ro.band === 'usual') return '<span class="chip good">● Within your usual range</span>';
  const j = E.judge(metric, ro.z > 0 ? 'up' : 'down');
  const cls = j === 'unfavourable' ? (ro.band === 'unusual' ? 'bad' : 'warn') : 'accent';
  return `<span class="chip ${cls}">${ro.z > 0 ? '▲' : '▼'} ${ro.band === 'unusual' ? 'Much ' + dir : dir[0].toUpperCase() + dir.slice(1)} than usual</span>`;
}
function shiftChip(ws, metric) {
  if (!ws) return '';
  if (ws.size === 'stable') return '<span class="chip">→ Week: stable</span>';
  const j = E.judge(metric, ws.dir);
  const cls = j === 'unfavourable' ? (ws.size === 'clear' ? 'bad' : 'warn') : j === 'favourable' ? 'good' : 'accent';
  return `<span class="chip ${cls}">${ws.dir === 'up' ? '↗' : '↘'} Week: ${ws.size === 'clear' ? 'clearly' : 'slightly'} ${ws.dir === 'up' ? 'higher' : 'lower'}</span>`;
}

function sourcePicker(current, onchange) {
  const ids = sourceIds();
  if (ids.length < 2) return `<span class="chip accent">${sourceName(current)}</span>`;
  return `<label class="sr-only" for="srcpick">Device</label><select id="srcpick" data-onchange="${onchange}">${ids.map((id) => `<option value="${esc(id)}" ${id === current ? 'selected' : ''}>${sourceName(id)}</option>`).join('')}</select>`;
}
function wireSourcePicker() {
  const sel = $('#srcpick');
  if (sel) sel.addEventListener('change', () => { state.activeSource = sel.value; persist(); route(); });
}

// ── TODAY ────────────────────────────────────────────────────────────
function viewToday() {
  const src = activeSource();
  if (!src) return viewWelcome();
  const data = analysisData();
  const date = Object.keys(data.sources[src].days).sort().pop();
  const flags = E.safetyFlags(data, date);
  const metrics = E.metricsInSource(data, src).filter((m) => m !== 'wake_time');
  const e = ent();
  const isSample = state.data.sources[src].sample;

  const groups = {};
  for (const m of metrics) (groups[METRICS[m].group] ||= []).push(m);

  const cards = (m) => {
    const ser = E.series(data, src, m);
    const ro = E.readout(ser, date);
    const ws = E.weeklyShift(ser, date);
    const mk = MARKER_BY_METRIC[m];
    const last = ro ? ro.value : ser.length ? ser[ser.length - 1].raw : null;
    const lastDate = ro ? '' : ser.length ? ` <span class="small muted">(${ser[ser.length - 1].date})</span>` : '';
    return `<a class="card mcard" href="#/metric/${m}">
      <div class="spread"><span class="eyebrow">${esc(METRICS[m].label)}</span></div>
      <div class="val">${last != null ? fv(m, last) : '—'}${lastDate}</div>
      <div class="meta">${bandChip(ro, m)}${shiftChip(ws, m)}</div>
      ${sparkline(ser, m)}
      <div class="spread small" style="margin-top:.4rem">${mk ? relDots(mk.reliability.trend, 'Trend') : ''}</div>
    </a>`;
  };

  main().innerHTML = `
    <div class="spread"><div><p class="eyebrow">Your readout</p><h1>${new Date(date + 'T12:00:00Z').toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' })}</h1></div>
      <div class="row">${sourcePicker(src)}</div></div>
    ${isSample ? '<p class="notice small">You are looking at <strong>sample data</strong> from a demo ring and band worn together. <a href="#/devices">Import your own</a> whenever you are ready.</p>' : ''}
    ${flags.map((f) => `<div class="notice ${f.level === 'see-doctor' ? 'bad' : 'warn'}" role="alert" style="margin-top:1rem"><strong>${f.level === 'see-doctor' ? 'Please check with a clinician' : f.level === 'check' ? 'Worth checking' : 'Heads-up'}</strong> · <span class="small">${esc(f.source)}</span><br>${esc(f.text)}</div>`).join('')}
    ${journalCard(date)}
    <details class="card" style="margin-top:1rem"><summary><strong>How to read these cards</strong></summary>
      <p class="small" style="margin-top:.6rem">The big number is <strong>last night or yesterday</strong>. The first chip compares it with <strong>your own</strong> previous 4 weeks: one value is a question, not an answer. The "Week" chip compares your 7-day average with your baseline, using the smallest change bigger than your normal day-to-day noise. That is the trend that matters. The dots show how far you can trust trends in this metric across devices.</p>
    </details>
    ${!e.premium ? `<p class="small muted" style="margin-top:.8rem">Free plan: analysing your most recent ${e.historyDays} days. <a href="#/premium">Premium</a> uses your full history.</p>` : ''}
    ${Object.keys(GROUPS).filter((g) => groups[g]).map((g) => [g, groups[g]]).map(([g, ms]) => `<h2>${GROUPS[g]}</h2><div class="grid">${ms.map(cards).join('')}</div>`).join('')}
    <h2>Your next step</h2>
    <div class="row"><a class="btn" href="#/plan">See your personal plan</a><a class="btn ghost" href="#/learn">How reliable is each number?</a></div>`;
  wireSourcePicker();
  wireJournal();
}

// ── JOURNAL ──────────────────────────────────────────────────────────
const localToday = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
function journalCard(latest) {
  const day = journalCard.day || (latest > localToday() ? latest : localToday());
  journalCard.day = day;
  const on = new Set(state.tags?.[day] || []);
  const count = Object.keys(state.tags || {}).length;
  const open = journalCard.open ?? window.innerWidth > 700;
  return `<details class="card" style="margin-top:1rem" id="journal" ${open ? 'open' : ''}>
    <summary><strong>Journal</strong> <span class="small muted">${on.size ? `${on.size} tagged: ${[...on].map((t) => esc(TAG_BY_ID[t]?.label || t)).join(', ')}` : 'What happened the day and evening before this morning?'}</span></summary>
    <div class="row" style="margin-top:.6rem"><label class="small" for="j-date">Morning of</label><input type="date" id="j-date" value="${day}" max="${localToday()}"></div>
    <div class="row" style="margin-top:.6rem;gap:.4rem">${TAGS.map((t) => `<button type="button" class="chip tag ${on.has(t.id) ? 'accent' : ''}" aria-pressed="${on.has(t.id)}" data-tag="${t.id}" title="${esc(t.hint)}">${on.has(t.id) ? '✓ ' : '+ '}${esc(t.label)}</button>`).join('')}</div>
    <p class="small muted" style="margin:.6rem 0 0">${count ? `${count} mornings logged. ` : ''}Tags power <a href="#/plan">"What affects you"</a>: after a few weeks Readout shows how each one moves your own numbers.</p></details>`;
}
function wireJournal() {
  const box = $('#journal');
  if (!box) return;
  box.addEventListener('toggle', () => { journalCard.open = box.open; });
  $('#j-date', box).addEventListener('change', (ev) => { journalCard.day = ev.target.value || localToday(); box.outerHTML = journalCard(journalCard.day); wireJournal(); });
  box.querySelectorAll('[data-tag]').forEach((b) => b.addEventListener('click', () => {
    const day = journalCard.day, cur = new Set(state.tags[day] || []);
    cur.has(b.dataset.tag) ? cur.delete(b.dataset.tag) : cur.add(b.dataset.tag);
    if (cur.size) state.tags[day] = [...cur]; else delete state.tags[day];
    state.sampleTags = false;
    persist();
    box.outerHTML = journalCard(day); wireJournal();
  }));
}

function viewWelcome() {
  main().innerHTML = `
    <section style="padding:1rem 0 2rem;max-width:48rem">
      <p class="eyebrow">Vendor-agnostic · Private by design</p>
      <h1>Make sense of your ring, band or watch.</h1>
      <p class="lead">Readout explains every number your wearable gives you, tells you how far each one can be trusted, separates real trends from day-to-day noise, and turns your own data into options you can act on. It works the same whether you wear Oura, WHOOP, Ultrahuman, Apple Watch, Garmin, Fitbit, Samsung or Polar.</p>
      <div class="row" style="margin-top:1.2rem">
        <button class="btn" id="try-sample">Try it with sample data</button>
        <a class="btn ghost" href="#/devices">Import my data</a>
        <a class="btn ghost" href="#/learn">Learn what the numbers mean</a>
      </div>
      <p class="small muted" style="margin-top:1rem">Your files are read in this browser and stored only on this device. Nothing is uploaded.</p>
    </section>
    <div class="grid">${PRINCIPLES.slice(0, 3).map((p) => `<div class="card"><h3>${p.title}</h3><p class="serif muted small">${p.body}</p></div>`).join('')}</div>`;
  $('#try-sample').addEventListener('click', loadSample);
}

function loadSample() {
  for (const id of sourceIds()) if (state.data.sources[id].sample) delete state.data.sources[id];
  const sample = makeSampleData();
  Object.assign(state.data.sources, sample.sources);
  if (!Object.keys(state.tags || {}).length || state.sampleTags) { state.tags = sample.tags; state.sampleTags = true; }
  state.activeSource = 'sample_ring';
  persist();
  location.hash = '#/today';
  route();
  toast('Sample data loaded: 120 nights from a ring and a band.');
}

// ── METRIC DETAIL ────────────────────────────────────────────────────
function viewMetric(metric, params) {
  const mk = MARKER_BY_METRIC[metric];
  const src = params.get('src') || activeSource();
  if (!src || !METRICS[metric]) return viewMarker(mk?.id);
  const e = ent();
  const range = e.premium ? +(params.get('range') || 90) : 30;
  const data = range ? E.limitDays(state.data, range) : state.data;
  const full = analysisData();
  const ser = E.series(data, src, metric);
  const fser = E.series(full, src, metric);
  const date = fser.length ? fser[fser.length - 1].date : null;
  const ro = date ? E.readout(fser, date) : null;
  const ws = date ? E.weeklyShift(fser, date) : null;
  const lt = e.longTrends && date ? E.longTrend(E.series(state.data, src, metric), date, 90) : null;
  const unit = unitLabel(metric);
  const f = (v) => formatValue(metric, fromAnalysisSpace(metric, v));
  const others = sourceIds().filter((id) => id !== src && E.series(state.data, id, metric).length >= 7);

  let roText = 'No reading for the latest day.';
  if (ro?.band === 'learning') roText = 'Readout needs at least 10 days in the previous 4 weeks to learn your normal range. Until then, compare with how you feel.';
  else if (ro) roText = `Your usual range (average ±1 standard deviation over the previous ${ro.baseline.n} days) is <strong>${f(ro.baseline.mean - ro.baseline.sd)}–${f(ro.baseline.mean + ro.baseline.sd)}</strong>${unit ? ' ' + unit : ''}. ${ro.band === 'usual' ? 'The latest value is inside it: nothing to act on.' : `The latest value is ${Math.abs(ro.z).toFixed(1)} standard deviations ${ro.z > 0 ? 'above' : 'below'} your average. ${ro.band === 'unusual' ? 'That is unusual for you. ' : 'Notable, but this happens on roughly 1 day in 3. '}Ask what happened yesterday before changing anything.`}`;

  let wsText = 'Needs at least 4 of the last 7 days plus a 4-week baseline.';
  if (ws) wsText = `Your 7-day average is <strong>${f(ws.recentMean)}</strong>${unit ? ' ' + unit : ''} against a baseline of ${f(ws.baselineMean)}. ${ws.size === 'stable' ? `The difference is smaller than your smallest worthwhile change (half your normal day-to-day spread, about ${fDelta(metric, 0.5 * ws.baselineSd)}), so treat it as <strong>no real change</strong>.` : `That is a <strong>${ws.size === 'clear' ? 'clear' : 'small but real'}</strong> shift ${ws.dir === 'up' ? 'upwards' : 'downwards'}${E.judge(metric, ws.dir) === 'favourable' ? ', in a good direction' : E.judge(metric, ws.dir) === 'unfavourable' ? ', in an unfavourable direction' : ''}. ${ws.size === 'clear' ? 'Look for a cause (training, alcohol, illness, stress, schedule).' : 'Keep an eye on it over the next week.'}`}`;
  if (metric === 'bedtime' && ws) wsText = `Your average sleep onset over the last 7 days is ${f(ws.recentMean)}, versus ${f(ws.baselineMean)} before. Regularity matters more than the exact time; see the regularity figure below.`;
  const reg = metric === 'bedtime' && date ? E.regularity(full, src, date) : null;

  main().innerHTML = `
    <p class="small"><a href="#/today">← Readout</a></p>
    <div class="spread"><div><p class="eyebrow">${esc(GROUPS[METRICS[metric].group])}</p><h1>${esc(METRICS[metric].label)}</h1></div><div class="row">${sourcePicker(src)}</div></div>
    ${mk ? `<div class="row" style="margin:.3rem 0 1rem">${relDots(mk.reliability.single, 'Single night')}${relDots(mk.reliability.trend, 'Trend')}</div>` : ''}
    <div class="two-col">
      <div class="card"><p class="eyebrow">Single value · ${date || ''}</p><div class="mcard"><div class="val">${ro ? fv(metric, ro.value) : '—'}</div><div class="meta">${bandChip(ro, metric)}</div></div><p class="small">${roText}</p>${mk ? `<p class="small muted serif">${esc(mk.single)}</p>` : ''}</div>
      <div class="card"><p class="eyebrow">Trend · last 7 days vs your baseline</p><div class="meta" style="margin:.2rem 0 .6rem">${shiftChip(ws, metric)}</div><p class="small">${wsText}</p>
        ${reg ? `<p class="small">Over the last 14 days your sleep onset varied by about <strong>±${Math.round(reg.bedSd ?? 0)} min</strong> and wake time by <strong>±${Math.round(reg.wakeSd ?? 0)} min</strong>: <strong>${reg.rating}</strong>. Under ±30–60 minutes is a good target.</p>` : ''}
        ${mk ? `<p class="small muted serif">${esc(mk.trend)}</p>` : ''}</div>
    </div>
    <div class="card" style="margin-top:1rem">
      <div class="spread"><h3>History</h3>${e.premium ? `<div class="row small">${[30, 90, 365, 0].map((r) => `<a href="#/metric/${metric}?src=${encodeURIComponent(src)}&range=${r}" ${r === range ? 'aria-current="page" style="font-weight:700"' : ''}>${r ? r + ' days' : 'All'}</a>`).join(' · ')}</div>` : `<span class="small muted">Last 30 days · ${lockChip}</span>`}</div>
      <div id="chart"></div>
    </div>
    <h2>Long-term trend</h2>
    ${e.longTrends ? (lt ? `<div class="card"><p>Over the last ${lt.days} days the underlying trend is <strong>${lt.size === 'flat' ? 'flat' : `${lt.per30 > 0 ? 'rising' : 'falling'} by about ${fDelta(metric, Math.abs(lt.per30))}${unit ? ' ' + unit : ''} a month`}</strong>${lt.size !== 'flat' ? ` (${lt.size === 'clear' ? 'larger than' : 'about half of'} your usual day-to-day spread${E.judge(metric, lt.per30 > 0 ? 'up' : 'down') === 'favourable' ? ', a favourable direction' : E.judge(metric, lt.per30 > 0 ? 'up' : 'down') === 'unfavourable' ? ', an unfavourable direction' : ''})` : ''}. Calculated with a robust slope (Theil–Sen) so a few odd nights do not drive it.</p></div>` : '<p class="muted">Needs at least 30 days of data.</p>') : upsell('Months-long trends with robust statistics')}
    <h2>Compare devices</h2>
    ${others.length ? (e.compare ? '<div id="compare" class="stack"></div>' : upsell('See how your devices agree on this measurement')) : `<p class="muted small">Only one device reports ${esc(METRICS[metric].label.toLowerCase())}. If you wear two, import both to see how much they agree.</p>`}
    ${mk ? markerBody(mk, true) : ''}`;
  wireSourcePicker();
  trendChart($('#chart'), { metric, ser });

  if (others.length && e.compare) {
    const box = $('#compare');
    for (const o of others) {
      const ag = E.agreement(state.data, src, o, metric);
      const wrap = document.createElement('div'); wrap.className = 'card';
      const comparable = METRICS[metric].comparableAcrossVendors;
      wrap.innerHTML = `<h3>${sourceName(src)} vs ${sourceName(o)}</h3>
        ${ag ? `<p class="small">On ${ag.n} nights recorded by both, ${sourceName(src)} read on average <strong>${fDelta(metric, Math.abs(ag.meanDiff))}${unit ? ' ' + unit : ''} ${ag.meanDiff < 0 ? 'lower' : 'higher'}</strong>. On any single night the difference ranged from about ${fDelta(metric, ag.loaLow)} to ${fDelta(metric, ag.loaHigh)} (95% limits of agreement). Their day-to-day movements correlate at r = ${ag.r.toFixed(2)}${ag.r > 0.7 ? ', so they track the same changes well' : ag.r > 0.4 ? ': they broadly agree on direction' : ': they often disagree about which nights were better'}.</p>
        <p class="small muted">${comparable ? 'A consistent offset is expected and harmless: brands measure at different moments (lowest vs average, whole night vs one sleep stage). What matters is whether each device tracks <em>your</em> changes.' : 'Brands compute this differently, so never mix the two on one line. Trust each device’s trend against its own baseline.'}</p>` : '<p class="small muted">Needs at least 7 overlapping nights.</p>'}
        <div class="cmp"></div>`;
      box.append(wrap);
      const name = (id) => state.data.sources[id]?.label || id;
      trendChart(wrap.querySelector('.cmp'), { metric, lines: [{ name: name(src), ser: E.series(data, src, metric) }, { name: name(o), ser: E.series(data, o, metric) }], height: 200 });
    }
  }
}

function markerBody(mk, withData = false) {
  const aka = VENDORS.filter(([v]) => mk.aka[v] && mk.aka[v] !== '—');
  return `
    <h2>What it is</h2>
    <div class="two-col">
      <div class="card"><p class="serif">${esc(mk.what)}</p><p class="small"><strong>How it is measured.</strong> ${esc(mk.how)}</p></div>
      <div class="card"><h3>How reliable is it?</h3><div class="row" style="margin-bottom:.5rem">${relDots(mk.reliability.single, 'Single night')}${relDots(mk.reliability.trend, 'Trend')}</div><p class="small">${esc(mk.reliability.why)}</p>
        <p class="small"><strong>Typical noise:</strong> ${esc(mk.noise)}<br><strong>Typical values:</strong> ${esc(mk.normal)}</p></div>
    </div>
    <div class="two-col" style="margin-top:1rem">
      ${withData ? '' : `<div class="card"><h3>A single value is useful for…</h3><p class="small">${esc(mk.single)}</p><h3>A trend is useful for…</h3><p class="small">${esc(mk.trend)}</p></div>`}
      <div class="card"><h3>What else moves this number</h3><ul class="small">${mk.confounders.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>
    </div>
    ${mk.levers.length ? `<h2>How to improve it</h2><div class="card">${mk.levers.map(leverHTML).join('')}</div>` : ''}
    ${mk.seeDoctor && mk.seeDoctor !== '—' ? `<div class="notice warn" style="margin-top:1rem"><strong>When to talk to a clinician.</strong> ${esc(mk.seeDoctor)}</div>` : ''}
    ${aka.length ? `<h2>What each brand calls it</h2><div class="card"><dl class="aka">${aka.map(([v, n]) => `<dt>${n}</dt><dd>${esc(mk.aka[v])}</dd>`).join('')}</dl><p class="small muted" style="margin-top:.6rem">Names and features change with app updates and models. Readout does not favour any brand.</p></div>` : ''}`;
}
const leverHTML = (l) => `<div class="lever"><div class="spread"><strong>${esc(l.title)}</strong><span class="row">${evChip(l.evidence)}<span class="chip">⏱ ${esc(l.timeframe)}</span></span></div><p class="small" style="margin:.3rem 0 0">${esc(l.detail)}</p></div>`;

// ── LEARN ────────────────────────────────────────────────────────────
function viewLearn(params) {
  const q = (params.get('q') || '').toLowerCase();
  const match = (m) => !q || [m.name, m.what, ...Object.values(m.aka)].join(' ').toLowerCase().includes(q);
  const sorted = [...MARKERS].sort((a, b) => b.reliability.trend - a.reliability.trend || b.reliability.single - a.reliability.single);
  main().innerHTML = `
    <p class="eyebrow">Learn</p><h1>Every number, explained</h1>
    <p class="lead">What each marker is, how the device gets it, how far you can trust it, and what a single value tells you compared with a trend. Always free.</p>
    <h2>Seven rules for reading any wearable</h2>
    <div class="grid">${PRINCIPLES.map((p, i) => `<div class="card"><p class="eyebrow">Rule ${i + 1}</p><h3>${p.title}</h3><p class="small serif muted">${p.body}</p></div>`).join('')}</div>
    <h2>Reliability at a glance</h2>
    <div class="card table-wrap"><table><thead><tr><th>Marker</th><th>Single night / day</th><th>Trend over weeks</th></tr></thead><tbody>
      ${sorted.map((m) => `<tr><td><a href="#/learn/${m.id}">${esc(m.name)}</a></td><td>${relDots(m.reliability.single)}</td><td>${relDots(m.reliability.trend)}</td></tr>`).join('')}
    </tbody></table><p class="small muted" style="margin-top:.6rem">Ratings summarise independent validation research against lab references (polysomnography, ECG, metabolic carts, blood tests). They are typical for current rings, bands and watches; individual models vary. Content is under clinical review.</p></div>
    <div class="spread" style="margin-top:1.5rem"><h2 style="margin:0">Marker library</h2><input type="search" id="q" placeholder="Search, e.g. HRV, Body Battery, Strain" value="${esc(q)}" aria-label="Search markers"></div>
    ${CATEGORIES.map((c) => {
      const items = MARKERS.filter((m) => m.category === c.id && match(m));
      return items.length ? `<h3 style="margin-top:1.4rem">${c.title}</h3><p class="small muted">${c.blurb}</p><div class="grid">${items.map((m) => `<a class="card lib-item" href="#/learn/${m.id}"><strong>${esc(m.name)}</strong><p class="small muted" style="margin:.3rem 0 .5rem">${esc(m.what.split('. ')[0])}.</p><div class="stack small">${relDots(m.reliability.single, 'Single')}<br>${relDots(m.reliability.trend, 'Trend')}</div></a>`).join('')}</div>` : '';
    }).join('')}
    <p style="margin-top:2rem"><a class="btn ghost" href="#/glossary">Open the glossary (${GLOSSARY.length} terms)</a></p>`;
  const input = $('#q');
  input.addEventListener('change', () => { location.hash = `#/learn?q=${encodeURIComponent(input.value)}`; });
}

function viewMarker(id) {
  const mk = MARKER_BY_ID[id];
  if (!mk) { location.hash = '#/learn'; return; }
  const hasData = mk.metric && sourceIds().some((s) => E.series(state.data, s, mk.metric).length);
  main().innerHTML = `<p class="small"><a href="#/learn">← Library</a></p><p class="eyebrow">${esc(CATEGORIES.find((c) => c.id === mk.category)?.title)}</p><h1>${esc(mk.name)}</h1>
    ${hasData ? `<p><a class="btn small" href="#/metric/${mk.metric}">See my data for this</a></p>` : ''}${markerBody(mk)}`;
}

function viewGlossary() {
  main().innerHTML = `<p class="small"><a href="#/learn">← Learn</a></p><h1>Glossary</h1><p class="lead">Plain-language definitions of the terms wearables and this app use.</p>
    <div class="card"><dl class="glossary">${GLOSSARY.map(([t, d]) => `<dt id="g-${t.replace(/\W+/g, '-').toLowerCase()}">${esc(t)}</dt><dd>${esc(d)}</dd>`).join('')}</dl></div>`;
}

// ── PLAN ─────────────────────────────────────────────────────────────
function viewPlan() {
  const src = activeSource();
  const e = ent();
  if (!src) {
    main().innerHTML = `<p class="eyebrow">Plan</p><h1>Your personal plan</h1><p class="lead">Import your data, or try the sample data, and Readout will pick the markers most worth working on and the options with the best evidence.</p><div class="row"><a class="btn" href="#/devices">Import data</a></div>
      <h2>Highest-impact habits for almost everyone</h2><div class="card">${[MARKER_BY_ID.sleep_timing.levers[0], MARKER_BY_ID.sleep_total.levers[3], MARKER_BY_ID.vo2max.levers[0], MARKER_BY_ID.steps.levers[1]].map(leverHTML).join('')}</div>`;
    return;
  }
  const data = analysisData();
  const date = Object.keys(data.sources[src].days).sort().pop();
  const recs = E.recommendations(data, src, date);
  const recHTML = (r, i) => {
    const mk = MARKER_BY_METRIC[r.metric];
    const locked = !e.allRecommendations && i > 0;
    const levers = [...(mk?.levers || [])].sort((a, b) => ['strong', 'moderate', 'emerging'].indexOf(a.evidence) - ['strong', 'moderate', 'emerging'].indexOf(b.evidence));
    return `<div class="card"><div class="spread"><h3>${i + 1}. ${esc(mk?.name || METRICS[r.metric].label)}</h3>${mk ? relDots(mk.reliability.trend, 'Trend reliability') : ''}</div>
      <p class="small"><strong>Why this was picked:</strong> ${esc(r.why)}</p>
      ${locked ? `<p class="small muted">${levers.length} evidence-graded options available. ${lockChip}</p>` : `${levers.map(leverHTML).join('')}
      <div class="row" style="margin-top:.8rem"><a class="btn small ghost" href="#/metric/${r.metric}">See the data</a>${e.experiments ? `<button class="btn small" data-exp="${r.metric}">Test an option for 2 weeks</button>` : `<a class="btn small ghost" href="#/premium">🔒 Test an option for 2 weeks</a>`}</div>`}
    </div>`;
  };

  const exps = (state.experiments || []).filter((x) => x.source === src);
  main().innerHTML = `
    <div class="spread"><div><p class="eyebrow">Plan</p><h1>Your personal plan</h1></div><div class="row">${sourcePicker(src)}</div></div>
    <p class="lead">Ranked from your own data. Options are sorted by strength of evidence. Change one thing at a time so you can see what works for you.</p>
    ${recs.length ? `<div class="stack">${recs.map(recHTML).join('')}</div>` : '<div class="notice">Nothing stands out: your sleep, timing and key heart markers are within healthy ranges and stable against your own baseline. Keep doing what you are doing.</div>'}
    ${!e.allRecommendations && recs.length > 1 ? `<div style="margin-top:1rem">${upsell(`Unlock all ${recs.length} recommendations with their options`)}</div>` : ''}
    <h2>What affects you</h2>
    ${insightsHTML(data, src, e)}
    <h2>Experiments</h2>
    <p class="small muted">An n-of-1 experiment compares two weeks before a change with two weeks after, against your normal day-to-day noise. It tells you whether the change made a difference <em>for you</em>.</p>
    ${e.experiments ? `<div class="stack">${exps.length ? exps.map(expHTML).join('') : '<p class="muted">No experiments yet. Start one from a recommendation above, or create your own.</p>'}</div>
      <p><button class="btn ghost" data-exp="">New experiment</button></p>` : upsell('Run 2-week experiments to see what really works for you')}
    <p class="small muted" style="margin-top:2rem">Readout is an educational tool, not a medical device. It does not diagnose or treat any condition. Talk to a clinician before changing medicines or starting a demanding exercise programme.</p>`;
  wireSourcePicker();
  main().querySelectorAll('[data-exp]').forEach((b) => b.addEventListener('click', () => newExperiment(b.dataset.exp, src)));
  main().querySelectorAll('[data-del-exp]').forEach((b) => b.addEventListener('click', () => {
    state.experiments = state.experiments.filter((x) => x.id !== b.dataset.delExp); persist(); route();
  }));
}

function expHTML(x) {
  const ser = E.series(state.data, x.source, x.metric);
  const r = E.evaluateExperiment(ser, x);
  const f = (v) => formatValue(x.metric, fromAnalysisSpace(x.metric, v));
  const unit = unitLabel(x.metric);
  let body;
  if (r.status === 'need-baseline') body = `<p class="small">Needs at least 5 days of data in the 2 weeks before ${x.start} (has ${r.bN}).</p>`;
  else if (r.status === 'running') body = `<p class="small">Running: ${r.iN} of ${x.interventionDays} days recorded. Baseline average ${f(r.baselineMean)}${unit ? ' ' + unit : ''}. Import new data as it comes in.</p>`;
  else {
    const j = E.judge(x.metric, r.delta > 0 ? 'up' : 'down');
    const verdict = { 'no-clear-change': 'No clear change: the difference is within your normal noise.', 'small-change': 'A small but real change.', 'clear-change': 'A clear change.' }[r.verdict];
    body = `<p class="small">Before: <strong>${f(r.baselineMean)}</strong> · During: <strong>${f(r.interventionMean)}</strong>${unit ? ' ' + unit : ''} (change ${r.delta > 0 ? '+' : ''}${fDelta(x.metric, r.delta)}; plausible range ${fDelta(x.metric, r.lo)} to ${fDelta(x.metric, r.hi)}).</p>
      <p><span class="chip ${r.verdict === 'no-clear-change' ? '' : j === 'favourable' ? 'good' : j === 'unfavourable' ? 'warn' : 'accent'}">${verdict}</span></p>
      <p class="small muted">Other things change too (season, workload, illness), so treat this as evidence for you, not proof.</p>`;
  }
  return `<div class="card"><div class="spread"><h3>${esc(x.title)}</h3><button class="btn small danger" data-del-exp="${esc(x.id)}">Remove</button></div>
    <p class="small muted">${esc(METRICS[x.metric].label)} · ${sourceName(x.source)} · starts ${x.start} · ${x.baselineDays} days before vs ${x.interventionDays} days during</p>${body}</div>`;
}

function newExperiment(metric, src) {
  const dlg = $('#dialog');
  const mk = MARKER_BY_METRIC[metric];
  const metrics = E.metricsInSource(state.data, src);
  const today = new Date().toISOString().slice(0, 10);
  dlg.innerHTML = `<form method="dialog" class="stack">
    <h2 style="margin-top:0">New experiment</h2>
    <div><label for="x-title">What will you change?</label><br>
      ${mk?.levers.length ? `<select id="x-lever" style="width:100%;margin:.3rem 0">${mk.levers.map((l) => `<option>${esc(l.title)}</option>`).join('')}<option value="">Something else…</option></select>` : ''}
      <input type="text" id="x-title" style="width:100%" placeholder="e.g. No alcohol on weeknights" value="${esc(mk?.levers[0]?.title || '')}"></div>
    <div class="row"><div><label for="x-metric">Measure with</label><br><select id="x-metric">${metrics.map((m) => `<option value="${m}" ${m === (metric || metrics[0]) ? 'selected' : ''}>${esc(METRICS[m].label)}</option>`).join('')}</select></div>
      <div><label for="x-start">Start date</label><br><input type="date" id="x-start" value="${today}"></div></div>
    <p class="small muted">Readout compares the 14 days before the start date with the 14 days from it. Keep everything else as steady as you can. You can pick a past date to test something you already changed.</p>
    <div class="row"><button class="btn" value="ok">Start</button><button class="btn ghost" value="cancel">Cancel</button></div></form>`;
  const lever = $('#x-lever', dlg);
  if (lever) lever.addEventListener('change', () => { $('#x-title', dlg).value = lever.value; if (!lever.value) $('#x-title', dlg).focus(); });
  dlg.onclose = () => {
    if (dlg.returnValue !== 'ok') return;
    const title = $('#x-title', dlg).value.trim() || 'My experiment';
    state.experiments = [...(state.experiments || []), { id: String(Date.now()), title, metric: $('#x-metric', dlg).value, source: src, start: $('#x-start', dlg).value || today, baselineDays: 14, interventionDays: 14 }];
    persist(); route(); toast('Experiment saved.');
  };
  dlg.showModal();
}

// ── DEVICES / IMPORT ─────────────────────────────────────────────────
const HOW_TO = [
  ['Oura', 'In the Oura web dashboard (sign in on ouraring.com), find the data export option and download CSV or JSON. Both work here.', 'CSV or JSON'],
  ['WHOOP', 'In the WHOOP app, open settings and look for Data Export. WHOOP emails a zip; import physiological_cycles.csv and sleeps.csv.', 'CSV'],
  ['Ultrahuman', 'Use any CSV export from the Ultrahuman app or web dashboard, or let it sync to Apple Health / Health Connect and export from there.', 'CSV or Apple Health'],
  ['Apple Watch / iPhone', 'Health app → your profile picture → Export All Health Data. Unzip it and import export.xml (large files are processed in this browser and may take a minute).', 'export.xml'],
  ['Garmin', 'Garmin Connect on the web: Reports or Health Stats → export CSV, or request your full account data from Garmin’s data management page.', 'CSV'],
  ['Fitbit / Google', 'Google Takeout → select Fitbit → unzip. Import sleep-*.json, resting_heart_rate-*.json and steps-*.json, or any daily CSV.', 'JSON or CSV'],
  ['Samsung Health', 'Samsung Health → Settings → download personal data. Import the daily summary CSVs.', 'CSV'],
  ['Polar', 'Polar Flow on the web → account settings → export your data. Import daily CSVs.', 'CSV'],
  ['Anything else', 'Any spreadsheet with one row per day works: Readout recognises common column names and lets you map the rest.', 'CSV'],
];
function insightsHTML(data, src, e) {
  const effects = E.tagEffects(data, src, state.tags);
  if (!Object.keys(state.tags || {}).length) return '<p class="muted small">Log what happened each day with the Journal on the <a href="#/today">Readout</a> page (alcohol, late meals, hard workouts, stress, pain flares…). After a few weeks Readout shows how each one moves <em>your</em> numbers.</p>';
  const clear = effects.filter((x) => x.clear);
  if (!clear.length) return `<p class="muted small">No clear patterns yet. Readout needs at least 3 tagged and 7 untagged mornings for a tag, and the difference has to be bigger than your normal day-to-day noise. ${effects.length ? `${effects.length} tag–measure pairs checked so far.` : ''}</p>`;
  const row = (x) => {
    const f = (v) => formatValue(x.metric, fromAnalysisSpace(x.metric, v));
    const unit = unitLabel(x.metric);
    const cls = x.direction === 'unfavourable' ? 'warn' : x.direction === 'favourable' ? 'good' : 'accent';
    return `<div class="lever"><div class="spread"><strong>${esc(TAG_BY_ID[x.tag]?.label || x.tag)} → ${esc(METRICS[x.metric].label)}</strong><span class="chip ${cls}">${x.diff > 0 ? '▲' : '▼'} ${fDelta(x.metric, Math.abs(x.diff))}${unit ? ' ' + unit : ''}${x.pct != null && Math.abs(x.pct) >= 1 && METRICS[x.metric].fmt !== 'dec2' ? ` (${x.pct > 0 ? '+' : ''}${Math.round(x.pct)}%)` : ''}</span></div>
      <p class="small" style="margin:.3rem 0 0">On mornings after <em>${esc((TAG_BY_ID[x.tag]?.label || x.tag).toLowerCase())}</em> your ${esc(METRICS[x.metric].label)} averaged <strong>${f(x.taggedMean)}</strong>${unit ? ' ' + unit : ''}, against ${f(x.untaggedMean)} on other mornings (${x.nTagged} vs ${x.nUntagged} mornings; plausible range of the difference ${fDelta(x.metric, x.lo)} to ${fDelta(x.metric, x.hi)}).</p></div>`;
  };
  const shown = e.allInsights ? clear.slice(0, 15) : clear.slice(0, 1);
  return `<div class="card">${shown.map(row).join('')}</div>
    <p class="small muted" style="margin-top:.5rem">These are associations in your own data, not proof: tagged days can differ in other ways too. To test one properly, run an experiment.</p>
    ${!e.allInsights && clear.length > 1 ? upsell(`See all ${clear.length} patterns Readout found in your data`) : ''}`;
}

const LIVE_CONNECTORS = [['oura', 'Oura'], ['whoop', 'WHOOP'], ['fitbit', 'Fitbit']];
const PLANNED_CONNECTORS = [
  ['Ultrahuman', 'Partner API (needs a partnership agreement)'], ['Garmin', 'Health API (approved business partners only)'], ['Polar', 'AccessLink API'],
  ['Apple Health', 'HealthKit: the Stroke & Spine iPhone app can send its data here'], ['Android (Samsung and others)', 'Health Connect (needs an Android app)'],
];

function syncSection(e) {
  const S_ = S.server;
  const cards = LIVE_CONNECTORS.map(([id, name]) => {
    const c = state.connections?.[id];
    const available = S_.connectors?.[id];
    let body;
    if (c) body = `<p class="small muted">Connected${c.lastSync ? ` · last synced ${new Date(c.lastSync).toLocaleString()}` : ''}${c.error ? `<br><span style="color:var(--bad)">${esc(c.error)}</span>` : ''}</p>
      <div class="row"><button class="btn small" data-sync="${id}">Sync now</button><button class="btn small danger" data-disconnect="${id}">Disconnect</button></div>`;
    else if (available) body = `<p class="small muted">Sign in with ${name} to pull your sleep, recovery and activity automatically.</p><button class="btn small" data-connect="${id}">Connect ${name}</button>`;
    else body = `<p class="small muted">${S_.reachable ? 'Not set up on this server yet.' : 'Available on the published website.'}</p>`;
    return `<div class="card"><div class="spread"><strong>${name}</strong>${c ? '<span class="chip good">● Connected</span>' : ''}</div>${body}</div>`;
  }).join('');
  const premiumNote = S_.syncRequiresPremium && !e.premium ? `<p class="small muted">Automatic sync is part of <a href="#/premium">Premium</a>. You can still import files for free.</p>` : '';
  return `<p class="small">Your sign-in is encrypted and kept only in this browser. Synced data passes through the server once, is converted to the open format and is never stored there.</p>
    ${premiumNote}<div class="grid">${cards}</div>
    <details class="card" style="margin-top:1rem"><summary><strong>Other platforms</strong></summary><div class="table-wrap"><table><tbody>${PLANNED_CONNECTORS.map(([p, c]) => `<tr><td>${p}</td><td class="small">${c}</td></tr>`).join('')}</tbody></table></div>
      <p class="small muted">Until these are connected, use file import above. It gives exactly the same analysis.</p></details>`;
}

async function syncNow(id, { quiet = false } = {}) {
  const c = state.connections?.[id];
  if (!c) return;
  const e = ent();
  try {
    const existing = state.data.sources[id];
    const last = existing ? Object.keys(existing.days).sort().pop() : null;
    const start = last ? E.addDays(last, -3) : undefined;
    if (!quiet) toast(`Syncing ${id}…`);
    const res = await API.syncVendor(id, c.token, start, state.plan.token);
    state.connections[id] = { token: res.token, lastSync: Date.now(), error: null };
    persist();
    if (Object.keys(res.days || {}).length) await addSource(id, res.source?.name || id, res.days, '', { quiet });
    else if (!quiet) toast('Up to date: no new data.');
  } catch (err) {
    state.connections[id] = { ...c, error: err.message };
    persist();
    if (!quiet) toast(err.message);
    if (err.status === 402 && !quiet) location.hash = '#/premium';
  }
  if (/^#\/devices/.test(location.hash)) route();
}

// Called on load: finish an OAuth redirect, then auto-sync stale connections.
async function handleSyncRedirect(params) {
  if (params.get('connected') && params.get('t')) {
    const id = params.get('connected');
    state.connections = { ...(state.connections || {}), [id]: { token: params.get('t'), lastSync: null, error: null } };
    persist();
    history.replaceState(null, '', location.pathname + '#/devices');
    toast(`${id} connected.`);
    await syncNow(id);
    return true;
  }
  if (params.get('sync_error')) { toast(params.get('sync_error')); history.replaceState(null, '', location.pathname + '#/devices'); }
  return false;
}

function viewDevices() {
  const e = ent();
  const ids = sourceIds();
  main().innerHTML = `
    <p class="eyebrow">Devices & data</p><h1>Bring data from any wearable</h1>
    <p class="lead">Readout converts every brand into one common format, so the same explanations and statistics apply whatever you wear. Files are processed in your browser and stored only on this device.</p>
    <div class="drop" id="drop"><p><strong>Drop export files here</strong></p><p class="small muted">CSV, JSON or Apple Health export.xml · several files at once is fine</p>
      <label class="btn" for="file">Choose files</label><input type="file" id="file" multiple accept=".csv,.json,.xml,.txt,text/csv,application/json,text/xml" class="sr-only">
      <p class="small" style="margin-top:.8rem"><button class="btn ghost small" id="sample">Load sample data instead</button></p></div>
    <h2>Your sources</h2>
    ${ids.length ? `<div class="grid wide">${ids.map((id) => {
      const s = state.data.sources[id]; const ds = Object.keys(s.days).sort();
      return `<div class="card"><div class="spread"><strong>${esc(s.label)}</strong><span class="chip">${esc(SOURCES[s.vendor] || s.vendor)}</span></div>
        <p class="small muted">${ds.length} days · ${ds[0] || ''} to ${ds[ds.length - 1] || ''}<br>${E.metricsInSource(state.data, id).map((m) => esc(METRICS[m].label)).join(', ')}</p>
        <button class="btn small danger" data-remove="${esc(id)}">Remove</button></div>`;
    }).join('')}</div>` : '<p class="muted">No data yet.</p>'}
    ${!e.premium ? `<p class="small muted" style="margin-top:.6rem">Free plan: one device at a time. <a href="#/premium">Premium</a> combines several devices and compares them.</p>` : ''}
    <h2>How to export from your device</h2>
    <div class="card table-wrap"><table><thead><tr><th>Device</th><th>How</th><th>Format</th></tr></thead><tbody>${HOW_TO.map(([d, h, f]) => `<tr><td><strong>${d}</strong></td><td class="small">${h}</td><td class="small">${f}</td></tr>`).join('')}</tbody></table>
      <p class="small muted" style="margin-top:.5rem">Menu names change between app versions. Look for "export" or "download your data".</p></div>
    <h2>Direct sync</h2>
    ${syncSection(e)}
    <h2>For developers: the open interface</h2>
    <div class="card small">
      <p>Readout accepts the <strong>Open Wearable Record</strong> format (<code>open-wearable-record/1</code>), a minimal vendor-neutral JSON format: one record per day per metric, in fixed units. <a href="schema/open-wearable-record.schema.json">JSON Schema</a> · <a href="schema/example.owr.json">example file</a>.</p>
<pre>{ "schema": "open-wearable-record/1",
  "source": { "vendor": "garmin", "device": "Forerunner 265", "name": "My Garmin" },
  "records": [ { "date": "2026-11-29", "metric": "hrv_rmssd", "value": 48 },
               { "date": "2026-11-29", "metric": "sleep_total", "value": 431 } ] }</pre>
      <p>Send it three ways: import a <code>.json</code> file here; call <code>window.Readout.ingest(record)</code>; or from another window or app, <code>postMessage(record, "${esc(location.origin)}")</code>. Readout asks the person to approve every incoming message.</p>
      <p>Metric ids and units: ${Object.entries(METRICS).map(([k, m]) => `<code>${k}</code> (${m.unit})`).join(', ')}.</p>
    </div>
    <h2>Your data, your control</h2>
    <div class="row"><button class="btn ghost" id="export-json">Download all data (JSON)</button><button class="btn ghost" id="export-csv">Download all data (CSV)</button><button class="btn danger" id="wipe">Delete everything</button></div>
    <p class="small muted" style="margin-top:.5rem">Export is always free.</p>`;

  const drop = $('#drop');
  ['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (ev) => { ev.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, () => drop.classList.remove('over')));
  drop.addEventListener('drop', (ev) => { ev.preventDefault(); handleFiles([...ev.dataTransfer.files]); });
  $('#file').addEventListener('change', (ev) => handleFiles([...ev.target.files]));
  $('#sample').addEventListener('click', loadSample);
  main().querySelectorAll('[data-connect]').forEach((b) => b.addEventListener('click', () => {
    if (S.server.syncRequiresPremium && !ent().premium) { location.hash = '#/premium'; return; }
    API.connect(b.dataset.connect);
  }));
  main().querySelectorAll('[data-sync]').forEach((b) => b.addEventListener('click', () => syncNow(b.dataset.sync)));
  main().querySelectorAll('[data-disconnect]').forEach((b) => b.addEventListener('click', () => {
    if (!confirm('Disconnect? Data already synced stays on this device until you remove the source.')) return;
    delete state.connections[b.dataset.disconnect]; persist(); route();
  }));
  main().querySelectorAll('[data-remove]').forEach((b) => b.addEventListener('click', () => {
    if (!confirm('Remove this source and its data from this device?')) return;
    delete state.data.sources[b.dataset.remove]; persist(); route();
  }));
  $('#export-json').addEventListener('click', () => download('readout-data.json', JSON.stringify(A.toOWR(state.data), null, 1), 'application/json'));
  $('#export-csv').addEventListener('click', () => {
    const lines = ['source,date,metric,value,unit'];
    for (const [id, s] of Object.entries(state.data.sources)) for (const [d, rec] of Object.entries(s.days).sort()) for (const [m, v] of Object.entries(rec)) lines.push([`"${String(s.label).replace(/"/g, '""')}"`, d, m, v, METRICS[m]?.unit || ''].join(','));
    download('readout-data.csv', lines.join('\n'), 'text/csv');
  });
  $('#wipe').addEventListener('click', () => {
    if (!confirm('Delete all imported data, experiments and settings from this device? This cannot be undone.')) return;
    const plan = state.plan; S.clearAll(); state = S.load(); state.plan = plan; persist(); location.hash = '#/today'; route(); toast('All data deleted.');
  });
}

function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function readFile(file) {
  if (/\.xml$/i.test(file.name) && file.size > 20e6 && file.stream) {
    // Apple Health exports can be hundreds of MB: stream them.
    const p = new A.AppleHealthParser();
    const reader = file.stream().pipeThrough(new TextDecoderStream()).getReader();
    let read = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      p.feed(value); read += value.length;
      const pct = Math.min(99, Math.round((read / file.size) * 100));
      const s = $('#progress'); if (s) s.textContent = `Reading ${file.name}: ${pct}%`;
    }
    return { type: 'ready', vendor: 'apple', label: 'Apple Health', days: p.finish() };
  }
  return A.sniffText(file.name, await file.text());
}

async function handleFiles(files) {
  const drop = $('#drop');
  if (drop) drop.insertAdjacentHTML('beforeend', '<p class="small" id="progress" role="status">Reading…</p>');
  for (const file of files) {
    try {
      const res = await readFile(file);
      if (res.type === 'csv') await mapCSV(file.name, res);
      else if (res.type === 'bundle') for (const it of res.items) await addSource(it.vendor, it.label, it.days, it.device);
      else await addSource(res.vendor, res.label, res.days, res.device);
    } catch (err) {
      console.error(err);
      toast(`Could not read ${file.name}: ${err.message}`);
    }
  }
  $('#progress')?.remove();
}

function mapCSV(filename, { headers, rows, guess }) {
  return new Promise((resolve) => {
    const dlg = $('#dialog');
    const sample = (i) => rows.find((r) => (r[i] || '').trim())?.[i] ?? '';
    const opts = (sel) => `<option value="">Ignore</option>${Object.entries(METRICS).map(([k, m]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}`;
    dlg.innerHTML = `<form method="dialog" class="stack">
      <h2 style="margin-top:0">Check the columns in ${esc(filename)}</h2>
      <p class="small muted">${rows.length} rows. Readout recognised the columns it could; correct anything that looks wrong. Units (seconds, minutes, hours, °F, fractions) are converted automatically.</p>
      <div class="row">
        <div><label for="m-vendor">Device brand</label><br><select id="m-vendor">${Object.entries(SOURCES).filter(([k]) => !k.startsWith('sample')).map(([k, v]) => `<option value="${k}" ${k === guess.vendor ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
        <div><label for="m-label">Name</label><br><input type="text" id="m-label" value="${esc(SOURCES[guess.vendor] && guess.vendor !== 'other' ? SOURCES[guess.vendor] : filename.replace(/\.\w+$/, ''))}"></div>
        <div><label for="m-date">Date column</label><br><select id="m-date">${headers.map((h) => `<option ${h === guess.dateCol ? 'selected' : ''}>${esc(h)}</option>`).join('')}</select></div>
      </div>
      <div class="table-wrap map-table" style="max-height:50vh;overflow:auto"><table><thead><tr><th>Column</th><th>Example</th><th>Use as</th></tr></thead><tbody>
        ${headers.map((h, i) => `<tr><td>${esc(h)}</td><td class="small muted">${esc(String(sample(i)).slice(0, 28))}</td><td><select data-col="${i}" aria-label="Use ${esc(h)} as">${opts(guess.columns[h])}</select></td></tr>`).join('')}
      </tbody></table></div>
      <div class="row"><button class="btn" value="ok">Import</button><button class="btn ghost" value="cancel">Cancel</button></div></form>`;
    dlg.onclose = async () => {
      if (dlg.returnValue !== 'ok') return resolve();
      const columns = {};
      dlg.querySelectorAll('[data-col]').forEach((s) => { if (s.value) columns[headers[+s.dataset.col]] = s.value; });
      try {
        const days = A.csvToDays(headers, rows, { dateCol: $('#m-date', dlg).value, columns });
        await addSource($('#m-vendor', dlg).value, $('#m-label', dlg).value.trim() || filename, days);
      } catch (err) { toast(err.message); }
      resolve();
    };
    dlg.showModal();
  });
}

async function addSource(vendor, label, days, device = '', { quiet = false } = {}) {
  const n = Object.keys(days).length;
  if (!n) { toast(`No usable daily values found in ${label}.`); return; }
  // Real data replaces the demo.
  for (const id of sourceIds()) if (state.data.sources[id].sample) delete state.data.sources[id];
  if (state.sampleTags) { state.tags = {}; state.sampleTags = false; }
  const id = (vendor || 'other').replace(/[^a-z0-9_]/gi, '').toLowerCase() || 'other';
  const existing = state.data.sources[id];
  const realCount = sourceIds().length;
  if (!existing && realCount >= ent().maxSources) {
    const replace = confirm(`The free plan keeps one device at a time. Replace "${state.data.sources[sourceIds()[0]].label}" with "${label}"?\n\nChoose Cancel to keep your current device (Premium combines several devices).`);
    if (!replace) { location.hash = '#/premium'; return; }
    for (const k of sourceIds()) delete state.data.sources[k];
  }
  const merged = { ...(existing?.days || {}) };
  for (const [d, rec] of Object.entries(days)) merged[d] = { ...(merged[d] || {}), ...rec };
  state.data.sources[id] = { label: existing?.label || label, vendor, device, importedAt: new Date().toISOString(), days: merged };
  state.activeSource = id;
  persist();
  route();
  if (!quiet) toast(`Imported ${n} days from ${label}.`);
}

// ── PREMIUM ──────────────────────────────────────────────────────────
function viewPremium() {
  const e = ent();
  const F = S.TIERS.free;
  const rows = [
    ['Explanations, reliability ratings and glossary for every marker', true, true],
    ['Import from any brand (CSV, JSON, Apple Health, open format)', true, true],
    ['Daily readout against your own baseline', true, true],
    ['Weekly trend vs noise for every metric', true, true],
    ['Safety prompts (when to talk to a clinician)', true, true],
    ['Export and delete your data', true, true],
    [`History analysed`, `Last ${F.historyDays} days`, 'All of it'],
    ['Devices at once', '1', 'Unlimited'],
    ['Personal plan', 'Top priority', 'Every priority, every option'],
    ['Long-term trends (robust statistics)', false, true],
    ['Cross-device agreement (ring vs band vs watch)', false, true],
    ['2-week n-of-1 experiments', false, true],
    ['Clinician report (print or PDF)', false, true],
    ['Journal: tag alcohol, late meals, stress, pain flares…', true, true],
    ['"What affects you": how each tag moves your numbers', 'Top pattern', 'Every pattern'],
    ['Automatic sync with Oura, WHOOP and Fitbit', false, true],
  ];
  const cell = (v) => (v === true ? '✓' : v === false ? '–' : esc(v));
  main().innerHTML = `
    <p class="eyebrow">Plans</p><h1>Learn for free. Go deeper with Premium.</h1>
    <p class="lead">Understanding your data should never be paywalled, so every explanation, reliability rating and safety check is free. Premium is for people who want the full picture over months and across devices.</p>
    ${e.premium ? `<div class="notice">${e.trialActive && e.trialEnds ? `Your Premium trial is active until ${new Date(e.trialEnds).toLocaleDateString()}.` : 'Premium is active.'} ${e.paid ? '<button class="btn small ghost" id="manage">Manage subscription</button>' : '<button class="btn small ghost" id="cancel">Return to Free</button>'}</div>` : ''}
    <div class="grid" style="margin-top:1rem">
      <div class="card plan"><h3>Free</h3><div class="price">$0</div><p class="small muted">Forever</p>
        <ul class="ticks small"><li>Every explanation and reliability rating</li><li>Any brand, one device at a time</li><li>Last ${F.historyDays} days analysed</li><li>Your top recommendation</li></ul></div>
      <div class="card plan highlight"><h3>Premium</h3><div class="price">${S.PRICING.annual.price}<small> / year</small></div><p class="small muted">${S.PRICING.annual.note}, or ${S.PRICING.monthly.price} a month · ${S.PRICING.trialDays}-day free trial</p>
        <ul class="ticks small"><li>Full history and long-term trends</li><li>All your devices, compared</li><li>Full personal plan and experiments</li><li>Clinician report</li></ul>
        ${e.premium ? '<p class="chip good">✓ Active</p>' : S.server.payments
          ? `<div class="row">${S.server.prices?.annual !== false ? `<button class="btn" data-buy="annual">Start free trial · yearly</button>` : ''}${S.server.prices?.monthly !== false ? `<button class="btn ghost" data-buy="monthly">Monthly</button>` : ''}</div><p class="small muted" style="margin-top:.5rem">${S.server.trialDays || S.PRICING.trialDays} days free, then billed by Stripe. Cancel any time before the trial ends and you pay nothing.</p>`
          : `<div class="row"><button class="btn" id="trial">Start ${S.PRICING.trialDays}-day free trial</button></div>`}</div>
    </div>
    <h2>Compare plans</h2>
    <div class="card table-wrap"><table><thead><tr><th>Feature</th><th>Free</th><th>Premium</th></tr></thead><tbody>${rows.map(([f, a, b]) => `<tr><td>${f}</td><td>${cell(a)}</td><td>${cell(b)}</td></tr>`).join('')}</tbody></table></div>
    <p class="small muted" style="margin-top:1rem">${S.server.payments ? 'Payments are handled by Stripe; Readout never sees your card details. Your subscription works on any browser where you restore it from the Stripe receipt link or this device.' : 'Preview build: payments are not connected here, so the trial unlocks Premium on this device only.'} No health data is ever used for advertising or sold.</p>`;
  $('#trial')?.addEventListener('click', () => { state.plan = { tier: 'free', trialEnds: Date.now() + S.PRICING.trialDays * 86400000 }; persist(); route(); toast('Premium trial started.'); });
  $('#cancel')?.addEventListener('click', () => { state.plan = { tier: 'free', trialEnds: null }; persist(); route(); });
  $('#manage')?.addEventListener('click', () => API.openPortal(state.plan.token).catch((err) => toast(err.message)));
  main().querySelectorAll('[data-buy]').forEach((b) => b.addEventListener('click', async () => {
    b.disabled = true;
    try { await API.startCheckout(b.dataset.buy); } catch (err) { toast(err.message); b.disabled = false; }
  }));
}

// ── REPORT (Premium) ─────────────────────────────────────────────────
function viewReport() {
  const e = ent();
  const src = activeSource();
  if (!e.report) { main().innerHTML = `<h1>Clinician report</h1><p class="lead">A one-page summary of your last 30 days versus the 30 before, with reliability notes your clinician can trust.</p>${upsell('Create a clinician report')}`; return; }
  if (!src) { main().innerHTML = '<h1>Clinician report</h1><p>Import data first.</p>'; return; }
  const end = Object.keys(state.data.sources[src].days).sort().pop();
  const rows = E.metricsInSource(state.data, src).map((m) => {
    const ser = E.series(state.data, src, m);
    const win = (a, b) => ser.filter((p) => p.date > E.addDays(end, -a) && p.date <= E.addDays(end, -b)).map((p) => p.v);
    const cur = win(30, 0), prev = win(60, 30);
    const mk = MARKER_BY_METRIC[m];
    const f = (v) => (Number.isNaN(v) ? '—' : formatValue(m, fromAnalysisSpace(m, v)));
    return `<tr><td>${esc(METRICS[m].label)}</td><td>${f(E.mean(cur))}</td><td>${cur.length > 1 ? '±' + fDelta(m, E.sd(cur)) : '—'}</td><td>${prev.length >= 10 ? f(E.mean(prev)) : '—'}</td><td>${cur.length}</td><td>${mk ? RELIABILITY_LABELS[mk.reliability.trend] : ''}</td></tr>`;
  }).join('');
  const flags = E.safetyFlags(state.data, end);
  const reg = E.regularity(state.data, src, end, 30);
  main().innerHTML = `
    <div class="spread"><div><p class="eyebrow">Clinician report</p><h1>Wearable summary to ${end}</h1></div><div class="row">${sourcePicker(src)}<button class="btn" onclick="window.print()">Print / save PDF</button></div></div>
    <p class="small">Source: ${sourceName(src)} (${esc(state.data.sources[src].device || SOURCES[state.data.sources[src].vendor] || '')}). Consumer wearable data, not a medical device. Generated by Readout.</p>
    <div class="card table-wrap"><table><thead><tr><th>Measure</th><th>Last 30 days, mean</th><th>Day-to-day SD</th><th>Previous 30 days</th><th>Days</th><th>Trend reliability</th></tr></thead><tbody>${rows}</tbody></table></div>
    ${reg ? `<p class="small" style="margin-top:1rem">Sleep timing variability (30 days): onset ±${Math.round(reg.bedSd ?? 0)} min, wake ±${Math.round(reg.wakeSd ?? 0)} min (${reg.rating}).</p>` : ''}
    ${flags.length ? `<h3>Flags</h3><ul class="small">${flags.map((f) => `<li>${esc(f.text)}</li>`).join('')}</ul>` : ''}
    <p class="small muted">Reliability notes: overnight heart rate and breathing rate, total sleep and sleep timing are the most dependable consumer measures. Sleep stage minutes, calorie estimates and cuffless blood pressure are not suitable for clinical decisions. HRV is individual; compare against the patient’s own baseline only.</p>`;
  wireSourcePicker();
}

// ── router ───────────────────────────────────────────────────────────
const NAV = [['today', 'Readout'], ['learn', 'Learn'], ['plan', 'Plan'], ['devices', 'Devices'], ['report', 'Report'], ['premium', 'Premium']];

function renderPlanPill() {
  const e = ent(), pill = $('#plan-pill');
  if (!pill) return;
  pill.textContent = e.premium ? (e.trialActive ? 'Premium trial' : 'Premium') : 'Free';
  pill.className = 'plan-pill' + (e.premium ? ' premium' : '');
}

function route() {
  const [path, qs] = (location.hash.slice(2) || 'today').split('?');
  const params = new URLSearchParams(qs || '');
  const [page, arg] = path.split('/');
  document.querySelectorAll('nav.tabs a').forEach((a) => a.toggleAttribute('aria-current', a.dataset.page === page || (page === 'metric' && a.dataset.page === 'today') || (page === 'glossary' && a.dataset.page === 'learn')));
  document.querySelectorAll('nav.tabs a[aria-current]').forEach((a) => a.setAttribute('aria-current', 'page'));
  try {
    if (page === 'learn' && arg) viewMarker(arg);
    else if (page === 'learn') viewLearn(params);
    else if (page === 'glossary') viewGlossary();
    else if (page === 'metric') viewMetric(arg, params);
    else if (page === 'plan') viewPlan();
    else if (page === 'devices') viewDevices();
    else if (page === 'premium') viewPremium();
    else if (page === 'report') viewReport();
    else viewToday();
  } catch (err) {
    console.error(err);
    main().innerHTML = `<div class="notice bad">Something went wrong showing this page. <a href="#/devices">Check your data</a>.</div>`;
  }
  if (!route.first) window.scrollTo(0, 0);
  route.first = false;
}

// ── public interface for other apps ──────────────────────────────────
async function ingest(payload, origin = 'This page') {
  const items = Array.isArray(payload?.sources) ? payload.sources.map(A.parseOWR) : [A.parseOWR(payload)];
  for (const it of items) {
    const n = Object.keys(it.days).length;
    if (!confirm(`${origin} wants to add ${n} days of data from "${it.label}". Allow?`)) continue;
    await addSource(it.vendor, it.label, it.days, it.device);
  }
}
window.Readout = { ingest: (p) => ingest(p), export: () => A.toOWR(state.data), schema: A.OWR_SCHEMA_ID, metrics: METRICS };
window.addEventListener('message', (ev) => {
  if (ev.data && typeof ev.data === 'object' && ev.data.schema === A.OWR_SCHEMA_ID) ingest(ev.data, ev.origin || 'Another app').catch((e) => toast(e.message));
});

function applyEntitlement(r) {
  if (r.premium) state.plan = { tier: 'premium', token: r.token, exp: r.exp, status: r.status, trialEnd: r.trialEnd, planName: r.plan, checkedAt: Date.now() };
  else state.plan = { tier: 'free', trialEnds: null };
  persist();
}

async function startup() {
  await API.loadStatus();
  const [path, qs] = (location.hash.slice(2) || '').split('?');
  const params = new URLSearchParams(qs || '');
  if (path === 'premium' && params.get('session_id') && S.server.payments) {
    try { applyEntitlement(await API.redeemSession(params.get('session_id'))); toast('Welcome to Premium.'); }
    catch (err) { toast(err.message); }
    history.replaceState(null, '', location.pathname + '#/premium');
  } else if (state.plan.token && S.server.payments && Date.now() - (state.plan.checkedAt || 0) > 12 * 3600e3) {
    // Re-check the subscription twice a day (renewals, cancellations).
    try { applyEntitlement(await API.refreshEntitlement(state.plan.token)); } catch (err) { if (err.status === 401) applyEntitlement({ premium: false }); }
  }
  renderPlanPill();
  if (path === 'devices' && await handleSyncRedirect(params)) return;
  route();
  // Auto-sync connections older than 6 hours (Premium).
  if (ent().autoSync) for (const [id, c] of Object.entries(state.connections || {})) if (S.server.connectors?.[id] && Date.now() - (c.lastSync || 0) > 6 * 3600e3) await syncNow(id, { quiet: true });
}

document.addEventListener('DOMContentLoaded', () => {
  $('nav.tabs').innerHTML = NAV.map(([p, l]) => `<a href="#/${p}" data-page="${p}">${l}</a>`).join('');
  route.first = true;
  renderPlanPill();
  route();
  startup().catch((err) => console.error(err));
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
});
window.addEventListener('hashchange', route);
let resizeT;
window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => { if (/^#\/metric/.test(location.hash)) route(); }, 250); });
