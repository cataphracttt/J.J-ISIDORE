#!/usr/bin/env python3
"""Builds v7 (the main page): index.html, style.css (fonts embedded) and app.js. Sources: style.src.css, this file, and app parts in app_*.js.
usage: python3 tools/v7/build.py   (run from anywhere; needs the font files in tools/v7/fonts/ and v6/style.css for CivTimes, Courier New Service and the home background)"""
import re, os, base64, json
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(H))
def rd(p): return open(p, encoding='utf-8').read()
def b64(p): return base64.b64encode(open(p, 'rb').read()).decode()
FD = os.environ.get('V7_FONTS', '/home/claude/w/t/v7src/fonts3' if os.path.isdir('/home/claude/w/t/v7src/fonts3') else H + '/fonts')  # the font files you uploaded are used exactly as they are (only wrapped as woff2, no subsetting, no faux bold, no letter-spacing changes); they are not kept in the repository, only embedded in style.css
cal = json.load(open(H + '/cal.json'))

# ---------------------------------------------------------------- css
v6 = rd(R + '/v6/style.css')
def face(fam, w, data): return '@font-face{font-family:"%s";font-weight:%d;font-style:normal;font-display:block;src:url(data:font/woff2;base64,%s) format("woff2")}\n' % (fam, w, data)
fonts = (face('Swiss721', 300, b64(FD + '/swiss-light.woff2')) + face('Swiss721', 500, b64(FD + '/swiss-medium.woff2')) +
         face('Lora', 400, b64(FD + '/lora-400.woff2')) + face('CivTimes', 400, b64(FD + '/civtimes.woff2')) + face('Courier New Service', 400, b64(FD + '/courier-new-service.woff2')))
bg = re.search(r'#c-stage\{background:url\(data:image/webp;base64,[^)]*\)[^}]*\}', v6).group(0)
css = rd(H + '/style.src.css').replace('@@HOMEBG@@', bg)
# per-font calibration values (artboard px), measured against the artboards by tools/v7/calibrate.js
extra = ''
for sel, vals in cal.items():
    extra += '%s{%s}\n' % (sel, ';'.join('--%s:%s' % (k, v) for k, v in vals.items()))
css = css + '\n/* ===== spacing (merged to shared values, calibrated per typeface) ===== */\n' + extra
css = re.sub(r'\$(\w+)', lambda m: 'calc(var(--%s)*var(--p))' % m.group(1), css)
css = re.sub(r'(?<![\w#.\-])(-?\d+(?:\.\d+)?)u\b', lambda m: 'calc(%s*var(--p))' % m.group(1), css)
css = css.replace('\n', '\n')
open(R + '/style.css', 'w', encoding='utf-8').write(fonts + css)

# ---------------------------------------------------------------- html
home = re.search(r'<main class="view on" id="v-c">.*?</main>', rd(R + '/v6/index.html'), re.S).group(0)
home = home.replace('<a class="cu" href="#c-interlocked" aria-expanded="false" style="left:calc(1442.5*var(--p));top:calc(541*var(--p))">Custom</a><a class="sub" href="#c-interlocked" style="left:calc(1442.5*var(--p));top:calc(577*var(--p))">Interlocked</a>',
                    '<a class="dead" aria-disabled="true" tabindex="-1" style="left:calc(1442.5*var(--p));top:calc(541*var(--p))">Custom</a>')
assert 'class="dead"' in home
# Isidore's zoomed menu: Collection No. 1 and About are as far apart as the items of John's and Jane's menus (72 px), still centred on the same line
for old, new in (('left:calc(960*var(--p));top:calc(525*var(--p))">Collection No. 1', 'left:calc(960*var(--p));top:calc(505*var(--p))">Collection No. 1'), ('left:calc(960*var(--p));top:calc(557*var(--p))">About', 'left:calc(960*var(--p));top:calc(577*var(--p))">About')):
    assert old in home; home = home.replace(old, new)
def hd(custom, col_href='#c-collection'):
    s = '<div class="hd"><a class="h1" href="#">Collections</a>'
    if custom: s += '<a class="h2" href="#">Custom</a>'
    s += '<a class="h3" href="#c-about">About</a></div>'
    s += '<div class="ddw"><div class="ddi"><div class="cdd c1"><a href="%s">Collection No. 1</a></div>' % col_href
    if custom: s += '<div class="cdd c2"><a href="#c-interlocked">Interlocked</a></div>'
    return s + '</div></div>'
SN = '<a class="sn" href="#c">John &amp; Jane Isidore</a>'
def page(vid, cls, body, vp='', extra=''):
    return '<main class="view" id="%s"><div class="stage pg %s">%s<div class="colm">%s</div>%s<div class="bar"></div></div>%s</main>\n' % (vid, cls, SN, body, vp, extra)
def mailto(): return '<a href="mailto:J.J@Isidore.com">Inquire to order</a>'
def ring_list(n, attrs=''): return ''.join('<a class="ul" data-r="%d" href="#c-ring-%d">Ring. %d</a>' % (i, i, i) for i in range(1, n + 1))
def sizes(): return '<div class="sz">' + ''.join('<button data-s="%s">%s</button>' % (s, s) for s in ['3','3.5','4','4.5','5','5.5','6','6.5','7','7.5','8','8.5','9','9.5','10','10.5','11','11.5','12','12.5','13']) + '</div>'
DESC_J = 'set in unimagined worlds following two<br>travellers through their journey collecting 5<br>sterling silver rings'
pages = ''
pages += page('v-about', 'sans', '<div class="t2 wrap">John &amp; Jane Isidore is a collaboration between Melisa and Noah, two people who really like to make things that spark joy and would like to share them with the world. Started in 2026 the collaboration spans jewelry, to sculpture, and much more yet to come!</div><div class="t2 mail"><a href="mailto:J.J@Isidore.com">J.J@Isidore.com</a></div>')
pages += page('v-col', 'sans', hd(True) + '<div class="t1">Collection No. 1</div><div class="t2">%s</div><div class="rl">%s</div><div class="pr">$260-300</div><div class="iq inq">%s</div>' % (DESC_J, ring_list(5), mailto()),
              '<div class="vp"><div id="sc-col"></div></div>')
pages += page('v-cr', 'sans', hd(True) + '<div class="t1">Collection No. 1</div><div class="t2">%s</div><div class="rl">%s</div>%s<div class="pv"><a class="ul" id="cr-p" href="#c-ring-1-photos">Photos</a><a class="ul on" id="cr-r" href="#c-ring-1">Preview</a></div><div class="pr">$260</div><div class="iq inq">%s</div>' % (DESC_J, ring_list(5), sizes(), mailto()),
              '<div class="vp"><div id="sc-cr"></div></div>',
              '<model-viewer id="rv" alt="Ring, drag to rotate" loading="eager" reveal="auto" disable-zoom disable-pan interaction-prompt="none" shadow-intensity="0" tone-mapping="neutral" exposure="32" camera-orbit="90deg 90deg 968m" min-camera-orbit="90deg 90deg 968m" max-camera-orbit="90deg 90deg 968m" field-of-view="10deg" min-field-of-view="10deg" max-field-of-view="10deg" orientation="0deg 0deg 0deg" scale="1 1 1"><div slot="progress-bar"></div></model-viewer>')
pages += page('v-il', 'sans', hd(True) + '<div class="t1">Interlocked.</div><div class="t2">otherwize separate 925 silver and 10k gold<br>rings interlock to become one. A set of two<br>made for a very special friend.</div><div class="rl" id="il-rl"><a class="ul" data-p="all" href="#c-interlocked-preview">Interlocked</a><a class="ul" data-p="gold" href="#c-interlocked-preview">Gold</a><a class="ul" data-p="silver" href="#c-interlocked-preview">Silver</a></div>%s<div class="pv"><a class="ul on" id="il-p" href="#c-interlocked">Photos</a><a class="ul" id="il-r" href="#c-interlocked-preview">Preview</a></div><div class="pr">$260</div><div class="iq inq">%s</div>' % (sizes(), mailto()),
              '<img id="il-img" src="assets/photos/il-v7.webp" alt="" draggable="false" decoding="async">',
              '<model-viewer id="ilS" class="ilm" alt="Interlocked rings, drag to rotate" loading="eager" reveal="auto" disable-zoom disable-pan interaction-prompt="none" shadow-intensity="0" tone-mapping="agx" exposure=".38" camera-orbit="90deg 90deg 968m" min-camera-orbit="90deg 90deg 968m" max-camera-orbit="90deg 90deg 968m" field-of-view="10deg" min-field-of-view="10deg" max-field-of-view="10deg" orientation="0deg 0deg 0deg" scale="1 1 1"><div slot="progress-bar"></div></model-viewer>')
pages += page('v-jane', 'jane', hd(False, '#c-jane') + '<div class="t1">Collection No. 1</div><div class="t2">Jane works a corporate office<br>job</div><div class="pr">$120</div><div class="iq inq">%s</div>' % mailto(),
              '<div class="vp"><div id="sc-jane"></div></div>')
pages += page('v-iso', 'iso', hd(False, '#c-isidore') + '<div class="t1">Collection No. 1</div><div class="t2">a still life collection that started as a simple<br>gift for Jane being developed into a wider<br>body of work</div><div class="rl"><a class="ul" data-r="6" href="#c-isidore">Ring. 1 (Tea time)</a><a class="ul" data-r="7" href="#c-isidore-2">Ring. 2 (Fruits)</a></div><div class="pr">$800</div><div class="iq inq">%s</div>' % mailto(),
              '<div class="vp"><div id="sc-iso"></div></div>')
pages += '<main class="view" id="v-blank"></main>\n'
PAGES = [('v1', 'v1/'), ('v2', 'v2/'), ('v4', 'v4/'), ('v5', 'v5/'), ('v6', 'v6/')]
sw = ('<nav id="sw" aria-label="Pages"><div id="swm">' + ''.join('<a href="%s" aria-label="Main page, %s"></a>' % (h, n) for n, h in PAGES) + '</div>'
      '<span class="swg"><button class="md gd" type="button" aria-label="Photographs: original (off) or colour graded (on)" aria-pressed="false"></button></span>'
      '<span class="swmd"><button class="md" data-m="h" type="button" aria-label="Layout B1h: site name bottom left"></button><button class="md" data-m="w" type="button" aria-label="Layout B1w: site name top right"></button></span>'
      '<span class="swd"><a href="#c" aria-label="Main page, v7"></a><a href="v8/" aria-label="Main page, v8"></a></span>'
      '<button id="swb" type="button" aria-label="Pages menu" aria-expanded="false" aria-controls="swm"><i></i><i></i><i></i></button></nav>')
html = ('<!DOCTYPE html>\n<html lang="en" class="m-w">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>John &amp; Jane Isidore</title>\n'
        '<script>try{var m=localStorage.getItem("v7mode");document.documentElement.className=(m==="h"?"m-h":"m-w")+(localStorage.getItem("v7grade")==="1"?" gr":"")}catch(e){}</script>\n'
        '<link rel="stylesheet" href="style.css">\n</head>\n<body data-v="c">\n' + sw + '\n' + home + '\n' + pages + '\n<script src="app.js"></script>\n</body>\n</html>\n')
open(R + '/index.html', 'w', encoding='utf-8').write(html)

# ---------------------------------------------------------------- js
v6js = rd(R + '/v6/app.js')
def cut(s, a, b, new, keep_b=True):
    i = s.index(a); j = s.index(b, i)
    return s[:i] + new + (s[j:] if keep_b else s[j + len(b):])
js = v6js
js = js.replace('views={c:v("v-c"),col:v("v-col"),cr:v("v-cr"),about:v("v-about"),il:v("v-il"),jane:v("v-jane"),blank:v("v-blank")}', 'views={c:v("v-c"),col:v("v-col"),cr:v("v-cr"),about:v("v-about"),il:v("v-il"),jane:v("v-jane"),iso:v("v-iso"),blank:v("v-blank")}')
js = cut(js, 'function parse(h){', 'let cur={v:"c"}', rd(H + '/app_parse.js'))
js = js.replace('setCol(p.iso?"#c-isidore":p.v==="jane"?"#c-jane":"#c-collection");\n  if(p.v==="col"){enterCol(p);ringPreload()}if(p.v==="il")enterIL(p);else if(p.v==="cr")enterRing(p);else if(p.v==="jane")enterJane(p);else leaveRing()}',
                'setCol(p.v==="iso"?"#c-isidore":p.v==="jane"?"#c-jane":"#c-collection");\n  if(p.v==="col"){enterCol(p);ringPreload()}if(p.v==="il")enterIL(p);else if(p.v==="cr")enterRing(p);else if(p.v==="jane")enterJane(p);else if(p.v==="iso")enterIso(p);else leaveRing()}')
assert 'enterIso' in js
js = cut(js, '/* ===== photo stacks ===== */', '/* ===== ring page ===== */', rd(H + '/app_scroll.js'))
js = cut(js, 'let ringStack=null,ringN=0;', '/* ===== interlocked page ===== */', rd(H + '/app_ring.js'))
js = js.replace('const ILPH=[["il-a1",813,612],["il-a2",813,612],["il-a3",813,612]];\n', '')
js = js.replace('let ilStarted=false,ilSize=8,ilCur=0,ilSr=0,ilYaw=-35,ilPitch=15,ilVy=0,ilVp=0,ilDrag=false,ilLx=0,ilLy=0,ilRaf=0,ilStack=null,ilLoaded=0;', 'let ilStarted=false,ilSize=8,ilCur=0,ilSr=0,ilYaw=-35,ilPitch=15,ilVy=0,ilVp=0,ilDrag=false,ilLx=0,ilLy=0,ilRaf=0,ilLoaded=0;')
js = cut(js, 'function enterIL(p){', '/* gold / silver / both', rd(H + '/app_il.js'))
js = cut(js, '/* the list: Interlocked, Gold, Silver show the ring', '/* header dropdowns', rd(H + '/app_ilmark.js'))
js = cut(js, '/* header dropdowns', '/* zoomed homepages', rd(H + '/app_dd.js'))
js = cut(js, '/* ===== Jane\'s collection', '/* warm caches */', rd(H + '/app_jane.js'))
js = cut(js, '/* warm caches */', 'route();', 'setTimeout(()=>(window.requestIdleCallback||setTimeout)(()=>{[].concat(JANE.map(e=>e.src),["il-v7","tea-1","tea-2","tea-3"]).forEach(n=>{new Image().src="assets/photos/"+n+".webp"})}),6000);\n')
# real-life size of the rings: every model has its own inner diameter (measured from the model: the largest circle that fits inside it), so each is scaled from its own, not from one shared number
a = 'const ID0=18.1,FOV=10,RAD=968;'
assert a in js
js = js.replace(a, a + ' /* inner diameter (mm) of each ring model as modelled; measured from the models themselves */\nconst IDN={1:17.67,2:18.53,3:18.14,4:17.68,5:17.9};')
a = 'const u=ringSrcN>=6?6:pxmm*idmm(selSize)/ID0;'
assert a in js
js = js.replace(a, 'const u=ringSrcN>=6?6:pxmm*idmm(selSize)/(IDN[ringSrcN]||ID0);')
a = 'const pxmm=6;'
assert a in js
js = js.replace(a, 'const pxmm=+(new URLSearchParams(location.search).get("pxmm"))||6; /* css px per mm; 6 is the scale of the artboards (add ?pxmm=3.78 for 96 dpi) */ //')
# the page switcher (old copies at the end) and the rest
i = js.index('/* page switcher (bottom right)')
js = js[:i] + rd(H + '/app_sw.js')
# asset paths: v7 is the main page, so ../assets becomes assets
js = js.replace('"../assets/', '"assets/').replace("'../assets/", "'assets/").replace('/^(\\.\\.\\/)?assets\\//', '/^(\\.\\.\\/)?assets\\//')
js = js.replace('"../assets/', '"assets/')
open(R + '/app.js', 'w', encoding='utf-8').write(js)
print('built', len(css), len(html), len(js))
