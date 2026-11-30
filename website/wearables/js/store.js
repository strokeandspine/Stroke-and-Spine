// Local-only persistence and the freemium entitlement model.
// Health data never leaves the device: it lives in this browser's storage.

const KEY = 'readout.v1';
let memory = null; // fallback when storage is blocked (private mode, previews)

export const PRICING = {
  monthly: { price: '$5.99', period: 'month' },
  annual: { price: '$39.99', period: 'year', note: 'about $3.33 a month' },
  trialDays: 14,
};

// What each tier can do. Education, safety checks and data export are always free.
export const TIERS = {
  free: {
    name: 'Free', historyDays: 30, maxSources: 1, compare: false, longTrends: false,
    allRecommendations: false, experiments: false, report: false,
  },
  premium: {
    name: 'Premium', historyDays: 0, maxSources: Infinity, compare: true, longTrends: true,
    allRecommendations: true, experiments: true, report: true,
  },
};

export function load() {
  let s = memory;
  try { const raw = localStorage.getItem(KEY); if (raw) s = JSON.parse(raw); } catch { /* storage unavailable */ }
  return {
    data: { sources: {} }, plan: { tier: 'free', trialEnds: null }, experiments: [], activeSource: null,
    ...(s || {}),
  };
}

export function save(state) {
  memory = state;
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; }
}

export function clearAll() {
  memory = null;
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}

export function entitlements(state) {
  const p = state.plan || {};
  const trialActive = p.trialEnds && Date.now() < p.trialEnds;
  const premium = p.tier === 'premium' || trialActive;
  return { ...(premium ? TIERS.premium : TIERS.free), premium, trialActive, trialEnds: p.trialEnds };
}
