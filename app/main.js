// PriceCheck Friday — app wiring.
// State lives in one object; every control re-renders the grid.
// Hash routes: #/ (list), #/lows (new lows only), #/cat/<id> (category),
// #/deal/<id> (detail panel). All filtering happens in the browser
// over the data file — the page makes zero network requests.

import { CATEGORIES, CHECKED_LABEL, COMPARISONS, DEALS, STORES } from './data.js';
import { compareStrip, dealCard, dealDetail, emptyState } from './render.js';
import { discountPct, money, summarize, verdictFor, verdictRank } from './verdicts.js';

const $ = (sel) => document.querySelector(sel);

const state = {
  q: '',
  cat: 'all',
  store: 'all',
  minPct: 0,
  lowsOnly: false,
  sort: 'discount',
  route: 'list',
  dealId: null,
};

function applyFilters(list) {
  let out = list.slice();
  if (state.cat !== 'all') out = out.filter((d) => d.cat === state.cat);
  if (state.store !== 'all') out = out.filter((d) => d.store === state.store);
  if (state.minPct > 0) out = out.filter((d) => discountPct(d) >= state.minPct);
  if (state.lowsOnly) out = out.filter((d) => verdictFor(d).key === 'new-low');
  if (state.q.trim()) {
    const q = state.q.trim().toLowerCase();
    out = out.filter((d) =>
      (d.name + ' ' + d.brand + ' ' + d.store).toLowerCase().includes(q),
    );
  }
  const by = {
    discount: (a, b) => discountPct(b) - discountPct(a) || a.price - b.price,
    lows: (a, b) => verdictRank(a) - verdictRank(b) || discountPct(b) - discountPct(a),
    saved: (a, b) => (b.usual - b.price) - (a.usual - a.price),
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  out.sort(by[state.sort] || by.discount);
  return out;
}

function renderStats() {
  const s = summarize(DEALS);
  $('#stat-deals').textContent = String(s.total);
  $('#stat-lows').textContent = String(s.lows);
  $('#stat-avg').textContent = s.avgPct + '%';
  $('#stat-saved').textContent = money(s.saved);
  $('#stat-stores').textContent = String(s.stores);
  $('#stat-under50').textContent = String(s.under50);
}

function renderChips() {
  $('#chips').innerHTML = CATEGORIES.map((c) =>
    `<button type="button" class="chip${state.cat === c.id ? ' on' : ''}"
      data-cat="${c.id}">${c.label}</button>`,
  ).join('');
}

function renderGrid() {
  const list = applyFilters(DEALS);
  $('#result-count').textContent =
    list.length === DEALS.length
      ? `${list.length} deals — prices checked Nov 27, 2026`
      : `${list.length} of ${DEALS.length} deals match`;
  $('#grid').innerHTML = list.length
    ? list.map((d) => dealCard(d, CATEGORIES)).join('')
    : emptyState();
  const clear = $('#clear-filters');
  if (clear) clear.addEventListener('click', resetFilters);
}

function renderCompare() {
  const byId = Object.fromEntries(DEALS.map((d) => [d.id, d]));
  $('#compare').innerHTML = compareStrip(COMPARISONS, byId);
}

function renderDetail() {
  const deal = DEALS.find((d) => d.id === state.dealId);
  $('#detail').innerHTML = deal ? dealDetail(deal, CATEGORIES, DEALS) : emptyState();
  $('#detail').hidden = !deal;
  $('#list-view').hidden = !!deal;
}

function renderRoute() {
  if (state.route === 'detail') {
    renderDetail();
  } else {
    $('#detail').hidden = true;
    $('#list-view').hidden = false;
    renderGrid();
  }
}

function resetFilters() {
  state.q = '';
  state.cat = 'all';
  state.store = 'all';
  state.minPct = 0;
  state.lowsOnly = false;
  state.sort = 'discount';
  syncControls();
  renderChips();
  renderGrid();
}

function syncControls() {
  $('#q').value = state.q;
  $('#store').value = state.store;
  $('#min-pct').value = String(state.minPct);
  $('#sort').value = state.sort;
  $('#lows-only').checked = state.lowsOnly;
}

function parseHash() {
  const h = (location.hash || '#/').slice(2);
  const [head, arg] = h.split('/');
  if (head === 'deal' && arg) {
    state.route = 'detail';
    state.dealId = decodeURIComponent(arg);
  } else if (head === 'lows') {
    state.route = 'list';
    state.lowsOnly = true;
    state.dealId = null;
    syncControls();
    renderChips();
  } else if (head === 'cat' && arg) {
    state.route = 'list';
    state.cat = CATEGORIES.some((c) => c.id === arg) ? arg : 'all';
    state.dealId = null;
    syncControls();
    renderChips();
  } else {
    state.route = 'list';
    state.dealId = null;
  }
  renderRoute();
}

function bindControls() {
  $('#q').addEventListener('input', (e) => { state.q = e.target.value; renderGrid(); });
  $('#store').addEventListener('change', (e) => { state.store = e.target.value; renderGrid(); });
  $('#min-pct').addEventListener('change', (e) => { state.minPct = Number(e.target.value); renderGrid(); });
  $('#sort').addEventListener('change', (e) => { state.sort = e.target.value; renderGrid(); });
  $('#lows-only').addEventListener('change', (e) => { state.lowsOnly = e.target.checked; renderGrid(); });
  $('#chips').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    state.cat = btn.dataset.cat;
    renderChips();
    renderGrid();
  });
  $('#reset').addEventListener('click', resetFilters);
  window.addEventListener('hashchange', parseHash);
}

function buildStoreOptions() {
  $('#store').innerHTML = '<option value="all">All stores</option>' +
    STORES.map((s) => `<option value="${s}">${s}</option>`).join('');
}

buildStoreOptions();
renderStats();
renderChips();
renderCompare();
bindControls();
parseHash();
