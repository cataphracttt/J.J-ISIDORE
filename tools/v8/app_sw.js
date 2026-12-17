/* page switcher (bottom right): hidden until the pointer is within 15 px of it, then it fades in; the burger opens and closes the list of earlier versions; the dotted box switches the photographs between the originals and the colour graded ones */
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
  const gd=document.querySelector("#sw .gd");
  if(gd){const gm=()=>gd.setAttribute("aria-pressed",R.classList.contains("gr")?"true":"false");gm();
    gd.addEventListener("click",e=>{e.stopPropagation();R.classList.toggle("gr");try{localStorage.setItem("v7grade",R.classList.contains("gr")?"1":"0")}catch(err){}gm();SCS.forEach(x=>x.regrade())})}})();
