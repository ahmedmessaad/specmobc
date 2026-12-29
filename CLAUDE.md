# Specmob site

Next.js static export on Cloudflare. The API (specmob-api-new on Render) is read at build time.

## Environment variables
- NEXT_PUBLIC_API_URL, NEXT_PUBLIC_SITE_URL (https://www.specmob.com), NEXT_PUBLIC_CONTACT_EMAIL
- INTERNAL_API_KEY (build only, sent as X-Internal-Key)

## Design (v3)
- Black on white. Colour belongs to the phones: lib/tints.ts gives each phone a tile colour.
- app/globals.css holds the tokens, app/v3.css the shared parts, app/pages.css the header, footer and pages, phone-detail/phoneStyles.ts the phone page.
- Logo: the "Specmob." wordmark in Instrument Serif Italic with the red dot (app/components/Logo.tsx). Icon: public/logored.svg.
- No pop-ups, banners, toasts, floating bars or ads. A button shows its own result ("Added", "Link copied").
- The author's name and scoring talk stay in the guides and on /methodology.
- Megapixels, mAh and screen size never decide a winner. A missing value is never treated as bad.

## Data in the browser
- /data/phones.json (all phones, packed by lib/catalogRow.ts) feeds search, Phone Finder and the slots. /data/phones/<slug>.json feeds Compare. Both are written at build.
- lib/finder.ts ranks the same way as the API's /phones/recommend.
- lib/compareStore.ts keeps up to three phones in session storage.

## Share cards
- lib/og/Card.tsx draws the cards for phones, comparisons and lists. Bump OG_VERSION in lib/seo.ts when it changes. Default card: public/social-card.png.

## Hosting (Cloudflare Workers static assets, see DEPLOY.md)
- `next build` writes a fully static site to out/. There is no server runtime: no middleware, no ISR, no route that reads searchParams, cookies or headers.
- worker/index.ts runs only for URLs with no file, plus `/`. It handles 404 and 410, compare canonical redirects and the shell for uncurated compare pairs (app/compare-view).
- Every dynamic route needs generateStaticParams (lib/static-params.ts).
- Server components must not swallow API errors: use `optional()` from lib/api.ts, so a failed fetch fails the build instead of publishing an empty page.
- Data is as fresh as the last build: weekly cron, push to main, or a `data-updated` repository_dispatch (the backend sends one after admin edits).
- Free plan limit is 20,000 files; a phone costs 4. scripts/check-export.mjs enforces it.
- Compare is limited to 3 phones (lib/routing.ts, shared with the Worker).
