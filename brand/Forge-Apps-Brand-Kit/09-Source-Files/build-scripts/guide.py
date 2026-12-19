import re,itertools
K='/tmp/claude-0/s/066700055844/scratchpad/Forge-Apps-Brand-Kit'
cnt=itertools.count()
def emb(rel,style=""):
    s=open(f'{K}/{rel}').read().strip(); n=next(cnt)
    s=s.replace('id="title"',f'id="t{n}"').replace('aria-labelledby="title"',f'aria-labelledby="t{n}"')
    s=re.sub(r' width="[^"]*" height="[^"]*"',' ',s,count=1)
    return s.replace('<svg ',f'<svg style="display:block;{style}" ',1)
def png(rel,style=""): return f'<img src="../{rel}" alt="" style="display:block;{style}">'
NAVY="#0F172A";BLUE="#2563EB";LB="#60A5FA"
H=emb('01-Primary-Logo/forgeapps-logo-horizontal-light.svg','width:100%')
HD=emb('01-Primary-Logo/forgeapps-logo-horizontal-dark.svg','width:100%')
def wrongs():
    base=lambda st,bg="#fff",extra="": f'<div class="wr"><div class="wrbox" style="background:{bg}">{emb("01-Primary-Logo/forgeapps-logo-horizontal-light.svg","width:82%;"+st)}{extra}</div>'
    items=[("transform:scaleX(1.35)","Don't stretch or squash the logo."),
           ("filter:hue-rotate(150deg)","Don't change the colours."),
           ("transform:rotate(-12deg)","Don't rotate or tilt it."),
           ("filter:drop-shadow(4px 6px 4px rgba(0,0,0,.45))","Don't add shadows, glows or 3D effects."),
           (None,"Don't retype the wordmark in another font."),
           (None,"Don't use the light logo on dark or busy backgrounds.")]
    out=''
    for i,(st,cap) in enumerate(items):
        if i==4:
            box=f'<div class="wrbox" style="background:#fff"><div style="display:flex;align-items:center;gap:10px">{emb("03-Brand-Symbol/forgeapps-symbol-light.svg","width:38px")}<span style="font:700 30px Georgia,serif;color:{NAVY}">forge<span style="color:{BLUE}">apps</span></span></div></div>'
        elif i==5:
            box=f'<div class="wrbox" style="background:linear-gradient(135deg,#1E293B,#334155 50%,#0F172A)">{emb("01-Primary-Logo/forgeapps-logo-horizontal-light.svg","width:82%")}</div>'
        else:
            box=f'<div class="wrbox">{emb("01-Primary-Logo/forgeapps-logo-horizontal-light.svg","width:72%;"+st)}</div>'
        out+=f'<div class="wr">{box}<p><b class="x">✕</b> {cap}</p></div>'
    return out
CSS='''
@page{size:A4;margin:0}
*{box-sizing:border-box}body{margin:0;font-family:Inter,system-ui,sans-serif;color:#0F172A;background:#E2E8F0}
.pg{width:210mm;min-height:297mm;background:#fff;margin:0 auto 10mm;padding:18mm 18mm 16mm;page-break-after:always;position:relative}
.pg:last-child{page-break-after:auto}
@media print{body{background:#fff}.pg{margin:0}}
h1{font:600 34pt 'Space Grotesk',sans-serif;letter-spacing:-.02em;margin:0 0 4mm}
h2{font:600 20pt 'Space Grotesk',sans-serif;letter-spacing:-.015em;margin:0 0 5mm}
h3{font:600 11.5pt 'Space Grotesk',sans-serif;margin:6mm 0 2mm}
p,li,td{font-size:9.8pt;line-height:1.55;color:#334155}
.eyebrow{font:600 8pt 'JetBrains Mono',monospace;letter-spacing:.14em;color:#2563EB;margin-bottom:3mm}
.foot{position:absolute;left:18mm;right:18mm;bottom:9mm;display:flex;justify-content:space-between;font:500 7.5pt 'JetBrains Mono',monospace;color:#94A3B8}
.panel{border:1px solid #E2E8F0;border-radius:4mm;padding:8mm;display:flex;align-items:center;justify-content:center}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:5mm}.g3{display:grid;grid-template-columns:repeat(3,1fr);gap:5mm}
table{width:100%;border-collapse:collapse;margin-top:2mm}td,th{text-align:left;padding:2.2mm 2mm;border-bottom:1px solid #E2E8F0;vertical-align:top}
th{font:600 7.5pt 'JetBrains Mono',monospace;letter-spacing:.08em;color:#64748B}
code{font:500 8.6pt 'JetBrains Mono',monospace;background:#F1F5F9;padding:.4mm 1.2mm;border-radius:1mm;color:#0F172A}
pre{font:500 8pt/1.5 'JetBrains Mono',monospace;background:#0F172A;color:#E2E8F0;padding:4mm;border-radius:3mm;white-space:pre-wrap;margin:2mm 0}
.wr p{margin:2mm 0 0;font-size:8.6pt}.wrbox{height:30mm;border:1px solid #E2E8F0;border-radius:3mm;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#fff}
.x{color:#DC2626}.ok{color:#16A34A}
.sw{border-radius:3mm;height:26mm;padding:3mm;display:flex;flex-direction:column;justify-content:flex-end;font:600 8.5pt 'JetBrains Mono',monospace}
.cap{font:500 7.5pt 'JetBrains Mono',monospace;color:#64748B;margin-top:2mm;text-align:center}
'''
pages=[]
def page(n,title,body,eyebrow):
    pages.append(f'<section class="pg"><div class="eyebrow">{eyebrow}</div><h2>{title}</h2>{body}<div class="foot"><span>Forge Apps · Brand Guidelines v2.1</span><span>{n:02d}</span></div></section>')
# cover
cover=f'''<section class="pg" style="background:{NAVY};display:flex;flex-direction:column;justify-content:space-between">
<div style="width:95mm">{HD}</div>
<div><div class="eyebrow" style="color:{LB}">BRAND GUIDELINES · VERSION 2.1 · DECEMBER 2026</div>
<h1 style="color:#fff;font-size:44pt">Forge Apps<br>brand identity</h1>
<p style="color:#CBD5E1;max-width:120mm;font-size:11pt">How to use the Forge Apps logo, symbol, colours and type so every product, page and post looks like it comes from the same studio.</p></div>
<div style="font:500 8pt 'JetBrains Mono',monospace;color:#94A3B8">Contents: 01 Identity · 02 Construction · 03 Primary logo · 04 Variations · 05 Colour · 06 Typography · 07 Clear space · 08 Minimum size · 09 Backgrounds · 10 Incorrect use · 11 Digital · 12 Social &amp; app icons</div></section>'''
page(1,"Brand identity overview",f'''
<p>Forge Apps is an independent studio that designs, builds and ships its own focused digital products: Android apps today, more products over time. The identity has to work as a maker's mark across all of them: on a Play Store page, a website header, a 16-pixel browser tab and a printed card.</p>
<div class="panel" style="margin:7mm 0;padding:12mm 16mm">{H}</div>
<div class="g3">
<div><h3>The forged F</h3><p>A heavy, square F with a sharp diagonal cut on its top bar, like metal cut on the anvil. It stands for things that are built to last.</p></div>
<div><h3>The hammer</h3><p>The F's middle bar is a hammer: a navy handle with a blue head. Every product is hammered into shape, then refined.</p></div>
<div><h3>The code wordmark</h3><p>"forgeapps" is set in a coding typeface, lowercase, with <b style="color:{BLUE}">apps</b> in blue. It says plainly that engineers make these products.</p></div></div>
<h3>Personality</h3><p>Precise, dependable, quietly confident. Minimal rather than decorative. The logo never shouts; the products do the talking.</p>''',"01 · IDENTITY")
page(2,"Logo construction",f'''
<div class="g2"><div class="panel" style="padding:4mm">{emb('09-Source-Files/symbol-construction-grid.svg','width:100%')}</div>
<div><p>The symbol is drawn on a 4-unit grid inside a 64 × 68 unit box. All edges sit on whole units, so it stays crisp when scaled.</p>
<table><tr><th>PART</th><th>SIZE (UNITS)</th></tr>
<tr><td>Stem (S, the base unit)</td><td>16 wide</td></tr><tr><td>Top bar</td><td>16 high; forged cut slopes 8 across 16 down</td></tr>
<tr><td>Hammer handle</td><td>12 high (¾ S)</td></tr><tr><td>Hammer head</td><td>28 high; 16 wide tapering to 12, centred on the handle</td></tr>
<tr><td>Gap, top bar to head</td><td>6</td></tr><tr><td>Hammer join</td><td>Handle end runs parallel to the head's slanted edge with a 2-unit gap, identical in every colour version</td></tr></table></div></div>
<h3>Lockups</h3>
<table><tr><th>RULE</th><th>HORIZONTAL</th><th>STACKED</th></tr>
<tr><td>Symbol height</td><td>1.2 × the height of the letter "f"</td><td>2.1 × the height of the letter "f"</td></tr>
<tr><td>Alignment</td><td>Symbol sits on the text baseline</td><td>Symbol centred over the wordmark</td></tr>
<tr><td>Gap</td><td>1.5 S between symbol and "f"</td><td>1.25 S between symbol and the top of "f"</td></tr>
<tr><td>Wordmark</td><td colspan="2">JetBrains Mono Bold, converted to outlines, with custom optical spacing: gaps between letters run 6.5 to 8.8 units per 100 units of type size (round-round pairs tightest, straight-straight pairs widest). Never retype it.</td></tr></table>''',"02 · CONSTRUCTION")
page(3,"Primary logo usage",f'''
<p>The horizontal logo is the default. Use it wherever there is enough width: website headers, documents, slides, email signatures and the Play Store feature graphic.</p>
<div class="g2" style="margin:6mm 0"><div class="panel" style="padding:10mm">{H}</div><div class="panel" style="background:{NAVY};border-color:{NAVY};padding:10mm">{HD}</div></div>
<div class="g2"><div><h3>Light-background version</h3><p>Navy symbol and "forge", Electric Blue hammer head and "apps". Use it on white and light greys.</p><p><code>forgeapps-logo-horizontal-light.svg</code></p></div>
<div><h3>Dark-background version</h3><p>White symbol and "forge", Light Blue hammer head and "apps". Use it on Deep Navy and other dark surfaces. Electric Blue is too dark on navy (3.45:1), so this version always uses Light Blue (7.02:1).</p><p><code>forgeapps-logo-horizontal-dark.svg</code></p></div></div>
<h3>Always</h3><ul><li>Use the supplied files; never redraw or rebuild the logo.</li><li>Prefer SVG on the web and in documents; use PNG only where SVG isn't accepted.</li><li>Keep the clear space shown on page 07.</li></ul>''',"03 · PRIMARY LOGO")
page(4,"Logo variations",f'''
<div class="g2">
<div><div class="panel" style="height:34mm;padding:5mm 14mm">{emb('02-Logo-Variations/forgeapps-logo-stacked-light.svg','height:100%')}</div><div class="cap">STACKED · LIGHT</div></div>
<div><div class="panel" style="height:34mm;padding:5mm 14mm;background:{NAVY};border-color:{NAVY}">{emb('02-Logo-Variations/forgeapps-logo-stacked-dark.svg','height:100%')}</div><div class="cap">STACKED · DARK</div></div>
<div><div class="panel" style="height:28mm;padding:5mm">{emb('03-Brand-Symbol/forgeapps-symbol-light.svg','height:100%')}</div><div class="cap">SYMBOL · LIGHT</div></div>
<div><div class="panel" style="height:28mm;padding:5mm;background:{NAVY};border-color:{NAVY}">{emb('03-Brand-Symbol/forgeapps-symbol-dark.svg','height:100%')}</div><div class="cap">SYMBOL · DARK</div></div>
</div>
<h3>Compact horizontal logo (small sizes)</h3>
<div class="g2"><div><div class="panel" style="padding:5mm 10mm">{emb('02-Logo-Variations/forgeapps-logo-horizontal-compact-light.svg','width:100%')}</div><div class="cap">COMPACT · LIGHT</div></div>
<div><div class="panel" style="padding:5mm 10mm;background:{NAVY};border-color:{NAVY}">{emb('02-Logo-Variations/forgeapps-logo-horizontal-compact-dark.svg','width:100%')}</div><div class="cap">COMPACT · DARK</div></div></div>
<p>Same symbol and colours as the primary logo, with the letters spaced about 30% wider so they stay clear when the logo is small. Use it below 26 px high.</p>
<h3>One-colour versions</h3>
<div class="g3"><div><div class="panel" style="padding:6mm">{emb('04-Monochrome/forgeapps-logo-horizontal-navy.svg','width:100%')}</div><div class="cap">NAVY</div></div>
<div><div class="panel" style="padding:6mm;background:{BLUE};border-color:{BLUE}">{emb('04-Monochrome/forgeapps-logo-horizontal-white.svg','width:100%')}</div><div class="cap">WHITE</div></div>
<div><div class="panel" style="padding:6mm">{emb('04-Monochrome/forgeapps-logo-horizontal-black.svg','width:100%')}</div><div class="cap">BLACK</div></div></div>
<table><tr><th>VARIATION</th><th>USE IT FOR</th></tr>
<tr><td>Compact</td><td>Mobile navigation and any place the horizontal logo must be under 26 px high.</td></tr>
<tr><td>Stacked</td><td>Square or narrow spaces: splash screens, posters, merchandise.</td></tr>
<tr><td>Symbol</td><td>Where the name is already shown nearby, or space is very small: app icons, favicons, avatars, watermarks.</td></tr>
<tr><td>Navy / White / Black</td><td>One-colour printing, engraving, embossing, single-colour UI, coloured backgrounds such as Electric Blue.</td></tr></table>''',"04 · VARIATIONS")
sw=lambda bg,fg,name,hexv,rgb,role: f'<div><div class="sw" style="background:{bg};color:{fg};{"border:1px solid #E2E8F0" if bg=="#FFFFFF" else ""}">{name}</div><p style="margin:2mm 0 0"><code>{hexv}</code><br>RGB {rgb}<br>{role}</p></div>'
page(5,"Brand colour specifications",f'''
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4mm">
{sw(NAVY,"#fff","Deep Navy","#0F172A","15 23 42","Primary. Symbol, “forge”, dark surfaces.")}
{sw(BLUE,"#fff","Electric Blue","#2563EB","37 99 235","Primary accent. Hammer head and “apps” on light backgrounds.")}
{sw(LB,NAVY,"Light Blue","#60A5FA","96 165 250","Secondary accent. Replaces Electric Blue on dark backgrounds.")}
{sw("#FFFFFF",NAVY,"White","#FFFFFF","255 255 255","Light backgrounds and reversed logo.")}</div>
<h3>Contrast (WCAG)</h3>
<table><tr><th>COLOUR</th><th>ON</th><th>RATIO</th><th>RESULT</th></tr>
<tr><td>Deep Navy</td><td>White</td><td>17.85 : 1</td><td class="ok">Excellent</td></tr>
<tr><td>Electric Blue</td><td>White</td><td>5.17 : 1</td><td class="ok">Passes AA, including small text</td></tr>
<tr><td>White</td><td>Electric Blue</td><td>5.17 : 1</td><td class="ok">Passes AA</td></tr>
<tr><td>Light Blue</td><td>Deep Navy</td><td>7.02 : 1</td><td class="ok">Passes AAA</td></tr>
<tr><td>Electric Blue</td><td>Deep Navy</td><td>3.45 : 1</td><td class="x">Too low: use Light Blue on navy</td></tr>
<tr><td>Light Blue</td><td>White</td><td>2.54 : 1</td><td class="x">Never use Light Blue on light backgrounds</td></tr></table>
<h3>Rules</h3><ul><li>Navy and white carry the identity; blue is the accent and should cover far less area than navy.</li><li>No gradients, tints or new brand colours in the logo.</li><li>For print, ask the printer to match the hex values above; no CMYK or Pantone values are defined yet.</li></ul>''',"05 · COLOUR")
page(6,"Typography recommendations",f'''
<table><tr><th>ROLE</th><th>TYPEFACE</th><th>WHERE</th></tr>
<tr><td>Logo wordmark</td><td><span style="font:700 13pt 'JetBrains Mono',monospace">JetBrains Mono Bold</span></td><td>Logo only, as supplied outlines. Never set the logo in live text.</td></tr>
<tr><td>Headings</td><td><span style="font:600 13pt 'Space Grotesk',sans-serif">Space Grotesk</span></td><td>Page titles, section headings, slides. Semibold 600, tight letter spacing.</td></tr>
<tr><td>Body &amp; UI</td><td><span style="font:400 12pt Inter,sans-serif">Inter</span></td><td>Paragraphs, buttons, forms, app UI. Regular 400 and Semibold 600.</td></tr>
<tr><td>Labels &amp; code</td><td><span style="font:500 11pt 'JetBrains Mono',monospace">JetBrains Mono</span></td><td>Eyebrows, small uppercase labels, version numbers, code.</td></tr></table>
<p>These are the typefaces the forgeapps.in website already uses. All four are free and open-licensed (SIL Open Font License): free to use in apps, websites and print.</p>
<h3>Type scale (web)</h3>
<div style="border:1px solid #E2E8F0;border-radius:3mm;padding:6mm">
<div class="eyebrow">01 / EYEBROW · JETBRAINS MONO 500 · UPPERCASE</div>
<div style="font:600 26pt/1.1 'Space Grotesk',sans-serif;letter-spacing:-.02em">Heading in Space Grotesk</div>
<p style="font-size:11pt;margin-top:3mm">Body text in Inter at a comfortable reading size, with generous line height.</p></div>
<h3>Don't</h3><ul><li>Don't use more than two weights in one layout.</li><li>Don't use novelty, script or condensed display fonts next to the logo.</li></ul>''',"06 · TYPOGRAPHY")
page(7,"Clear-space requirements",f'''
<p>Keep a clear zone around the logo equal to <b>S</b>, the width of the symbol's stem, on every side. No text, images or edges may enter it. The supplied files already include exactly this clear space.</p>
<div class="g2" style="margin-top:6mm">
<div><div class="panel" style="padding:0;background:repeating-linear-gradient(45deg,#EFF6FF,#EFF6FF 6px,#DBEAFE 6px,#DBEAFE 12px)"><div style="background:#fff;margin:7mm;outline:1px dashed #2563EB;width:100%">{H}</div></div><div class="cap">HORIZONTAL · CLEAR SPACE = S</div></div>
<div><div class="panel" style="padding:0;background:repeating-linear-gradient(45deg,#EFF6FF,#EFF6FF 6px,#DBEAFE 6px,#DBEAFE 12px)"><div style="background:#fff;margin:7mm;outline:1px dashed #2563EB;height:38mm;display:flex;justify-content:center">{emb('02-Logo-Variations/forgeapps-logo-stacked-light.svg','height:100%')}</div></div><div class="cap">STACKED · CLEAR SPACE = S</div></div></div>
<h3>Symbol alone</h3><p>Keep at least ½ S around the symbol. In app icons and avatars the padding is set by the icon templates (page 12).</p>''',"07 · CLEAR SPACE")
page(8,"Minimum logo sizes",f'''
<table><tr><th>ASSET</th><th>SCREEN</th><th>PRINT</th></tr>
<tr><td>Horizontal logo</td><td>26 px high (about 107 px wide)</td><td>7 mm high</td></tr>
<tr><td>Compact horizontal logo</td><td>22 px high (about 90 px wide)</td><td>6 mm high</td></tr>
<tr><td>Stacked logo</td><td>80 px wide</td><td>20 mm wide</td></tr>
<tr><td>Symbol (vector)</td><td>24 px high</td><td>6 mm high</td></tr>
<tr><td>Symbol below 24 px</td><td colspan="2">Use the pixel-drawn favicons (16, 32, 48 px), which are redrawn on the pixel grid so they stay sharp.</td></tr></table>
<p>Sizes include the built-in clear space. Below 26 px high, switch from the horizontal logo to the compact version rather than shrinking further.</p>
<div style="display:flex;align-items:flex-end;gap:9mm;margin-top:7mm;border:1px solid #E2E8F0;border-radius:3mm;padding:8mm">
<div><div style="height:26px">{emb('01-Primary-Logo/forgeapps-logo-horizontal-light.svg','height:100%')}</div><div class="cap">HORIZONTAL · 26 PX</div></div>
<div><div style="height:22px">{emb('02-Logo-Variations/forgeapps-logo-horizontal-compact-light.svg','height:100%')}</div><div class="cap">COMPACT · 22 PX</div></div>
<div><div style="width:80px">{emb('02-Logo-Variations/forgeapps-logo-stacked-light.svg','width:100%')}</div><div class="cap">STACKED · 80 PX</div></div>
<div><div style="width:24px">{emb('03-Brand-Symbol/forgeapps-symbol-light.svg','width:100%')}</div><div class="cap">24 PX</div></div>
<div>{png('06-Favicons/favicon-tile-16.png','width:16px;image-rendering:pixelated')}<div class="cap">16 PX</div></div>
<div>{png('06-Favicons/favicon-tile-16.png','width:80px;image-rendering:pixelated')}<div class="cap">16 PX GRID, ENLARGED</div></div></div>''',"08 · MINIMUM SIZE")
bgp=lambda bg,f,cap,ok: f'<div><div class="panel" style="height:28mm;padding:6mm 8mm;background:{bg};border-color:{"#E2E8F0" if bg in ("#FFFFFF","#F1F5F9") else bg}">{emb(f,"width:100%")}</div><p style="margin:2mm 0 0;font-size:8.6pt"><b class="{"ok" if ok else "x"}">{"✓" if ok else "✕"}</b> {cap}</p></div>'
page(9,"Background compatibility",f'''
<div class="g3">
{bgp("#FFFFFF","01-Primary-Logo/forgeapps-logo-horizontal-light.svg","White: light version",1)}
{bgp("#F1F5F9","01-Primary-Logo/forgeapps-logo-horizontal-light.svg","Light grey: light version",1)}
{bgp(NAVY,"01-Primary-Logo/forgeapps-logo-horizontal-dark.svg","Deep Navy: dark version",1)}
{bgp(BLUE,"04-Monochrome/forgeapps-logo-horizontal-white.svg","Electric Blue: white one-colour",1)}
{bgp("#1E293B","01-Primary-Logo/forgeapps-logo-horizontal-dark.svg","Other dark surfaces: dark version",1)}
{bgp(BLUE,"01-Primary-Logo/forgeapps-logo-horizontal-light.svg","Light version on blue: low contrast",0)}
</div>
<h3>Photos and busy backgrounds</h3><p>Place the logo on a calm, even area of the image with enough contrast, or on a solid white or navy panel. Never place it over detailed parts of a photo.</p>''',"09 · BACKGROUNDS")
page(10,"Incorrect logo usage",f'<p>These examples show what not to do. The logo only works when it is used exactly as supplied.</p><div class="g3" style="row-gap:7mm;margin-top:5mm">{wrongs()}</div><h3>Also don\'t</h3><ul><li>Rearrange the parts (symbol on the right, wordmark on two lines).</li><li>Capitalise the wordmark or add a space ("Forge Apps" is the company name; "forgeapps" is the logo).</li><li>Outline the logo, or put it inside a shape other than the approved app icon.</li><li>Use the symbol as a letter inside other words.</li></ul>',"10 · INCORRECT USE")
page(11,"Digital application guidelines",f'''
<h3>Website header</h3><p>Horizontal light logo as inline SVG or <code>&lt;img&gt;</code>, 28–36 px high on desktop and 24–28 px on mobile. Link it to the home page, with <code>alt="Forge Apps"</code>.</p>
<h3>Favicons</h3><pre>&lt;link rel="icon" href="/favicon.ico" sizes="48x48"&gt;
&lt;link rel="icon" href="/favicon.svg" type="image/svg+xml"&gt;
&lt;link rel="apple-touch-icon" href="/apple-touch-icon.png"&gt;
&lt;link rel="manifest" href="/site.webmanifest"&gt;</pre>
<p>The default favicons are <b>tile-backed</b>: a navy tile with the white F and a Light Blue hammer head. They read on light and dark browser tabs alike. The transparent navy favicons (<code>favicon-16.png</code> and so on) disappear on dark tabs, so use them only on light surfaces. <code>favicon-adaptive.svg</code> follows the operating-system theme, not the browser's, so it can still fail; don't use it as the main favicon.</p>
<h3>Link previews</h3><p>Use <code>og-image-1200x630.png</code> as the default <code>og:image</code> for pages without their own image.</p>
<h3>Email signatures and documents</h3><p>Horizontal light PNG at 2× (<code>@1200w</code>) displayed 150–180 px wide. In slides, use SVG; on dark slides use the dark version.</p>
<h3>Inside the apps</h3><p>A product's own icon and name lead. Show Forge Apps as a small credit, such as "by Forge Apps" or the symbol on an About screen. Each product keeps its own icon; don't put the Forge Apps symbol on another product's icon.</p>''',"11 · DIGITAL")
page(12,"Social media and app icon guidelines",f'''
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5mm;align-items:end">
<div>{png('05-App-Icons/play-store-icon-512.png','width:100%;border-radius:20%')}<div class="cap">GOOGLE PLAY 512 (PREVIEW, MASKED)</div></div>
<div>{png('05-App-Icons/ios-app-icon-1024.png','width:100%;border-radius:22%')}<div class="cap">iOS 1024 (PREVIEW, MASKED)</div></div>
<div style="position:relative">{png('05-App-Icons/android-adaptive/ic_launcher_background.png','width:100%;border-radius:50%')}<div style="position:absolute;inset:0;bottom:auto">{png('05-App-Icons/android-adaptive/ic_launcher_foreground.png','width:100%')}</div><div class="cap">ANDROID ADAPTIVE (CIRCLE MASK)</div></div>
<div>{png('07-Social-Media/social-avatar-1080.png','width:100%;border-radius:50%')}<div class="cap">SOCIAL AVATAR (CIRCLE CROP)</div></div></div>
<table style="margin-top:6mm"><tr><th>ASSET</th><th>FILE</th><th>NOTES</th></tr>
<tr><td>Google Play icon</td><td><code>play-store-icon-512.png</code></td><td>Upload as is: full square, no rounded corners or shadow. Google applies the mask.</td></tr>
<tr><td>Android adaptive</td><td><code>android-adaptive/*</code></td><td>Foreground, background and monochrome (themed icon) layers on the 108 dp canvas; the symbol stays inside the 66 dp safe zone.</td></tr>
<tr><td>iOS</td><td><code>ios-app-icon-1024.png</code></td><td>Opaque square; iOS rounds the corners.</td></tr>
<tr><td>Favicon</td><td><code>favicon.ico</code>, <code>favicon.svg</code></td><td>Tile-backed, so it works on dark and light browser UI. <code>.ico</code> holds the pixel-drawn 16, 32 and 48 px tiles.</td></tr>
<tr><td>Social avatar</td><td><code>social-avatar-1080.png</code></td><td>Instagram, YouTube, Facebook, LinkedIn, X. Fits inside circular crops.</td></tr>
<tr><td>Play feature graphic</td><td><code>play-feature-graphic-1024x500.png</code></td><td>Navy, with the dark horizontal logo centred.</td></tr></table>
<h3>Icon rules</h3><ul><li>Navy tile with white symbol and Light Blue hammer head is the standard icon. The white tile version is for places that need a light icon.</li><li>The symbol is optically centred (nudged slightly right and down) so it looks centred. Don't re-centre it by its outline.</li><li>Never add text, borders, gradients or shadows to an icon.</li></ul>''',"12 · SOCIAL & APP ICONS")
page(13,"Appendix: file naming and structure",f'''
<table><tr><th>RULE</th><th>PATTERN</th><th>EXAMPLE</th></tr>
<tr><td>Vector logos and symbols</td><td><code>forgeapps-{{kind}}-{{layout}}-{{theme}}.svg</code></td><td><code>forgeapps-logo-horizontal-light.svg</code></td></tr>
<tr><td>Logo PNGs (width in px)</td><td><code>name@{{width}}w.png</code></td><td><code>forgeapps-logo-horizontal-light@1200w.png</code></td></tr>
<tr><td>Square assets (size in px)</td><td><code>name-{{size}}.png</code> or the size is in the name</td><td><code>forgeapps-symbol-dark-512.png</code>, <code>favicon-tile-32.png</code>, <code>play-store-icon-512.png</code></td></tr>
<tr><td>Themes</td><td><code>light</code>, <code>dark</code> (colour); <code>navy</code>, <code>white</code>, <code>black</code> (one colour)</td><td><code>forgeapps-logo-stacked-white.svg</code></td></tr>
<tr><td>Small-size logo</td><td><code>-compact-</code></td><td><code>forgeapps-logo-horizontal-compact-dark.svg</code></td></tr>
<tr><td>Favicon types</td><td><code>favicon-{{size}}</code> transparent; <code>favicon-tile-{{size}}</code> tile-backed</td><td><code>favicon-tile-16.png</code></td></tr></table>
<p>Every logo, symbol and icon has an SVG master. PNGs are exports of those SVGs at the sizes in the file name. Originals from version 1 are kept unchanged in <code>09-Source-Files/original-v1/</code>; the previous v2.0 files are in <code>09-Source-Files/v2-0-archive/</code>.</p>
<h3>Changes in v2.1</h3><ul><li>Hammer join redrawn: parallel 2-unit gap in all versions (v2.0 had a thin sliver in colour versions).</li><li>Wordmark letter spacing evened out (6.5 to 8.8 units).</li><li>Symbol in the horizontal lockup now 1.2 × the height of "f" (was 1.3).</li><li>New compact horizontal logo for small sizes.</li><li>New tile-backed favicons; <code>favicon.ico</code> and <code>favicon.svg</code> now use them.</li><li>Minimum-size rules corrected.</li></ul>''',"APPENDIX")
html=f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Forge Apps — Brand Guidelines v2.1</title><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=JetBrains+Mono:wght@500;600;700&family=Space+Grotesk:wght@600&display=swap" rel="stylesheet"><style>{CSS}</style></head><body>{cover}{"".join(pages)}</body></html>'
open(f'{K}/08-Brand-Guidelines/Forge-Apps-Brand-Guidelines.html','w').write(html)
print('pages',len(pages)+1)
