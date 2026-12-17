/* page switcher (bottom right): hidden until the pointer is within 15 px of it, then it fades in; the burger opens and closes the list of earlier versions; the two boxes on the left switch the layout mode */
(function(){const R=document.documentElement,sw=document.getElementById("sw"),b=document.getElementById("swb"),m=document.getElementById("swm");
  if(sw&&b&&m){let open=false,near=false;
    const upd=()=>R.classList.toggle("sw-on",near||open);
    const set=o=>{open=o;sw.classList.toggle("open",o);b.setAttribute("aria-expanded",o?"true":"false");upd()};
    b.addEventListener("click",e=>{e.stopPropagation();set(!open)});
    addEventListener("keydown",e=>{if(e.key==="Escape"&&open)set(false)});
    document.addEventListener("click",e=>{if(open&&!sw.contains(e.target))set(false)});
    addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;const q=sw.getBoundingClientRect();let l=q.left,t=q.top;if(open){const p=m.getBoundingClientRect();l=Math.min(l,p.left);t=Math.min(t,p.top)}
      const g=15,n=e.clientX>=l-g&&e.clientX<=q.right+g&&e.clientY>=t-g&&e.clientY<=q.bottom+g;if(n!==near){near=n;upd()}},{passive:true});
    R.addEventListener("pointerleave",()=>{near=false;upd()})}
  /* layout modes: h = B1h (site name at the bottom left in capitals), w = B1w (site name top right, medium weight navigation); the choice is remembered */
  const mb=document.querySelectorAll("#sw .md[data-m]"),mark=md=>{R.classList.toggle("m-h",md==="h");R.classList.toggle("m-w",md!=="h");mb.forEach(x=>x.classList.toggle("on",x.dataset.m===md))};
  mb.forEach(x=>x.addEventListener("click",e=>{e.stopPropagation();mark(x.dataset.m);try{localStorage.setItem("v7mode",x.dataset.m)}catch(err){}}));
  mark(R.classList.contains("m-h")?"h":"w");
  /* the dotted box: original photographs (off, the default) or the colour graded ones (on) */
  const gd=document.querySelector("#sw .gd");
  if(gd){const gm=()=>gd.setAttribute("aria-pressed",R.classList.contains("gr")?"true":"false");gm();
    gd.addEventListener("click",e=>{e.stopPropagation();R.classList.toggle("gr");try{localStorage.setItem("v7grade",R.classList.contains("gr")?"1":"0")}catch(err){}gm();SCS.forEach(x=>x.regrade())})}})();
