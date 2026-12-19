import sys,os,json; sys.path.insert(0,'/tmp/claude-0/s/066700055844/scratchpad')
from brandcore import *
K='/tmp/claude-0/s/066700055844/scratchpad/Forge-Apps-Brand-Kit'
JOBS=[]   # raster jobs: (svg_path, png_path, w, h)
def svgdoc(vb,inner,w,h,title="Forge Apps"):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{w}" height="{h}" role="img" aria-labelledby="title">'
            f'<title id="title">{title}</title>{inner}</svg>\n')
def save(rel,txt): p=f'{K}/{rel}'; os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'w').write(txt); return p
def r(x): return round(x,3)
# ---------- palettes ----------
PAL={'light':(NAVY,BLUE,NAVY,BLUE),'dark':(WHITE,LBLUE,WHITE,LBLUE),
     'navy':(NAVY,NAVY,NAVY,NAVY),'white':(WHITE,WHITE,WHITE,WHITE),'black':(BLACK,BLACK,BLACK,BLACK)}
MONO={'navy','white','black'}
# ---------- symbol geometry helpers ----------
SYM_W,SYM_H=64,68
def poly_centroid(pts):
    A=cx=cy=0
    for (x0,y0),(x1,y1) in zip(pts,pts[1:]+pts[:1]):
        c=x0*y1-x1*y0; A+=c; cx+=(x0+x1)*c; cy+=(y0+y1)*c
    A/=2; return A,cx/(6*A),cy/(6*A)
polys=[[(20,16),(84,16),(76,32),(36,32),(36,84),(20,84)],[(36,46),(58.5,46),(59.5,58),(36,58)],[(60,38),(76,38),(74,66),(62,66)]]
tot=sum(abs(poly_centroid(p)[0]) for p in polys)
CX=sum(abs(a)*x for a,x,y in map(poly_centroid,polys))/tot; CY=sum(abs(a)*y for a,x,y in map(poly_centroid,polys))/tot
INK_CX,INK_CY=52,50
def sym_group(pal,mark_h,cx,cy,optical=0.5):
    """symbol placed so the (blend of ink-centre and mass-centre) lands on cx,cy"""
    b,h,_,_=PAL[pal]; sc=mark_h/SYM_H
    px=INK_CX+(CX-INK_CX)*optical; py=INK_CY+(CY-INK_CY)*optical
    return f'<g transform="translate({r(cx)} {r(cy)}) scale({r(sc)}) translate({r(-px)} {r(-py)})">{sym_svg_group(b,h,pal in MONO)}</g>'
# ---------- wordmark / lockups ----------
FS=100.0
PF,PA,(WX0,WY0,WX1,WY1),M=wordmark(FS)
FH=M['f_height']
SYMMUL=1.2   # v2.1: symbol height = 1.2 x the height of the letter f (was 1.3)
PFc,PAc,(CX0,CY0,CX1,CY1),_m=wordmark(FS,GAP*GAP_COMPACT)
def horizontal(pal,compact=False):
    b,h,cf,ca=PAL[pal]; mh=SYMMUL*FH; sc=mh/SYM_H; stem=STEM*sc; gap=1.5*stem; mw=SYM_W*sc
    pf,pa,wx1,wy0,wy1=(PFc,PAc,CX1,CY0,CY1) if compact else (PF,PA,WX1,WY0,WY1)
    g=f'<g transform="translate(0 {r(-mh)}) scale({r(sc)}) translate(-20 -16)">{sym_svg_group(b,h,pal in MONO)}</g>'
    t=f'<g transform="translate({r(mw+gap)} 0)"><path d="{pf}" fill="{cf}"/><path d="{pa}" fill="{ca}"/></g>'
    x0,y0,x1,y1=0,min(-mh,wy0),mw+gap+wx1,max(0,wy1); return g+t,(x0,y0,x1,y1),stem
def stacked(pal):
    b,h,cf,ca=PAL[pal]; mh=2.1*FH; sc=mh/SYM_H; stem=STEM*sc; gap=1.25*stem; mw=SYM_W*sc
    W=WX1; mx=(W-mw)/2; ftop=-FH   # f ink top above baseline
    g=f'<g transform="translate({r(mx)} {r(ftop-gap-mh)}) scale({r(sc)}) translate(-20 -16)">{sym_svg_group(b,h,pal in MONO)}</g>'
    t=f'<path d="{PF}" fill="{cf}"/><path d="{PA}" fill="{ca}"/>'
    return g+t,(0,ftop-gap-mh,W,max(0,WY1)),STEM*(SYMMUL*FH/SYM_H)
def write_logo(kind,pal,folder,name,png_widths):
    inner,(x0,y0,x1,y1),stem=(horizontal(pal) if kind=='h' else horizontal(pal,True) if kind=='c' else stacked(pal))
    p=stem   # clear space = one stem width (horizontal-logo scale)
    vw,vh=x1-x0+2*p,y1-y0+2*p
    W=round(vw*2); H=round(vh*2)
    path=save(f'{folder}/{name}.svg',svgdoc(f'{r(x0-p)} {r(y0-p)} {r(vw)} {r(vh)}',inner,W,H,"Forge Apps logo"))
    for pw in png_widths:
        JOBS.append((path,f'{K}/{folder}/{name}@{pw}w.png' if len(png_widths)>1 else f'{K}/{folder}/{name}.png',pw,round(pw*vh/vw),None))
    return path,vw/vh
# ---------- symbol files ----------
def write_symbol(pal,folder,name,sizes):
    pad=STEM/2  # half-stem clear space
    vb=f'{20-pad} {16-pad} {SYM_W+2*pad} {SYM_H+2*pad}'
    b,h,_,_=PAL[pal]
    path=save(f'{folder}/{name}.svg',svgdoc(vb,sym_svg_group(b,h,pal in MONO),SYM_W+2*pad,SYM_H+2*pad,"Forge Apps symbol"))
    for s in sizes: JOBS.append((path,f'{K}/{folder}/{name}-{s}.png',round(s*(SYM_W+2*pad)/(SYM_H+2*pad)),s,None))
    return path
# ---------- square icon (vector) ----------
def icon(size,bg,pal,mark_frac,rel,title="Forge Apps app icon",radius=0,optical=0.3,png=True):
    bgr='' if bg is None else f'<rect width="{size}" height="{size}" rx="{radius}" fill="{bg}"/>'
    inner=bgr+sym_group(pal,size*mark_frac,size/2,size/2,optical)
    path=save(rel,svgdoc(f'0 0 {size} {size}',inner,size,size,title))
    if png: JOBS.append((path,f'{K}/{rel[:-4]}.png',size,size,None))
    return path
# ---------- pixel-grid favicons ----------
def px_rects(n,mono=False):
    if n==16:
        nv=[(2,2,3,12),(2,2,12,1),(2,3,11,1),(2,4,10,1),(5,7,3 if mono else 4,2)]; bl=[(9,6,3,5)]
    elif n==32:
        nv=[(4,4,6,24),(4,4,24,2),(4,6,23,2),(4,8,22,2),(10,15,7 if mono else 9,4)]; bl=[(19,12,6,4),(20,16,4,6)]
    elif n==48:
        s=3; a,b2=px_rects(16,mono); return [tuple(v*s for v in t) for t in a],[tuple(v*s for v in t) for t in b2]
    return nv,bl
def favicon_px(n,rel,pal='light'):
    b,h,_,_=PAL[pal]; nv,bl=px_rects(n,pal in MONO)
    inner=''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{hh}" fill="{b}"/>' for x,y,w,hh in nv)+''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{hh}" fill="{h}"/>' for x,y,w,hh in bl)
    path=save(rel,svgdoc(f'0 0 {n} {n}',f'<g shape-rendering="crispEdges">{inner}</g>',n,n,"Forge Apps favicon"))
    JOBS.append((path,f'{K}/{rel[:-4]}.png',n,n,None)); return path
# ================= BUILD =================
LW=[600,1200,2400]
write_logo('h','light','01-Primary-Logo','forgeapps-logo-horizontal-light',LW)
write_logo('h','dark','01-Primary-Logo','forgeapps-logo-horizontal-dark',LW)
write_logo('c','light','02-Logo-Variations','forgeapps-logo-horizontal-compact-light',[240,480,960])
write_logo('c','dark','02-Logo-Variations','forgeapps-logo-horizontal-compact-dark',[240,480,960])
write_logo('s','light','02-Logo-Variations','forgeapps-logo-stacked-light',[480,960,1920])
write_logo('s','dark','02-Logo-Variations','forgeapps-logo-stacked-dark',[480,960,1920])
# on-background previews (solid) for decks/social
for kind,pal,bg,nm in [('h','light',WHITE,'forgeapps-logo-horizontal-on-white'),('h','dark',NAVY,'forgeapps-logo-horizontal-on-navy'),
                       ('s','light',WHITE,'forgeapps-logo-stacked-on-white'),('s','dark',NAVY,'forgeapps-logo-stacked-on-navy')]:
    inner,(x0,y0,x1,y1),stem=(horizontal if kind=='h' else stacked)(pal)
    W,H=(2400,1200) if kind=='h' else (1600,1600); lw=(x1-x0); lh=(y1-y0)
    s=min(W*0.6/lw,H*0.5/lh); tx=W/2-(x0+lw/2)*s; ty=H/2-(y0+lh/2)*s
    path=save(f'02-Logo-Variations/{nm}.svg',svgdoc(f'0 0 {W} {H}',f'<rect width="{W}" height="{H}" fill="{bg}"/><g transform="translate({r(tx)} {r(ty)}) scale({r(s)})">{inner}</g>',W,H,"Forge Apps logo"))
    JOBS.append((path,path[:-4]+'.png',W,H,None))
write_symbol('light','03-Brand-Symbol','forgeapps-symbol-light',[128,256,512,1024])
write_symbol('dark','03-Brand-Symbol','forgeapps-symbol-dark',[128,256,512,1024])
for pal in ['navy','white','black']:
    write_logo('h',pal,'04-Monochrome',f'forgeapps-logo-horizontal-{pal}',[1200,2400])
    write_logo('s',pal,'04-Monochrome',f'forgeapps-logo-stacked-{pal}',[960])
    write_symbol(pal,'04-Monochrome',f'forgeapps-symbol-{pal}',[512])
# app icons
icon(512,NAVY,'dark',0.5,'05-App-Icons/play-store-icon-512.svg',"Forge Apps Google Play icon")
icon(512,WHITE,'light',0.5,'05-App-Icons/play-store-icon-512-light.svg',"Forge Apps Google Play icon (light)")
icon(1024,NAVY,'dark',0.5,'05-App-Icons/ios-app-icon-1024.svg',"Forge Apps iOS app icon")
icon(432,None,'dark',0.37,'05-App-Icons/android-adaptive/ic_launcher_foreground.svg',"Forge Apps adaptive icon foreground")
save('05-App-Icons/android-adaptive/ic_launcher_background.svg',svgdoc('0 0 432 432',f'<rect width="432" height="432" fill="{NAVY}"/>',432,432,"Forge Apps adaptive icon background"))
JOBS.append((f'{K}/05-App-Icons/android-adaptive/ic_launcher_background.svg',f'{K}/05-App-Icons/android-adaptive/ic_launcher_background.png',432,432,None))
icon(432,None,'white',0.37,'05-App-Icons/android-adaptive/ic_launcher_monochrome.svg',"Forge Apps adaptive icon monochrome")
icon(1024,NAVY,'dark',0.5,'05-App-Icons/app-icon-master.svg',"Forge Apps app icon master",png=False)
# favicons
favicon_px(16,'06-Favicons/favicon-16.svg'); favicon_px(32,'06-Favicons/favicon-32.svg'); favicon_px(48,'06-Favicons/favicon-48.svg')
icon(180,NAVY,'dark',0.5,'06-Favicons/apple-touch-icon.svg',"Forge Apps Apple touch icon")
icon(192,NAVY,'dark',0.46,'06-Favicons/android-chrome-192.svg',"Forge Apps icon 192")
icon(512,NAVY,'dark',0.46,'06-Favicons/android-chrome-512.svg',"Forge Apps icon 512")
# adaptive (OS-theme) favicon kept as before, but no longer the default
fav_inner=('<style>.b{fill:#0F172A}.h{fill:#2563EB}@media (prefers-color-scheme:dark){.b{fill:#FFFFFF}.h{fill:#60A5FA}}</style>'
  f'<g transform="translate(50 50) scale({r(88/SYM_H)}) translate({-INK_CX} {-INK_CY})">'+
  ''.join(f'<path d="{d}" class="{"b" if ro=="body" else "h"}"/>' for ro,d in sym_paths(False))+'</g>')
save('06-Favicons/favicon-adaptive.svg',svgdoc('0 0 100 100',fav_inner,100,100,"Forge Apps"))
# tile favicons (readable on any browser theme): navy tile, white F, Light Blue head
def tile_px(n):
    k=n//16
    if n==32: k=2
    base_tile=[(1,0,14,16),(0,1,16,14)]
    F_white=[(4,3,2,10),(4,3,8,1),(4,4,7,1),(6,7,2,2)]; head=[(9,6,3,5)]
    sc=lambda L:[(x*k,y*k,w*k,h*k) for x,y,w,h in L]
    return sc(base_tile),sc(F_white),sc(head)
def favicon_tile(n,rel):
    t,f,h=tile_px(n)
    inner=''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{hh}" fill="{NAVY}"/>' for x,y,w,hh in t)+''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{hh}" fill="{WHITE}"/>' for x,y,w,hh in f)+''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{hh}" fill="{LBLUE}"/>' for x,y,w,hh in h)
    path=save(rel,svgdoc(f'0 0 {n} {n}',f'<g shape-rendering="crispEdges">{inner}</g>',n,n,"Forge Apps favicon (tile)"))
    JOBS.append((path,f'{K}/{rel[:-4]}.png',n,n,None)); return path
for n in (16,32,48): favicon_tile(n,f'06-Favicons/favicon-tile-{n}.svg')
# default favicon.svg: smooth vector tile, theme independent
save('06-Favicons/favicon.svg',svgdoc('0 0 100 100',f'<rect width="100" height="100" rx="22" fill="{NAVY}"/>'+sym_group('dark',58,50,50,0.3),100,100,"Forge Apps"))
# social
icon(1080,NAVY,'dark',0.42,'07-Social-Media/social-avatar-1080.svg',"Forge Apps social avatar")
for nm,W,H,bg,pal,frac in [('play-feature-graphic-1024x500',1024,500,NAVY,'dark',.56),('og-image-1200x630',1200,630,WHITE,'light',.56)]:
    inner,(x0,y0,x1,y1),stem=horizontal(pal); lw=x1-x0; lh=y1-y0; s=W*frac/lw
    tx=W/2-(x0+lw/2)*s; ty=H/2-(y0+lh/2)*s
    path=save(f'07-Social-Media/{nm}.svg',svgdoc(f'0 0 {W} {H}',f'<rect width="{W}" height="{H}" fill="{bg}"/><g transform="translate({r(tx)} {r(ty)}) scale({r(s)})">{inner}</g>',W,H,"Forge Apps"))
    JOBS.append((path,path[:-4]+'.png',W,H,None))
# construction drawing (source)
grid=''.join(f'<line x1="{x}" y1="8" x2="{x}" y2="92" stroke="#CBD5E1" stroke-width="{0.3 if x%16 else 0.6}"/>' for x in range(12,93,4))+''.join(f'<line x1="12" y1="{y}" x2="92" y2="{y}" stroke="#CBD5E1" stroke-width="{0.3 if y%16 else 0.6}"/>' for y in range(8,93,4))
save('09-Source-Files/symbol-construction-grid.svg',svgdoc('12 8 80 84',f'<rect x="12" y="8" width="80" height="84" fill="#FFFFFF"/>{grid}<g opacity=".92">{sym_svg_group(NAVY,BLUE)}</g>',640,672,"Forge Apps symbol on its 4-unit construction grid"))
json.dump(JOBS,open('/tmp/claude-0/s/066700055844/scratchpad/jobs.json','w'))
json.dump({'centroid':[CX,CY],'f_height':FH,'word':[WX0,WY0,WX1,WY1]},open('/tmp/claude-0/s/066700055844/scratchpad/metrics.json','w'))
print(len(JOBS),'raster jobs; centroid',round(CX,2),round(CY,2))
