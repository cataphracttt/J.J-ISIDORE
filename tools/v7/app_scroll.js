/* ===== photographs: columns that scroll as one piece under the white bar (the text on the left stays put) ===== */
/* name, natural width, natural height, rings that show it */
const PH=[["a1",1333,2000,[1,2,3]],["lips",1500,2000,[1,2,3]],["a10131",2000,1500,[1,2]],["p0002",1333,2000,[1,2,3]],["p0003",1677,2000,[2]],["p0008",2000,1333,[1,2,3]],["p0017",1333,2000,[1,2,3]],["p10017",1333,2000,[4,5]],["p0016",1500,2000,[4,5]]];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
let activeStack=null;
/* items: {src|url, x, y, w, h} in artboard pixels (1920 x 1080), y measured on the scrolled page. opt: zoom (a click enlarges a photograph), min / max (scroll range), start */
function makeScroller(root,items,opt){
  opt=opt||{};root.textContent="";if(root._off)root._off();
  const stage=root.closest(".stage"),sc=document.createElement("div");sc.className="sc"+(opt.zoom?"":" nz");root.appendChild(sc);
  let lo=opt.min||0,hi=Math.max(lo,opt.max||0),start=opt.start||0,s=start,t=start,raf=0,last=0,openK=-1;
  const put=()=>{sc.style.transform="translate3d(0,calc(var(--p)*"+(-s).toFixed(3)+"),0)"};
  const imgs=items.map((e,k)=>{const i=new Image();i.decoding="async";i.draggable=false;i.alt="";i.src=e.url||("assets/photos/"+e.src+".webp");
    i.style.cssText="left:calc("+e.x.toFixed(2)+"*var(--p));top:calc("+e.y.toFixed(2)+"*var(--p));width:calc("+e.w.toFixed(2)+"*var(--p));height:calc("+e.h.toFixed(2)+"*var(--p))";
    if(opt.zoom)i.addEventListener("click",ev=>{ev.stopPropagation();if(openK>=0)close();else grow(k)});sc.appendChild(i);return i});
  function tick(now){const dt=clamp((now-last)/1000||.016,.001,.05);last=now;s+=(t-s)*(1-Math.exp(-dt*9));if(Math.abs(t-s)<.05)s=t;put();raf=s===t?0:requestAnimationFrame(tick)}
  const go=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
  /* a click grows the photograph by up to 100%, kept inside the frame: right of the text, under the white bar */
  function grow(k){t=s;cancelAnimationFrame(raf);raf=0;
    const e=items[k],m=Math.max(1,Math.min(2,990/e.h,1560/e.w)),w2=e.w*m,h2=e.h*m,cx0=e.x+e.w/2,cy0=e.y-s+e.h/2,
      cx=clamp(cx0,330+w2/2,1890-w2/2),cy=clamp(cy0,57+h2/2,1050-h2/2),im=imgs[k];
    openK=k;im.classList.remove("back");im.classList.add("open");im.style.transform="translate(calc(var(--p)*"+(cx-cx0).toFixed(2)+"),calc(var(--p)*"+(cy-cy0).toFixed(2)+")) scale("+m.toFixed(4)+")"}
  function close(){if(openK<0)return;const im=imgs[openK];openK=-1;im.classList.remove("open");im.classList.add("back");im.style.transform="";setTimeout(()=>{if(!im.classList.contains("open"))im.classList.remove("back")},830)}
  const onDoc=()=>{if(openK>=0)close()};document.addEventListener("click",onDoc);root._off=()=>document.removeEventListener("click",onDoc);
  put();
  return{scrollPx(d){if(openK>=0){close();return}if(hi<=lo)return;t=clamp(t+d/((stage.clientWidth/1920)||1),lo,hi);go()},
    close,isOpen:()=>openK>=0,
    reset(){cancelAnimationFrame(raf);raf=0;if(openK>=0){imgs[openK].classList.remove("open","back");imgs[openK].style.transform="";openK=-1}s=t=start;put()}}}
/* the two-column composition of the Collection pages (artboard B1): the right column starts at x 1280 (551 wide), the left column ends at x 1233 (555 wide, 587 for landscape photographs);
   every left photograph is centred 12 px below the right photograph beside it; photographs are 24 px apart. With strip, the first photograph is the left one that is already tucked under the white bar */
function colLayout(list,strip){
  const RW=551,RX=1280,LR=1233,G=24;let yR=94,prevLb=-1e9,rc=null;const items=[],seq=list.slice();
  if(strip){const e=seq.shift(),w=555,h=w*e[2]/e[1];items.push({src:e[0],x:LR-w,y:70-h,w,h});prevLb=70}
  seq.forEach((e,i)=>{const nat=e[2]/e[1];
    if(i%2===0){const h=RW*nat;items.push({src:e[0],x:RX,y:yR,w:RW,h});rc=yR+h/2;yR+=h+G}
    else{const w=e[1]>e[2]?587:555,h=w*nat,y=Math.max((rc==null?94:rc)+12-h/2,prevLb+G);items.push({src:e[0],x:LR-w,y,w,h});prevLb=y+h}});
  const bottom=Math.max(...items.map(e=>e.y+e.h));
  return{items,min:strip?items[0].y-69:0,max:Math.max(0,bottom-1035)}}
const COLORDER=["lips","a1","p0008","p0017","a10131","p0002","p0003","p10017","p0016"];
let colSc=null;
function enterCol(p){if(!colSc){const L=colLayout(COLORDER.map(n=>PH.find(e=>e[0]===n)),true);colSc=makeScroller(v("sc-col"),L.items,{zoom:true,min:L.min,max:L.max})}
  activeStack=colSc;colSc.reset()}
addEventListener("wheel",e=>{if(!activeStack)return;e.preventDefault();const dy=e.deltaMode===1?e.deltaY*32:e.deltaY;activeStack.scrollPx(dy)},{passive:false});
addEventListener("keydown",e=>{if(!activeStack)return;if(e.key==="Escape"){activeStack.close&&activeStack.close();return}if(["ArrowDown","PageDown"," "].includes(e.key)){activeStack.scrollPx(420);e.preventDefault()}else if(["ArrowUp","PageUp"].includes(e.key)){activeStack.scrollPx(-420);e.preventDefault()}});
let ty=null;addEventListener("touchstart",e=>{ty=e.touches[0].clientY},{passive:true});
addEventListener("touchmove",e=>{if(!activeStack||ty==null)return;const y=e.touches[0].clientY;activeStack.scrollPx(ty-y);ty=y},{passive:true});
