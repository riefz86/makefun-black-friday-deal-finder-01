[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/riefz86/makefun-black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/riefz86/makefun-black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

# Black Friday Beacon

A Black Friday and Cyber Monday deal finder: 28 real deals from Amazon, Best Buy, Walmart and Target, checked on 28 November 2026. Every deal shows its product, store, store link, sale price, usual price, discount, when its price was checked and where it was read — plus an honest verdict (new low, strong deal or routine sale) with the evidence behind it.

Search and filter by category, store, verdict and minimum discount; sort by best deal, biggest discount, most dollars saved or price. The top 3 picks of the day sit at the top of the page. It is a plain static site under `app/` with no build step and no network requests of its own.

## Run it

Serve `app/` with any static server and open `index.html`, for example:

```sh
python3 -m http.server 8000 --directory app
```

Then open http://localhost:8000 in a browser.

## Hand in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `app/index.html` — the page
- `app/styles.css` — the look
- `app/deals.js` — the 28 checked deals
- `app/filters.js` — filter and sort rules
- `app/app.js` — rendering and wiring
- `screenshots/` — renders of the site (desktop cover, filtered search, phone, biggest-discount sort)
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
