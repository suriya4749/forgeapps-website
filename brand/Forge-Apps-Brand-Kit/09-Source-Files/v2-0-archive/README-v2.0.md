# Forge Apps — Brand Kit v2.0

The refined Forge Apps identity: the forged, hammer-crossbar **F** and the **forgeapps** code wordmark, in Deep Navy `#0F172A`, Electric Blue `#2563EB`, Light Blue `#60A5FA` and White `#FFFFFF`.

Read `08-Brand-Guidelines/Forge-Apps-Brand-Guidelines.pdf` before using the logo. Prefer **SVG** wherever it's accepted; use **PNG** only where it isn't.

**Light** files are for white and light backgrounds; **dark** files are for navy and other dark backgrounds.

## 01-Primary-Logo — the default logo
| File | Use |
|---|---|
| `forgeapps-logo-horizontal-light.svg` / `.png` | Main logo on white or light backgrounds: website header, documents, slides. |
| `forgeapps-logo-horizontal-dark.svg` / `.png` | Main logo on navy or dark backgrounds. |

The PNGs come at 600, 1200 and 2400 px wide (`@600w`, `@1200w`, `@2400w`), with transparent backgrounds. Clear space is already included.

## 02-Logo-Variations
| File | Use |
|---|---|
| `forgeapps-logo-stacked-light/dark` | Square or narrow spaces: splash screens, posters, merchandise. |
| `*-on-white.png`, `*-on-navy.png` (+ `.svg`) | Ready-made images with a solid background, for slides, posts and anywhere a transparent file causes problems. |

## 03-Brand-Symbol
| File | Use |
|---|---|
| `forgeapps-symbol-light/dark` (SVG, PNG 128–1024) | The F on its own: where the name is already nearby, watermarks, small spaces. |

## 04-Monochrome
| File | Use |
|---|---|
| `*-navy`, `*-white`, `*-black` | One-colour logo, stacked logo and symbol for one-colour print, engraving and coloured backgrounds. Use the white version on Electric Blue. |

## 05-App-Icons
| File | Use |
|---|---|
| `play-store-icon-512.png` | Google Play Console app icon. Upload as is; Google rounds the corners. |
| `play-store-icon-512-light.png` | Light alternative, where a white icon is needed. |
| `ios-app-icon-1024.png` | Apple App Store icon. |
| `android-adaptive/` | Android adaptive icon layers (108 dp canvas, 432 px): `ic_launcher_foreground`, `ic_launcher_background` and `ic_launcher_monochrome` (Android 13+ themed icons). |
| `app-icon-master.svg` | Vector master for making other icon sizes. |

## 06-Favicons — website icons
| File | Use |
|---|---|
| `favicon.ico` | Classic favicon; holds the pixel-drawn 16, 32 and 48 px versions. |
| `favicon.svg` | Modern browsers; switches to white and Light Blue in dark mode. |
| `favicon-16/32/48.png` (+ `.svg`) | Pixel-drawn small sizes; sharp at exact size. |
| `apple-touch-icon.png` (180) | iPhone and iPad home screen. |
| `android-chrome-192.png`, `android-chrome-512.png`, `site.webmanifest` | Android home screen / installed web app. |

Add these to the website's `<head>`:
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
`Forge-Apps-Brand-Guidelines.pdf` (print and share) and `.html` (opens in a browser, with live fonts). It covers construction, colour, typography, clear space, minimum sizes, backgrounds, incorrect use, and digital and icon rules.

## 09-Source-Files
| Item | Contents |
|---|---|
| `original-v1/` | The previous logo kit, unchanged, for reference. |
| `symbol-construction-grid.svg` | The symbol on its 4-unit grid. |
| `build-scripts/` | The scripts that generate every file, so the kit can be rebuilt exactly. |
| `font-license/` | Licence for JetBrains Mono, the wordmark's typeface (SIL Open Font License 1.1). |

## Quick rules
- Never stretch, recolour, rotate, add effects to, or retype the logo.
- Keep clear space equal to the symbol's stem width.
- Minimum sizes: horizontal logo 120 px, stacked logo 80 px, symbol 24 px (use the favicons below that).
- Never use Light Blue on white, or Electric Blue on navy.
