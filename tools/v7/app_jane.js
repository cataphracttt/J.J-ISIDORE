/* ===== Jane's collection: her photographs (1183 x 762, 28 px apart, the first one right under the white bar) ===== */
const vjane=document.getElementById("v-jane"),JANE=[1,2,3,4,5,6].map(i=>({src:"jane-v7-"+i,x:649,y:45+(i-1)*790,w:1183,h:762})),JANE_MAX=45+5*790+762-1035;let janeSc=null;
function enterJane(p){setInq(vjane,"Jane, Collection No. 1");
  if(!janeSc)janeSc=makeScroller(v("sc-jane"),JANE,{zoom:true,max:JANE_MAX});activeStack=janeSc;janeSc.reset()}
/* ===== still life collection: the tea set scrolls (the three views on one strip), the fruit tray stands alone ===== */
const viso=document.getElementById("v-iso"),TEA=[{src:"tea-strip",x:547.4,y:211.8,w:825.6,h:1953.5}],FRUIT=[{url:"assets/isidore-fruit.webp",x:547.5,y:230.5,w:825,h:619}];let isoSc=null,isoN=0;
function enterIso(p){setInq(viso,"Isidore, Collection No. 1, Ring "+(p.n-5));viso.querySelectorAll(".rl a").forEach(a=>a.classList.toggle("on",+a.dataset.r===p.n));
  if(!isoSc||isoN!==p.n){isoN=p.n;isoSc=makeScroller(v("sc-iso"),p.n===6?TEA:FRUIT,{max:p.n===6?211.8+1953.5-1035:0})}
  activeStack=isoSc;isoSc.reset()}
