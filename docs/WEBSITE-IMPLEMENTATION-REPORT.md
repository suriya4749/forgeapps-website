# Forge Apps website — implementation report

Branch: `fix/website-quality-animation-improvements` (local; see "Deployment" for the push status). Plain HTML/CSS/JS, no new dependencies, no build step. Audit: `WEBSITE-AUDIT-REPORT.md`; plan: `WEBSITE-IMPROVEMENT-PLAN.md`.

## 1. Bugs fixed

| ID | Fix |
|---|---|
| B1 | `_tools/new_app.py` rewritten: parses/writes JSON `window.FORGE`, inserts the entry, re-parses before saving, validates slug (reserved names, duplicates in folder and in `apps.js`), HTML-escapes name/tagline, skips sitemap URLs already present, rolls back on any failure, `--root` option. 8 unit tests in `_tools/test_new_app.py` (temp copy only). |
| B2 | Scroll reveal now works: hidden→visible states gated by `html.reveal-ready`, one shared IntersectionObserver, auto-tagging of section selectors, sibling stagger, attribute released after the transition so hover transitions are unaffected. Content stays visible with no JS, no IntersectionObserver, a crashed `public.js`, reduced motion and print. |
| B3 | Home product rows: facts (`["Label","Value"]` pairs) and `points` chips now render (before: 6 empty `<dt>/<dd>` cells). Note this makes up to 3 existing feature points per product visible on the home page; they were the intended content of that component. |
| B4/B5/B10 | One shared mobile-menu controller (home + all pages): focus enters menu, Tab/Shift+Tab trapped, background `inert`, Esc closes and returns focus, link / logo / outside click closes, closes at ≥ 961 px, scroll lock (`html` + `body`), `pageshow` guard for back/forward cache, ARIA synced. Home Play-store handler now uses the shared `intent://` with web fallback. |
| B6 | Architecture diagrams use one controller (`forgeBindSelector`): mouse hover = preview, click/Enter/Space = commit, leaving reverts, touch never relies on hover, keyboard focus alone changes nothing, live region only announces commits. |
| B7 | Removed infinite glow drift, dead floating-phone CSS and 6 SMIL particles. Looping flow now exists only on the active line, pauses offscreen, and is off for reduced motion. |
| B8 | Legal pages no longer overflow at 320–375 px (`minmax(0,1fr)`, `overflow-wrap`). |
| B9/B11 | Process progress: `transform: scaleY`, rAF-throttled, scroll listener only while the section is visible, step highlighting. Consent scroll-depth: rAF-throttled and detaches after the last mark. |
| B12 | Canonical URLs on the six renewly/sixty4 legal pages. |
| B13 | Header scroll state on every page via an IntersectionObserver sentinel (no scroll listener). |
| R3 | `width`/`height` on injected 20 px icon images in `product.js`. |

## 2. Animation improvements
- **Tokens** (`tokens.css`): `--dur-press 160 / hover 200 / nav 240 / arch 280 / reveal 480 / hero 600 ms`, `--ease-out`, `--ease-in-out`, `--reveal-distance`, `--hero-distance`, `--stagger-step`, `--lift`.
- **Hero**: eyebrow → h1 → lead → buttons → positioning → architecture panel, fade + 10 px settle, 70 ms stagger, 600 ms each; text is visible within ~100 ms; CLS measured 0.
- **Hero architecture**: ordered line draw (normalised `pathLength`), centre block then nodes fade in, output chip last (whole sequence ≈ 1.2 s, the headline is not waiting on it); active node + line + flow + readout title change together; directional flow from the core outward on the active line and trunk only.
- **Shared-engineering board** and **ecosystem page**: same selector model; flow runs foundation → products on the active bridge line.
- **Cards/buttons**: tokenised transitions, 1 px button lift + arrow nudge, `:active` press, chip press, small icon scale on product rows, 2 px lift on small cards; nothing reflows.
- **Scroll**: section headers, principle rows, process steps, update rows, product rows, plan/review cards etc. reveal once.
- **Navigation**: transform-only hamburger→X, drawer opacity/translate 240 ms, header shadow state everywhere.
- **Reduced motion**: global safety net in `design-system.css` plus specific rules; no content hidden, no running animations, `scroll-behavior:auto`.

## 3. Files
Modified: `CLAUDE.md`, `.gitignore`, `_tools/new_app.py`, `assets/{tokens,design-system,home-redesign,pages}.css`, `assets/{public,home-app,product,consent}.js`, `index.html`, `ecosystem/index.html`, six legal pages (`renewly/*`, `sixty4/*`).
New: `_tools/test_new_app.py`, `docs/WEBSITE-{AUDIT-REPORT,IMPROVEMENT-PLAN,IMPLEMENTATION-REPORT}.md`.
`index.html` now also loads `assets/public.js` (before `home-app.js`); `home-app.js` no longer duplicates nav, analytics, tracking, footer hydration or the Android handler.

## 4. Tests executed (all against `python3 -m http.server`, Chromium 1.63 via Playwright)

| Check | Result |
|---|---|
| `node --check` on all 9 JS files | pass |
| `py_compile` on `_tools/*.py`; `unittest _tools/test_new_app.py` | pass, 8/8 |
| Workflow YAML parse; `.github` copy identical to `_tools/play-reviews.yml` | pass |
| Tag-balance check on 25 HTML files | no problems (not a full W3C validation — no validator available offline) |
| Crawl of 25 pages × 9 widths (320…1920): overflow, console/page errors, failed requests, duplicate IDs, canonical/description/h1/main, internal links | No overflow, no duplicate IDs, no JS errors. Remaining: `noctyl/` legal links 404 (hidden app, R1), 3rd-party thumbnail requests blocked by the sandbox, small injected icons on `updates/`, `insights/` partly still lack attributes in markup written by other templates |
| Interaction suite (`suite.js`, 90 checks): mobile menu on `/`, `/about/`, `/apps/` (open, focus, trap ×2 directions, inert, Esc, focus return, link/logo/outside click, desktop resize, double toggle); hero architecture with mouse, keyboard and touch; eco board; ecosystem page; reveal with scroll, reduced motion, IntersectionObserver deleted, JS disabled, `public.js` crash; header state; scroll-listener count; apps search/filter/empty state; contact validation + mocked success | 90/90 |
| Consent (12 checks): banner, default denied, Reject, reopen from footer, Customise, Save, withdraw, reload, Accept, scroll-depth after full scroll | 12/12 |
| Product pages (wealthon, sixty4): carousel tiles, lightbox next/prev/Esc, Play CTA state, video click → nocookie iframe, legal links, nothing stuck hidden; admin sign-in screen loads and parses `apps.js` | pass, except two artifacts of the test (a deliberately hidden feature-tour image, and a `localStorage` error from my seeding script inside a blocked iframe) |
| CLS on home incl. full scroll | 0 |

Honesty notes: three of the 90 checks failed on first run (a smooth-scroll hover preview, a viewport-height assumption and entrance timing) and I corrected the **tests**, not the site, after confirming the behaviour was intended; I did tighten the hero-diagram entrance timing in CSS at the same time (≈ 1.6 s → ≈ 1.2 s).

## 5. Not tested / limitations
- **Browsers**: only Chromium was available. Firefox, Safari/WebKit, Edge and **iOS Safari** were not run. iOS scroll lock (`overflow:hidden` on `html`+`body`, `overscroll-behavior`) and `inert` support (Safari ≥ 15.5) need a real-device check.
- **Real touch devices**: touch was emulated (`hasTouch`), not a physical device.
- **Admin publish / GitHub API / image upload** were not exercised (needs the owner's token); only the sign-in screen and data parsing were tested.
- **Play reviews workflow** (`play-reviews.yml`) was not run (needs `PLAY_SERVICE_ACCOUNT_JSON` and a push); only its YAML and Python syntax were checked.
- **Contact form** was tested against a mocked endpoint; no real submission was made. GA4 loading on `forgeapps.in` was not exercised (localhost is not the live host).
- YouTube thumbnails/embeds and Google Fonts are blocked in this sandbox, so font rendering is from fallbacks here.
- Core Web Vitals other than CLS (LCP/INP) were not measured with field data.
- Not addressed: Noctyl legal pages (R1), `renewly` indexing policy (R2), self-hosted fonts (R7), `backdrop-filter` on the header, full rewrite of stale README/CLAUDE.md.

## 6. Deployment recommendations
1. Review the branch diff, then merge via a pull request into `main` (GitHub Pages deploys on push to `main`; nothing was pushed to `main`).
2. After deploy, check on a real iPhone and an Android phone: open/close the menu, tap architecture nodes, scroll the home page, and open `/renewly/privacy/` at 320–375 px.
3. Check the cookie banner and an Accept → GA4 request once on `forgeapps.in`.
4. Decide on R1/R2 (Noctyl legal pages, Renewly indexing).
5. Optional follow-ups: self-host Inter/Space Grotesk/JetBrains Mono (or trim weights), replace `backdrop-filter` with a solid header on low-end devices.
