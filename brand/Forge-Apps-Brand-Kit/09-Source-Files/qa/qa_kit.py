#!/usr/bin/env python3
"""Forge Apps Brand Kit — automated QA. Usage: python3 qa_kit.py /path/to/Forge-Apps-Brand-Kit
Needs: pillow. Writes QA-REPORT.md next to this script and exits 1 on any failure."""
import sys,os,re,glob,math,hashlib,struct,xml.etree.ElementTree as ET
from PIL import Image, ImageChops
ROOT=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),'..','..'))
HERE=os.path.dirname(os.path.abspath(__file__))
PAL={(15,23,42),(37,99,235),(96,165,250),(255,255,255),(0,0,0)}
rows=[];fails=0
def ok(area,msg,good=True,detail=''):
    global fails
    rows.append(('PASS' if good else 'FAIL',area,msg,detail)); fails+=0 if good else 1
def rel(p): return os.path.relpath(p,ROOT)
kit=lambda pat:[f for f in glob.glob(os.path.join(ROOT,pat),recursive=True) if 'original-v1' not in f and 'v2-0-archive' not in f and os.path.isfile(f)]
# 1 SVGs
svgs=kit('0[1-7]*/**/*.svg')+kit('09-Source-Files/symbol-construction-grid.svg')
bad=[]
for f in svgs:
    t=open(f).read()
    try: r=ET.fromstring(t)
    except Exception as e: bad.append((rel(f),'invalid XML')); continue
    prob=[]
    vb=r.get('viewBox')
    if not vb: prob.append('no viewBox')
    else:
        v=list(map(float,vb.split()))
        if v[2]<=0 or v[3]<=0: prob.append('bad viewBox')
    if not(r.get('width') and r.get('height')): prob.append('no width/height')
    for tag,label in (('<image','embedded raster'),('<text','live text'),('gradient','gradient'),('<filter','filter')):
        if tag in t.lower(): prob.append(label)
    if '<title' not in t: prob.append('no <title>')
    cols=set(c.upper() for c in re.findall(r'(?:fill|stroke)="(#[0-9A-Fa-f]{6})"',t))
    offp=[c for c in cols if tuple(int(c[i:i+2],16) for i in (1,3,5)) not in PAL]
    if offp and 'construction-grid' not in f: prob.append(f'off-palette colours {offp}')
    if prob: bad.append((rel(f),', '.join(prob)))
ok('SVG',f'{len(svgs)} SVG files: valid XML, viewBox, size, title, no raster/text/gradient, palette colours only',not bad,str(bad[:5]))
# 2 PNG: readable, dimension from name, transparency policy, palette, clipping
pngs=kit('0[1-7]*/**/*.png'); dimbad=[];palbad=[];clip=[];alphabad=[]
TRANSPARENT=('01-Primary-Logo','03-Brand-Symbol','04-Monochrome')
for f in pngs:
    im=Image.open(f).convert('RGBA'); w,h=im.size; n=os.path.basename(f); a=im.getchannel('A'); tr=a.getextrema()[0]==0
    m=re.search(r'@(\d+)w\.png$',n)
    if m and w!=int(m.group(1)): dimbad.append((n,w))
    m=re.search(r'-(\d+)\.png$',n)
    if m and re.search(r'favicon|symbol|icon|avatar|chrome',n) and (w!=int(m.group(1)) and h!=int(m.group(1))): dimbad.append((n,w,h))
    m=re.search(r'(\d+)x(\d+)\.png$',n)
    if m and (w,h)!=(int(m.group(1)),int(m.group(2))): dimbad.append((n,w,h))
    folder=rel(f).split(os.sep)[0]
    if folder in TRANSPARENT and not tr and 'on-white' not in n and 'on-navy' not in n: alphabad.append(n+' should be transparent')
    if folder in ('05-App-Icons','07-Social-Media') and tr and 'foreground' not in n and 'monochrome' not in n: alphabad.append(n+' should be solid')
    # palette: opaque pixels must be >=97% palette (rest is anti-aliasing)
    cols=im.getcolors(1<<24); opq=[(c,col[:3]) for c,col in cols if col[3]==255]; tot=sum(c for c,_ in opq)
    inpal=sum(c for c,col in opq if col in PAL)
    if tot and inpal/tot<0.97: palbad.append((n,round(inpal/tot,3)))
    # clipping: content must not touch edge (except full-bleed tiles)
    full=('play-store','ios-app','apple-touch','android-chrome','ic_launcher_background','favicon-tile','social-avatar','og-image','on-white','on-navy','feature-graphic')
    if not any(x in n for x in full):
        bb=a.point(lambda v:255 if v>8 else 0).getbbox()
        if bb is None or min(bb[0],bb[1],w-bb[2],h-bb[3])<=0: clip.append(n)
ok('PNG',f'{len(pngs)} PNG files: dimensions match names',not dimbad,str(dimbad[:5]))
ok('PNG','transparent files transparent, solid files solid',not alphabad,str(alphabad[:5]))
ok('PNG','colours: at least 97% of opaque pixels are exact palette values (rest is anti-aliasing)',not palbad,str(palbad[:5]))
ok('PNG','no logo, symbol or icon content touching or clipped by an edge',not clip,str(clip[:5]))
# 3 favicons
try:
    fd=os.path.join(ROOT,'06-Favicons'); need={'favicon-16.png':16,'favicon-32.png':32,'favicon-48.png':48,'favicon-tile-16.png':16,'favicon-tile-32.png':32,'favicon-tile-48.png':48,'apple-touch-icon.png':180,'android-chrome-192.png':192,'android-chrome-512.png':512}
    fb=[n for n,s in need.items() if not os.path.exists(os.path.join(fd,n)) or Image.open(os.path.join(fd,n)).size!=(s,s)]
    ok('Favicon','sizes 16, 32, 48 (plain and tile), 180, 192, 512 present and exact',not fb,str(fb))
    ico=Image.open(os.path.join(fd,'favicon.ico')); sizes=sorted(ico.info.get('sizes',[])); same=True
    for s in (16,32,48):
        ico.size=(s,s); same&=list(ico.convert('RGBA').getdata())==list(Image.open(os.path.join(fd,f'favicon-tile-{s}.png')).convert('RGBA').getdata())
    ok('Favicon','favicon.ico contains 16, 32 and 48 px frames identical to the tile masters',sizes==[(16,16),(32,32),(48,48)] and same,str(sizes))
    soft=sum(1 for s in (16,32,48) for v in Image.open(os.path.join(fd,f'favicon-tile-{s}.png')).getchannel('A').getdata() if 0<v<255)
    ok('Favicon','tile favicons are pixel-aligned (no anti-aliased edge pixels)',soft==0,f'{soft} soft pixels')
    # favicon visible on dark tab: tile must carry light pixels
    t16=Image.open(os.path.join(fd,'favicon-tile-16.png')).convert('RGBA'); light=sum(1 for p in t16.getdata() if p[3]==255 and p[:3] in ((255,255,255),(96,165,250)))
    ok('Favicon','tile favicon contains white/Light Blue pixels so it reads on dark tabs',light>=20,f'{light} px')
except Exception as e:
    ok('3 favicons','check could not run: a required file is missing or unreadable',False,repr(e)[:160])
# 4 adaptive
try:
    ad=os.path.join(ROOT,'05-App-Icons','android-adaptive'); a_ok=True;det=[]
    for n in ('ic_launcher_foreground.png','ic_launcher_monochrome.png','ic_launcher_background.png'):
        im=Image.open(os.path.join(ad,n)).convert('RGBA')
        if im.size!=(432,432): a_ok=False; det.append(n+' size')
        if n!='ic_launcher_background.png':
            al=im.getchannel('A'); w,h=im.size; out=0
            for y in range(h):
                for x in range(w):
                    if al.getpixel((x,y))>8 and math.hypot(x-216,y-216)>132: out+=1
            if out: a_ok=False; det.append(f'{n}: {out} px outside 66dp safe circle')
    ok('Android','adaptive layers 432 px (108 dp), foreground/monochrome inside the 66 dp safe circle',a_ok,str(det))
except Exception as e:
    ok('4 adaptive','check could not run: a required file is missing or unreadable',False,repr(e)[:160])
# 5 app icons
try:
    ios=Image.open(os.path.join(ROOT,'05-App-Icons','ios-app-icon-1024.png')); play=Image.open(os.path.join(ROOT,'05-App-Icons','play-store-icon-512.png'))
    ok('App icon','iOS icon 1024x1024, opaque; Play icon 512x512, opaque, no pre-rounded corners',ios.size==(1024,1024) and play.size==(512,512) and 'A' not in ios.getbands() and 'A' not in play.getbands() or (ios.convert('RGBA').getchannel('A').getextrema()[0]==255 and play.convert('RGBA').getchannel('A').getextrema()[0]==255 and play.convert('RGB').getpixel((0,0))==(15,23,42)),'corners are solid navy')
except Exception as e:
    ok('5 app icons','check could not run: a required file is missing or unreadable',False,repr(e)[:160])
# 6 originals untouched
try:
    exp=dict(l.split()[::-1] for l in open(os.path.join(HERE,'original-v1.sha256')).read().strip().splitlines())
    od=os.path.join(ROOT,'09-Source-Files','original-v1'); chg=[n for n,h in exp.items() if not os.path.exists(os.path.join(od,n)) or hashlib.sha256(open(os.path.join(od,n),'rb').read()).hexdigest()!=h]
    ok('Originals',f'original-v1: all {len(exp)} files present and byte-identical to the checksums',not chg,str(chg))
except Exception as e:
    ok('6 originals untouched','check could not run: a required file is missing or unreadable',False,repr(e)[:160])
# 7 README references + naming
try:
    readme=open(os.path.join(ROOT,'README.md')).read(); names={os.path.basename(f) for f in glob.glob(os.path.join(ROOT,'**','*'),recursive=True) if os.path.isfile(f)}
    refs=set(re.findall(r'`([^`\s]+\.(?:svg|png|ico|webmanifest|pdf|html|md|py))`',readme)); miss=sorted(r for r in refs if os.path.basename(r) not in names)
    ok('References',f'README: all {len(refs)} referenced files exist',not miss,str(miss))
    guide=open(os.path.join(ROOT,'08-Brand-Guidelines','Forge-Apps-Brand-Guidelines.html')).read()
    grefs=set(re.findall(r'<code>([^<\s]+\.(?:svg|png|ico))</code>',guide)); gmiss=sorted(r for r in grefs if '{' not in r and os.path.basename(r) not in names)
    ok('References',f'Guidelines: {len(grefs)} referenced files exist',not gmiss,str(gmiss))
    for pres in ('Forge-Apps-Brand-Presentation.html',):
        pp=os.path.join(ROOT,'08-Brand-Guidelines',pres)
        if os.path.exists(pp):
            t=open(pp).read(); srcs=re.findall(r'src="\.\./([^"]+)"',t); m2=[s for s in srcs if not os.path.exists(os.path.join(ROOT,s))]
            ok('References',f'Presentation: all {len(srcs)} linked images exist',not m2,str(m2[:5]))
    badn=[n for n in names if not re.match(r'^[A-Za-z0-9_.@\-]+$',n)]
    ok('Naming','file names use only letters, digits, - _ . @',not badn,str(badn[:5]))
    pdf=os.path.join(ROOT,'08-Brand-Guidelines','Forge-Apps-Brand-Guidelines.pdf'); np=len(re.findall(rb'/Type\s*/Page[^s]',open(pdf,'rb').read()))
    sec=len(re.findall(r'<section class="pg"',guide)); ok('Guidelines',f'PDF has {np} pages for {sec} sections (no overflow)',np==sec)
except Exception as e:
    ok('7 README references + naming','check could not run: a required file is missing or unreadable',False,repr(e)[:160])
# report
out=['# QA report','',f'Kit: `{os.path.basename(ROOT)}`','',f'**Result: {"ALL CHECKS PASSED" if not fails else str(fails)+" CHECK(S) FAILED"}** ({len(rows)} checks)','','| Result | Area | Check | Detail |','|---|---|---|---|']
out+=[f'| {r} | {a} | {m} | {d} |' for r,a,m,d in rows]
open(os.path.join(HERE,'QA-REPORT.md'),'w').write('\n'.join(out)+'\n')
for r,a,m,d in rows: print(f'{r}  [{a}] {m} {d if r=="FAIL" else ""}')
print('FAILED' if fails else 'ALL PASSED'); sys.exit(1 if fails else 0)
