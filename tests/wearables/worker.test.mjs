// Tests for the Cloudflare Worker API with mocked vendor and Stripe responses.
// Run with: node --test tests/wearables/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { seal, unseal, sign, verify } from '../../worker/index.js';
import { whoopApiToDays, fitbitApiToDays } from '../../website/wearables/js/connectors.js';

const ORIGIN = 'https://example.test';
const env = {
  TOKEN_KEY: 'test-key-please-change', PUBLIC_ORIGIN: ORIGIN, SYNC_REQUIRES_PREMIUM: 'true', TRIAL_DAYS: '14',
  STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_PRICE_MONTHLY: 'price_m', STRIPE_PRICE_ANNUAL: 'price_a',
  OURA_CLIENT_ID: 'oc', OURA_CLIENT_SECRET: 'os', WHOOP_CLIENT_ID: 'wc', WHOOP_CLIENT_SECRET: 'ws',
  ASSETS: { fetch: async () => new Response('static') },
};
const call = (path, init = {}) => worker.fetch(new Request(ORIGIN + path, init), env, {});
const post = (path, body, headers = {}) => call(path, { method: 'POST', headers: { 'content-type': 'application/json', origin: ORIGIN, ...headers }, body: JSON.stringify(body) });

function mockFetch(routes) {
  const calls = [];
  globalThis.fetch = async (input, init = {}) => {
    const u = typeof input === 'string' ? input : input.url;
    calls.push({ u, init });
    for (const [re, fn] of routes) if (re.test(u)) { const r = await fn(u, init); return new Response(JSON.stringify(r), { status: 200 }); }
    return new Response('{}', { status: 404 });
  };
  return calls;
}

test('static paths go to assets; status reports configuration', async () => {
  assert.equal(await (await call('/wearables/')).text(), 'static');
  const s = await (await call('/api/status')).json();
  assert.equal(s.payments, true);
  assert.deepEqual(s.connectors, { oura: true, whoop: true, fitbit: false });
});

test('seal/unseal and sign/verify round trip, tampering rejected', async () => {
  const t = await seal(env, { a: 1 });
  assert.deepEqual(await unseal(env, t), { a: 1 });
  await assert.rejects(unseal(env, t.slice(0, -2) + 'xx'));
  const s = await sign(env, { sub: 'x', exp: 1 });
  assert.equal((await verify(env, s)).sub, 'x');
  assert.equal(await verify(env, s.replace(/^./, 'A')), null);
  assert.equal(await verify({ ...env, TOKEN_KEY: 'other' }, s), null);
});

test('OAuth start redirects with state cookie; callback exchanges code', async () => {
  const r = await call('/api/oauth/start/oura');
  assert.equal(r.status, 302);
  const loc = new URL(r.headers.get('location'));
  assert.equal(loc.origin + loc.pathname, 'https://cloud.ouraring.com/oauth/authorize');
  assert.equal(loc.searchParams.get('redirect_uri'), `${ORIGIN}/api/oauth/callback/oura`);
  const cookie = r.headers.get('set-cookie').split(';')[0];
  const state = loc.searchParams.get('state');

  mockFetch([[/ouraring\.com\/oauth\/token/, () => ({ access_token: 'AT', refresh_token: 'RT', expires_in: 3600 })]]);
  const cb = await call(`/api/oauth/callback/oura?code=abc&state=${state}`, { headers: { cookie } });
  assert.equal(cb.status, 302);
  const back = new URL(cb.headers.get('location'));
  const q = new URLSearchParams(back.hash.split('?')[1]);
  assert.equal(q.get('connected'), 'oura');
  const tok = await unseal(env, q.get('t'));
  assert.equal(tok.access, 'AT');

  const bad = await call(`/api/oauth/callback/oura?code=abc&state=wrong`, { headers: { cookie } });
  assert.match(new URL(bad.headers.get('location')).hash, /sync_error/);
});

test('sync requires Premium, refreshes expired tokens and returns days', async () => {
  const sealed = await seal(env, { v: 1, id: 'oura', access: 'old', refresh: 'RT', exp: Date.now() - 1000 });
  assert.equal((await post('/api/sync/oura', { token: sealed })).status, 402);
  const ent = await sign(env, { sub: 'sub_1', cus: 'cus_1', exp: Math.floor(Date.now() / 1000) + 3600 });
  const calls = mockFetch([
    [/oauth\/token/, () => ({ access_token: 'new', refresh_token: 'RT2', expires_in: 3600 })],
    [/usercollection\/sleep\?/, () => ({ data: [{ day: '2026-12-01', type: 'long_sleep', total_sleep_duration: 27000, average_hrv: 50, lowest_heart_rate: 52, bedtime_start: '2026-11-30T23:00:00-05:00', bedtime_end: '2026-12-01T07:00:00-05:00' }], next_token: null })],
    [/usercollection\/daily_readiness/, () => ({ data: [{ day: '2026-12-01', score: 80, temperature_deviation: 0.1, contributors: { resting_heart_rate: 90 } }] })],
    [/usercollection\//, () => ({ data: [] })],
  ]);
  const r = await post('/api/sync/oura', { token: sealed, start: '2026-11-01' }, { authorization: `Bearer ${ent}` });
  const body = await r.json();
  assert.equal(r.status, 200, JSON.stringify(body));
  assert.equal(body.days['2026-12-01'].sleep_total, 450);
  assert.equal(body.days['2026-12-01'].readiness, 80);
  assert.ok(calls.some((c) => /oauth\/token/.test(c.u)), 'refreshed');
  assert.ok(calls.filter((c) => /usercollection/.test(c.u)).every((c) => c.init.headers.authorization === 'Bearer new'));
  assert.equal((await unseal(env, body.token)).refresh, 'RT2', 'rotated refresh token returned');
});

test('cross-site POST is refused', async () => {
  const r = await post('/api/checkout', { plan: 'annual' }, { origin: 'https://evil.test' });
  assert.equal(r.status, 403);
});

test('Stripe checkout and entitlement', async () => {
  const calls = mockFetch([
    [/checkout\/sessions$/, () => ({ url: 'https://checkout.stripe.com/c/pay/x' })],
    [/checkout\/sessions\/cs_test_1/, () => ({ status: 'complete', subscription: { id: 'sub_1', customer: 'cus_1', status: 'trialing', trial_end: 2e9, items: { data: [{ current_period_end: 2e9, price: { recurring: { interval: 'year' } } }] } } })],
    [/subscriptions\/sub_1/, () => ({ id: 'sub_1', customer: 'cus_1', status: 'canceled', items: { data: [] } })],
  ]);
  const c = await (await post('/api/checkout', { plan: 'annual' })).json();
  assert.match(c.url, /checkout\.stripe\.com/);
  const body = String(calls[0].init.body);
  assert.match(body, /price_a/);
  assert.match(body, /trial_period_days%5D=14/);
  const e = await (await post('/api/entitlement', { session_id: 'cs_test_1' })).json();
  assert.equal(e.premium, true);
  assert.equal(e.plan, 'annual');
  const v = await verify(env, e.token);
  assert.equal(v.sub, 'sub_1');
  const again = await (await post('/api/entitlement', { token: e.token })).json();
  assert.equal(again.premium, false, 'cancelled subscription is no longer Premium');
});

test('WHOOP v2 records normalise to wake-date days', () => {
  const sleep = [{ id: 's1', start: '2026-12-02T04:10:00.000Z', end: '2026-12-02T12:00:00.000Z', timezone_offset: '-05:00', nap: false, score_state: 'SCORED',
    score: { stage_summary: { total_in_bed_time_milli: 28200000, total_awake_time_milli: 1800000, total_light_sleep_time_milli: 13200000, total_slow_wave_sleep_time_milli: 5400000, total_rem_sleep_time_milli: 7800000 }, respiratory_rate: 15.2, sleep_performance_percentage: 88, sleep_efficiency_percentage: 93 } }];
  const recovery = [{ sleep_id: 's1', score_state: 'SCORED', score: { recovery_score: 71, resting_heart_rate: 54, hrv_rmssd_milli: 61.2, spo2_percentage: 96.5, skin_temp_celsius: 33.6 } }];
  const d = whoopApiToDays({ sleep, recovery, cycle: [] })['2026-12-02'];
  assert.equal(d.sleep_total, 220 + 90 + 130);
  assert.equal(d.bedtime, 23 * 60 + 10);
  assert.equal(d.wake_time, 7 * 60);
  assert.equal(d.hrv_rmssd, 61.2);
  assert.equal(d.readiness, 71);
});

test('Fitbit API responses normalise', () => {
  const d = fitbitApiToDays({
    sleep: [{ dateOfSleep: '2026-12-03', isMainSleep: true, minutesAsleep: 410, minutesAwake: 40, timeInBed: 450, efficiency: 91, startTime: '2026-12-02T23:20:00.000', endTime: '2026-12-03T06:50:00.000', levels: { summary: { deep: { minutes: 80 }, rem: { minutes: 90 }, light: { minutes: 240 } } } },
            { dateOfSleep: '2026-12-03', isMainSleep: false, minutesAsleep: 30 }],
    heart: [{ dateTime: '2026-12-03', value: { restingHeartRate: 58 } }],
    hrv: [{ dateTime: '2026-12-03', value: { dailyRmssd: 34.5 } }],
    steps: [{ dateTime: '2026-12-03', value: '9123' }],
    vo2: [{ dateTime: '2026-12-03', value: { vo2Max: '44-48' } }],
  })['2026-12-03'];
  assert.equal(d.sleep_total, 410);
  assert.equal(d.rhr, 58);
  assert.equal(d.hrv_rmssd, 34.5);
  assert.equal(d.steps, 9123);
  assert.equal(d.vo2max, 46);
});
