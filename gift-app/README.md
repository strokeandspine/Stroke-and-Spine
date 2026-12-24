# MerryCart: Christmas gift finder

A web app that helps shoppers pick Christmas gifts and buy them from Amazon, Walmart, Target, Best Buy and Etsy. On iPhone and Android it installs to the home screen like an app (Share → Add to Home Screen), with its own icon, and works offline. Every purchase goes through an affiliate link, so the app earns a commission on each sale.

## What it does

| Feature | How it works | Code |
|---|---|---|
| **Gift recommendations** | Shopper enters the recipient's age, gender, relationship, price range, optional interests and an optional "must arrive by" date. Each result explains why it was picked ("Made for ages 8–16", "Matches cooking", "29% off"). | `src/recommend.js` |
| **Special deals** | Only real markdowns: at least 15% off list price, the lowest price in 30 days, or a limited-time deal, ranked by a deal score. | `src/deals.js` |
| **Arrives fast** | Gifts sorted by earliest delivery if ordered now, with an "overnight, same-day or instant only" switch. Each card says whether it arrives by Christmas. A banner shows the last order day for standard, 2-day and overnight shipping. | `src/delivery.js` |
| **Last-minute and after-Christmas modes** | Once shipping deadlines pass, the app leads with same-day delivery and instant e-gift cards. From Dec 25 to Jan 6 it switches to after-Christmas deals. | `seasonPhase` in `src/delivery.js` |
| **Search** | Keyword search with common synonyms ("earbuds" finds headphones, "gift card" finds e-gift cards). | `src/search.js` |
| **Product detail** | Every delivery option with its arrival date and cost, deal details and who the gift suits. | `openProduct` in `public/app.js` |
| **My List (gift planner)** | Add the people you're buying for with a budget each. "Find gifts for Mom" fills in the finder for her, gifts get assigned to people, budgets show planned vs. spent (red when over), and gifts can be ticked off as bought. The list can be shared as a link. It's stored on the shopper's device only; no account needed. | `public/app.js` |
| **Cart and checkout** | Checkout is split by retailer. Amazon items go into the shopper's Amazon cart in one tap; other retailers get one tracked link per item. Payment happens on the retailer's own checkout. | `checkout` in `src/api.js` |
| **Owner dashboard** (`/admin.html`) | Clicks per day, clicks and estimated commission by retailer, most-clicked gifts. Upload the commission reports from Impact, Awin or Amazon Associates to see actual orders and earnings; rows are matched back to app clicks by sub-ID. | `src/stats.js`, `public/admin.html` |
| **Real-product import** | Turns retailers' affiliate product feeds (CSV or JSON) into the catalog, inferring age range, gender, interests and category from the product text. | `scripts/import-feed.js`, `src/feed.js` |

### Recommendation rules
- Price range and stock are hard filters.
- Never recommends a product below its minimum age (toy safety labels are age-based).
- Gender only nudges the ranking; it never hides gender-neutral gifts.
- Personal items (jewelry, beauty, clothing) aren't shown for coworkers unless marked as suitable.
- Gift cards rank below real gifts unless they're the only thing that arrives in time.

## Important: what "buy through the app" means

Amazon and the other big retailers **don't let outside apps take payment for their products**. Affiliate programmes send the shopper to the retailer with your tracking ID, and the retailer pays you a percentage when they buy. MerryCart makes that as smooth as possible, but the shopper always confirms and pays on the retailer's site.

Gift cards earn no commission in these programmes. They're in the app as a last-minute rescue for shoppers.

## Run it locally

Requires Node 20 or later. No packages to install.

```bash
cd gift-app
npm run dev        # http://localhost:8787 (owner dashboard: /admin.html, token "dev")
npm test           # 38 tests
```

Add `?now=2026-12-24T15:00:00Z` to the URL to preview another date.

## Put it online (Cloudflare Workers)

**Option A: from the Cloudflare dashboard (no command line).** Workers & Pages → Create → Import a repository → pick this repository → set the **root directory to `gift-app`** → Deploy.

**Option B: from a Mac or PC terminal.**
```bash
cd gift-app
npx wrangler login         # opens your browser to sign in to Cloudflare
npx wrangler deploy
```

Then, either way:
1. **Click store.** Workers & Pages → KV → Create namespace `merrycart-clicks`. In the Worker: Settings → Bindings → Add → KV namespace, variable name `CLICKS`.
2. **Owner dashboard password.** Worker → Settings → Variables and Secrets → Add secret `ADMIN_TOKEN` with a long random value. Sign in at `/admin.html` with it.
3. **Affiliate IDs.** Add them as variables there too (table below). `keep_vars` in `wrangler.jsonc` stops deploys from wiping them.
4. **Custom domain (optional).** Worker → Settings → Domains & Routes.

## Before launch: checklist

1. **Join the affiliate programmes** and add their IDs as Worker variables:

   | Retailer | Programme | Variables |
   |---|---|---|
   | Amazon | Amazon Associates | `AMAZON_ASSOCIATE_TAG`; for live products also `AMAZON_ACCESS_KEY`, `AMAZON_SECRET_KEY` (secrets) |
   | Walmart | Walmart Creator / Impact | `WALMART_PUBLISHER_ID`, `WALMART_AD_ID`, `WALMART_PROGRAM_ID` |
   | Target | Target Partners / Impact | `TARGET_PUBLISHER_ID`, `TARGET_AD_ID`, `TARGET_PROGRAM_ID` |
   | Best Buy | Best Buy Affiliate / Impact | `BESTBUY_PUBLISHER_ID`, `BESTBUY_AD_ID`, `BESTBUY_PROGRAM_ID` |
   | Etsy | Etsy Affiliate / Awin | `ETSY_AWIN_MID`, `AWIN_AFFILIATE_ID` |

   If a network's link format differs from the default in `src/retailers.js`, set `<RETAILER>_LINK_TEMPLATE` (e.g. `WALMART_LINK_TEMPLATE`) using `{url}` and `{subid}` placeholders. Until a retailer's IDs are set, its links go to the plain product page and earn nothing.

2. **Replace the sample catalog.** Download product feeds from each network (Impact: Content → Product Catalogs; Awin: Toolbox → Create-a-Feed) and run:
   ```bash
   npm run import-feed -- walmart=feeds/walmart.csv target=feeds/target.csv etsy=feeds/etsy.csv
   ```
   This writes `src/feed-products.js`; deploy again and the "sample products" notice disappears. Re-run regularly (prices change daily). Run it with no arguments to go back to the sample. Check a few imported products: the audience (age, gender, interests) is inferred from text and can be wrong.

3. **Live Amazon products.** `src/providers/amazon.js` uses the Product Advertising API, which Amazon only opens after your Associates account makes qualifying sales, and Amazon has been moving developers to newer APIs. Confirm the current API before relying on it; this adapter hasn't been run against the live service.

4. **Check commission rates** in `src/retailers.js` against your affiliate dashboards. They're planning estimates.

5. **Programme rules.** Amazon: refresh prices at least every 24 hours, show when an Amazon price was last updated, keep the "As an Amazon Associate…" disclosure (it's in the footer). The FTC also requires a clear affiliate disclosure (footer and cart).

6. **Delivery dates are estimates** from each retailer's typical cut-offs and transit times (`SHIPPING` in `src/retailers.js`). The retailer's checkout is the final word, and the app says so.

## Files

```
src/api.js            HTTP routes (shared by the Worker and the dev server)
src/recommend.js      recommendation engine
src/deals.js          deal detection
src/delivery.js       delivery dates, deadlines, season phase
src/search.js         keyword search
src/retailers.js      retailers, shipping presets, affiliate links, commission rates
src/stats.js          click tracking, dashboard numbers, commission report import
src/catalog.js        sample catalog; switches to src/feed-products.js when it has products
src/feed.js           product-feed row → product
src/providers/amazon.js  Amazon Product Advertising API adapter
public/               the app (index.html, app.js, styles.css, sw.js) and owner dashboard (admin.html)
scripts/import-feed.js   feed importer
test/                 tests (npm test)
```
