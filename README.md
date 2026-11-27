# black-friday-deal-finder-01

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/muse431/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/muse431/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

PriceCheck Friday — a static Black Friday 2026 deal finder with 57 real deals
checked on Nov 27, 2026 at Amazon, Best Buy, Walmart, Target and Dell. Every
deal shows the product, store, store link, sale price, usual price, discount
and check time, plus an honest verdict (NEW LOW / STRONG DEAL / DECENT /
ROUTINE SALE) with the evidence behind it. Search and filter by category,
store and discount; sort by discount, savings or price; compare the same
product across stores. No network requests — the site runs entirely from
its own files, on desktop and on a phone.

## The deals

57 deals across 9 categories at 5 stores (Amazon, Best Buy, Walmart,
Target, Dell), all priced and checked on Nov 27, 2026: 24 new lows,
39% average discount, $8,427.84 total savings if you bought one of each.
Sources: TechSpot, Benzinga, Mashable, 9to5Google, Good Housekeeping and
other deal trackers, named on every card.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — or serve `app/` with any static server.

## Layout

- `app/index.html` — page structure
- `app/style.css` — the whole design, no web fonts or images
- `app/data.js` — all 57 deals, each with store, prices, link, source and evidence
- `app/verdicts.js` — discount math and the verdict tiers
- `app/render.js` — deal cards, detail view, cross-store comparison
- `app/main.js` — filters, sorting and hash routing
- `main.ts` — entrypoint: copies `app/` + `screenshots/` to the output dir and writes `dossier.json`
- `screenshots/` — 4 real renders of the site (desktop list, new-lows filter, deal detail, phone)

---

<sub>Entered on [make.fun](https://make.fun/?ref=zk8dzaxw&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
