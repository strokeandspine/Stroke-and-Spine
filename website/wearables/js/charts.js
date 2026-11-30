// Minimal SVG charts: one y-axis, thin marks, a hover crosshair + tooltip,
// and a table view for screen readers.

import { dayNum, rollingMean, baseline, addDays } from './engine.js';
import { formatValue, fromAnalysisSpace, unitLabel } from './schema.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
const fmt = (metric, v) => formatValue(metric, fromAnalysisSpace(metric, v));
const shortDate = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' });

function niceTicks(lo, hi, n = 4) {
  const span = hi - lo || 1;
  const step0 = span / n, mag = 10 ** Math.floor(Math.log10(step0));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= step0) || mag * 10;
  const ticks = [];
  for (let t = Math.ceil(lo / step) * step; t <= hi + 1e-9; t += step) ticks.push(+t.toFixed(6));
  return ticks;
}

// Single-source chart: daily dots, 7-day average line, personal normal band.
// `lines` lets the compare view pass several series instead.
export function trendChart(container, { metric, ser, lines, height = 240 }) {
  container.innerHTML = '';
  container.classList.add('chart');
  const multi = Array.isArray(lines);
  const all = multi ? lines.flatMap((l) => l.ser) : ser;
  if (all.length < 2) { container.innerHTML = '<p class="muted small">Not enough data to draw a chart yet.</p>'; return; }

  const W = Math.max(300, container.clientWidth || 600), H = height;
  const pad = { l: 52, r: 12, t: 10, b: 26 };
  const x0 = Math.min(...all.map((p) => dayNum(p.date))), x1 = Math.max(...all.map((p) => dayNum(p.date)));
  const end = all.reduce((m, p) => (p.date > m ? p.date : m), all[0].date);

  // Personal normal band (single-source only): baseline of the 28 days before the last week.
  let band = null;
  if (!multi) { const b = baseline(ser, addDays(end, -6)); if (b) band = { lo: b.mean - b.sd, hi: b.mean + b.sd }; }

  let ylo = Math.min(...all.map((p) => p.v)), yhi = Math.max(...all.map((p) => p.v));
  if (band) { ylo = Math.min(ylo, band.lo); yhi = Math.max(yhi, band.hi); }
  const padY = (yhi - ylo) * 0.08 || 1; ylo -= padY; yhi += padY;
  const X = (iso) => pad.l + ((dayNum(iso) - x0) / Math.max(1, x1 - x0)) * (W - pad.l - pad.r);
  const Y = (v) => pad.t + (1 - (v - ylo) / (yhi - ylo)) * (H - pad.t - pad.b);

  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', 'aria-label': `Chart of ${metric}` });
  for (const t of niceTicks(ylo, yhi)) {
    svg.append(el('line', { x1: pad.l, x2: W - pad.r, y1: Y(t), y2: Y(t), class: 'grid-line' }));
    const lab = el('text', { x: pad.l - 6, y: Y(t) + 4, 'text-anchor': 'end', class: 'axis-label' }); lab.textContent = fmt(metric, t); svg.append(lab);
  }
  const span = x1 - x0, every = span > 200 ? 60 : span > 90 ? 30 : span > 40 ? 14 : 7;
  for (let n = x1; n >= x0; n -= every) {
    const iso = new Date(n * 86400000).toISOString().slice(0, 10);
    const lab = el('text', { x: X(iso), y: H - 6, 'text-anchor': 'middle', class: 'axis-label' }); lab.textContent = shortDate(iso); svg.append(lab);
  }
  if (band) {
    svg.append(el('rect', { x: pad.l, width: W - pad.l - pad.r, y: Y(band.hi), height: Math.max(1, Y(band.lo) - Y(band.hi)), class: 'band' }));
    svg.append(el('line', { x1: pad.l, x2: W - pad.r, y1: Y(band.hi), y2: Y(band.hi), class: 'band-edge' }));
    svg.append(el('line', { x1: pad.l, x2: W - pad.r, y1: Y(band.lo), y2: Y(band.lo), class: 'band-edge' }));
  }

  const series = multi ? lines : [{ ser, name: 'Daily', cls: '' }];
  const prepared = series.map((s, i) => {
    const avg = rollingMean(s.ser, 7, 4);
    const dCls = multi ? `d${i + 1}` : 'dot';
    for (const p of s.ser) svg.append(el('circle', { cx: X(p.date), cy: Y(p.v), r: 2.6, class: dCls, opacity: multi ? 0.35 : null }));
    const pts = avg.filter((p) => p.v != null);
    if (pts.length > 1) svg.append(el('path', { d: 'M' + pts.map((p) => `${X(p.date).toFixed(1)},${Y(p.v).toFixed(1)}`).join('L'), class: 'avg' + (multi ? ` s${i + 1}` : '') }));
    return { ...s, avg: Object.fromEntries(avg.map((p) => [p.date, p.v])), byDate: Object.fromEntries(s.ser.map((p) => [p.date, p.v])), i };
  });

  // Hover layer
  const cross = el('line', { y1: pad.t, y2: H - pad.b, class: 'cross', visibility: 'hidden' });
  const hdots = prepared.map((s, i) => el('circle', { r: 4.5, class: 'hover-dot ' + (multi ? `d${i + 1}` : 'dot'), visibility: 'hidden', opacity: 1 }));
  svg.append(cross, ...hdots);
  const hit = el('rect', { x: pad.l, y: pad.t, width: W - pad.l - pad.r, height: H - pad.t - pad.b, fill: 'transparent' });
  svg.append(hit);
  container.append(svg);
  const tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; container.append(tip);
  const dates = [...new Set(all.map((p) => p.date))].sort();
  const unit = unitLabel(metric);
  const move = (ev) => {
    const rect = svg.getBoundingClientRect();
    const px = ((ev.clientX - rect.left) / rect.width) * W;
    const n = x0 + ((px - pad.l) / (W - pad.l - pad.r)) * (x1 - x0);
    let best = dates[0];
    for (const d of dates) if (Math.abs(dayNum(d) - n) < Math.abs(dayNum(best) - n)) best = d;
    cross.setAttribute('x1', X(best)); cross.setAttribute('x2', X(best)); cross.setAttribute('visibility', 'visible');
    let html = `<strong>${shortDate(best)}</strong>`;
    prepared.forEach((s, i) => {
      const v = s.byDate[best];
      if (v != null) { hdots[i].setAttribute('cx', X(best)); hdots[i].setAttribute('cy', Y(v)); hdots[i].setAttribute('visibility', 'visible'); }
      else hdots[i].setAttribute('visibility', 'hidden');
      const label = multi ? `${esc(s.name)}: ` : '';
      html += `<br>${label}${v != null ? fmt(metric, v) + (unit ? ' ' + unit : '') : 'no reading'}`;
      if (s.avg[best] != null) html += ` <span class="muted">(7-day ${fmt(metric, s.avg[best])})</span>`;
    });
    tip.innerHTML = html; tip.hidden = false;
    tip.style.left = `${(X(best) / W) * rect.width}px`; tip.style.top = `${pad.t + 10}px`;
  };
  hit.addEventListener('pointermove', move);
  hit.addEventListener('pointerdown', move);
  hit.addEventListener('pointerleave', (ev) => { if (ev.pointerType === 'touch') return; tip.hidden = true; cross.setAttribute('visibility', 'hidden'); hdots.forEach((h) => h.setAttribute('visibility', 'hidden')); });

  // Legend
  const leg = document.createElement('div'); leg.className = 'legend';
  leg.innerHTML = multi
    ? prepared.map((s, i) => `<span><i style="background:var(--series-${i + 1})"></i>${esc(s.name)} (7-day average; dots are nights)</span>`).join('')
    : `<span><i style="background:var(--accent);opacity:.5;width:8px;height:8px;border-radius:50%"></i>Each day</span><span><i style="background:var(--accent)"></i>7-day average</span>${band ? '<span><i class="box" style="background:var(--band);border:1px dashed var(--accent)"></i>Your usual range (±1 SD of the 4 weeks before this week)</span>' : ''}`;
  container.append(leg);

  // Accessible table
  const det = document.createElement('details'); det.className = 'small';
  det.innerHTML = `<summary class="muted">Show as a table</summary><div class="table-wrap"><table><thead><tr><th>Date</th>${prepared.map((s) => `<th>${multi ? esc(s.name) : 'Value'}</th><th>7-day avg</th>`).join('')}</tr></thead><tbody>${
    dates.slice().reverse().map((d) => `<tr><td>${d}</td>${prepared.map((s) => `<td>${s.byDate[d] != null ? fmt(metric, s.byDate[d]) : '—'}</td><td>${s.avg[d] != null ? fmt(metric, s.avg[d]) : '—'}</td>`).join('')}</tr>`).join('')
  }</tbody></table></div>`;
  container.append(det);
}

export function sparkline(ser, metric) {
  const avg = rollingMean(ser, 7, 3).filter((p) => p.v != null).slice(-30);
  if (avg.length < 2) return '';
  const lo = Math.min(...avg.map((p) => p.v)), hi = Math.max(...avg.map((p) => p.v)) || lo + 1;
  const W = 200, H = 36;
  const pts = avg.map((p, i) => `${((i / (avg.length - 1)) * W).toFixed(1)},${(H - 4 - ((p.v - lo) / (hi - lo || 1)) * (H - 8)).toFixed(1)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="var(--accent)" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
}
