# Forge Apps website — improvement plan

Branch: `fix/website-quality-animation-improvements`. Plain HTML/CSS/JS only; no new dependencies, no build step. IDs refer to `WEBSITE-AUDIT-REPORT.md`.

## Part A — Essential bug fixes

| # | Issue | Solution | Files | Risk | Expected result | Test |
|---|---|---|---|---|---|---|
| A1 | B1 generator crash | Parse/emit JSON `window.FORGE`, validate slug (reserved names, duplicates), escape HTML, build in memory first, rollback on error, `--root` for fixtures | `_tools/new_app.py`, `CLAUDE.md` note, new `_tools/test_new_app.py` | Low — tool only | Generates folder + valid JSON entry + sitemap, no duplicates, clear errors | Unit tests on a temp copy; JSON round-trip; `node` parse of result |
| A2 | B2 reveal | Hidden/visible CSS states gated on `.reveal-ready`; one shared observer in `public.js`, also loaded on home; auto-tag a short list of section selectors; per-sibling stagger via `--reveal-i` | `design-system.css`, `public.js`, `index.html`, `home-app.js`, `product.js` | Medium — content could hide if gating wrong | Below-fold blocks fade/translate in once; nothing hidden without JS / without IO / reduced motion / print | Playwright: no-JS context, IO deleted, reduced motion, scroll-through, element count hidden = 0 at end |
| A3 | B4/B5/B10 nav | One shared nav controller in `public.js` (home reuses it): focus in, trap, `inert` background, Esc, return focus, logo/links close, desktop `matchMedia` close, scroll lock, animated open/close, ARIA sync, no duplicate listeners | `public.js`, `home-app.js`, `index.html`, `design-system.css` | Medium | Same markup, all behaviours of Issue C satisfied | Playwright keyboard/touch tests at 390 px, resize test |
| A4 | B3 home facts | Accept array/object facts; `features` → `points` fallback | `home-app.js` | Low — makes already-intended content appear | No empty `<dl>` cells | DOM probe |
| A5 | B8 legal overflow | `minmax(0,1fr)`, `overflow-wrap:anywhere` on legal text | `pages.css` | Low | No clipped content 320–375 px | Audit crawl |
| A6 | B9/B11/Issue D scroll work | rAF-throttled, IO-gated process progress; header state via IntersectionObserver sentinel (no scroll listener); scroll-depth rAF + detach | `home-app.js`, `public.js`, `consent.js` | Low | No per-event layout reads | Listener count probe; trace |
| A7 | B12 canonicals | Add canonical to six legal pages | 6 HTML files | Low | Valid canonical | Crawl |
| A8 | B7 continuous motion | Remove glow drift, dead `stageFloat`, SMIL dots | `home-redesign.css`, `index.html` | Low | `getAnimations()` has no infinite items at rest | Probe |

## Part B — Animation system (visual enhancements)

| # | Change | Solution | Files | Risk | Test |
|---|---|---|---|---|---|
| B-1 | Tokens | `--dur-press/hover/nav/reveal/hero/arch`, `--ease-out/in-out`, `--reveal-distance`, `--stagger-step`, `--lift`, focus ring token | `tokens.css` | Low | Visual diff |
| B-2 | Hero entrance | Opacity + 10 px translate, 70 ms stagger across eyebrow → h1 → lead → CTAs → positioning; stage enters with lead; ≤ 700 ms total; content never hidden if animation absent | `home-redesign.css` | Low | Screenshot frames; CLS probe |
| B-3 | Hero architecture | Lines draw in order (`pathLength=1`), nodes fade in after their line, active node/line/readout title change together, directional flow overlay on the **active** line only (CSS dashes, paused offscreen via IO, off for reduced motion); hover = preview, click/Enter = commit, pointer-leave reverts; `:focus-visible` ring | `index.html`, `home-redesign.css`, `home-app.js` | Medium | Mouse/keyboard/touch Playwright tests |
| B-4 | Shared-engineering board + ecosystem page | Same selector controller (`forgeBindSelector`), bridge line colour/width transitions and flow only on active | `home-app.js`, `ecosystem/index.html`, `home-redesign.css` | Low | Same |
| B-5 | Cards & buttons | Unified 2 px lift on `transform`, border/shadow transitions, icon nudge, `:active` press, focus ring; no layout movement | `design-system.css`, `home-redesign.css`, `pages.css` | Low | Hover screenshots; layout-shift probe |
| B-6 | Scroll sections | Reveal on section headers, principle rows, company principles, process steps, update rows, eco board, closing panel, app rows, plan cards, review cards; process line `scaleY` + step activation | `public.js`, `home-app.js`, CSS | Low | Scroll-through test |
| B-7 | Header & menu | Header state on all pages; transform-based hamburger→X; drawer opacity/translate 240 ms | CSS + `public.js` | Low | Visual + a11y tests |
| B-8 | Micro-interactions | Filter chips/pressed states, form error shake-free fade, carousel/lightbox already ≤ 250 ms; global `prefers-reduced-motion` safety net | `design-system.css`, `pages.css` | Low | Reduced-motion crawl |

## Out of scope (reported, not changed)
Noctyl legal pages (R1), `renewly` indexing policy (R2), self-hosting fonts (R7), a full rewrite of stale `CLAUDE.md`/`README.md` (R5), live `main` push (not permitted; this session also has read-only GitHub access).

## Verification plan
`node --check` for every JS file; `python3 -m py_compile` + unit tests for the generator; Playwright crawl of every page at nine widths (overflow, console errors, dup IDs, links); interaction suites for nav, architecture, reveal, filters, contact form, consent; reduced-motion and no-JS contexts; honest list of what could not be run (WebKit/Firefox/Edge, iOS Safari, admin → GitHub publish, GitHub Actions).
