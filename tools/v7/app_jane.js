/* ===== Jane's collection: her photographs (1183 x 762, 28 px apart, the first one right under the white bar; right edge 88 px from the right edge of the window) ===== */
const vjane=document.getElementById("v-jane"),JANE=[1,2,3,4,5,6].map(i=>({src:"jane-v7-"+i,x:649,y:45+(i-1)*790,w:1183,h:762})),JANE_BOTTOM=45+5*790+762;let janeSc=null;
function enterJane(p){setInq(vjane,"Jane, Collection No. 1");
  if(!janeSc)janeSc=makeScroller(v("sc-jane"),JANE,{zoom:true,bottom:JANE_BOTTOM});activeStack=janeSc;janeSc.reset()}
/* ===== still life collection: the three views of the tea set scroll (the last one ends where the first one started), the fruit tray stands alone ===== */
const viso=document.getElementById("v-iso"),TEA=[1,2,3].map(i=>({src:"tea-"+i,c:true,x:547.4,y:211.8+(i-1)*667,w:825.6,h:619.4})),FRUIT=[{url:"assets/isidore-fruit.webp",c:true,x:547.5,y:230.5,w:825,h:619}];let isoSc=null,isoN=0;
function enterIso(p){setInq(viso,"Isidore, Collection No. 1, Ring "+(p.n-5));viso.querySelectorAll(".rl a").forEach(a=>a.classList.toggle("on",+a.dataset.r===p.n));
  if(!isoSc||isoN!==p.n){isoN=p.n;isoSc=makeScroller(v("sc-iso"),p.n===6?TEA:FRUIT,{max:p.n===6?TEA[2].y-TEA[0].y:0})}
  activeStack=isoSc;isoSc.reset()}
