/* ===== photographs: columns that scroll as one piece under the white bar (the text on the left stays put) ===== */
/* name, natural width, natural height, rings that show it */
const PH=[["a1",1333,2000,[1,2,3]],["lips",1500,2000,[1,2,3]],["a10131",2000,1500,[1,2]],["p0002",1333,2000,[1,2,3]],["p0003",1677,2000,[2]],["p0008",2000,1333,[1,2,3]],["p0017",1333,2000,[1,2,3]],["p10017",1333,2000,[4,5]],["p0016",1500,2000,[4,5]]];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
let activeStack=null;
/* originals are the default; the dotted box at the bottom right switches to the colour graded photographs (assets/photos/NAME.webp), the originals are NAME-o.webp */
const SCS=[],phUrl=e=>e.url||("assets/photos/"+e.src+(e.gr&&!document.documentElement.classList.contains("gr")?"-o":"")+".webp");
/* items: {src|url, x, y, w, h} in artboard pixels (1920 x 1080), x measured from the left edge of the 1920 artboard but anchored to the RIGHT edge of the window (c:true: to the centre of the window), y measured on the scrolled page and from the top. opt: zoom (a click enlarges a photograph), min / max (scroll range; or bottom = the bottom of the last photograph, which then ends 45 px above the bottom of the window), start */
function makeScroller(root,items,opt){
  opt=opt||{};root.textContent="";if(root._off)root._off();
  const stage=root.closest(".stage"),sc=document.createElement("div");sc.className="sc"+(opt.zoom?"":" nz");root.appendChild(sc);
  const pf=()=>Math.min(stage.clientWidth/1920,stage.clientHeight/1080)||1,lo=opt.min||0,hiF=()=>opt.bottom!=null?Math.max(lo,opt.bottom-(stage.clientHeight/pf()-45)):Math.max(lo,opt.max||0);let start=opt.start!=null?opt.start:lo,s=start,t=start,raf=0,last=0,openK=-1;
  const put=()=>{sc.style.transform="translate3d(0,calc(var(--p)*"+(-s).toFixed(3)+"),0)"};
  const imgs=items.map((e,k)=>{const i=new Image();i.decoding="async";i.draggable=false;i.alt="";i.src=phUrl(e);
    i.style.cssText="left:calc("+(e.c?"50cqw - "+(960-e.x).toFixed(2):"100cqw - "+(1920-e.x).toFixed(2))+"*var(--p));top:calc("+e.y.toFixed(2)+"*var(--p));width:calc("+e.w.toFixed(2)+"*var(--p));height:calc("+e.h.toFixed(2)+"*var(--p))";
    if(opt.zoom)i.addEventListener("click",ev=>{ev.stopPropagation();if(openK>=0)close();else grow(k)});sc.appendChild(i);return i});
  function tick(now){const dt=clamp((now-last)/1000||.016,.001,.05);last=now;s+=(t-s)*(1-Math.exp(-dt*9));if(Math.abs(t-s)<.05)s=t;put();raf=s===t?0:requestAnimationFrame(tick)}
  const go=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
  /* a click grows the photograph in place, around its own centre, by up to 100% (at most 990 px high and 1560 px wide on the artboard) */
  function grow(k){t=s;cancelAnimationFrame(raf);raf=0;
    const e=items[k],m=Math.max(1,Math.min(2,990/e.h,1560/e.w)),im=imgs[k];
    openK=k;im.classList.remove("back");im.classList.add("open");im.style.transform="scale("+m.toFixed(4)+")"}
  function close(){if(openK<0)return;const im=imgs[openK];openK=-1;im.classList.remove("open");im.classList.add("back");im.style.transform="";setTimeout(()=>{if(!im.classList.contains("open"))im.classList.remove("back")},830)}
  const onDoc=()=>{if(openK>=0)close()};document.addEventListener("click",onDoc);root._off=()=>document.removeEventListener("click",onDoc);
  put();
  if(root._sc)SCS.splice(SCS.indexOf(root._sc),1);root._sc={regrade(){imgs.forEach((im,k)=>{if(items[k].gr)im.src=phUrl(items[k])})}};SCS.push(root._sc);
  return{scrollPx(d){if(openK>=0){close();return}const hi=hiF();if(hi<=lo)return;t=clamp(t+d/pf(),lo,hi);go()},
    close,isOpen:()=>openK>=0,
    reset(){cancelAnimationFrame(raf);raf=0;if(openK>=0){imgs[openK].classList.remove("open","back");imgs[openK].style.transform="";openK=-1}s=t=start;put()}}}
/* the two-column composition of the Collection pages (artboard B1): the right column starts at x 1280 (551 wide), the left column ends at x 1233 (555 wide, 587 for landscape photographs);
   every left photograph is centred 12 px below the right photograph beside it; photographs are 24 px apart. With strip, the first photograph is the left one that is already tucked under the white bar */
function colLayout(list,strip){
  const RW=551,RX=1280,LR=1233,G=24;let yR=94,prevLb=-1e9,rc=null;const items=[],seq=list.slice();
  if(strip){const e=seq.shift(),w=555,h=w*e[2]/e[1];items.push({src:e[0],gr:true,x:LR-w,y:70-h,w,h});prevLb=70}
  seq.forEach((e,i)=>{const nat=e[2]/e[1];
    if(i%2===0){const h=RW*nat;items.push({src:e[0],gr:true,x:RX,y:yR,w:RW,h});rc=yR+h/2;yR+=h+G}
    else{const w=e[1]>e[2]?587:555,h=w*nat,y=Math.max((rc==null?94:rc)+12-h/2,prevLb+G);items.push({src:e[0],gr:true,x:LR-w,y,w,h});prevLb=y+h}});
  const bottom=Math.max(...items.map(e=>e.y+e.h));
  return{items,min:strip?items[0].y-69:0,bottom}}
/* the Collection No. 1 page, as laid out in the screenshot (artboard px, x from the left edge of the 1920 artboard but anchored to the right edge of the window, y from the top of the page at scroll 0):
   right column x 1280, 551 wide, photographs 24 apart; left photographs end at x 1233 (555 wide, 587 for the landscape one); the first photograph is the one already tucked under the white bar (bottom at y 70);
   the bottom pair ends on the same line */
const COLSET=[["p0017",678,-762.5,555,832.5],["a1",1280,94,551,826.5],["p0008",646,323.6,587,391.3],["a10131",1280,944.5,551,413.3],["p0002",679,1245,501,751.5],["lips",1280,1996.5,551,734.7],["p0003",759,2167.2,340.4,405.9],["p0016",682,3240.6,525.5,700.7],["p10017",1246,3078.3,575.3,863]];
let colSc=null;

function enterCol(p){if(!colSc){const items=COLSET.map(e=>({src:e[0],gr:true,x:e[1],y:e[2],w:e[3],h:e[4]}));colSc=makeScroller(v("sc-col"),items,{zoom:true,min:items[0].y-69,bottom:Math.max(...items.map(e=>e.y+e.h))})}
  activeStack=colSc;colSc.reset()}
addEventListener("wheel",e=>{if(!activeStack)return;e.preventDefault();const dy=e.deltaMode===1?e.deltaY*32:e.deltaY;activeStack.scrollPx(dy)},{passive:false});
addEventListener("keydown",e=>{if(!activeStack)return;if(e.key==="Escape"){activeStack.close&&activeStack.close();return}if(["ArrowDown","PageDown"," "].includes(e.key)){activeStack.scrollPx(420);e.preventDefault()}else if(["ArrowUp","PageUp"].includes(e.key)){activeStack.scrollPx(-420);e.preventDefault()}});
let ty=null;addEventListener("touchstart",e=>{ty=e.touches[0].clientY},{passive:true});
addEventListener("touchmove",e=>{if(!activeStack||ty==null)return;const y=e.touches[0].clientY;activeStack.scrollPx(ty-y);ty=y},{passive:true});
