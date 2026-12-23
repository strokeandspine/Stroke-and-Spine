// Client for the small Readout API (worker/index.js). Every call degrades
// gracefully: when the API is unreachable (local file, preview, offline) the
// app keeps working with file import and preview Premium.

import { server } from './store.js';

async function req(path, body, token) {
  const headers = { 'content-type': 'application/json' };
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await fetch(`/api/${path}`, body === undefined ? { headers } : { method: 'POST', headers, body: JSON.stringify(body) });
  let data = {};
  try { data = await res.json(); } catch { /* not JSON */ }
  if (!res.ok) { const e = new Error(data.error || `Request failed (${res.status})`); e.status = res.status; throw e; }
  return data;
}

export async function loadStatus() {
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 4000);
    const res = await fetch('/api/status', { signal: ctl.signal, headers: { accept: 'application/json' } });
    clearTimeout(t);
    if (!res.ok || !/json/.test(res.headers.get('content-type') || '')) throw new Error('no api');
    Object.assign(server, await res.json(), { reachable: true });
  } catch {
    Object.assign(server, { reachable: false, payments: false, connectors: {} });
  }
  return server;
}

export const startCheckout = async (plan) => { const { url } = await req('checkout', { plan }); location.href = url; };
export const redeemSession = (session_id) => req('entitlement', { session_id });
export const refreshEntitlement = (token) => req('entitlement', { token });
export const openPortal = async (token) => { const { url } = await req('portal', { token }); location.href = url; };
export const connect = (vendor) => { location.href = `/api/oauth/start/${encodeURIComponent(vendor)}`; };
export const syncVendor = (vendor, token, start, entitlementToken) => req(`sync/${encodeURIComponent(vendor)}`, { token, start }, entitlementToken);
