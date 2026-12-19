# QA report

Kit: `Forge-Apps-Brand-Kit`

**Result: ALL CHECKS PASSED** (17 checks)

| Result | Area | Check | Detail |
|---|---|---|---|
| PASS | SVG | 43 SVG files: valid XML, viewBox, size, title, no raster/text/gradient, palette colours only | [] |
| PASS | PNG | 60 PNG files: dimensions match names | [] |
| PASS | PNG | transparent files transparent, solid files solid | [] |
| PASS | PNG | colours: at least 97% of opaque pixels are exact palette values (rest is anti-aliasing) | [] |
| PASS | PNG | no logo, symbol or icon content touching or clipped by an edge | [] |
| PASS | Favicon | sizes 16, 32, 48 (plain and tile), 180, 192, 512 present and exact | [] |
| PASS | Favicon | favicon.ico contains 16, 32 and 48 px frames identical to the tile masters | [(16, 16), (32, 32), (48, 48)] |
| PASS | Favicon | tile favicons are pixel-aligned (no anti-aliased edge pixels) | 0 soft pixels |
| PASS | Favicon | tile favicon contains white/Light Blue pixels so it reads on dark tabs | 50 px |
| PASS | Android | adaptive layers 432 px (108 dp), foreground/monochrome inside the 66 dp safe circle | [] |
| PASS | App icon | iOS icon 1024x1024, opaque; Play icon 512x512, opaque, no pre-rounded corners | corners are solid navy |
| PASS | Originals | original-v1: all 17 files present and byte-identical to the checksums | [] |
| PASS | References | README: all 59 referenced files exist | [] |
| PASS | References | Guidelines: 20 referenced files exist | [] |
| PASS | References | Presentation: all 54 linked images exist | [] |
| PASS | Naming | file names use only letters, digits, - _ . @ | [] |
| PASS | Guidelines | PDF has 14 pages for 14 sections (no overflow) |  |
