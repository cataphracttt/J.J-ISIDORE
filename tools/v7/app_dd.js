/* header dropdowns: open on hover, toggle on click; the rest of the column moves down by the height of the open row */
const DD=[];
function setCol(h){document.querySelectorAll(".cdd.c1 a").forEach(a=>a.setAttribute("href",h))} /* Collections: the collection of the person whose pages these are */
function closeDD(){DD.forEach(d=>d.reset())}
document.querySelectorAll(".pg").forEach(pg=>{const ddw=pg.querySelector(".ddw");if(!ddw)return;
  const keys=[["h1","c1"],["h2","c2"]].filter(([h])=>pg.querySelector(".hd ."+h)),S={};keys.forEach(([,c])=>S[c]={hov:0,pin:0,sup:0,t:0});
  const isOpen=c=>(S[c].hov&&!S[c].sup)||S[c].pin;
  const upd=()=>{const o=keys.map(k=>k[1]).find(isOpen)||"";ddw.classList.toggle("open",!!o);pg.querySelectorAll(".cdd").forEach(d=>d.classList.toggle("open",!!o&&d.classList.contains(o)))};
  const reset=c=>{const s=S[c];s.hov=s.pin=s.sup=0;clearTimeout(s.t)};
  keys.forEach(([h,c])=>{const a=pg.querySelector(".hd ."+h),d=pg.querySelector(".cdd."+c),s=S[c];
    const enter=e=>{if(e.pointerType==="touch")return;clearTimeout(s.t);keys.forEach(([,o])=>{if(o!==c)reset(o)});s.hov=1;upd()};
    const leave=e=>{if(e.pointerType==="touch")return;clearTimeout(s.t);s.t=setTimeout(()=>{s.hov=0;s.sup=0;upd()},260)};
    a.addEventListener("pointerenter",enter);d.addEventListener("pointerenter",enter);a.addEventListener("pointerleave",leave);d.addEventListener("pointerleave",leave);
    a.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();if(isOpen(c)){s.pin=0;s.sup=1}else{keys.forEach(([,o])=>{if(o!==c)reset(o)});s.pin=1}upd()})});
  DD.push({reset(){keys.forEach(([,c])=>reset(c));upd()}})});
document.addEventListener("click",closeDD);addEventListener("keydown",e=>{if(e.key==="Escape")closeDD()});
