#!/usr/bin/env python3
"""Builds v8 into v8/: index.html, style.css (fonts embedded) and app.js.
v8 is one persistent frame whose slots (navigation, logotype, size table, description, list, Photos / Preview, price) are built once; every element lists the pages it belongs to, and only those show.
usage: python3 tools/v7/build.py && python3 tools/v8/build.py   (v8 reuses the home page, the 3D viewers and the photograph code of the v7 build; fonts as in tools/v7/build.py)"""
import re, os, base64, json
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(H)); O = R + '/v8'
os.makedirs(O, exist_ok=True)
def rd(p): return open(p, encoding='utf-8').read()
def b64(p): return base64.b64encode(open(p, 'rb').read()).decode()
FD = os.environ.get('V7_FONTS', '/home/claude/w/t/v7src/fonts3' if os.path.isdir('/home/claude/w/t/v7src/fonts3') else R + '/tools/v7/fonts')
SL = os.environ.get('V8_SWISS', None)  # optional folder with the Swiss 721 files of the latest upload
# ---------------------------------------------------------------- the slot system (artboard px; ink tops measured on the artboards, minus the offset of the typeface in its line)
S = json.load(open(H + '/slots.json'))
def face(fam, w, data): return '@font-face{font-family:"%s";font-weight:%d;font-style:normal;font-display:block;src:url(data:font/woff2;base64,%s) format("woff2")}\n' % (fam, w, data)
fonts = (face('Swiss721', 300, b64(FD + '/swiss-light.woff2')) + face('Swiss721', 500, b64(FD + '/swiss-medium.woff2')) +
         face('Lora', 400, b64(FD + '/lora-400.woff2')) + face('Courier New Service', 400, b64(FD + '/courier-new-service.woff2')))
v6 = rd(R + '/v6/style.css')
bg = re.search(r'#c-stage\{background:url\(data:image/webp;base64,[^)]*\)[^}]*\}', v6).group(0)
head = rd(H + '/head.part'); pages = rd(H + '/pages.part'); sw = rd(H + '/sw.part')
css = head.replace('@@HOMEBG@@', bg) + pages + sw
def slot(m):
    k, e = m.group(1), m.group(2); y = eval(e, {}, S['y'])
    return {'T': 'calc(%s*var(--p))' % round(y, 2), 'M': 'calc(50cqh + (%s)*var(--p))' % round(y - 540, 2), 'B': 'calc(100cqh - (%s)*var(--p))' % round(1080 - y, 2)}[k]
css = re.sub(r'\b([TMB])\(([A-Z0-9+\-. ]+)\)', slot, css)
for k, v in S.get('css', {}).items(): css += '\n' + k + '{' + v + '}'
css = re.sub(r'\$(\w+)', lambda m: 'calc(var(--%s)*var(--p))' % m.group(1), css)
css = re.sub(r'(?<![\w#.\-])(-?\d+(?:\.\d+)?)u\b', lambda m: 'calc(%s*var(--p))' % m.group(1), css)
open(O + '/style.css', 'w', encoding='utf-8').write(fonts + css)

# ---------------------------------------------------------------- html
v7 = rd(R + '/index.html')
home = re.search(r'<main class="view on" id="v-c">.*?</main>', v7, re.S).group(0)
SZS = ['3','3.5','4','4.5','5','5.5','6','6.5','7','7.5','8','8.5','9','9.5','10','10.5','11','11.5','12','12.5','13']
def tx(cls, s, inner, tag='div', extra=''): return '<%s class="tx %s" data-pg="%s"%s>%s</%s>' % (tag, cls, s, extra, inner, tag)
mail = '<a class="inq" href="mailto:J.J@Isidore.com">Inquire to order</a>'
RL = ''.join('<a class="ul" data-r="%d" href="#c-ring-%d">Ring. %d</a>' % (i, i, i) for i in range(1, 6))
fr = '<a class="sn" href="#c">John &amp; Jane  Isidore</a>'
fr += '<div class="hd" data-pg="col cr il iso jane"><a class="h1" href="#">Collections</a><a class="h2" data-pg="col cr il" href="#">Custom</a><a class="h3" href="#c-about">About</a></div>'
fr += '<div class="ddw"><div class="cdd c1"><a href="#c-collection">Collection No. 1</a></div><div class="cdd c2"><a href="#c-interlocked">Interlocked</a></div></div>'
fr += tx('sl s', 'cr il', 'Size')
fr += '<div class="tx sz" data-pg="cr il">' + ''.join('<button data-s="%s">%s</button>' % (s, s) for s in SZS) + '</div>'
D = lambda s, a, b, extra='': '<div class="tx d" data-pg="%s"><div class="t1">%s</div><div class="t2">%s</div></div>' % (s, a, b)
fr += D('col cr', 'Collection No. 1', 'set in unimagined worlds<br>following two travellers through<br>their journey collecting 5 sterling<br>silver rings')
fr += D('il', 'Interlocked.', 'otherwize separate 925 silver and<br>10k gold rings interlock to<br>become one. A set of two made<br>for a very special friend.')
fr += D('iso', 'Collection No. 1', 'a still life collection that<br>started as a simple gift for Jane<br>being developed into a wider<br>body of work')
fr += D('jane', 'Collection No. 1', 'Jane works a corporate<br>office job')
fr += '<div class="tx d" data-pg="about"><div class="t2 wrap">John &amp; Jane Isidore is a collaboration between Melisa and Noah, two people who really like to make things that spark joy and would like to share them with the world. Started in 2026 the collaboration spans jewelry, to sculpture, and much more yet to come!</div><div class="mail"><a href="mailto:J.J@Isidore.com">J.J@Isidore.com</a></div></div>'
fr += '<div class="tx rl" data-pg="col cr">%s</div>' % RL
fr += '<div class="tx rl" id="il-rl" data-pg="il"><a class="ul" data-p="all" href="#c-interlocked-preview">Interlocked</a><a class="ul" data-p="gold" href="#c-interlocked-preview">Gold</a><a class="ul" data-p="silver" href="#c-interlocked-preview">Silver</a></div>'
fr += '<div class="tx rl" data-pg="iso"><a class="ul" data-r="6" href="#c-isidore">Ring. 1 (Tea-time)</a><a class="ul" data-r="7" href="#c-isidore-2">Ring. 2 (Fruits)</a></div>'
fr += '<div class="tx s rc pv" data-pg="cr"><a class="ul" id="cr-p" href="#c-ring-1-photos">Photos</a><a class="ul on" id="cr-r" href="#c-ring-1">Preview</a></div>'
fr += '<div class="tx s rc pv" data-pg="il"><a class="ul on" id="il-p" href="#c-interlocked">Photos</a><a class="ul" id="il-r" href="#c-interlocked-preview">Preview</a></div>'
fr += '<div class="tx s rc pb" data-pg="cr il iso jane">' + ''.join('<div class="pr" data-pg="%s">%s</div>' % (k, p) for k, p in (('cr', '$200'), ('il', '$600'), ('iso', '$800'), ('jane', '$120'))) + '<div class="iq">%s</div></div>' % mail
fr += '<div class="vp col"><div id="sc-col"></div></div><div class="vp cr"><div id="sc-cr"></div></div><div class="vp jane"><div id="sc-jane"></div></div><div class="vp iso"><div id="sc-iso"></div></div>'
fr += '<img id="il-img" src="../assets/photos/il-v7.webp" alt="" draggable="false" decoding="async"><div class="bar"></div>'
MV = ' disable-zoom disable-pan interaction-prompt="none" shadow-intensity="0" camera-orbit="90deg 90deg 968m" min-camera-orbit="90deg 90deg 968m" max-camera-orbit="90deg 90deg 968m" field-of-view="10deg" min-field-of-view="10deg" max-field-of-view="10deg" orientation="0deg 0deg 0deg" scale="1 1 1"><div slot="progress-bar"></div></model-viewer>'
pages = ('<main class="view" id="v-p"><div class="stage pg" id="fr">' + fr + '</div>'
         '<model-viewer id="rv" alt="Ring, drag to rotate" loading="eager" reveal="auto" tone-mapping="neutral" exposure="32" ' + MV +
         '<model-viewer id="ilS" class="ilm" alt="Interlocked rings, drag to rotate" loading="eager" reveal="auto" tone-mapping="agx" exposure=".38" ' + MV + '</main>\n<main class="view" id="v-blank"></main>\n')
PAGES = [('v1', 'v1/'), ('v2', 'v2/'), ('v4', 'v4/'), ('v5', 'v5/'), ('v6', 'v6/')]
swh = ('<nav id="sw" aria-label="Pages"><div id="swm">' + ''.join('<a href="../%s" aria-label="Main page, %s"></a>' % (h, n) for n, h in PAGES) + '</div>'
       '<span class="swg"><button class="md gd" type="button" aria-label="Photographs: original (off) or colour graded (on)" aria-pressed="false"></button></span>'
       '<span class="swd"><a href="../" aria-label="Main page, v7"></a><a href="#c" aria-label="Main page, v8"></a></span>'
       '<button id="swb" type="button" aria-label="Pages menu" aria-expanded="false" aria-controls="swm"><i></i><i></i><i></i></button></nav>')
html = ('<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>John &amp; Jane Isidore</title>\n'
        '<script>try{if(localStorage.getItem("v7grade")==="1")document.documentElement.className="gr"}catch(e){}</script>\n'
        '<link rel="stylesheet" href="style.css">\n</head>\n<body data-v="c">\n' + swh + '\n' + home + '\n' + pages + '\n<script src="app.js"></script>\n</body>\n</html>\n')
open(O + '/index.html', 'w', encoding='utf-8').write(html)

# ---------------------------------------------------------------- js: the v7 build, with the frame, the piles, the new photograph geometry and the MacBook ring scale
js = rd(R + '/app.js')
def rep(a, b, count=1):
    global js
    assert a in js, a[:70]
    js = js.replace(a, b) if count == 0 else js.replace(a, b, count)
def cut(a, b, new):
    global js
    i = js.index(a); j = js.index(b, i); js = js[:i] + new + js[j:]
rep('const body=document.body,views={c:v("v-c"),col:v("v-col"),cr:v("v-cr"),about:v("v-about"),il:v("v-il"),jane:v("v-jane"),iso:v("v-iso"),blank:v("v-blank")};',
    'const body=document.body,views={c:v("v-c"),p:v("v-p"),blank:v("v-blank")},FRE=v("v-p"); /* p: the persistent frame that holds every page except the home page */')
rep('for(const n in views)views[n].classList.toggle("on",n===p.v);',
    'const vn=(p.v==="c"||p.v==="blank")?p.v:"p";for(const n in views)views[n].classList.toggle("on",n===vn);if(vn==="p")FRE.className="view on "+p.v+(p.ph?" ph":"");')
rep('const rv=document.getElementById("rv"),vcr=document.getElementById("v-cr");', 'const rv=document.getElementById("rv"),vcr=FRE;')
rep('const ilS=document.getElementById("ilS"),ILM=[ilS],vil=document.getElementById("v-il");', 'const ilS=document.getElementById("ilS"),ILM=[ilS],vil=FRE;')
rep('vcr.addEventListener("pointerdown",e=>{if(e.target.closest("a,button,#tg,.cdd")||vcr.classList.contains("ph"))return;', 'vcr.addEventListener("pointerdown",e=>{if(e.target.closest("a,button,#tg,.cdd")||vcr.classList.contains("ph")||!vcr.classList.contains("cr"))return;')
rep('vil.addEventListener("pointerdown",e=>{if(e.target.closest("a,button,#ilg,.cdd")||vil.classList.contains("ph"))return;', 'vil.addEventListener("pointerdown",e=>{if(e.target.closest("a,button,#ilg,.cdd")||vil.classList.contains("ph")||!vil.classList.contains("il"))return;')
rep('document.querySelectorAll("#v-cr .rl a"),szs=document.querySelectorAll("#v-cr .sz button")', 'document.querySelectorAll("#v-p .rl[data-pg=\\"col cr\\"] a"),szs=document.querySelectorAll("#v-p .sz button")')
rep('document.querySelectorAll("#v-il .sz button")', 'document.querySelectorAll("#v-p .sz button")', 0)
rep('const vjane=document.getElementById("v-jane"),JANE=[1,2,3,4,5,6].map(i=>({src:"jane-v7-"+i,x:649,y:45+(i-1)*790,w:1183,h:762})),JANE_BOTTOM=45+5*790+762;',
    'const vjane=FRE,JANE=[1,2,3,4,5,6].map(i=>({src:"jane-v7-"+i,c:true,x:516,y:45+(i-1)*609,w:888,h:588})),JANE_BOTTOM=45+5*609+588; /* A3: 888 x 588, 21 apart, the first right under the white bar */')
rep('const viso=document.getElementById("v-iso"),', 'const viso=FRE,')
# photographs: piles for the Collection page and the ring photographs
rep('/* the two-column composition of the Collection pages', rd(H + '/app_pile.js') + '/* (v7 two-column composition, not used in v8) the two-column composition of the Collection pages')
cut('function enterCol(p){', 'addEventListener("wheel"', 'function enterCol(p){if(!colSc)colSc=makePile(v("sc-col"),pileList(PORD));activeStack=colSc;colSc.reset()}\n')
rep('const L=colLayout(PH.filter(e=>e[3].includes(p.n)),false);ringStack=makeScroller(v("sc-cr"),L.items,{zoom:true,min:L.min,bottom:L.bottom})}', 'ringStack=makePile(v("sc-cr"),pileList(PH.filter(e=>e[3].includes(p.n)).map(e=>e[0])))}')
# ring scale: a MacBook screen (13 to 16 inch at the default scaling) is 5 CSS px per mm
rep('const pxmm=+(new URLSearchParams(location.search).get("pxmm"))||6;', 'const pxmm=+(new URLSearchParams(location.search).get("pxmm"))||5;')
i = js.index('/* page switcher (bottom right)'); js = js[:i] + rd(H + '/app_sw.js')
js = js.replace('"assets/', '"../assets/').replace("'assets/", "'../assets/")
assert '../../assets' not in js
open(O + '/app.js', 'w', encoding='utf-8').write(js)
print('built v8', len(css), len(html), len(js))
