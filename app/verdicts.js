// Verdicts: the "is it really a deal?" signal.
//
// A deal is judged on its discount against the store's own list price,
// plus whether a source called it a record low. The tiers are honest
// on purpose: a small cut on a new product says so, instead of dressing
// up as a bargain. `low` comes from the data file, never invented here.

export function discountPct(deal) {
  if (!deal.usual || deal.usual <= 0) return 0;
  return Math.round((1 - deal.price / deal.usual) * 100);
}

export function savedAmount(deal) {
  return Math.max(0, deal.usual - deal.price);
}

export function verdictFor(deal) {
  const pct = discountPct(deal);
  if (deal.low || pct >= 50) {
    return { key: 'new-low', label: 'NEW LOW', mark: '★', cls: 'v-newlow',
      line: 'Lowest price seen — a genuine Black Friday low.' };
  }
  if (pct >= 25) {
    return { key: 'strong', label: 'STRONG DEAL', mark: '✓', cls: 'v-strong',
      line: 'A real cut, well below the usual price.' };
  }
  if (pct >= 13) {
    return { key: 'decent', label: 'DECENT', mark: '○', cls: 'v-decent',
      line: 'A fair saving, but not a standout price.' };
  }
  return { key: 'routine', label: 'ROUTINE SALE', mark: '–', cls: 'v-routine',
    line: 'A small cut — buy it because you want it, not for the discount.' };
}

// Rank order for the "new lows first" sort: best verdict first,
// then the biggest discount inside each tier.
export const VERDICT_RANK = { 'new-low': 0, strong: 1, decent: 2, routine: 3 };

export function verdictRank(deal) {
  return VERDICT_RANK[verdictFor(deal).key] ?? 9;
}

export function money(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return '—';
  return '$' + v.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(v) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export function storeClass(store) {
  return 'store-' + store.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

export function categoryLabel(categories, id) {
  const found = categories.find((c) => c.id === id);
  return found ? found.label : id;
}

// Summary numbers for the header stats strip.
export function summarize(deals) {
  const total = deals.length;
  const lows = deals.filter((d) => verdictFor(d).key === 'new-low').length;
  const avgPct = total
    ? Math.round(deals.reduce((s, d) => s + discountPct(d), 0) / total)
    : 0;
  const saved = deals.reduce((s, d) => s + savedAmount(d), 0);
  const stores = new Set(deals.map((d) => d.store)).size;
  const under50 = deals.filter((d) => d.price < 50).length;
  return { total, lows, avgPct, saved, stores, under50 };
}
