# Forge Apps — Brand Kit v2.1

The Forge Apps identity: the forged, hammer-crossbar **F** and the **forgeapps** code wordmark, in Deep Navy `#0F172A`, Electric Blue `#2563EB`, Light Blue `#60A5FA` and White `#FFFFFF`.

Read `08-Brand-Guidelines/Forge-Apps-Brand-Guidelines.pdf` before using the logo, and see `08-Brand-Guidelines/Forge-Apps-Brand-Presentation.pdf` for the identity in use. Prefer **SVG** wherever it is accepted; use **PNG** only where it is not. **Light** files are for white and light backgrounds; **dark** files are for navy and other dark backgrounds.

**Naming:** logo PNGs end in `@1200w` (width in px), square assets in `-512` (size in px), `-compact-` for the small-size logo, `favicon-tile-` for tile-backed favicons. Details in the guidelines, appendix.

## 01-Primary-Logo — the default logo
| File | Use |
|---|---|
| `forgeapps-logo-horizontal-light.svg` | Main logo on white or light backgrounds: website header, documents, slides. |
| `forgeapps-logo-horizontal-dark.svg` | Main logo on navy or dark backgrounds. |
| `forgeapps-logo-horizontal-light@600w.png`, `forgeapps-logo-horizontal-light@1200w.png`, `forgeapps-logo-horizontal-light@2400w.png` | PNG exports, transparent. |
| `forgeapps-logo-horizontal-dark@600w.png`, `forgeapps-logo-horizontal-dark@1200w.png`, `forgeapps-logo-horizontal-dark@2400w.png` | PNG exports, transparent. |

Clear space is built into every file. Minimum: 26 px high (about 107 px wide); below that use the compact logo.

## 02-Logo-Variations
| File | Use |
|---|---|
| `forgeapps-logo-horizontal-compact-light.svg`, `forgeapps-logo-horizontal-compact-dark.svg` | Small-size logo: same design, letters spaced wider. Use below 26 px high (mobile navigation). Minimum 22 px high. PNGs at `@240w`, `@480w`, `@960w`. |
| `forgeapps-logo-stacked-light.svg`, `forgeapps-logo-stacked-dark.svg` | Square or narrow spaces: splash screens, posters, merchandise. PNGs at `@480w`, `@960w`, `@1920w`. |
| `forgeapps-logo-horizontal-on-white.png`, `forgeapps-logo-horizontal-on-navy.png`, `forgeapps-logo-stacked-on-white.png`, `forgeapps-logo-stacked-on-navy.png` | Ready-made images with a solid background (each also as `.svg`): slides, posts, anywhere a transparent file causes problems. |

## 03-Brand-Symbol
| File | Use |
|---|---|
| `forgeapps-symbol-light.svg`, `forgeapps-symbol-dark.svg` | The F on its own: where the name is nearby, watermarks, small spaces. PNGs at `-128`, `-256`, `-512`, `-1024`. |

## 04-Monochrome
| File | Use |
|---|---|
| `forgeapps-logo-horizontal-navy.svg`, `forgeapps-logo-horizontal-white.svg`, `forgeapps-logo-horizontal-black.svg` | One-colour logos for one-colour print, engraving and coloured backgrounds. Use white on Electric Blue. PNGs at `@1200w`, `@2400w`. |
| `forgeapps-logo-stacked-navy.svg`, `forgeapps-logo-stacked-white.svg`, `forgeapps-logo-stacked-black.svg` | One-colour stacked logos (PNG `@960w`). |
| `forgeapps-symbol-navy.svg`, `forgeapps-symbol-white.svg`, `forgeapps-symbol-black.svg` | One-colour symbols (PNG `-512`). |

## 05-App-Icons
| File | Use |
|---|---|
| `play-store-icon-512.png` | Google Play Console app icon (navy). Upload as is; Google rounds the corners. |
| `play-store-icon-512-light.png` | Light alternative where a white icon is needed. |
| `ios-app-icon-1024.png` | Apple App Store icon. |
| `ic_launcher_foreground.png`, `ic_launcher_background.png`, `ic_launcher_monochrome.png` (folder `android-adaptive/`) | Android adaptive icon layers (108 dp canvas, 432 px; the symbol stays inside the 66 dp safe zone). The monochrome layer is for Android 13+ themed icons. |
| `app-icon-master.svg` | Vector master for other icon sizes. |

## 06-Favicons — website icons
| File | Use |
|---|---|
| `favicon.ico` | Classic favicon: tile-backed, pixel-drawn 16, 32 and 48 px. |
| `favicon.svg` | Modern browsers: tile-backed vector favicon. Reads on light and dark browser tabs. |
| `favicon-tile-16.png`, `favicon-tile-32.png`, `favicon-tile-48.png` | Pixel-drawn tile favicons (each also as `.svg`). |
| `favicon-16.png`, `favicon-32.png`, `favicon-48.png` | Transparent navy favicons. Light surfaces only: they vanish on dark tabs. |
| `favicon-adaptive.svg` | Switches colour with the operating-system theme. Not recommended as the main favicon (browser theme can differ). |
| `apple-touch-icon.png` | 180 px iPhone/iPad home screen icon. |
| `android-chrome-192.png`, `android-chrome-512.png`, `site.webmanifest` | Android home screen / installed web app. |

Add to the website's `<head>`:
```html
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
```

## 07-Social-Media
| File | Use |
|---|---|
| `social-avatar-1080.png` | Profile picture for Instagram, YouTube, Facebook, LinkedIn and X. Safe for circular crops. |
| `play-feature-graphic-1024x500.png` | Google Play feature graphic. |
| `og-image-1200x630.png` | Link-preview image (`og:image`) for the website. |

## 08-Brand-Guidelines
`Forge-Apps-Brand-Guidelines.pdf` and `Forge-Apps-Brand-Guidelines.html`: how to use the identity (A4). `Forge-Apps-Brand-Presentation.pdf` and `Forge-Apps-Brand-Presentation.html`: the identity shown in use (16:9), using the real kit files.

## 09-Source-Files
| Item | Contents |
|---|---|
| `original-v1/` | The first logo kit, unchanged. Checksums in `qa/original-v1.sha256`. |
| `v2-0-archive/` | The v2.0 kit as delivered before the v2.1 refinements, for comparison. |
| `symbol-construction-grid.svg` | The symbol on its 4-unit grid. |
| `build-scripts/` | Scripts that generate every file so the kit can be rebuilt exactly. |
| `qa/` | `qa_kit.py` (automated checks) and `QA-REPORT.md` (latest results). |
| `font-license/` | Licence for JetBrains Mono, the wordmark typeface (SIL Open Font License 1.1). |

## Quick rules
- Never stretch, recolour, rotate, add effects to, or retype the logo.
- Keep clear space equal to the symbol's stem width.
- Minimum sizes: horizontal logo 26 px high, compact logo 22 px high, stacked logo 80 px wide, symbol 24 px high. Below that, use the pixel-drawn favicons.
- Never use Light Blue on white, or Electric Blue on navy.
- Use the tile-backed favicons, not the transparent ones, for browser tabs.
