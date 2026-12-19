/* Noah Pan: portfolio.  No framework: hash routes (#works, #about, #p/<slug>), one stage, images loaded on demand from the original files. */
(() => {
'use strict';
const NP = window.NP, doc = document, $ = (s, r) => (r || doc).querySelector(s);
const stage = $('#stage'), txt = $('#txt'), pic = $('#pic'), sc = $('#sc'), hd = $('#hd');
const STUB = !!window.NP_STUB;                                   /* test hook: grey boxes with the right proportions instead of the photographs */
const REDUCE = matchMedia('(prefers-reduced-motion:reduce)').matches;
const EXT = {j: 'jpg', p: 'png', g: 'gif', w: 'webp', e: 'jpeg'};
const STEPS = [480, 640, 800, 1000, 1280, 1600, 2000, 2400, 3000, 3600];
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const pf = () => Math.min(stage.clientWidth / 1920, stage.clientHeight / 1080) || 1;      /* px per artboard unit */
const dpr = () => Math.min(window.devicePixelRatio || 1, 2);
const dash = u => u.slice(0, 8) + '-' + u.slice(8, 12) + '-' + u.slice(12, 16) + '-' + u.slice(16, 20) + '-' + u.slice(20);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const idle = window.requestIdleCallback || (f => setTimeout(f, 250));

/* ---- where a photograph comes from: Readymag images are resized (and cropped the way the Readymag page crops them) by Readymag's own image server,
        Cargo images by Cargo's. Only as many pixels are asked for as the box needs. */
function url(im, wu) {
  if (STUB) return stubUrl(im);
  const need = Math.ceil(wu * pf() * dpr());
  let w = STEPS.find(s => s >= need) || STEPS[STEPS.length - 1];
  if (w > im.w) w = im.w;
  if (im.s === 'c') return NP.cg + 'w/' + w + '/i/' + im.u + '/' + im.f;
  const c = im.c;
  return NP.rm + (im.d || '5733007') + '/image-' + dash(im.u) + '.' + EXT[im.e] + '?w=' + w + '&e=webp' + (im.e === 'p' ? '&nll=true' : '') + (c ? '&cX=' + c[0] + '&cY=' + c[1] + '&cW=' + c[2] + '&cH=' + c[3] : '');
}
function stubUrl(im) {
  const w = 400, h = Math.round(400 * im.h / im.w), t = (im.u || '').slice(0, 4);
  const hue = (parseInt(t, 36) || 0) % 360;
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '"><rect width="' + w + '" height="' + h + '" fill="hsl(' + hue + ',8%,80%)"/><path d="M0 0L' + w + ' ' + h + 'M' + w + ' 0L0 ' + h + '" stroke="#fff" stroke-opacity=".5"/><text x="12" y="26" font-family="Helvetica,Arial" font-size="18" fill="#555">' + im.w + 'x' + im.h + '</text></svg>';
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

/* ---- keyboard, wheel and touch go to whatever the current page wants them (a scroller, the slideshow) */
let active = null, ty = null, tx = null;
addEventListener('wheel', e => {
  if (!active || !active.scrollPx) return;
  e.preventDefault();
  const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * 600 : e.deltaY;
  active.scrollPx(dy);
}, {passive: false});
addEventListener('keydown', e => {
  if (!active || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape') { active.close && active.close(); return; }
  if (active.key && active.key(e.key)) e.preventDefault();
});
addEventListener('touchstart', e => { ty = e.touches[0].clientY; tx = e.touches[0].clientX; }, {passive: true});
addEventListener('touchmove', e => {
  if (!active || !active.scrollPx || ty == null) return;
  const y = e.touches[0].clientY; active.scrollPx(ty - y); ty = y;
}, {passive: true});
addEventListener('touchend', e => {
  if (active && active.swipe && tx != null && e.changedTouches[0]) active.swipe(e.changedTouches[0].clientX - tx);
  ty = tx = null;
}, {passive: true});
doc.addEventListener('click', () => { if (active && active.close) active.close(); });

/* ---- home: the slideshow sits in the picture box (top right), each slide fitted inside it and pinned to its top right corner */
function Slides(box, list) {
  const els = list.map(() => { const i = new Image(); i.alt = ''; i.decoding = 'async'; i.draggable = false; box.appendChild(i); return i; });
  let k = -1, timer = 0, gen = 0;
  const wu = 1183;
  const prep = n => { const i = els[n]; if (!i.getAttribute('src')) i.src = url(list[n], wu); return i; };
  function show(n) {
    n = (n + list.length) % list.length; const my = ++gen, i = prep(n);
    const go = () => {
      if (my !== gen) return;
      k = n; els.forEach((e, j) => e.classList.toggle('on', j === n)); prep((n + 1) % list.length);
    };
    if (i.complete && i.naturalWidth) go();
    else { i.onload = go; i.onerror = () => { if (my === gen && list.length > 1) show(n + 1); }; }
  }
  const step = d => { show(k + d); play(); };
  function play() {
    clearInterval(timer);
    if (!REDUCE && list.length > 1) timer = setInterval(() => { if (!doc.hidden) show(k + 1); }, 5200);
  }
  els[0].setAttribute('fetchpriority', 'high');
  show(0); play();
  box.onclick = e => { e.stopPropagation(); step(1); };
  return {
    key: key => key === 'ArrowRight' || key === ' ' ? (step(1), true) : key === 'ArrowLeft' ? (step(-1), true) : false,
    swipe: dx => { if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); },
    end() { clearInterval(timer); gen++; box.onclick = null; }
  };
}

/* ---- Works: hovering a row shows that project's first photograph in the picture box */
function Cover(box) {
  const layer = [0, 1].map(() => { const i = new Image(); i.alt = ''; i.decoding = 'async'; i.draggable = false; box.appendChild(i); return i; });
  const ph = doc.createElement('div'); ph.className = 'phf'; ph.textContent = 'image placeholder'; box.appendChild(ph);
  let vis = 0, cur = null;
  function show(p) {
    if (cur === p.slug) return; cur = p.slug;
    const im = p.imgs[0];
    if (!im) { layer.forEach(l => l.classList.remove('on')); ph.classList.add('on'); return; }
    ph.classList.remove('on');
    const n = layer[vis ^ 1], u = url(im, 1183);
    const done = () => { if (cur !== p.slug) return; n.classList.add('on'); layer[vis].classList.remove('on'); vis ^= 1; };
    if (n.dataset.u !== u) { n.dataset.u = u; n.classList.remove('on'); n.src = u; }
    if (n.complete && n.naturalWidth) done(); else n.onload = done;
  }
  const hide = () => { cur = null; layer.forEach(l => l.classList.remove('on')); ph.classList.remove('on'); };
  return {show, hide};
}

/* ---- project pages: the photographs form one column (right edge on the same line as the home slideshow), they scroll as one piece under the white bar */
function layout(p) {
  const items = []; let y = 45;
  (p.imgs.length ? p.imgs : [null, null]).forEach((im, k) => {
    let w = 1183, h = 762;
    if (im) { const r = im.w / im.h; w = Math.min(1183, 890 * r); h = w / r; }
    items.push({im, x: 1832 - w, y, w, h, alt: p.title + ', ' + (k + 1) + ' of ' + (p.imgs.length || 2), label: 'placeholder image ' + (k + 1)});
    y += h + 28;
  });
  return items;
}
function Scroller(items) {
  sc.textContent = ''; sc.style.transform = '';
  let s = 0, t = 0, raf = 0, last = 0, open = -1;
  const viewH = () => stage.clientHeight / pf();
  const bottom = Math.max(0, ...items.map(e => e.y + e.h));
  const hi = () => Math.max(0, bottom - (viewH() - 45));
  const els = items.map((e, k) => {
    let el;
    if (e.im) {
      el = new Image(); el.alt = e.alt; el.decoding = 'async'; el.draggable = false;
      el.onload = () => el.classList.add('ld');
      el.onerror = () => { el.alt = ''; };
      el.addEventListener('click', ev => { ev.stopPropagation(); if (open >= 0) { const was = open; close(); if (was === k) return; } grow(k); });
    } else { el = doc.createElement('div'); el.className = 'phf'; el.textContent = e.label; }
    el.style.cssText = 'left:calc(100cqw - ' + (1920 - e.x).toFixed(2) + '*var(--p));top:calc(' + e.y.toFixed(2) + '*var(--p));width:calc(' + e.w.toFixed(2) + '*var(--p));height:calc(' + e.h.toFixed(2) + '*var(--p))';
    sc.appendChild(el); return el;
  });
  function load() {                                           /* only what is on screen, or about to be, is requested */
    const top = s - 600, bot = s + viewH() + 1600;
    items.forEach((e, k) => { const el = els[k]; if (e.im && !el.getAttribute('src') && e.y + e.h > top && e.y < bot) el.src = url(e.im, e.w); });
  }
  const put = () => { sc.style.transform = 'translate3d(0,calc(var(--p)*' + (-s).toFixed(3) + '),0)'; load(); };
  function tick(now) {
    const dt = clamp((now - last) / 1000 || .016, .001, .05); last = now;
    s += (t - s) * (1 - Math.exp(-dt * 9)); if (Math.abs(t - s) < .05) s = t;
    put(); raf = s === t ? 0 : requestAnimationFrame(tick);
  }
  const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  /* a click grows the photograph in place (up to 2x, at most 990 units high and 1560 wide) and keeps it inside the window */
  function grow(k) {
    t = s; cancelAnimationFrame(raf); raf = 0;
    const e = items[k], el = els[k], vw = stage.clientWidth / pf(), vh = viewH();
    const m = Math.max(1, Math.min(2, 990 / e.h, 1560 / e.w));
    const l = vw - 1920 + e.x, tp = e.y - s, ex = (m - 1) * e.w / 2, ey = (m - 1) * e.h / 2;
    let dx = Math.min(0, vw - 17 - (l + e.w + ex)); if (l - ex + dx < 330) dx = Math.max(dx, 330 - (l - ex));
    let dy = 0; if (tp - ey < 55) dy = 55 - (tp - ey); else if (tp + e.h + ey > vh - 20) dy = vh - 20 - (tp + e.h + ey);
    open = k; el.classList.remove('back'); el.classList.add('open');
    el.style.transform = 'translate(calc(var(--p)*' + dx.toFixed(1) + '),calc(var(--p)*' + dy.toFixed(1) + ')) scale(' + m.toFixed(4) + ')';
    if (!STUB) { const u = url(e.im, e.w * m); if (el.getAttribute('src') !== u) { const h = new Image(); h.onload = () => { if (open === k) el.src = u; }; h.src = u; } }
  }
  function close() {
    if (open < 0) return; const el = els[open]; open = -1;
    el.classList.remove('open'); el.classList.add('back'); el.style.transform = '';
    setTimeout(() => { if (!el.classList.contains('open')) el.classList.remove('back'); }, 830);
  }
  const onResize = () => { const h = hi(); if (t > h) { t = h; go(); } load(); };
  addEventListener('resize', onResize);
  put();
  return {
    scrollPx(d) { if (open >= 0) { close(); return; } const h = hi(); if (h <= 0) return; t = clamp(t + d / pf(), 0, h); go(); },
    key(k) {
      if (k === 'ArrowDown' || k === 'PageDown' || k === ' ') { this.scrollPx(420 * pf()); return true; }
      if (k === 'ArrowUp' || k === 'PageUp') { this.scrollPx(-420 * pf()); return true; }
      if (k === 'Home') { t = 0; go(); return true; }
      if (k === 'End') { t = hi(); go(); return true; }
      return false;
    },
    close, end() { cancelAnimationFrame(raf); removeEventListener('resize', onResize); sc.textContent = ''; }
  };
}

/* ---- the pages */
let cur = null, view = null, token = 0;
const parse = () => {
  const h = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  if (h === 'works') return {v: 'works'};
  if (h === 'about') return {v: 'about'};
  if (h.indexOf('p/') === 0) { const p = NP.projects.find(x => x.slug === h.slice(2)); if (p) return {v: 'project', p}; }
  return {v: 'home'};
};
const grp = id => NP.groups.find(g => g.id === id).label;

function renderHome() {
  txt.innerHTML = '';
  const s = Slides(pic, NP.home); active = s; return s;
}
function renderWorks(my) {
  const P = NP.periods;
  txt.innerHTML =
    '<div class="lg">' + ['before', 'during'].map(k => '<div><i class="sq" style="background:' + P[k].color + '"></i>' + P[k].label + '</div>').join('') + '</div>' +
    '<div class="wl">' + NP.groups.map(g => '<div class="wg"><h2>' + g.label + '</h2>' +
      NP.projects.filter(p => p.group === g.id).map(p =>
        '<a class="wr" href="#p/' + p.slug + '" data-s="' + p.slug + '"><i style="background:' + P[p.period].color + '"></i><span class="y">' + p.year + '</span><span class="n">' + esc(p.title) + '</span></a>').join('') +
      '</div>').join('') + '</div>';
  const cover = Cover(pic), by = {}; NP.projects.forEach(p => by[p.slug] = p);
  const wl = $('.wl', txt);
  wl.addEventListener('mouseover', e => { const a = e.target.closest('.wr'); if (a) cover.show(by[a.dataset.s]); });
  wl.addEventListener('focusin', e => { const a = e.target.closest('.wr'); if (a) cover.show(by[a.dataset.s]); });
  wl.addEventListener('mouseleave', cover.hide);
  wl.addEventListener('focusout', cover.hide);
  if (!STUB) setTimeout(() => {                               /* fetch the covers quietly, one after the other, so the hover is instant */
    const list = NP.projects.map(p => p.imgs[0]).filter(Boolean); let i = 0;
    (function next() { if (my !== token || i >= list.length) return; const x = new Image(); x.onload = x.onerror = () => setTimeout(next, 120); x.src = url(list[i++], 1183); })();
  }, 700);
  active = null; return {end() {}};
}
function renderAbout() {
  txt.innerHTML = '<div class="t1 wrap">' + esc(NP.about.text) + '</div>' +
    '<div class="t3"><a class="ul" href="mailto:' + NP.email + '">' + NP.email + '</a></div>' +
    '<div class="t2"><a class="ul" href="' + NP.ig + '" target="_blank" rel="noopener">Instagram ' + NP.igh + '</a></div>' +
    '<div class="t3">' + esc(NP.copy) + '</div>';
  const i = new Image(); i.alt = NP.name; i.decoding = 'async'; i.draggable = false; pic.appendChild(i);
  i.onload = () => i.classList.add('on'); i.src = url(NP.about.img, 845);
  active = null; return {end() {}};
}
function renderProject(p) {
  const per = NP.periods[p.period];
  txt.innerHTML = '<div class="t1">' + esc(p.title) + '</div>' +
    '<div class="t2">' + grp(p.group) + ', ' + p.year + '</div>' +
    '<div class="t2"><i class="sq" style="background:' + per.color + '"></i>' + per.label + '</div>' +
    (p.text ? '<div class="t3 wrap">' + esc(p.text) + '</div>' : '<div class="t3 wrap ph-t">[Project description placeholder.]</div>') +
    (p.link ? '<div class="t3"><a class="ul" href="' + p.link[1] + '" target="_blank" rel="noopener">' + esc(p.link[0]) + '</a></div>' : '');
  const s = Scroller(layout(p)); active = s; return s;
}

function go() {
  const r = parse();
  if (cur && cur.v === r.v && cur.p === r.p) return;
  const my = ++token, first = !cur;
  const swap = () => {
    if (my !== token) return;
    if (view && view.end) view.end();
    pic.innerHTML = ''; pic.onclick = null; active = null; sc.textContent = '';
    cur = r; doc.body.dataset.v = r.v;
    view = r.v === 'home' ? renderHome() : r.v === 'works' ? renderWorks(my) : r.v === 'about' ? renderAbout() : renderProject(r.p);
    hd.querySelectorAll('a[data-n]').forEach(a => a.classList.toggle('on', a.dataset.n === (r.v === 'project' ? 'works' : r.v)));
    doc.title = r.v === 'project' ? r.p.title + ' \u2013 ' + NP.name : r.v === 'works' ? 'Works \u2013 ' + NP.name : r.v === 'about' ? 'About \u2013 ' + NP.name : NP.name + ' ' + NP.zh;
    requestAnimationFrame(() => stage.classList.remove('swap'));
  };
  if (first) swap(); else { stage.classList.add('swap'); setTimeout(swap, REDUCE ? 0 : 320); }
}
addEventListener('hashchange', go);
go();
})();
