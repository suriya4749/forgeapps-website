# Forge Apps brand geometry v2 — single source for every asset
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
NAVY="#0F172A"; BLUE="#2563EB"; LBLUE="#60A5FA"; WHITE="#FFFFFF"; BLACK="#000000"
FONT="/tmp/claude-0/s/066700055844/scratchpad/fontdl/JetBrainsMono-Bold.ttf"
# ---------- symbol (100-unit design space, 4-unit grid) ----------
# stem x20-36, top bar y16-32 with forged cut 84->76, handle y46-58, head y38-66 tapered 16->12
SYM_BOX=(20,16,84,84)           # ink bounds
STEM=16
def sym_paths(mono=False):
    """returns list of (role, d). role: 'body' or 'head'"""
    body="M20 16 H84 L76 32 H36 V84 H20 Z"
    handle="M36 46 H58.5 L59.5 58 H36 Z"   # end edge runs parallel to the head's slanted edge, 2-unit gap (all versions)
    head="M60 38 H76 L74 66 H62 Z"
    return [("body",body),("body",handle),("head",head)]
def sym_svg_group(c_body,c_head,mono=False):
    return "".join(f'<path d="{d}" fill="{c_body if r=="body" else c_head}"/>' for r,d in sym_paths(mono))
# ---------- wordmark ----------
_f=TTFont(FONT); _gs=_f.getGlyphSet(); _cmap=_f.getBestCmap(); UPM=_f['head'].unitsPerEm
def glyph(ch):
    g=_cmap[ord(ch)]; bp=BoundsPen(_gs); _gs[g].draw(bp); return g,bp.bounds
SIDE={'f':('open','open'),'o':('round','round'),'r':('straight','open'),'g':('round','straight'),
      'e':('round','round'),'a':('round','straight'),'p':('straight','round'),'s':('round','round')}
_OLD={('straight','straight'):1.0,('straight','round'):.86,('round','straight'):.86,('round','round'):.74,
      ('open','straight'):.62,('open','round'):.5,('straight','open'):.7,('round','open'):.6,('open','open'):.5}
FACT={k:.62+.44*(v-.5) for k,v in _OLD.items()}   # v2.1: compressed 2x spread to ~1.35x
GAP=0.105   # of font size, base ink-to-ink gap (v2.1 factors above; max pair = .84)
GAP_COMPACT=1.3  # multiplier for the small-size lockup
def wordmark(fs=100.0,gap=GAP):
    """returns (paths_forge, paths_apps, ink bbox (x0,y0,x1,y1), metrics) with baseline at y=0, x0=0"""
    s=fs/UPM; x=0.0; prev=None; out={'forge':SVGPathPen(_gs),'apps':SVGPathPen(_gs)}
    ymin=1e9;ymax=-1e9; positions=[]
    for idx,ch in enumerate("forgeapps"):
        g,(bx0,by0,bx1,by1)=glyph(ch)
        if prev is None: ox=-bx0*s
        else:
            pch,pright=prev
            fac=FACT[(SIDE[pch][1],SIDE[ch][0])]
            ox=pright+gap*fs*fac-bx0*s
        pen=out['forge' if idx<5 else 'apps']
        _gs[g].draw(TransformPen(pen,(s,0,0,-s,ox,0)))
        prev=(ch,ox+bx1*s); ymin=min(ymin,-by1*s); ymax=max(ymax,-by0*s)
    _,fb=glyph('f'); f_h=fb[3]*s; _,xb=glyph('o'); xh=xb[3]*s
    return out['forge'].getCommands(),out['apps'].getCommands(),(0,ymin,prev[1],ymax),{'f_height':f_h,'x_height':xh,'stem':None}
def text_stem(fs=100.0):
    # measure vertical stem of 'p' (left stem width)
    _,b=glyph('p'); return 0.0
