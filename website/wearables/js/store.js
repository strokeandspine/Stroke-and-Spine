// Local-only persistence and the freemium entitlement model.
// Health data never leaves the device: it lives in this browser's storage.

const KEY = 'readout.v1';
let memory = null; // fallback when storage is blocked (private mode, previews)

export const PRICING = {
  monthly: { price: '$5.99', period: 'month' },
  annual: { price: '$39.99', period: 'year', note: 'about $3.33 a month' },
  trialDays: 14,
};

// What each tier can do. Education, safety checks, journaling and data export are always free.
export const TIERS = {
  free: {
    name: 'Free', historyDays: 30, maxSources: 1, compare: false, longTrends: false,
    allRecommendations: false, experiments: false, report: false, allInsights: false, autoSync: false,
  },
  premium: {
    name: 'Premium', historyDays: 0, maxSources: Infinity, compare: true, longTrends: true,
    allRecommendations: true, experiments: true, report: true, allInsights: true, autoSync: true,
  },
};

// Set by the app after asking the server what it supports.
export const server = { reachable: false, payments: false, connectors: {}, syncRequiresPremium: true, trialDays: 14 };

export function load() {
  let s = memory;
  try { const raw = localStorage.getItem(KEY); if (raw) s = JSON.parse(raw); } catch { /* storage unavailable */ }
  const base = {
    data: { sources: {} }, plan: { tier: 'free', trialEnds: null }, experiments: [], activeSource: null,
    tags: {}, connections: {},
  };
  return { ...base, ...(s || {}), plan: { ...base.plan, ...(s?.plan || {}) } };
}

export function save(state) {
  memory = state;
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
}

export function clearAll() {
  memory = null;
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}

// Premium comes from a signed subscription token issued by the server (real
// payments), or — only while payments are not connected — a local preview trial.
export function entitlements(state) {
  const p = state.plan || {};
  const now = Date.now();
  const paid = Boolean(p.token && p.exp && p.exp * 1000 > now);
  const previewTrial = !server.payments && p.trialEnds && now < p.trialEnds;
  const premium = paid || Boolean(previewTrial);
  return {
    ...(premium ? TIERS.premium : TIERS.free), premium, paid,
    trialActive: paid ? p.status === 'trialing' : Boolean(previewTrial),
    trialEnds: paid ? (p.trialEnd ? p.trialEnd * 1000 : null) : p.trialEnds,
    preview: Boolean(previewTrial),
  };
}
