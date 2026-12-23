const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const money = (n) => Number(n).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const day = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
const cap = (s) => s ? s[0].toUpperCase() + s.slice(1) : '';
const uid = () => Math.random().toString(36).slice(2, 10);

// Allow ?now=2026-12-20T15:00:00Z in dev to preview later dates.
const timeTravel = new URLSearchParams(location.search).get('now');
const withNow = (path) => path + (timeTravel ? (path.includes('?') ? '&' : '?') + 'now=' + encodeURIComponent(timeTravel) : '');
const api = (path) => fetch(withNow(path)).then((r) => r.json());

let META = null;
const shown = new Map(); // product id -> product, for adding to the list

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 2200);
}

// ---------- Saved state (this browser only)
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
let cart = store.get('cart', []);     // {id, title, emoji, price, retailerName, qty, forId, bought}
let people = store.get('people', []); // {id, name, relationship, age, gender, budget}
let activePerson = null;              // id of the person the finder is shopping for
const save = () => { store.set('cart', cart); store.set('people', people); renderCart(); renderPeople(); };
const personName = (id) => people.find((p) => p.id === id)?.name;

function addToCart(p) {
  const forId = activePerson ?? null;
  const line = cart.find((l) => l.id === p.id && l.forId === forId && !l.bought);
  if (line) line.qty = Math.min(10, line.qty + 1);
  else cart.push({ id: p.id, title: p.title, emoji: p.emoji, image: p.image, price: p.price, retailerName: p.retailerName, qty: 1, forId, bought: false });
  save();
  toast(forId ? `Added for ${personName(forId)}` : 'Added to your gift list');
  $$(`[data-add="${CSS.escape(p.id)}"]`).forEach((btn) => { btn.textContent = '✓ Added'; setTimeout(() => (btn.textContent = 'Add to list'), 1200); });
}

// ---------- Gift list drawer
function personOptions(selected) {
  return `<option value="">Not assigned</option>` + people.map((p) => `<option value="${esc(p.id)}" ${p.id === selected ? 'selected' : ''}>For ${esc(p.name)}</option>`).join('');
}

function renderCart() {
  const toBuy = cart.filter((l) => !l.bought);
  $('#cartCount').textContent = toBuy.reduce((s, l) => s + l.qty, 0);
  $('#cartTotal').textContent = money(toBuy.reduce((s, l) => s + l.qty * l.price, 0));
  $('#checkoutBtn').disabled = !toBuy.length;
  $('#cartItems').innerHTML = cart.length
    ? cart.map((l, i) => `
      <div class="line ${l.bought ? 'bought' : ''}">
        <span class="emoji">${esc(l.emoji)}</span>
        <div class="line-main">
          <div class="line-title">${esc(l.title)}</div>
          <div class="muted">${esc(l.retailerName)} · ${money(l.price)}</div>
          <div class="line-ctl">
            ${people.length ? `<select data-assign="${i}" aria-label="Who is this for">${personOptions(l.forId)}</select>` : ''}
            <label class="tick"><input type="checkbox" data-bought="${i}" ${l.bought ? 'checked' : ''}> Bought</label>
          </div>
        </div>
        <div class="qty">
          <button data-dec="${i}" aria-label="Fewer">−</button><span>${l.qty}</span><button data-inc="${i}" aria-label="More">+</button>
        </div>
      </div>`).join('')
    : '<p class="empty">No gifts yet. Tap “Add to list” on anything you like.</p>';
}

$('#cartItems').addEventListener('click', (e) => {
  const i = e.target.dataset.inc ?? e.target.dataset.dec;
  if (i === undefined) return;
  const line = cart[Number(i)];
  line.qty += e.target.dataset.inc !== undefined ? 1 : -1;
  line.qty = Math.min(10, line.qty);
  if (line.qty <= 0) cart.splice(Number(i), 1);
  save();
});
$('#cartItems').addEventListener('change', (e) => {
  const { assign, bought } = e.target.dataset;
  if (assign !== undefined) cart[Number(assign)].forId = e.target.value || null;
  if (bought !== undefined) cart[Number(bought)].bought = e.target.checked;
  save();
});

const drawer = $('#drawer');
const openDrawer = (open) => { drawer.classList.toggle('open', open); drawer.setAttribute('aria-hidden', String(!open)); };
$('#cartBtn').onclick = () => openDrawer(true);
$('#closeDrawer').onclick = () => openDrawer(false);
drawer.addEventListener('click', (e) => { if (e.target === drawer) openDrawer(false); });
$$('dialog [data-close]').forEach((b) => (b.onclick = () => b.closest('dialog').close()));

$('#checkoutBtn').onclick = async () => {
  const items = cart.filter((l) => !l.bought).map(({ id, qty }) => ({ id, qty }));
  const res = await fetch(withNow('/api/checkout'), {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items }),
  }).then((r) => r.json()).catch(() => ({ error: 'Can’t reach the store right now. Check your connection.' }));
  if (res.error) return toast(res.error);
  $('#checkoutBody').innerHTML = `
    <p class="hint">${esc(res.note)} After you buy, tick “Bought” in your gift list.</p>
    ${res.retailers.map((r) => `
      <div class="co-group">
        <div class="co-head"><strong>${esc(r.name)}</strong><span>${money(r.subtotal)}</span></div>
        ${r.items.map((i) => `
          <div class="co-line">
            <div><div>${esc(i.title)} × ${i.qty}</div>${i.delivery ? `<div class="muted">Arrives ${day(i.delivery.arrives)} · ${esc(i.delivery.label)}</div>` : ''}</div>
            ${r.checkoutUrl ? '' : `<a class="btn" href="${esc(i.buyUrl)}?src=checkout" target="_blank" rel="noopener sponsored">Buy at ${esc(r.name)}</a>`}
          </div>`).join('')}
        ${r.checkoutUrl ? `<a class="primary block" href="${esc(r.checkoutUrl)}" target="_blank" rel="noopener sponsored">Add ${r.items.length === 1 ? 'it' : `all ${r.items.length} items`} to my ${esc(r.name)} cart</a>` : ''}
      </div>`).join('')}
    <div class="co-total"><span>Gift total</span><strong>${money(res.total)}</strong></div>`;
  $('#checkoutDialog').showModal();
};

// ---------- Product cards and detail
function card(p) {
  shown.set(p.id, p);
  const d = p.delivery;
  const fast = d && ['overnight', 'same_day', 'instant'].includes(d.method);
  const byXmas = d && META && META.phase !== 'after' && d.arrives <= META.christmasEve;
  const xmas = d && META && META.phase !== 'after' && META.phase !== 'off_season'
    ? `<div class="xmas ${byXmas ? 'ok' : 'late'}">${byXmas ? '🎄 In time for Christmas' : '⚠️ May arrive after Christmas'}</div>` : '';
  return `
    <article class="card">
      <button class="thumb" data-open="${esc(p.id)}" aria-label="Details for ${esc(p.title)}">${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : `<span>${esc(p.emoji)}</span>`}</button>
      ${p.deal?.isDeal ? `<div class="badges">${p.deal.badges.map((b) => `<span class="badge deal">${esc(b)}</span>`).join('')}</div>` : ''}
      <h3><button class="link" data-open="${esc(p.id)}">${esc(p.title)}</button></h3>
      <div class="muted">${esc(p.retailerName)}${p.rating ? ` · ${p.rating}★ (${Number(p.reviews).toLocaleString('en-US')})` : ''}</div>
      <div class="price-line"><strong>${money(p.price)}</strong>${p.listPrice > p.price ? `<s>${money(p.listPrice)}</s>` : ''}</div>
      ${d ? `<div class="ship ${fast ? 'fast' : ''}">${fast ? '⚡' : '📦'} ${d.instant ? 'Arrives <b>instantly</b> by email' : `Arrives <b>${day(d.arrives)}</b> · ${esc(d.label)}`}${d.price ? ` (+${money(d.price)})` : ''}</div>` : ''}
      ${xmas}
      ${p.reasons?.length ? `<ul class="reasons">${p.reasons.slice(0, 3).map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
      <div class="actions">
        <button class="secondary" data-add="${esc(p.id)}">Add to list</button>
        <a class="primary" href="${esc(p.buyUrl)}" target="_blank" rel="noopener sponsored">Buy at ${esc(p.retailerName)}</a>
      </div>
    </article>`;
}

async function openProduct(id) {
  const p = await api('/api/products/' + encodeURIComponent(id));
  if (p.error) return toast(p.error);
  shown.set(p.id, p);
  $('#productTitle').textContent = p.title;
  $('#productBody').innerHTML = `
    <div class="detail">
      <div class="thumb big">${p.image ? `<img src="${esc(p.image)}" alt="">` : `<span>${esc(p.emoji)}</span>`}</div>
      <div>
        <div class="muted">${esc(p.retailerName)}${p.rating ? ` · ${p.rating}★ from ${Number(p.reviews).toLocaleString('en-US')} reviews` : ''}</div>
        <div class="price-line"><strong>${money(p.price)}</strong>${p.listPrice > p.price ? `<s>${money(p.listPrice)}</s> <span class="save">Save ${money(p.deal.savings)}</span>` : ''}</div>
        ${p.deal.badges.length ? `<div class="badges">${p.deal.badges.map((b) => `<span class="badge deal">${esc(b)}</span>`).join('')}</div>` : ''}
        <p class="muted">Good for ages ${p.ageMin}${p.ageMax >= 99 ? '+' : `–${p.ageMax}`}${p.interests?.length ? ` · ${p.interests.map(cap).join(', ')}` : ''}</p>
      </div>
    </div>
    <h3 class="sub">Delivery if you order now</h3>
    <table class="ship-table">
      ${p.deliveryOptions.map((o) => `<tr><td>${esc(o.label)}</td><td><b>${o.instant ? 'Instantly' : day(o.arrives)}</b></td><td>${o.price ? money(o.price) : 'Free'}</td></tr>`).join('')}
    </table>
    ${p.sample ? '<p class="fine">Sample product for development: price, reviews and stock are made up.</p>' : ''}
    <div class="actions wide">
      <button class="secondary" data-add="${esc(p.id)}">Add to list</button>
      <a class="primary" href="${esc(p.buyUrl)}?src=detail" target="_blank" rel="noopener sponsored">Buy at ${esc(p.retailerName)}</a>
    </div>`;
  $('#productDialog').showModal();
}

document.addEventListener('click', (e) => {
  const add = e.target.closest('[data-add]')?.dataset.add;
  if (add && shown.has(add)) return addToCart(shown.get(add));
  const open = e.target.closest('[data-open]')?.dataset.open;
  if (open) openProduct(open);
});

function render(el, results, empty) {
  el.innerHTML = results?.length ? results.map(card).join('') : `<p class="empty">${empty}</p>`;
}
const loading = (el) => (el.innerHTML = '<p class="empty">Loading…</p>');

// ---------- Gift finder
const form = $('#finder');
function finderParams() {
  const params = new URLSearchParams();
  for (const [k, v] of new FormData(form)) if (v) params.set(k, v);
  const interests = $$('#interestChips .on').map((b) => b.dataset.value);
  if (interests.length) params.set('interests', interests.join(','));
  return params;
}
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const out = $('#finderResults');
  loading(out);
  const data = await api('/api/recommendations?' + finderParams()).catch(() => ({ results: [] }));
  render(out, data.results, 'No gifts match yet. Try widening the price range, removing interests, or a later arrival date.');
});
$('#budgetChips').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  form.minPrice.value = b.dataset.min;
  form.maxPrice.value = b.dataset.max;
  $$('#budgetChips button').forEach((x) => x.classList.toggle('on', x === b));
});
$('#interestChips').addEventListener('click', (e) => e.target.closest('button')?.classList.toggle('on'));

function shopFor(personId) {
  const p = people.find((x) => x.id === personId);
  activePerson = p ? p.id : null;
  const banner = $('#forBanner');
  if (p) {
    form.age.value = p.age ?? '';
    form.gender.value = p.gender ?? 'any';
    form.relationship.value = p.relationship ?? '';
    const left = Math.max(0, (p.budget || 0) - plannedFor(p.id));
    form.minPrice.value = '';
    form.maxPrice.value = p.budget ? Math.ceil(left) || '' : '';
    banner.innerHTML = `Shopping for <b>${esc(p.name)}</b>${p.budget ? ` · ${money(left)} left of ${money(p.budget)}` : ''} <button class="link" id="stopFor">Stop</button>`;
    banner.hidden = false;
    $('#stopFor').onclick = () => shopFor(null);
  } else banner.hidden = true;
  showTab('finder');
  form.requestSubmit();
}

// ---------- My List (people)
const plannedFor = (id) => cart.filter((l) => l.forId === id).reduce((s, l) => s + l.price * l.qty, 0);

function renderPeople() {
  const box = $('#people');
  const totalBudget = people.reduce((s, p) => s + (Number(p.budget) || 0), 0);
  const planned = cart.reduce((s, l) => s + l.price * l.qty, 0);
  const bought = cart.filter((l) => l.bought).reduce((s, l) => s + l.price * l.qty, 0);
  const done = people.filter((p) => cart.some((l) => l.forId === p.id && l.bought)).length;
  $('#listSummary').innerHTML = people.length ? `
    <div><span>People</span><b>${done} of ${people.length} done</b></div>
    <div><span>Budget</span><b>${money(totalBudget)}</b></div>
    <div><span>Planned</span><b>${money(planned)}</b></div>
    <div><span>Bought</span><b>${money(bought)}</b></div>` : '';
  if (!people.length) { box.innerHTML = '<p class="empty">Add the first person you’re buying for.</p>'; return; }
  box.innerHTML = people.map((p) => {
    const lines = cart.filter((l) => l.forId === p.id);
    const spent = plannedFor(p.id);
    const pct = p.budget ? Math.min(100, (spent / p.budget) * 100) : 0;
    const over = p.budget && spent > p.budget;
    return `
      <article class="person">
        <div class="person-head">
          <div><h3>${esc(p.name)}</h3><div class="muted">${esc(cap(p.relationship) || 'Someone special')}${p.age ? ` · ${esc(p.age)}` : ''}</div></div>
          <button class="icon" data-remove-person="${esc(p.id)}" aria-label="Remove ${esc(p.name)}">✕</button>
        </div>
        ${p.budget ? `<div class="budget ${over ? 'over' : ''}"><div class="bar"><span style="width:${pct}%"></span></div><div class="muted">${money(spent)} of ${money(p.budget)}${over ? ' · over budget' : ''}</div></div>` : ''}
        ${lines.length ? `<ul class="gifts">${lines.map((l) => `<li class="${l.bought ? 'bought' : ''}"><label><input type="checkbox" data-toggle-bought="${cart.indexOf(l)}" ${l.bought ? 'checked' : ''}> ${esc(l.emoji)} ${esc(l.title)}</label><span>${money(l.price * l.qty)}</span></li>`).join('')}</ul>` : '<p class="muted">No gifts yet.</p>'}
        <button class="primary block" data-shop-for="${esc(p.id)}">Find gifts for ${esc(p.name)}</button>
      </article>`;
  }).join('');
}

$('#people').addEventListener('click', (e) => {
  const shop = e.target.closest('[data-shop-for]')?.dataset.shopFor;
  if (shop) return shopFor(shop);
  const rm = e.target.closest('[data-remove-person]')?.dataset.removePerson;
  if (rm && confirm(`Remove ${personName(rm)} from your list? Their gifts stay in your gift list, unassigned.`)) {
    people = people.filter((p) => p.id !== rm);
    cart.forEach((l) => { if (l.forId === rm) l.forId = null; });
    if (activePerson === rm) shopFor(null);
    save();
  }
});
$('#people').addEventListener('change', (e) => {
  const i = e.target.dataset.toggleBought;
  if (i !== undefined) { cart[Number(i)].bought = e.target.checked; save(); }
});
$('#personForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  people.push({
    id: uid(), name: f.get('name').trim(), relationship: f.get('relationship'),
    age: f.get('age') ? Number(f.get('age')) : null, gender: f.get('gender'),
    budget: f.get('budget') ? Number(f.get('budget')) : null,
  });
  e.target.reset();
  save();
});

// Share: the list travels in the link itself; nothing is stored on a server.
const enc = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dec = (s) => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));
$('#shareList').onclick = async () => {
  const url = `${location.origin}/#list=${enc({ people, cart: cart.map(({ image, ...l }) => l) })}`;
  try {
    if (navigator.share) await navigator.share({ title: 'My Christmas gift list', url });
    else { await navigator.clipboard.writeText(url); toast('Link copied'); }
  } catch { /* cancelled */ }
};
function importShared() {
  const m = location.hash.match(/^#list=(.+)$/);
  if (!m) return;
  history.replaceState(null, '', location.pathname + location.search);
  try {
    const data = dec(m[1]);
    if (!Array.isArray(data.people) || !Array.isArray(data.cart)) throw new Error();
    if (!confirm(`Open the shared gift list (${data.people.length} people, ${data.cart.length} gifts)? This replaces the list on this device.`)) return;
    people = data.people.slice(0, 100).map((p) => ({ id: String(p.id), name: String(p.name).slice(0, 40), relationship: String(p.relationship ?? ''), age: p.age == null ? null : Number(p.age), gender: String(p.gender ?? 'any'), budget: p.budget == null ? null : Number(p.budget) }));
    cart = data.cart.slice(0, 200).map((l) => ({ id: String(l.id), title: String(l.title), emoji: String(l.emoji ?? '🎁'), price: Number(l.price) || 0, retailerName: String(l.retailerName ?? ''), qty: Math.max(1, Math.min(10, Number(l.qty) || 1)), forId: l.forId ? String(l.forId) : null, bought: Boolean(l.bought) }));
    save();
    showTab('list');
  } catch { toast('That shared list link is damaged.'); }
}

// ---------- Deals / fast / search
async function loadDeals() {
  const out = $('#dealResults'); loading(out);
  const r = $('#dealRetailer').value;
  const data = await api('/api/deals' + (r ? '?retailer=' + encodeURIComponent(r) : ''));
  render(out, data.results, 'No deals right now. Check back soon.');
}
async function loadFast() {
  const out = $('#fastResults'); loading(out);
  const p = new URLSearchParams();
  if ($('#overnightOnly').checked) p.set('overnight', '1');
  if ($('#fastBy').value) p.set('by', $('#fastBy').value);
  const data = await api('/api/fast?' + p);
  render(out, data.results, 'Nothing can arrive by that date. Try a later date, or an instant e-gift card.');
}
$('#dealRetailer').onchange = loadDeals;
$('#overnightOnly').onchange = loadFast;
$('#fastBy').onchange = loadFast;

$('#searchForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const q = $('#searchInput').value.trim();
  if (!q) return;
  showTab('search');
  $('#searchTitle').textContent = `Results for “${q}”`;
  const out = $('#searchResults'); loading(out);
  const data = await api('/api/search?q=' + encodeURIComponent(q));
  render(out, data.results, 'Nothing found. Try a simpler word, like “coffee” or “headphones”.');
});

// ---------- Tabs
const loaded = {};
function showTab(name) {
  $$('[role=tab]').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === name)));
  $$('.panel').forEach((p) => (p.hidden = p.id !== 'tab-' + name));
  if (!loaded[name]) { loaded[name] = true; if (name === 'deals') loadDeals(); if (name === 'fast') loadFast(); }
  if (name !== 'search') store.set('tab', name);
  window.scrollTo({ top: 0 });
}
$$('[role=tab]').forEach((t) => (t.onclick = () => showTab(t.dataset.tab)));

// ---------- Start
(async function init() {
  renderCart();
  renderPeople();
  try {
    META = await api('/api/meta');
  } catch {
    $('#finderResults').innerHTML = '<p class="empty">You’re offline. Your gift list still works; connect to see gifts and prices.</p>';
    return;
  }
  const days = META.daysToChristmas;
  $('#countdown').textContent = META.phase === 'after' ? 'Merry Christmas!' : days > 0 ? `${days} day${days === 1 ? '' : 's'} to Christmas` : 'Merry Christmas!';
  const open = META.deadlines.filter((d) => d.lastOrderDay);
  $('#deadlines').innerHTML = META.phase === 'after' ? '<div class="wrap">🎁 After-Christmas deals are live</div>'
    : open.length ? `<div class="wrap">Order by for Christmas Eve: ${META.deadlines.map((d) => `<span><b>${esc(d.label)}</b> ${esc(d.lastOrderDayLabel)}</span>`).join('')}</div>`
    : '<div class="wrap">Shipping deadlines have passed · same-day delivery and instant e-gifts still make it</div>';
  if (META.phaseMessage) { $('#phaseNote').textContent = META.phaseMessage; $('#phaseNote').hidden = false; }
  $('#disclosure').textContent = META.disclosure;
  $('#sampleNote').hidden = !META.sampleData;
  const relOpts = META.relationships.map((r) => `<option value="${esc(r)}">${esc(cap(r))}</option>`).join('');
  $('#relationship').insertAdjacentHTML('beforeend', relOpts);
  $('#personForm [name=relationship]').innerHTML = relOpts;
  $('#interestChips').innerHTML = META.interests.map((i) => `<button type="button" data-value="${esc(i)}">${esc(cap(i))}</button>`).join('');
  $('#dealRetailer').insertAdjacentHTML('beforeend', META.retailers.map((r) => `<option value="${esc(r.id)}">${esc(r.name)}</option>`).join(''));
  $('#fastBy').value = META.christmasEve;
  // In the last days, lead with what still arrives in time.
  if (META.phase === 'last_minute') {
    $('#needBy').value = META.christmasEve;
    $('#overnightOnly').checked = true;
  }
  importShared();
  const tab = store.get('tab', 'finder');
  showTab(['finder', 'deals', 'fast', 'list'].includes(tab) ? tab : 'finder');
  form.requestSubmit();
})();

if ('serviceWorker' in navigator && location.hostname !== 'localhost') {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}
