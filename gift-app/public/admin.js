const $ = (s) => document.querySelector(s);
const money = (n) => Number(n || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const NAMES = { amazon: 'Amazon', walmart: 'Walmart', target: 'Target', bestbuy: 'Best Buy', etsy: 'Etsy' };

const getToken = () => { try { return sessionStorage.getItem('adminToken'); } catch { return null; } };
const setToken = (t) => { try { t ? sessionStorage.setItem('adminToken', t) : sessionStorage.removeItem('adminToken'); } catch {} };

async function call(path, opts = {}) {
  const res = await fetch(path, { ...opts, headers: { ...(opts.headers ?? {}), authorization: `Bearer ${getToken()}` } });
  const body = await res.json().catch(() => ({ error: 'Unexpected response' }));
  if (!res.ok) throw new Error(body.error || `Error ${res.status}`);
  return body;
}

async function load() {
  let s;
  try { s = await call(`/api/admin/stats?days=${$('#days').value}`); }
  catch (e) { setToken(null); $('#dash').hidden = true; $('#loginBox').hidden = false; $('#loginErr').textContent = e.message; return; }
  $('#loginBox').hidden = true; $('#dash').hidden = false;
  const e = s.earnings;
  $('#kpis').innerHTML = `
    <div><span>Clicks to retailers</span><b>${s.totals.clicks.toLocaleString('en-US')}</b></div>
    <div><span>Estimated commission</span><b>${money(s.totals.est)}</b></div>
    <div><span>Reported orders</span><b>${e.orders}</b></div>
    <div><span>Reported commission</span><b>${money(e.commission)}</b></div>`;
  const max = Math.max(1, ...s.daily.map((d) => d.clicks));
  $('#chart').innerHTML = s.daily.map((d) => `<div title="${esc(d.date)}: ${d.clicks} clicks" style="height:${(d.clicks / max) * 100}%"></div>`).join('');
  $('#chartX').innerHTML = `<span>${esc(s.daily[0]?.date)}</span><span>${esc(s.daily.at(-1)?.date)}</span>`;
  const retailers = [...new Set([...Object.keys(s.totals.byRetailer), ...Object.keys(e.byRetailer)])];
  $('#byRetailer').innerHTML = `<tr><th>Retailer</th><th class="n">Clicks</th><th class="n">Est. commission</th><th class="n">Orders</th><th class="n">Sales</th><th class="n">Reported commission</th></tr>` +
    (retailers.length ? retailers.map((r) => {
      const c = s.totals.byRetailer[r] ?? {}, x = e.byRetailer[r] ?? {};
      return `<tr><td>${esc(NAMES[r] ?? r)}</td><td class="n">${c.clicks ?? 0}</td><td class="n">${money(c.est)}</td><td class="n">${x.orders ?? 0}</td><td class="n">${money(x.sales)}</td><td class="n">${money(x.commission)}</td></tr>`;
    }).join('') : '<tr><td colspan="6" class="hint">No clicks yet.</td></tr>');
  $('#topProducts').innerHTML = `<tr><th>Gift</th><th class="n">Clicks</th></tr>` +
    (s.totals.topProducts.length ? s.totals.topProducts.map((t) => `<tr><td>${esc(t.title)}</td><td class="n">${t.clicks}</td></tr>`).join('') : '<tr><td colspan="2" class="hint">No clicks yet.</td></tr>');
}

$('#login').addEventListener('submit', (ev) => { ev.preventDefault(); setToken($('#token').value.trim()); load(); });
$('#logout').onclick = () => { setToken(null); location.reload(); };
$('#days').onchange = load;
$('#csv').onchange = async (ev) => {
  const file = ev.target.files[0];
  if (!file) return;
  $('#importResult').textContent = 'Importing…';
  try {
    const r = await call('/api/admin/conversions', { method: 'POST', headers: { 'content-type': 'text/csv' }, body: await file.text() });
    $('#importResult').textContent = `Imported ${r.imported} of ${r.rows} rows (${r.matchedToClicks} matched to app clicks, ${r.skipped} skipped).`;
    load();
  } catch (e) { $('#importResult').textContent = e.message; }
  ev.target.value = '';
};
if (getToken()) load();
