# Build scripts

Every asset in this kit is generated from one geometry file, so all variations stay identical.

- `brandcore.py`: the symbol geometry (4-unit grid), colours and wordmark spacing (JetBrains Mono Bold outlines with optical spacing).
- `build.py`: writes every SVG and the list of PNGs to render.
- `rend2.js`: renders the PNGs with Playwright/Chromium.
- `guide.py` + `pdf.js`: build the A4 brand guidelines (HTML and PDF). `pres.py` + `pdf2.js`: build the 16:9 brand presentation.

To rebuild: Python 3 with `fonttools` and `pillow`, Node with `playwright`, and `JetBrainsMono-Bold.ttf` from github.com/JetBrains/JetBrainsMono. The paths at the top of the scripts point to the machine they were made on; change them to your own folders.
