// Rendering: deal cards, the detail panel and the cross-store strip.
// Everything is built from the data file — no fetched content, no
// images from the network. Product art is a CSS tile with the brand's
// initial, so the page has no external dependency at all.

import { CHECKED_LABEL } from './data.js';
import { discountPct, money, savedAmount, storeClass, verdictFor } from './verdicts.js';

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function brandTile(brand) {
  const initial = (brand || '?').trim().charAt(0).toUpperCase();
  return `<span class="tile" aria-hidden="true">${esc(initial)}</span>`;
}

export function dealCard(deal, cats) {
  const pct = discountPct(deal);
  const v = verdictFor(deal);
  const saved = savedAmount(deal);
  const cat = cats.find((c) => c.id === deal.cat);
  return `<article class="card ${v.cls}" data-id="${esc(deal.id)}">
    <div class="card-top">
      ${brandTile(deal.brand)}
      <div class="card-id">
        <span class="eyebrow">${esc(cat ? cat.label : deal.cat)} · ${esc(deal.brand)}</span>
        <h3><a href="#/deal/${esc(deal.id)}">${esc(deal.name)}</a></h3>
      </div>
      <span class="pct-badge">−${pct}%</span>
    </div>
    <div class="price-row">
      <span class="sale">${money(deal.price)}</span>
      <span class="usual"><s>${money(deal.usual)}</s></span>
      <span class="save">Save ${money(saved)}</span>
    </div>
    <p class="verdict"><span class="pill ${v.cls}">${v.mark} ${v.label}</span>
      <span class="verdict-line">${esc(v.line)}</span></p>
    <p class="evidence">${esc(deal.evidence)}</p>
    <div class="card-foot">
      <span class="store-pill ${storeClass(deal.store)}">${esc(deal.store)}</span>
      <span class="checked">${CHECKED_LABEL} · ${esc(deal.source)}</span>
    </div>
    <a class="deal-btn" href="${esc(deal.link)}" target="_blank" rel="noopener nofollow"
      aria-label="View ${esc(deal.name)} deal at ${esc(deal.store)}">
      View deal at ${esc(deal.store)} →</a>
  </article>`;
}

export function dealDetail(deal, cats, allDeals) {
  const pct = discountPct(deal);
  const v = verdictFor(deal);
  const saved = savedAmount(deal);
  const cat = cats.find((c) => c.id === deal.cat);
  const sameProduct = allDeals.filter(
    (d) => d.name === deal.name && d.id !== deal.id,
  );
  const others = sameProduct.length
    ? `<section class="detail-compare"><h3>Same product, other stores</h3>
      <ul>${sameProduct.map((d) => `<li><span class="store-pill ${storeClass(d.store)}">${esc(d.store)}</span>
        <b>${money(d.price)}</b> <s>${money(d.usual)}</s>
        <a href="${esc(d.link)}" target="_blank" rel="noopener nofollow">View →</a></li>`).join('')}</ul>
      <p class="note">The cheapest listing wins — check stock before you buy.</p></section>`
    : '';
  return `<section class="detail" aria-label="Deal detail">
    <p class="crumb"><a href="#/">← All deals</a> · ${esc(cat ? cat.label : deal.cat)}</p>
    <div class="detail-head">
      ${brandTile(deal.brand)}
      <div>
        <h2>${esc(deal.name)}</h2>
        <p class="detail-brand">${esc(deal.brand)} · sold by ${esc(deal.store)}</p>
      </div>
    </div>
    <div class="detail-prices">
      <div><span class="k">Sale price</span><b class="sale-lg">${money(deal.price)}</b></div>
      <div><span class="k">Usual price</span><b><s>${money(deal.usual)}</s></b></div>
      <div><span class="k">You save</span><b>${money(saved)} (−${pct}%)</b></div>
    </div>
    <p class="verdict big"><span class="pill ${v.cls}">${v.mark} ${v.label}</span>
      <span class="verdict-line">${esc(v.line)}</span></p>
    <h3>Why we call it that</h3>
    <p class="evidence big">${esc(deal.evidence)}</p>
    <p class="checked-line">${CHECKED_LABEL} — price read at ${esc(deal.store)},
      reported by ${esc(deal.source)}. Prices change hourly; confirm at checkout.</p>
    ${others}
    <a class="deal-btn big" href="${esc(deal.link)}" target="_blank" rel="noopener nofollow">
      View deal at ${esc(deal.store)} →</a>
  </section>`;
}

export function compareStrip(comparisons, dealsById) {
  const blocks = comparisons.map((c) => {
    const rows = c.rows.map((r) => {
      const d = dealsById[r.dealId];
      const cheapest = r.price === Math.min(...c.rows.map((x) => x.price));
      return `<li class="${cheapest ? 'cheapest' : ''}">
        <span class="store-pill ${storeClass(r.store)}">${esc(r.store)}</span>
        <b>${money(r.price)}</b>${cheapest ? ' <span class="win">cheapest</span>' : ''}
        ${d ? `<a href="#/deal/${esc(d.id)}">details</a>` : ''}</li>`;
    }).join('');
    return `<div class="compare-card"><h3>${esc(c.name)}</h3><ul>${rows}</ul>
      <p class="note">${esc(c.note)}</p></div>`;
  }).join('');
  return `<section class="compare" aria-label="Same product at two stores">
    <h2>Same product, two stores — who is cheaper?</h2>
    <div class="compare-grid">${blocks}</div>
  </section>`;
}

export function emptyState() {
  return `<div class="empty"><h3>No deals match those filters</h3>
    <p>Try clearing the search, picking another category, or lowering the minimum discount.</p>
    <button type="button" id="clear-filters">Clear all filters</button></div>`;
}
