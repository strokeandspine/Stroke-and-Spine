import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handle } from '../src/api.js';
import { signRequest, mapItem } from '../src/providers/amazon.js';
import { MemoryKV } from '../src/memkv.js';

const env = { ALLOW_TIME_TRAVEL: '1', AMAZON_ASSOCIATE_TAG: 'merry-20' };
const NOW = '2026-12-02T15:00:00Z';
const get = async (path) => {
  const res = await handle(new Request(`http://x${path}${path.includes('?') ? '&' : '?'}now=${NOW}`), env);
  return { res, body: res.headers.get('content-type')?.includes('json') ? await res.json() : null };
};

test('meta has countdown and order-by deadlines', async () => {
  const { body } = await get('/api/meta');
  assert.equal(body.christmasEve, '2026-12-24');
  assert.equal(body.daysToChristmas, 23);
  assert.equal(body.deadlines.length, 3);
  // Overnight deadline is later than standard.
  assert.ok(body.deadlines[2].lastOrderDay > body.deadlines[0].lastOrderDay);
  assert.match(body.disclosure, /Amazon Associate/);
});

test('recommendations endpoint', async () => {
  const { body } = await get('/api/recommendations?age=30&relationship=partner&minPrice=25&maxPrice=100&interests=cooking');
  assert.ok(body.results.length > 0);
  assert.ok(body.results[0].buyUrl.startsWith('/go/'));
  assert.ok(body.results[0].reasons.length > 0);
});

test('fast endpoint sorts by arrival and filters overnight', async () => {
  const { body } = await get('/api/fast?overnight=1');
  assert.ok(body.results.length > 0);
  for (let i = 1; i < body.results.length; i++) assert.ok(body.results[i - 1].delivery.arrives <= body.results[i].delivery.arrives);
  for (const p of body.results) assert.ok(['overnight', 'same_day', 'instant'].includes(p.delivery.method));
});

test('checkout groups by retailer with an Amazon multi-item cart', async () => {
  const req = new Request(`http://x/api/checkout?now=${NOW}`, {
    method: 'POST', body: JSON.stringify({ items: [{ id: 'amz-ereader', qty: 1 }, { id: 'amz-cookbook', qty: 2 }, { id: 'tgt-candle-set', qty: 1 }, { id: 'nope', qty: 1 }] }),
  });
  const body = await (await handle(req, env)).json();
  assert.equal(body.retailers.length, 2);
  const amz = body.retailers.find((r) => r.retailer === 'amazon');
  assert.match(amz.checkoutUrl, /amazon\.com\/gp\/aws\/cart\/add\.html/);
  assert.equal(amz.subtotal, 147.97);
  assert.ok(body.estCommission > 0);
  const tgt = body.retailers.find((r) => r.retailer === 'target');
  assert.equal(tgt.checkoutUrl, null);
});

test('/go records the click and redirects with the affiliate tag', async () => {
  const kv = new MemoryKV();
  const res = await handle(new Request('http://x/go/amz-ereader'), { ...env, CLICKS: kv });
  assert.equal(res.status, 302);
  assert.match(res.headers.get('location'), /tag=merry-20/);
  const clicks = (await kv.list({ prefix: 'click:' })).keys;
  assert.equal(clicks.length, 1);
  assert.equal((await kv.get(clicks[0].name, 'json')).productId, 'amz-ereader');
});

test('unknown API path is 404, other paths fall through to static files', async () => {
  assert.equal((await handle(new Request('http://x/api/nope'), env)).status, 404);
  assert.equal(await handle(new Request('http://x/index.html'), env), null);
});

test('Amazon request signing produces a SigV4 header', async () => {
  const h = await signRequest({ accessKey: 'AKIDEXAMPLE', secretKey: 'secret', path: '/paapi5/searchitems', target: 'x', body: '{}', now: new Date('2026-12-02T15:00:00Z') });
  assert.equal(h['x-amz-date'], '20261202T150000Z');
  assert.match(h.authorization, /^AWS4-HMAC-SHA256 Credential=AKIDEXAMPLE\/20261202\/us-east-1\/ProductAdvertisingAPI\/aws4_request, SignedHeaders=content-encoding;content-type;host;x-amz-date;x-amz-target, Signature=[0-9a-f]{64}$/);
});

test('Amazon item mapping', () => {
  const p = mapItem({ ASIN: 'B0X', ItemInfo: { Title: { DisplayValue: 'Thing' } }, Offers: { Listings: [{ Price: { Amount: 20 }, SavingBasis: { Amount: 30 }, DeliveryInfo: { IsPrimeEligible: true } }] } });
  assert.equal(p.price, 20);
  assert.equal(p.listPrice, 30);
  assert.deepEqual(p.shipping, ['overnight', 'two_day', 'standard']);
});


test('search finds products by keyword and synonym', async () => {
  const { body } = await get('/api/search?q=coffee');
  assert.ok(body.results.length >= 2);
  assert.ok(body.results.every((p) => p.title.toLowerCase().includes('coffee') || p.interests.includes('coffee')));
  const cards = await get('/api/search?q=gift card');
  assert.ok(cards.body.results.some((p) => p.category === 'giftcards'));
  assert.equal((await get('/api/search?q=zzzz')).body.results.length, 0);
});

test('season phases', async () => {
  const at = async (iso) => (await (await handle(new Request(`http://x/api/meta?now=${iso}`), env)).json()).phase;
  assert.equal(await at('2026-12-02T15:00:00Z'), 'shopping');
  assert.equal(await at('2026-12-24T15:00:00Z'), 'last_minute');
  assert.equal(await at('2026-12-27T15:00:00Z'), 'after');
  assert.equal(await at('2026-07-01T15:00:00Z'), 'off_season');
});

test('on Christmas Eve only same-day and instant gifts show as arriving in time', async () => {
  const res = await handle(new Request('http://x/api/fast?now=2026-12-24T15:00:00Z'), env);
  const body = await res.json();
  assert.ok(body.results.length > 0);
  for (const p of body.results) assert.ok(['same_day', 'instant'].includes(p.delivery.method), p.title);
});

test('admin endpoints need a token and report clicks and earnings', async () => {
  const kv = new MemoryKV();
  const aenv = { ...env, CLICKS: kv, ADMIN_TOKEN: 'secret-token' };
  assert.equal((await handle(new Request('http://x/api/admin/stats'), { ...env })).status, 503);
  assert.equal((await handle(new Request('http://x/api/admin/stats', { headers: { authorization: 'Bearer nope' } }), aenv)).status, 401);

  // Two clicks, then a commission report that matches one of them by sub-ID.
  const r1 = await handle(new Request(`http://x/go/wmt-puzzle?now=${NOW}`), { ...aenv, WALMART_PUBLISHER_ID: '1', WALMART_AD_ID: '2', WALMART_PROGRAM_ID: '3' });
  await handle(new Request(`http://x/go/amz-ereader?now=${NOW}`), aenv);
  const subid = new URL(r1.headers.get('location')).searchParams.get('subId1');
  const csv = `Action Id,Campaign,SubId1,Sale Amount,Payout,Status\nA1,Walmart,${subid},14.97,0.45,Approved\nA2,Walmart,unknown,20.00,0.60,Pending\n`;
  const auth = { authorization: 'Bearer secret-token' };
  const imp = await (await handle(new Request('http://x/api/admin/conversions', { method: 'POST', headers: auth, body: csv }), aenv)).json();
  assert.deepEqual(imp, { rows: 2, imported: 2, skipped: 0, matchedToClicks: 1 });
  // Re-importing the same report doesn't double count.
  await handle(new Request('http://x/api/admin/conversions', { method: 'POST', headers: auth, body: csv }), aenv);

  const stats = await (await handle(new Request(`http://x/api/admin/stats?days=7&now=${NOW}`, { headers: auth }), aenv)).json();
  assert.equal(stats.totals.clicks, 2);
  assert.equal(stats.totals.byRetailer.walmart.clicks, 1);
  assert.equal(stats.earnings.orders, 2);
  assert.equal(stats.earnings.commission, 1.05);
  assert.equal(stats.earnings.matchedToClicks, 1);
  assert.equal(stats.earnings.byStatus.approved, 0.45);
});

test('Amazon Associates earnings report imports', async () => {
  const kv = new MemoryKV();
  const aenv = { ...env, CLICKS: kv, ADMIN_TOKEN: 't' };
  const csv = 'Category,Name,ASIN,Seller,Tracking ID,Date Shipped,Price($),Items Shipped,Returns,Revenue($),Ad Fees($),Device Type Group\nKitchen,"Air Fryer, 6 qt",B0X,Amazon,merry-20,2026-12-10,79.99,1,0,79.99,3.60,DESKTOP\n';
  const imp = await (await handle(new Request('http://x/api/admin/conversions', { method: 'POST', headers: { authorization: 'Bearer t' }, body: csv }), aenv)).json();
  assert.equal(imp.imported, 1);
  const stats = await (await handle(new Request('http://x/api/admin/stats', { headers: { authorization: 'Bearer t' } }), aenv)).json();
  assert.equal(stats.earnings.byRetailer.amazon.commission, 3.6);
});
