// Click and commission tracking, stored in the CLICKS KV namespace.
//
//   click:<id>           one click (kept 120 days, matched to commission reports)
//   agg:<YYYY-MM-DD>     clicks and estimated commission for one day
//   conv:<key>           one commission row imported from an affiliate report
//
// KV is eventually consistent, so daily totals can miss a click when two land
// at the same instant. That's fine for a dashboard; the commission reports
// you import are the record of what you're actually paid.

import { parseCsv, pick, money } from './csv.js';

const DAY = 86400000;
const round2 = (n) => Math.round(n * 100) / 100;

export async function recordClick(kv, click) {
  if (!kv) { console.log('click', JSON.stringify(click)); return; }
  await kv.put(`click:${click.id}`, JSON.stringify(click), { expirationTtl: 60 * 60 * 24 * 120 });
  const key = `agg:${click.at.slice(0, 10)}`;
  const agg = (await kv.get(key, 'json')) ?? { clicks: 0, est: 0, byRetailer: {}, byProduct: {}, bySource: {} };
  agg.clicks++;
  agg.est = round2(agg.est + click.estCommission);
  const r = (agg.byRetailer[click.retailer] ??= { clicks: 0, est: 0 });
  r.clicks++;
  r.est = round2(r.est + click.estCommission);
  agg.byProduct[click.productId] = (agg.byProduct[click.productId] ?? 0) + 1;
  agg.bySource[click.source] = (agg.bySource[click.source] ?? 0) + 1;
  await kv.put(key, JSON.stringify(agg), { expirationTtl: 60 * 60 * 24 * 400 });
}

export async function getStats(kv, now = new Date(), days = 30) {
  const daily = [];
  const totals = { clicks: 0, est: 0, byRetailer: {}, topProducts: {}, bySource: {} };
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now.getTime() - i * DAY).toISOString().slice(0, 10);
    const agg = await kv.get(`agg:${date}`, 'json');
    daily.push({ date, clicks: agg?.clicks ?? 0, est: agg?.est ?? 0 });
    if (!agg) continue;
    totals.clicks += agg.clicks;
    totals.est = round2(totals.est + agg.est);
    for (const [k, v] of Object.entries(agg.byRetailer)) {
      const t = (totals.byRetailer[k] ??= { clicks: 0, est: 0 });
      t.clicks += v.clicks;
      t.est = round2(t.est + v.est);
    }
    for (const [k, v] of Object.entries(agg.byProduct)) totals.topProducts[k] = (totals.topProducts[k] ?? 0) + v;
    for (const [k, v] of Object.entries(agg.bySource ?? {})) totals.bySource[k] = (totals.bySource[k] ?? 0) + v;
  }
  totals.topProducts = Object.entries(totals.topProducts).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([id, clicks]) => ({ id, clicks }));
  return { days, daily, totals, earnings: await earnings(kv) };
}

async function allKeys(kv, prefix) {
  const out = [];
  let cursor;
  do {
    const page = await kv.list({ prefix, cursor });
    out.push(...page.keys.map((k) => k.name));
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  return out;
}

// Totals from imported commission reports.
export async function earnings(kv) {
  const sum = { orders: 0, sales: 0, commission: 0, matchedToClicks: 0, byRetailer: {}, byStatus: {} };
  for (const key of await allKeys(kv, 'conv:')) {
    const c = await kv.get(key, 'json');
    if (!c) continue;
    sum.orders++;
    sum.sales = round2(sum.sales + c.sale);
    sum.commission = round2(sum.commission + c.commission);
    if (c.clickId) sum.matchedToClicks++;
    const r = (sum.byRetailer[c.retailer] ??= { orders: 0, sales: 0, commission: 0 });
    r.orders++;
    r.sales = round2(r.sales + c.sale);
    r.commission = round2(r.commission + c.commission);
    sum.byStatus[c.status] = round2((sum.byStatus[c.status] ?? 0) + c.commission);
  }
  return sum;
}

// Imports a commission report CSV from Impact, Awin or Amazon Associates.
// Rows are keyed by the network's order/action ID, so importing the same
// report twice doesn't double-count; a newer import updates the status.
export async function importConversions(kv, csvText, retailerHint = '') {
  const rows = parseCsv(csvText);
  let imported = 0, skipped = 0, matched = 0;
  for (const [i, row] of rows.entries()) {
    const isAmazon = 'ad fees($)' in row || 'tracking id' in row;
    const commission = money(pick(row, ['ad fees($)', 'payout', 'commission', 'commission amount', 'earnings', 'action earnings', 'publisher commission']));
    const sale = money(pick(row, ['revenue($)', 'sale amount', 'saleamount', 'amount', 'order value', 'sale value', 'order amount']));
    if (!Number.isFinite(commission)) { skipped++; continue; }
    const clickId = pick(row, ['subid1', 'sub id 1', 'subid', 'sub_id1', 'clickref', 'click ref', 'click_ref', 'sharedid']);
    const click = clickId ? await kv.get(`click:${clickId}`, 'json') : null;
    if (click) matched++;
    const orderId = pick(row, ['action id', 'actionid', 'order id', 'transaction id', 'id', 'order ref']) ||
      (isAmazon ? `${pick(row, ['tracking id'])}-${pick(row, ['asin'])}-${pick(row, ['date shipped', 'date'])}-${i}` : `${clickId}-${i}`);
    const retailer = click?.retailer || (isAmazon ? 'amazon' : retailerFromName(pick(row, ['advertiser', 'campaign', 'program', 'merchant', 'brand']) || retailerHint));
    const conv = {
      orderId, clickId: click ? clickId : null, productId: click?.productId ?? null, retailer,
      sale: Number.isFinite(sale) ? sale : 0, commission,
      status: (pick(row, ['status', 'action status', 'commission status', 'state']) || (isAmazon ? 'shipped' : 'pending')).toLowerCase(),
      date: pick(row, ['action date', 'event date', 'transaction date', 'date shipped', 'date']) || null,
    };
    await kv.put(`conv:${retailer}:${orderId}`, JSON.stringify(conv));
    imported++;
  }
  return { rows: rows.length, imported, skipped, matchedToClicks: matched };
}

function retailerFromName(name) {
  const n = name.toLowerCase();
  for (const r of ['amazon', 'walmart', 'target', 'etsy']) if (n.includes(r)) return r;
  if (n.includes('best buy') || n.includes('bestbuy')) return 'bestbuy';
  return n || 'unknown';
}

// Constant-time comparison for the admin token.
export function tokenOk(given, expected) {
  if (!expected || !given || given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < given.length; i++) diff |= given.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}
