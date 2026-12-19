# Forge Apps website — audit report

Scope: whole repository at `main` (105 tracked files). Method: full read of all JS/CSS/HTML/tooling, then a Playwright (Chromium 1.63) crawl of every public page at 320 / 375 / 390 / 430 / 768 / 1024 / 1280 / 1440 / 1920 px, plus targeted interaction probes.

**Legend** — *Confirmed* = reproduced by running the code. *Risk* = found by reading, not reproduced (or depends on a browser that was not available). Severity: High / Medium / Low.

---

## 1. Confirmed bugs

### B1. `_tools/new_app.py` crashes and leaves a half-created app — **High**
- **File:** `_tools/new_app.py:73` (`js.index("apps: [")`).
- **Repro:** copy `_template/`, `_tools/`, `assets/`, `sitemap.xml` to a scratch dir; `python3 _tools/new_app.py demo-app "Demo App" "A demo."`.
- **Expected:** new folder, `apps.js` entry, sitemap lines, valid JSON.
- **Actual:** `ValueError: substring not found` *after* `shutil.copytree` already created `demo-app/`. `apps.js` and `sitemap.xml` are untouched, and re-running fails with "folder already exists". `apps.js` is JSON (`"apps": [`), and the entry the script writes uses unquoted JS keys, which the admin panel cannot parse.
- **Also:** name/tagline are written into HTML unescaped; slug is not checked against reserved folders (`assets`, `admin`, `apps`, `about`, …); no duplicate check on `apps.js`; no rollback on failure; hard-coded to the repo root (not testable).
- **Fix:** parse `window.FORGE = {...};` as JSON, insert a JSON entry, write atomically *before* touching the filesystem, roll back on error, escape HTML, validate slug, `--root` option for tests.

### B2. Scroll reveal does nothing — **Medium**
- **Files:** `assets/design-system.css:751-771`, `assets/public.js:229-252`.
- `.js [data-reveal]` is `opacity:1; transform:none`, identical to `.is-visible`, so nothing ever animates. In addition `public.js` is not loaded on the home page (the only page that emits `data-reveal`, from `home-app.js:151`), so `forgeObserveReveals` never runs there at all.
- **Fix:** real hidden→visible states, gated on a `reveal-ready` class that JS adds only after the observer is wired (so a script error can never leave content hidden); no-JS, no-IntersectionObserver, reduced-motion and print all stay visible.

### B3. Home product rows render six empty fact cells and no feature chips — **Medium**
- **File:** `assets/home-app.js:139-149`.
- `apps.js` stores facts as `["Price","Free"]` arrays and `points: [...]`; the code reads `fc.k || fc.label` and `a.features`. Probe at 1280 px: `.product-ed-meta-item` ×6, all with empty text; `.product-ed-feat` ×0.
- `product.js:70` already handles both shapes for the same data; the home copy does not.
- **Fix:** accept array and object facts; fall back from `features` to `points`.

### B4. Mobile menu does not trap focus (home and shared) — **High (accessibility)**
- **Files:** `assets/home-app.js:71-93`, `assets/public.js:116-140`.
- Drawer is `role="dialog" aria-modal="true"` but the background stays focusable. Probe (390 px): open menu → 12 × Tab → focus lands on a `<button>` inside `<main>` (`03 Automation`) behind the drawer.
- Other gaps: no `inert` background; header links (logo) do not close the menu; the drawer is shown/hidden with `hidden` only, so there is no transition; hamburger→X animates `top` (layout property).

### B5. Home drawer stays open when the viewport grows to desktop — **Medium**
- **File:** `assets/home-app.js` (no `matchMedia` handler; `public.js:134-139` has one).
- **Repro:** open menu at 390 px, resize to 1280 px → `#mobile-drawer.hidden === false`, `html.no-scroll` still set: the desktop page cannot scroll.

### B6. Hero architecture: hover and click fight each other — **Medium**
- **Files:** `assets/home-app.js:117-121, 195-199, 224-228`; `ecosystem/index.html` inline script.
- Every node uses `mouseenter` **and** `click` to set the same state, and hover never reverts, so clicking is meaningless on desktop. On touch, the emulated `mouseenter` fires before `click` (double work, sticky "hover" state). The `readout` live region is announced on hover.
- The `trunk` line has no `data-core-line` key so it can never highlight; `core-line.is-active` only changes colour/width, which conveys no direction.

### B7. Decorative animations run forever, offscreen, ignoring reduced motion — **Medium**
- `home-redesign.css:87` `heroGlowDrift` (infinite, 14 s); `home-redesign.css:480-483` `stageFloat` (dead CSS, no matching markup); `index.html:143-157` and `:216-221` six SMIL `<animateMotion repeatCount="indefinite">` particles. SMIL is not affected by `prefers-reduced-motion` or by the CSS rule at `home-redesign.css:1528`. Probe: `document.getAnimations()` shows one infinite CSS animation, plus 6 `animateMotion` elements.

### B8. Legal pages overflow horizontally at 320–375 px — **Medium**
- **Files:** `assets/pages.css:2137-2141` (`grid-template-columns: 1fr` → `minmax(auto,1fr)`), `.legal-toc` / `.legal-article`.
- **Repro:** `renewly/privacy/` at 320 px: `scrollWidth` fits only because `html{overflow-x:clip}` hides it, but `.legal-toc` right edge = 389 px, `.legal-article` = 389 px at 375 px. Content is clipped. Same on `sixty4/privacy/` at 320 px.
- **Fix:** `minmax(0,1fr)`, wrap long strings.

### B9. Process progress fill is driven by an un-throttled scroll listener and animates `height` — **Low/Medium (perf)**
- `home-app.js:232-245`: `getBoundingClientRect()` on every scroll event, forever, writes `height` (layout). Step `.is-active` is hard-coded on step 1 and never changes.

### B10. Android Play Store handler on the home page loses the web fallback — **Low**
- `home-app.js:331-341` rewrites to `market://` without a fallback; `public.js:304-314` uses a proper `intent://…;S.browser_fallback_url=…`. On Android devices without the Play app the home buttons do nothing.

### B11. Scroll-depth listener in `consent.js` forces layout on every scroll — **Low (perf)**
- `consent.js:110-114` reads `scrollHeight` on each scroll event, un-throttled, and never detaches after the last mark.

### B12. Missing canonical URLs — **Low (SEO)**
- `renewly/{delete-account,privacy,terms}/`, `sixty4/{delete-account,privacy,terms}/` have no `<link rel=canonical>` (404.html intentionally none).

### B13. Header scroll state only exists on the home page — **Low**
- `.site-header.is-scrolled` lives in `home-redesign.css:9`, which is loaded only by `index.html`; the JS toggle exists only in `home-app.js`.

---

## 2. Potential issues (not reproduced / need owner decision)

| # | Item | Notes |
|---|------|-------|
| R1 | `noctyl/index.html` links `../noctyl/privacy/`, `terms/`, `delete-account/` → 404 | App is `hidden:true`, page still publicly reachable. Needs real legal pages written by owner; not generated here. |
| R2 | `renewly/` is `hidden:true` but its pages are reachable and absent from `sitemap.xml` | Consistent with "hidden" but it is not `noindex`. Owner decision. |
| R3 | Images without width/height (insights ×7, updates ×8, wealthon ×7, renewly ×2, reviews ×2, sixty4 ×1) | Mostly 20–26 px decorative icons injected by JS; tiny CLS risk. Fixed for icons that are generated in `product.js`. |
| R4 | iOS Safari scroll lock (`html{overflow:hidden}`) | Cannot be tested here (no WebKit). Mitigated with body lock + `overscroll-behavior`. **Untested on device.** |
| R5 | `CLAUDE.md` / `README.md` are stale (`site.js`, `frost.css`, `workshop.css`, `home.js`, `v3.*` do not exist) | Docs updated for the generator note only; wider rewrite is out of scope. |
| R6 | `admin/admin.js` builds UI with `innerHTML` in 12 places | Values go through `esc()`; owner-only tool behind a token. No defect found; not exercised against the GitHub API (needs a token). |
| R7 | Google Fonts CSS is render-blocking, 3 families × 8 weights | `display=swap` and preconnect exist. Left as is (no self-hosting without owner decision). |
| R8 | `consent.js` loaded from `public.js` with `defer` appended late | Works; banner appears after DOMContentLoaded. |
| R9 | `https://i.ytimg.com` thumbnails fail in this sandbox | Network-policy only; not a site bug. |

---

## 3. Animation inventory (before)

| Where | What | Duration | Purpose | Verdict |
|---|---|---|---|---|
| `design-system.css:751` | `[data-reveal]` opacity/transform transition | 250 ms | Scroll reveal | **Ineffective** (B2) |
| `home-redesign.css:196-202` | `heroEnter` translateY(8px), stagger 50 ms, always opaque | 450 ms | Hero entrance | Too subtle, no fade; stage tied to same stagger index as lead |
| `home-redesign.css:87` | `heroGlowDrift` infinite alternate | 14 s | Decoration | Remove (continuous, no purpose) |
| `home-redesign.css:261` | `coreDraw` – all 7 lines draw together, hard-coded 260 dash | 900 ms | Architecture | Replace with ordered draw using `pathLength` |
| `index.html` SMIL ×6 | Moving dots on lines | 3.4–4.8 s ∞ | Decoration | Replace with flow only on active line, paused offscreen, off for reduced motion |
| `home-redesign.css:480` | `stageFloat` | 7 s ∞ | **Dead CSS** (no markup) | Remove |
| `home-redesign.css:262,874,1081,…` | stroke transitions | 200–250 ms | State change | Keep, tokenise |
| `design-system.css:524` | Hamburger `top`/transform | 150 ms | Menu icon | Move to transforms |
| `design-system.css` `.btn`, `.text-link`, `.site-nav-link` | colour/transform transitions | 150 ms | Feedback | Keep, tokenise; add `:active` |
| `home-redesign.css:592,1154`, `pages.css:534,1067,2284` | Card border/shadow/transform | 200–250 ms | Hover | Tokenise, unify lift to 2 px |
| `home-redesign.css:977` | Process fill `height` 300 ms | – | Progress | Move to `transform: scaleY` |
| `consent.js:58` | `facin` banner enter | 250 ms | Banner | Keep |
| `pages.css` carousel/lightbox/FAQ/ledger | Various | ≤250 ms | Micro-interactions | Keep; covered by global reduced-motion rule |

Reduced-motion coverage before: `design-system.css:762` (reveal only) and `home-redesign.css:1528` (three classes). SMIL, `coreDraw`, `scroll-behavior` on programmatic `scrollBy` (handled in JS) were not covered.

---

## 4. Accessibility findings
- Mobile menu: focus not trapped, background not inert, logo link does not close (B4/B5).
- Architecture readouts are `aria-live=polite` and update on hover (B6) → noisy for pointer + screen-reader users.
- Home product `<dl>` rendered empty `<dt>/<dd>` pairs (B3).
- Focus-visible styles exist for buttons/links (`design-system.css`); the architecture nodes rely on hover colours — an explicit `:focus-visible` ring is added.
- Landmarks, one `<h1>`, `lang`, skip link present on every audited page. No duplicate IDs found on any page.

## 5. Performance findings
- Scroll listeners: `home-app.js` header (cheap, passive, but unthrottled), `home-app.js` process (layout read per event), `consent.js` scroll depth (layout read per event). `public.js` has none but also has no header state.
- Infinite offscreen animations (B7).
- `backdrop-filter: blur(8px)` on the sticky header (`design-system.css:408`) forces a composited blur layer on every scroll frame on low-end phones; header is already 96 % opaque. Left in place (visual identity), noted.
- No unused libraries; total JS is ~85 KB unminified. Fonts are the largest critical-path cost (R7).

## 6. Responsive findings
- All 24 audited pages: no horizontal overflow at any width except legal pages (B8). Home hero, architecture board and product rows verified at 320 px after changes (see implementation report).

## 7. SEO
- Titles, descriptions, one `<h1>`, `<main>` on every page. Canonical missing on six legal pages (B12). `robots.txt` and `sitemap.xml` are valid; `renewly/` intentionally absent (R2).
