let ringStack=null,ringN=0;
const rlCr=document.querySelectorAll("#v-cr .rl a"),szs=document.querySelectorAll("#v-cr .sz button");
function enterRing(p){loadRing(p.n);
  setInq(vcr,"Collection No. 1, Ring "+p.n);
  rlCr.forEach(a=>a.classList.toggle("on",+a.dataset.r===p.n));
  vcr.classList.toggle("ph",p.ph);
  const P=document.getElementById("cr-p"),Rr=document.getElementById("cr-r");P.classList.toggle("on",p.ph);Rr.classList.toggle("on",!p.ph);
  P.setAttribute("href","#c-ring-"+p.n+"-photos");Rr.setAttribute("href","#c-ring-"+p.n);
  rlCr.forEach(a=>a.setAttribute("href","#c-ring-"+a.dataset.r+(p.ph?"-photos":"")));
  /* only the photographs that show this ring, laid out like the Collection page */
  if(!ringStack||ringN!==p.n){ringN=p.n;const L=colLayout(PH.filter(e=>e[3].includes(p.n)),false);ringStack=makeScroller(v("sc-cr"),L.items,{zoom:true,min:L.min,bottom:L.bottom})}
  activeStack=p.ph?ringStack:null;if(p.ph)ringStack.reset();
  szs.forEach(b=>b.classList.toggle("on",parseFloat(b.dataset.s)===selSize))}
function leaveRing(){if(cur.v!=="col")activeStack=null}
szs.forEach(b=>b.addEventListener("click",()=>{const s=parseFloat(b.dataset.s);selSize=s;szs.forEach(x=>x.classList.toggle("on",parseFloat(x.dataset.s)===selSize));applyScale(true)}));

