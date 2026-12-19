# Forge Apps website (forgeapps.in) — notes for Claude Code

Showcase site for the apps made by **Forge Apps** (Suriya's app studio brand; tagline "Hammered into shape"). Forge Apps itself is not an app. Each app gets its own pages, including the privacy, terms and data-deletion pages that Google Play links to. README.md has the full setup, DNS and admin-panel guide.

## Stack and deploy
- Plain HTML/CSS/JS, **no build step**. Hosted free on **GitHub Pages** from `suriya4749/forgeapps-website` (`main`, root). `CNAME` = forgeapps.in (DNS at GoDaddy).
- **Deploy = commit and push to `main`**; the live site updates in a minute or two.
- Preview: `python3 -m http.server` in this folder → http://localhost:8000.

## Key files
- `assets/apps.js` — site settings (email, socials, form key, analytics ids), the `updates` feed and the `apps` list (stage idea | build | test | live, Play links, screens, videos, about, facts, pricing, `featured`, `hidden`). Keep it as `window.FORGE = { …JSON… };` (double-quoted) or the admin panel and `new_app.py` can't read it.
- The home page text is written directly in `index.html`. Only its product list and updates come from `apps.js` (`assets/home-app.js`). Older `home`, `phone`, `faq`, `stats`, `theme`, `nav`, `story` and `ecosystem` keys in `apps.js` are not read by any page.
- `assets/public.js` = shared header, mobile menu, footer, scroll reveal and Umami. `assets/product.js` = Products list, app pages, reviews, Release Log and Insights. `assets/contact.js` = contact form (Web3Forms). `assets/consent.js` = cookie banner and GA4 (loads only after Accept).
- CSS: `assets/tokens.css` (colours, type, spacing), `design-system.css` (shared), `pages.css` (inner pages), `home-redesign.css` (home only).
- `assets/prices.js` — WealthOn Pro price per country (from Play Console).
- `assets/brand/` holds the logos the site uses; `brand/` is the full Brand Kit v2.1 (source of truth; not published). Colours: `#0F172A`, `#2563EB`, `#60A5FA`, `#FFFFFF`. Fonts: Space Grotesk headings, Inter body, JetBrains Mono labels.
- `_config.yml` keeps `docs/`, `brand/`, `CLAUDE.md` and `README.md` off the live site.
- `admin/` — browser admin panel that edits `apps.js` and `prices.js` and publishes through the GitHub API. The token is stored in the browser encrypted with a 6-digit passcode.
- Reviews: `.github/workflows/play-reviews.yml` runs `_tools/play_reviews.py` daily and commits `assets/reviews.json` (real reviews only). Run `git pull` before pushing.
- `_template/` + `_tools/new_app.py` — add an app: `python3 _tools/new_app.py <slug> "<Name>" "<one line>"` (tests: `python3 -m unittest _tools/test_new_app.py`).
- Apps: `sixty4/` (closed testing), `wealthon/` (on Google Play), `renewly/` and `noctyl/` (hidden). The Renewly app links to its pages and to `contact/?app=renewly&topic=feedback`.
- `/apps/` is the Products page; `/products/` redirects to it.

## Rules
- The website privacy page (`privacy/`) must match the analytics the site really loads.
- Each app's privacy page must match what the app really does (data stays on the phone, no sign-in, which AI providers get what). When an app changes data handling, update its privacy page in the same change.
- Support email is support@forgeapps.in everywhere. Socials: instagram.com/forgeapps.in, YouTube @ForgeApps-sk, the Forge Apps Facebook page.
- The studio is "Forge Apps" (Google Play developer name: "Forge Apps Labs"), founded and run by Suriya Kumar. His name appears on the About page; legal pages credit "Forge Apps". No location details beyond "Made in India".
- Keep `sitemap.xml` in step when pages are added or removed. `admin/` stays out of search (robots.txt).
- Placeholders are wrapped in `<span class="todo">` (dashed yellow box); search for `class="todo"` before going live.
- Commit with clear messages; check pages at phone width before pushing.

## Location
The site lives at ~/Desktop/forge_apps_website (device_bash: $HOME/mnt/Desktop/forge_apps_website). Always work and commit here. Never create or write to a "Forge Apps" folder on the Desktop.
