# Launching the new Specmob

The live site keeps running on the old API and the old database until step 5. Nothing here changes it before that.

## 1. Database (once, on your computer)
From the `specmob-new` folder. Each command asks for the Neon link; it stays hidden and is not saved.

    python tools/specmob.py apply     # data updates that are not saved yet
    python tools/specmob.py scores    # shows the formula and results, type "approve" to store them
    python tools/specmob.py export    # writes tools/sheets/links.csv, facts.csv and verdicts.csv
    python tools/specmob.py import    # saves what you filled in, repeat as often as you like

Then reset the Neon password and use the new link below.

## 2. API (a NEW Render service, next to the old one)
Put the `specmob-new` folder in its own private GitHub repo, then create a Render web service from it:

- Root directory: `api`
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

| Variable | Value |
|---|---|
| `PYTHON_VERSION` | `3.13.5` |
| `DATABASE_URL` | the new Neon link, after the password reset |
| `INTERNAL_API_KEY` | a long random text, the same one as in GitHub below |
| `ADMIN_API_KEY` | another long random text |
| `ANALYTICS_SALT` | another long random text |
| `CORS_ORIGINS` | `https://specmob.com,https://www.specmob.com,https://specmob-site.<subdomain>.workers.dev` |
| `PREVIEW` | `1` for the test site, removed for the launch |

Do not change the old service: the live site still needs it. Render's free hours are shared by all your services,
so do not keep both awake all month.

With `PREVIEW=1` the site shows unchecked links and old prices so you can test it, and every page is noindex.

## 2b. Daily exchange rates (a small Cloudflare Worker)
From `specmob-new/rates-worker`: put the new API address in `wrangler.jsonc`, then

    npx wrangler deploy
    npx wrangler secret put ADMIN_API_KEY

It runs every day at 17:10 UTC and saves the official European Central Bank rates in your database through the API.
If a run fails or the numbers look wrong, nothing is saved and the site keeps the last saved day.
To check it: Cloudflare > Workers > specmob-rates > Logs, or open `/rates` on the API with the internal key.

## 3. Site (Cloudflare)
The site has its own private repo, so the old repo and the live Vercel site stay as they are.

1. Create a Cloudflare API token from the "Edit Cloudflare Workers" template.
2. In the new repo: Settings > Secrets and variables > Actions > Secrets. Add `CLOUDFLARE_API_TOKEN`,
   `CLOUDFLARE_ACCOUNT_ID` and `INTERNAL_API_KEY` (copied from Render).
3. Push to main. GitHub builds the site and publishes it to `https://specmob-site.<subdomain>.workers.dev`.
4. In Render, add that address to `CORS_ORIGINS`, or search and Phone Finder will not load data.
5. Check: home, a phone, compare with add and remove, Phone Finder, search, and one old address such as
   `/brand/apple/iphone-15`, which must land on `/phones/apple-iphone-15`.

Optional variables (same page, Variables tab): `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_ADS_ENABLED`, `NEXT_PUBLIC_ADSENSE_CLIENT`.
Leave them out on the test site so test visits are not counted.

## 4. Before the domain moves
Phone Finder, the price lists and the home dial are empty until US prices are saved. Best lists are empty until links are
checked, and a check counts for 30 days. A phone page can be indexed once its facts are confirmed and it has a
published verdict. Have the launch phones done first.

About 1,300 phones from the old site are not in the new database. Their old addresses answer 410 (gone).

Then remove `PREVIEW` on Render and run the deploy workflow again.

## 5. Domain
1. Add specmob.com to Cloudflare. Before changing nameservers, compare the imported DNS records,
   especially MX and TXT (contact@ forwarding, verification records).
2. Add to wrangler.jsonc and push:

       "routes": [{ "pattern": "www.specmob.com", "custom_domain": true }]

3. Apex redirect: a proxied `AAAA @ 100::` record plus a Redirect Rule from `specmob.com/*`
   to `https://www.specmob.com/*` (301, keep query string).
4. In Search Console and Bing, submit sitemap.xml. It has one part per kind of page: pages, best, phones,
   comparisons, guides and brands. A part appears once it has pages Google may index.
5. Point the Cloudflare ping Worker at the new API, then suspend the old Render service.

## After you change data
The API rereads the database every 6 hours. The site itself is static, so to publish at once:

    curl -X POST https://<new-api>.onrender.com/admin/reload -H "X-Admin-Key: <ADMIN_API_KEY>"

then GitHub > Actions > deploy > Run workflow. It also runs by itself every Monday.

## Limits to watch
- 20,000 files per deployment. 697 phones use far less.
- 100,000 Worker requests a day. `/`, missing URLs and renamed or `+` URLs count; other static files do not.
- GitHub Actions: private repos include 2,000 minutes a month.
