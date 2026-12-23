// Cloudflare Worker for strokeandspineneuroscience.com
//
// Serves the static website (./website) and, under /api/*, the small backend
// Readout needs for things a browser cannot do on its own:
//   • Direct sync with Oura, WHOOP and Fitbit (OAuth needs a client secret).
//   • Stripe subscriptions for Readout Premium.
//
// Privacy design: the server keeps NO database and stores NO health data.
// OAuth tokens are encrypted with a server key ("sealed") and handed back to
// the person's browser, which sends them with each sync. Synced data passes
// through once, converted to the open format, and is never written anywhere.
// Premium status is a signed token checked against Stripe.
//
// Secrets (set with `npx wrangler secret put NAME` or in the Cloudflare dashboard):
//   TOKEN_KEY                      any long random string (required for /api)
//   STRIPE_SECRET_KEY              sk_live_… or sk_test_…
//   STRIPE_PRICE_MONTHLY / _ANNUAL price_… ids of the two Premium prices
//   OURA_CLIENT_ID / OURA_CLIENT_SECRET
//   WHOOP_CLIENT_ID / WHOOP_CLIENT_SECRET
//   FITBIT_CLIENT_ID / FITBIT_CLIENT_SECRET
// Plain vars (wrangler.jsonc): PUBLIC_ORIGIN, SYNC_REQUIRES_PREMIUM, TRIAL_DAYS

import { PROVIDERS, ouraApiToDays, whoopApiToDays, fitbitApiToDays } from '../website/wearables/js/connectors.js';
import { OWR_SCHEMA_ID } from '../website/wearables/js/adapters.js';

const APP_PATH = '/wearables/';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    try {
      return await api(request, env, url);
    } catch (err) {
      const status = err.status || 500;
      if (status >= 500) console.error(err.stack || err);
      return json({ error: err.expose ? err.message : 'Something went wrong.' }, status);
    }
  },
};

// ── routing ──────────────────────────────────────────────────────────
async function api(request, env, url) {
  const p = url.pathname.replace(/\/+$/, '');
  const m = request.method;
  if (p === '/api/status' && m === 'GET') return status(env);
  let r;
  if ((r = p.match(/^\/api\/oauth\/start\/(\w+)$/)) && m === 'GET') return oauthStart(env, url, r[1]);
  if ((r = p.match(/^\/api\/oauth\/callback\/(\w+)$/)) && m === 'GET') return oauthCallback(request, env, url, r[1]);
  if (m === 'POST') {
    checkOrigin(request, env, url);
    const body = await request.json().catch(() => ({}));
    if ((r = p.match(/^\/api\/sync\/(\w+)$/))) return sync(request, env, r[1], body);
    if (p === '/api/checkout') return checkout(env, url, body);
    if (p === '/api/entitlement') return entitlement(env, body);
    if (p === '/api/portal') return portal(env, url, body);
  }
  throw httpError(404, 'Not found.');
}

function status(env) {
  const connectors = {};
  for (const id of Object.keys(PROVIDERS)) connectors[id] = Boolean(env.TOKEN_KEY && clientId(env, id) && clientSecret(env, id));
  return json({
    ok: true,
    payments: Boolean(env.TOKEN_KEY && env.STRIPE_SECRET_KEY && (env.STRIPE_PRICE_MONTHLY || env.STRIPE_PRICE_ANNUAL)),
    prices: { monthly: Boolean(env.STRIPE_PRICE_MONTHLY), annual: Boolean(env.STRIPE_PRICE_ANNUAL) },
    connectors,
    syncRequiresPremium: env.SYNC_REQUIRES_PREMIUM !== 'false',
    trialDays: +(env.TRIAL_DAYS || 14),
  }, 200, { 'cache-control': 'no-store' });
}

// ── helpers ──────────────────────────────────────────────────────────
function json(obj, status = 200, headers = {}) {
  return new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });
}
function httpError(status, message) { const e = new Error(message); e.status = status; e.expose = true; return e; }
const origin = (env, url) => env.PUBLIC_ORIGIN || url.origin;
const clientId = (env, id) => env[`${id.toUpperCase()}_CLIENT_ID`];
const clientSecret = (env, id) => env[`${id.toUpperCase()}_CLIENT_SECRET`];

function checkOrigin(request, env, url) {
  const o = request.headers.get('origin');
  if (o && o !== origin(env, url) && o !== url.origin) throw httpError(403, 'Cross-site request refused.');
}

const enc = new TextEncoder(), dec = new TextDecoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));

async function keys(env) {
  if (!env.TOKEN_KEY) throw httpError(503, 'The server is not configured yet (TOKEN_KEY missing).');
  const raw = await crypto.subtle.digest('SHA-256', enc.encode(env.TOKEN_KEY));
  const hmacRaw = await crypto.subtle.digest('SHA-256', enc.encode('hmac:' + env.TOKEN_KEY));
  return {
    aes: await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']),
    hmac: await crypto.subtle.importKey('raw', hmacRaw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']),
  };
}
// Encrypt + authenticate a JSON object (OAuth tokens, PKCE verifiers).
export async function seal(env, obj) {
  const { aes } = await keys(env);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aes, enc.encode(JSON.stringify(obj)));
  return b64u(iv) + '.' + b64u(ct);
}
export async function unseal(env, token) {
  const { aes } = await keys(env);
  const [iv, ct] = String(token || '').split('.');
  try { return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64u(iv) }, aes, unb64u(ct)))); }
  catch { throw httpError(401, 'This connection is no longer valid. Please connect again.'); }
}
// Signed (readable, not secret) tokens for Premium status.
export async function sign(env, obj) {
  const { hmac } = await keys(env);
  const body = b64u(enc.encode(JSON.stringify(obj)));
  return body + '.' + b64u(await crypto.subtle.sign('HMAC', hmac, enc.encode(body)));
}
export async function verify(env, token) {
  const { hmac } = await keys(env);
  const [body, sig] = String(token || '').split('.');
  if (!body || !sig) return null;
  const ok = await crypto.subtle.verify('HMAC', hmac, unb64u(sig), enc.encode(body)).catch(() => false);
  return ok ? JSON.parse(dec.decode(unb64u(body))) : null;
}

// ── OAuth ────────────────────────────────────────────────────────────
function provider(env, id) {
  const p = PROVIDERS[id];
  if (!p) throw httpError(404, 'Unknown device brand.');
  if (!clientId(env, id) || !clientSecret(env, id)) throw httpError(503, `${p.name} sync is not set up on this server yet.`);
  return p;
}

async function oauthStart(env, url, id) {
  const p = provider(env, id);
  const state = b64u(crypto.getRandomValues(new Uint8Array(18)));
  const verifier = p.pkce ? b64u(crypto.getRandomValues(new Uint8Array(32))) : null;
  const q = new URLSearchParams({
    response_type: 'code', client_id: clientId(env, id), redirect_uri: `${origin(env, url)}/api/oauth/callback/${id}`,
    scope: p.scope, state,
  });
  if (verifier) {
    q.set('code_challenge', b64u(await crypto.subtle.digest('SHA-256', enc.encode(verifier))));
    q.set('code_challenge_method', 'S256');
  }
  const cookie = await seal(env, { id, state, verifier, t: Date.now() });
  return new Response(null, {
    status: 302,
    headers: { location: `${p.authorize}?${q}`, 'set-cookie': `readout_oauth=${cookie}; Path=/api/oauth; HttpOnly; Secure; SameSite=Lax; Max-Age=900`, 'cache-control': 'no-store' },
  });
}

async function tokenRequest(env, id, params) {
  const p = PROVIDERS[id];
  const body = new URLSearchParams(params);
  const headers = { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' };
  if (p.basicAuth) headers.authorization = 'Basic ' + btoa(`${clientId(env, id)}:${clientSecret(env, id)}`);
  else { body.set('client_id', clientId(env, id)); body.set('client_secret', clientSecret(env, id)); }
  let res;
  try { res = await fetch(p.token, { method: 'POST', headers, body }); }
  catch { throw httpError(502, `Could not reach ${p.name}. Please try again later.`); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) throw httpError(res.status === 400 || res.status === 401 ? 401 : 502, `${p.name} refused the sign-in (${data.error || res.status}). Please connect again.`);
  return { access: data.access_token, refresh: data.refresh_token || params.refresh_token || null, exp: Date.now() + (data.expires_in || 3600) * 1000 };
}

async function oauthCallback(request, env, url, id) {
  const p = provider(env, id);
  const back = (params) => Response.redirect(`${origin(env, url)}${APP_PATH}#/devices?${new URLSearchParams(params)}`, 302);
  const cookie = /(?:^|;\s*)readout_oauth=([^;]+)/.exec(request.headers.get('cookie') || '')?.[1];
  if (url.searchParams.get('error')) return back({ sync_error: `${p.name}: ${url.searchParams.get('error_description') || url.searchParams.get('error')}` });
  if (!cookie) return back({ sync_error: 'The sign-in expired. Please try again.' });
  const st = await unseal(env, cookie);
  if (st.id !== id || st.state !== url.searchParams.get('state') || Date.now() - st.t > 15 * 60000) return back({ sync_error: 'The sign-in could not be verified. Please try again.' });
  const params = { grant_type: 'authorization_code', code: url.searchParams.get('code'), redirect_uri: `${origin(env, url)}/api/oauth/callback/${id}` };
  if (st.verifier) params.code_verifier = st.verifier;
  let target;
  try {
    const tok = await tokenRequest(env, id, params);
    target = { connected: id, t: await seal(env, { v: 1, id, ...tok }) };
  } catch (err) {
    target = { sync_error: err.expose ? err.message : `${p.name} sign-in failed. Please try again.` };
  }
  return new Response(null, {
    status: 302,
    headers: {
      location: `${origin(env, url)}${APP_PATH}#/devices?${new URLSearchParams(target)}`,
      'set-cookie': 'readout_oauth=; Path=/api/oauth; Max-Age=0; HttpOnly; Secure; SameSite=Lax',
      'cache-control': 'no-store',
    },
  });
}

// ── sync ─────────────────────────────────────────────────────────────
const isoDay = (d) => d.toISOString().slice(0, 10);
const addDays = (iso, k) => isoDay(new Date(Date.parse(iso + 'T00:00:00Z') + k * 86400000));

async function sync(request, env, id, body) {
  const p = provider(env, id);
  if (env.SYNC_REQUIRES_PREMIUM !== 'false') {
    const ent = await verify(env, (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''));
    if (!ent || ent.exp * 1000 < Date.now()) throw httpError(402, 'Automatic sync is part of Premium.');
  }
  let tok = await unseal(env, body.token);
  if (tok.id !== id) throw httpError(400, 'This connection belongs to a different brand.');
  if (tok.exp < Date.now() + 60000 && tok.refresh) {
    const extra = id === 'whoop' ? { scope: 'offline' } : {};
    tok = { ...tok, ...(await tokenRequest(env, id, { grant_type: 'refresh_token', refresh_token: tok.refresh, ...extra })) };
  }
  const end = isoDay(new Date());
  const earliest = addDays(end, -365);
  let start = /^\d{4}-\d{2}-\d{2}$/.test(body.start || '') ? body.start : addDays(end, -120);
  if (start < earliest) start = earliest;
  const get = async (u) => {
    let res;
    try { res = await fetch(u, { headers: { authorization: `Bearer ${tok.access}`, accept: 'application/json' } }); }
    catch { throw httpError(502, `Could not reach ${p.name}. Please try again later.`); }
    if (res.status === 401) throw httpError(401, `${p.name} needs you to connect again.`);
    if (res.status === 429) throw httpError(429, `${p.name} is rate-limiting requests. Try again in an hour.`);
    if (!res.ok) return null; // a scope the person did not grant, or a feature their device lacks
    return res.json();
  };
  let days;
  if (id === 'oura') days = await syncOura(get, start, end);
  else if (id === 'whoop') days = await syncWhoop(get, start, end);
  else if (id === 'fitbit') days = await syncFitbit(get, start, end);
  const sealed = await seal(env, tok);
  return json({ schema: OWR_SCHEMA_ID, source: { vendor: id, name: p.name }, days, token: sealed, start, end });
}

async function syncOura(get, start, end) {
  const out = {};
  for (const ep of ['sleep', 'daily_sleep', 'daily_readiness', 'daily_activity', 'daily_spo2']) {
    out[ep] = [];
    let next = null, guard = 0;
    do {
      const q = new URLSearchParams({ start_date: start, end_date: addDays(end, 1) });
      if (next) q.set('next_token', next);
      const page = await get(`https://api.ouraring.com/v2/usercollection/${ep}?${q}`);
      if (!page) break;
      out[ep].push(...(page.data || []));
      next = page.next_token;
    } while (next && ++guard < 20);
  }
  return ouraApiToDays(out);
}

async function syncWhoop(get, start, end) {
  const out = {};
  for (const [key, path] of [['recovery', 'recovery'], ['sleep', 'activity/sleep'], ['cycle', 'cycle']]) {
    out[key] = [];
    let next = null, guard = 0;
    do {
      const q = new URLSearchParams({ start: `${start}T00:00:00.000Z`, end: `${addDays(end, 1)}T00:00:00.000Z`, limit: '25' });
      if (next) q.set('nextToken', next);
      const page = await get(`https://api.prod.whoop.com/developer/v2/${path}?${q}`);
      if (!page) break;
      out[key].push(...(page.records || []));
      next = page.next_token;
    } while (next && ++guard < 40);
  }
  return whoopApiToDays(out);
}

async function syncFitbit(get, start, end) {
  const out = { sleep: [], heart: [], hrv: [], steps: [], br: [], spo2: [], temp: [], vo2: [] };
  // Most Fitbit range endpoints accept at most 30 days.
  for (let s = start; s <= end; s = addDays(s, 30)) {
    const e = addDays(s, 29) < end ? addDays(s, 29) : end;
    const base = 'https://api.fitbit.com';
    const [sl, he, hr, st, br, sp, te, vo] = await Promise.all([
      get(`${base}/1.2/user/-/sleep/date/${s}/${e}.json`),
      get(`${base}/1/user/-/activities/heart/date/${s}/${e}.json`),
      get(`${base}/1/user/-/hrv/date/${s}/${e}.json`),
      get(`${base}/1/user/-/activities/steps/date/${s}/${e}.json`),
      get(`${base}/1/user/-/br/date/${s}/${e}.json`),
      get(`${base}/1/user/-/spo2/date/${s}/${e}.json`),
      get(`${base}/1/user/-/temp/skin/date/${s}/${e}.json`),
      get(`${base}/1/user/-/cardioscore/date/${s}/${e}.json`),
    ]);
    out.sleep.push(...(sl?.sleep || []));
    out.heart.push(...(he?.['activities-heart'] || []));
    out.hrv.push(...(hr?.hrv || []));
    out.steps.push(...(st?.['activities-steps'] || []));
    out.br.push(...(br?.br || []));
    out.spo2.push(...(Array.isArray(sp) ? sp : []));
    out.temp.push(...(te?.tempSkin || []));
    out.vo2.push(...(vo?.cardioScore || []));
  }
  return fitbitApiToDays(out);
}

// ── Stripe ───────────────────────────────────────────────────────────
async function stripe(env, path, params, method = 'POST') {
  if (!env.STRIPE_SECRET_KEY) throw httpError(503, 'Payments are not set up on this server yet.');
  const opts = { method, headers: { authorization: `Bearer ${env.STRIPE_SECRET_KEY}` } };
  let u = `https://api.stripe.com/v1/${path}`;
  if (params && method === 'GET') u += '?' + new URLSearchParams(params);
  else if (params) { opts.body = new URLSearchParams(params); opts.headers['content-type'] = 'application/x-www-form-urlencoded'; }
  const res = await fetch(u, opts);
  const data = await res.json();
  if (!res.ok) { console.error('stripe', path, data.error?.message); throw httpError(502, 'The payment service returned an error. Please try again.'); }
  return data;
}

async function checkout(env, url, body) {
  await keys(env);
  const price = body.plan === 'monthly' ? env.STRIPE_PRICE_MONTHLY : env.STRIPE_PRICE_ANNUAL;
  if (!price) throw httpError(503, 'That plan is not available yet.');
  const app = `${origin(env, url)}${APP_PATH}`;
  const params = {
    mode: 'subscription',
    'line_items[0][price]': price, 'line_items[0][quantity]': '1',
    success_url: `${app}#/premium?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${app}#/premium`,
    allow_promotion_codes: 'true',
    billing_address_collection: 'auto',
    'metadata[app]': 'readout',
    'subscription_data[metadata][app]': 'readout',
  };
  const trial = +(env.TRIAL_DAYS || 14);
  if (trial > 0) {
    params['subscription_data[trial_period_days]'] = String(trial);
    params['payment_method_collection'] = 'always';
  }
  const s = await stripe(env, 'checkout/sessions', params);
  return json({ url: s.url });
}

function periodEnd(sub) {
  return sub.current_period_end || sub.items?.data?.[0]?.current_period_end || (sub.trial_end ?? 0);
}
async function tokenForSubscription(env, sub) {
  const active = ['active', 'trialing', 'past_due'].includes(sub.status);
  if (!active) return { premium: false, status: sub.status };
  const exp = periodEnd(sub) + 3 * 86400; // three days' grace for renewals
  const plan = sub.items?.data?.[0]?.price?.recurring?.interval === 'month' ? 'monthly' : 'annual';
  const token = await sign(env, { v: 1, cus: sub.customer, sub: sub.id, plan, status: sub.status, exp });
  return { premium: true, token, exp, plan, status: sub.status, trialEnd: sub.trial_end || null, cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end) };
}

// Exchange a Checkout session id (after paying) or an existing token (on each
// app launch) for a fresh signed Premium token.
async function entitlement(env, body) {
  if (body.session_id) {
    if (!/^cs_[\w]+$/.test(body.session_id)) throw httpError(400, 'Invalid session.');
    const s = await stripe(env, `checkout/sessions/${body.session_id}`, { 'expand[]': 'subscription' }, 'GET');
    if (s.status !== 'complete' || !s.subscription) throw httpError(402, 'The checkout has not completed.');
    return json(await tokenForSubscription(env, s.subscription));
  }
  const ent = await verify(env, body.token);
  if (!ent?.sub) throw httpError(401, 'Unknown subscription.');
  const sub = await stripe(env, `subscriptions/${ent.sub}`, null, 'GET');
  return json(await tokenForSubscription(env, sub));
}

async function portal(env, url, body) {
  const ent = await verify(env, body.token);
  if (!ent?.cus) throw httpError(401, 'Unknown subscription.');
  const s = await stripe(env, 'billing_portal/sessions', { customer: ent.cus, return_url: `${origin(env, url)}${APP_PATH}#/premium` });
  return json({ url: s.url });
}
