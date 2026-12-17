const body=document.body,views={c:v("v-c"),p:v("v-p"),blank:v("v-blank")},FRE=v("v-p"); /* p: the persistent frame that holds every page except the home page */
function v(id){return document.getElementById(id)}
function parse(h){
  if(h==="c-menu"||h==="c-menu-jane"||h==="c-menu-isi")return{v:"c",k:h};
  if(h==="c-about")return{v:"about",k:h};
  /* Interlocked: the still photograph (also #c-interlocked-photos), or the ring itself (#c-interlocked-preview) */
  const mil=/^c-interlocked(-photos|-preview)?$/.exec(h);if(mil)return{v:"il",k:h,ph:mil[1]!=="-preview"};
  if(h==="c-collection")return{v:"col",k:h};
  if(/^c-jane(-photos)?$/.test(h))return{v:"jane",k:h};
  const mi=/^c-isidore(-2)?$/.exec(h);if(mi)return{v:"iso",k:h,n:mi[1]?7:6}; /* the still life collection: 6 Ring 1 (tea time), 7 Ring 2 (fruits) */
  const m=/^c-ring(?:-([1-5]))?(-photos)?$/.exec(h);if(m)return{v:"cr",k:h,n:+(m[1]||1),ph:!!m[2]};
  if(h==="c"||h==="blank")return{v:h,k:h};return{v:"c",k:"c"}}
let cur={v:"c"},readyT=0,uT=0,zT=0,prevK="c",lastX=null,lastY=null;
addEventListener("pointermove",e=>{lastX=e.clientX;lastY=e.clientY},{passive:true});
const NAVID={"c-menu":"mn-j","c-menu-jane":"mn-ja","c-menu-isi":"mn-i"};
function route(){let h=(location.hash||"#c").slice(1);
  /* the zoom needs the animation frames: a visitor who lands straight on a menu (#c-menu...) sees the home page until they are decoded, then the zoom plays */
  if(NAVID[h]&&!scenes.c.ready()){const w=h;scenes.c.when(()=>{if((location.hash||"#c").slice(1)===w)route()});h="c"}
  const p=parse(h);cur=p;
  const vn=(p.v==="c"||p.v==="blank")?p.v:"p";for(const n in views)views[n].classList.toggle("on",n===vn);if(vn==="p")FRE.className="view on "+p.v+(p.ph?" ph":"");
  closeDD();clearTimeout(readyT);const mnId={"c-menu":"mn-j","c-menu-jane":"mn-ja","c-menu-isi":"mn-i"}[p.k];document.querySelectorAll(".mn").forEach(m=>{m.classList.remove("ready","cu-open");m.classList.toggle("on",m.id===mnId)});if(mnId)readyT=setTimeout(()=>document.getElementById(mnId).classList.add("ready"),1400);
  body.dataset.v=p.k;
  const s=scenes[p.v];if(s){s.load();s.kick()}
  clearTimeout(uT);clearTimeout(zT);const wasZoom=/^c-menu/.test(prevK);prevK=p.k;
  body.classList.toggle("zout",wasZoom&&p.k==="c");if(wasZoom&&p.k==="c")zT=setTimeout(()=>body.classList.remove("zout"),1000);
  /* the cursor-driven interlock animation stays off for the whole zoom, in and out */
  if(mnId){scenes.c.load();scenes.c.pin(p.k==="c-menu-isi"?1:0);prepMask(p.k)}
  else if(wasZoom&&p.k==="c")uT=setTimeout(()=>scenes.c.unpin(lastX,lastY),900);
  else scenes.c.unpin(lastX,lastY);
  setCol(p.v==="iso"?"#c-isidore":p.v==="jane"?"#c-jane":"#c-collection");
  if(p.v==="col"){enterCol(p);ringPreload()}if(p.v==="il")enterIL(p);else if(p.v==="cr")enterRing(p);else if(p.v==="jane")enterJane(p);else if(p.v==="iso")enterIso(p);else leaveRing()}
addEventListener("hashchange",route);
/* zoomed menus: Custom opens the pages under it (for now Interlocked), a second click closes it again */
document.querySelectorAll(".mn .cu").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();a.setAttribute("aria-expanded",a.parentNode.classList.toggle("cu-open"))}));

/* ring scenes: proximity-scrubbed stills (shared by pages A and C) */
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,ieo=y=>y<.5?Math.cbrt(y/4):1-Math.cbrt(2*(1-y))/2;
const scenes={};
function scene(pre,frames){
  const $=n=>document.getElementById(pre+n),stage=$("stage"),ctx=$("cv").getContext("2d"),john=$("john"),jane=$("jane"),isi=$("isi");
  let imgs=[],N=0,target=0,p=0,last=0,raf=0,ready=false,cur=-1,started=false,pinned=null,readyP=null;
  function draw(){if(!ready)return;const i=Math.min(N-1,Math.max(0,Math.round(p*(N-1))));if(i!==cur){cur=i;ctx.drawImage(imgs[i],0,0,1920,1080)}
    const x=ieo(p),t=Math.min(1,x/.63),o=1-(.5*t+.5*ss(0,1,t)),io=ss(.8,1,p);
    const hid=p>=.2;john.style.opacity=jane.style.opacity=hid?0:o;isi.style.opacity=io;
    john.classList.toggle("hit",!hid&&o>.6);jane.classList.toggle("hit",!hid&&o>.6);isi.classList.toggle("hit",io>.6)}
  function tick(now){const dt=Math.max(.001,Math.min(.05,(now-last)/1000||.016));last=now;
    p+=(target-p)*(1-Math.exp(-dt*(3.2+9*Math.max(p,target))));p=Math.min(1,Math.max(0,p));if(Math.abs(target-p)<.0004)p=target;
    draw();raf=p===target?0:requestAnimationFrame(tick)}
  function kick(){if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
  function aim(x,y){if(pinned!==null)return;const r=stage.getBoundingClientRect(),dx=Math.abs(x-(r.left+r.width/2))/(r.width*.17),dy=Math.abs(y-(r.top+r.height/2))/(r.height*.42);
    /* start zone: vertical oval inside the John/Jane gap; full overlap near the centre */
    target=eio(Math.min(1,Math.max(0,(1-Math.hypot(dx,dy))/.45)));kick()}
  function load(){if(started)return;started=true;imgs=frames().map(s=>{const i=new Image();i.src=/^(\.\.\/)?assets\//.test(s)?s:"data:image/webp;base64,"+s;return i});N=imgs.length;
    readyP=Promise.all(imgs.map(i=>i.decode().catch(()=>{}))).then(()=>{ready=true;cur=-1;draw()})}
  return{load,kick,aim,ready:()=>ready,when(f){load();readyP.then(f)},rest(){if(pinned===null){target=0;kick()}},pin(v){pinned=v;target=v;kick()},unpin(x,y){if(pinned!==null){pinned=null;if(x!=null)aim(x,y);else{target=0;kick()}}},img(i){return imgs[i<0?N+i:i]}}}
scenes.c=scene("c-",()=>Array.from({length:53},(_,i)=>"../assets/frames-c/"+String(i+1).padStart(3,"0")+".webp"));
const act=f=>{const s=scenes[body.dataset.v];s&&f(s)};
addEventListener("pointermove",e=>act(s=>s.aim(e.clientX,e.clientY)),{passive:true});
addEventListener("pointerdown",e=>act(s=>s.aim(e.clientX,e.clientY)),{passive:true});
const rest=()=>Object.values(scenes).forEach(s=>s.rest());
document.documentElement.addEventListener("pointerleave",rest);addEventListener("blur",rest);
document.addEventListener("pointerup",e=>{if(e.pointerType==="touch")rest()});
/* ===== photographs: columns that scroll as one piece under the white bar (the text on the left stays put) ===== */
/* name, natural width, natural height, rings that show it */
const PH=[["a1",1333,2000,[1,2,3]],["lips",1500,2000,[1,2,3]],["a10131",2000,1500,[1,2]],["p0002",1333,2000,[1,2,3]],["p0003",1677,2000,[2]],["p0008",2000,1333,[1,2,3]],["p0017",1333,2000,[1,2,3]],["p10017",1333,2000,[4,5]],["p0016",1500,2000,[4,5]]];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
let activeStack=null;
/* originals are the default; the dotted box at the bottom right switches to the colour graded photographs (assets/photos/NAME.webp), the originals are NAME-o.webp */
const SCS=[],phUrl=e=>e.url||("../assets/photos/"+e.src+(e.gr&&!document.documentElement.classList.contains("gr")?"-o":"")+".webp");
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
/* ===== photo piles (Collection No. 1 and the ring photographs): photographs nested around the middle of the window, the front one in the smallest frame; scrolling fades the front photograph away
   and shows the one below, one after the other; a click pauses the pile and grows that photograph in place around its own centre by up to 100% (at most 990 px high and 1560 px wide on the artboard) ===== */
/* v1's order (front to back) and ratios, all scaled by one factor so the pile fills the same space as the A1 artboard pile (747 x 834) */
const PRAW={a1:[509,764],lips:[622,830],a10131:[774,580],p0002:[575,862],p0003:[518,617],p0008:[691,461],p0017:[575,862],p10017:[529,792],p0016:[575,764]};
const PORD=["a1","lips","a10131","p0002","p0003","p0008","p0017","p10017","p0016"];
const PS=Math.min(747/Math.max(...PORD.map(k=>PRAW[k][0])),834/Math.max(...PORD.map(k=>PRAW[k][1]))),PSZ={};PORD.forEach(k=>{PSZ[k]=[PRAW[k][0]*PS,PRAW[k][1]*PS]});
const pileList=names=>PORD.filter(k=>names.includes(k)).map(k=>({src:k,gr:true,w:PSZ[k][0],h:PSZ[k][1]}));
const H0=.55,FW=.4,H1=.3,LAY=H0+FW+H1,fadeOp=q=>1-Math.pow(clamp((q-H0)/FW),2.4); /* per layer: hold, fade (quick), hold (longer between the fades) */
function makePile(root,items,opt){
  opt=opt||{};root.textContent="";if(root._off)root._off();
  const n=items.length,pl=document.createElement("div");pl.className="pl";root.appendChild(pl);
  let pos=0,tgt=0,raf=0,last=0,openK=-1;
  const imgs=items.map((e,k)=>{const i=new Image();i.decoding="async";i.draggable=false;i.alt="";i.src=phUrl(e);
    i.style.cssText="width:calc("+e.w+"*var(--p));height:calc("+e.h+"*var(--p));z-index:"+(n-k);
    i.addEventListener("click",ev=>{ev.stopPropagation();if(openK>=0)close();else grow(k)});pl.appendChild(i);return i});
  const op=k=>k===n-1?1:fadeOp(pos-k*LAY),lim=v=>clamp(v,0,(n-1)*LAY);
  function draw(){for(let k=0;k<n;k++){const im=imgs[k];if(k===openK||im.classList.contains("back"))continue;const o=op(k);im.style.opacity=o;im.style.visibility=o<.004?"hidden":"visible"}}
  function tick(now){const dt=clamp((now-last)/1000||.016,.001,.05);last=now;pos+=(tgt-pos)*(1-Math.exp(-dt*6));if(Math.abs(tgt-pos)<.0005)pos=tgt;draw();raf=pos===tgt?0:requestAnimationFrame(tick)}
  const go=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
  function pause(){tgt=pos;cancelAnimationFrame(raf);raf=0}
  function grow(k){pause();const e=items[k],m=Math.max(1,Math.min(2,990/e.h,1560/e.w)),im=imgs[k];
    openK=k;im.classList.remove("back");im.classList.add("open");im.style.zIndex=2000;im.style.visibility="visible";im.style.opacity=1;im.style.transform="translate(-50%,-50%) scale("+m.toFixed(4)+")"}
  function close(){if(openK<0)return;const k=openK,im=imgs[k];openK=-1;im.classList.remove("open");im.classList.add("back");im.style.transform="";im.style.opacity=op(k);
    setTimeout(()=>{if(openK>=0)return;im.classList.remove("back");im.style.zIndex=n-k;draw()},830)}
  const onDoc=()=>{if(openK>=0)close()};document.addEventListener("click",onDoc);root._off=()=>document.removeEventListener("click",onDoc);
  draw();
  if(root._sc)SCS.splice(SCS.indexOf(root._sc),1);root._sc={regrade(){imgs.forEach((im,k)=>{if(items[k].gr)im.src=phUrl(items[k])})}};SCS.push(root._sc);
  return{scrollPx(d){if(openK>=0){close();return}tgt=lim(tgt+d/820);go()},close,isOpen:()=>openK>=0,
    reset(){pause();if(openK>=0){const im=imgs[openK];im.classList.remove("open","back");im.style.transform="";im.style.zIndex=n-openK;openK=-1}pos=tgt=0;draw()}}}
/* (v7 two-column composition, not used in v8) the two-column composition of the Collection pages (artboard B1): the right column starts at x 1280 (551 wide), the left column ends at x 1233 (555 wide, 587 for landscape photographs);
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

function enterCol(p){if(!colSc)colSc=makePile(v("sc-col"),pileList(PORD));activeStack=colSc;colSc.reset()}
addEventListener("wheel",e=>{if(!activeStack)return;e.preventDefault();const dy=e.deltaMode===1?e.deltaY*32:e.deltaY;activeStack.scrollPx(dy)},{passive:false});
addEventListener("keydown",e=>{if(!activeStack)return;if(e.key==="Escape"){activeStack.close&&activeStack.close();return}if(["ArrowDown","PageDown"," "].includes(e.key)){activeStack.scrollPx(420);e.preventDefault()}else if(["ArrowUp","PageUp"].includes(e.key)){activeStack.scrollPx(-420);e.preventDefault()}});
let ty=null;addEventListener("touchstart",e=>{ty=e.touches[0].clientY},{passive:true});
addEventListener("touchmove",e=>{if(!activeStack||ty==null)return;const y=e.touches[0].clientY;activeStack.scrollPx(ty-y);ty=y},{passive:true});
/* ===== ring page ===== */
const rv=document.getElementById("rv"),vcr=FRE;let ringStarted=false;
const ID0=18.1,FOV=10,RAD=968; /* inner diameter (mm) of each ring model as modelled; measured from the models themselves */
const IDN={1:17.67,2:18.53,3:18.14,4:17.68,5:17.9}; /* native inner diameter (mm = model units), camera field of view and radius */
const pxmm=+(new URLSearchParams(location.search).get("pxmm"))||5; /* css px per mm; 6 is the scale of the artboards (add ?pxmm=3.78 for 96 dpi) */ // /* px per mm: the rings are drawn at the size in the design, a size 8 ring is about 142 px across (same scale as the Isidore models) */
let selSize=8,pxU0=0,curScale=0,tgtScale=0,sraf=0,yaw=0,pitch=0,vy=0,vp=0,drag=false,lx=0,ly=0,rraf=0;
/* interior diameter (mm) per US size, from the Tiffany ring size chart */
const IDMM={3:14.1,3.5:14.5,4:14.9,4.5:15.3,5:15.7,5.5:16.1,6:16.5,6.5:16.9,7:17.3,7.5:17.7,8:18.1,8.5:18.5,9:18.9,9.5:19.4,10:19.8,10.5:20.2,11:20.6,11.5:21,12:21.4,12.5:21.8,13:22.2};
const idmm=s=>IDMM[s];
function unitPx(){return (rv.clientHeight||640)/(2*RAD*Math.tan(FOV/2*Math.PI/180))}
function targetScale(){const u=ringSrcN>=6?6:pxmm*idmm(selSize)/(IDN[ringSrcN]||ID0); /* the Isidore models are modelled in mm and shown enlarged (6 px per mm, about 520px wide) so they read on the page */
  return u/unitPx()}
function setScale(k){curScale=k;rv.setAttribute("scale",k+" "+k+" "+k)}
function applyScale(anim){tgtScale=targetScale();if(!anim||!curScale){setScale(tgtScale);return}
  cancelAnimationFrame(sraf);let t0=performance.now(),k0=curScale;const step=now=>{const t=clamp((now-t0)/900),e=1-Math.pow(1-t,3);setScale(k0+(tgtScale-k0)*e);if(t<1)sraf=requestAnimationFrame(step)};sraf=requestAnimationFrame(step)}
function setOrient(){pitch=clamp(pitch,-82,82);rv.setAttribute("orientation",pitch+"deg 0deg "+yaw+"deg")}
const RINGSRC={1:"../assets/ring.glb",2:"../assets/brain.glb",3:"../assets/bone.glb",4:"../assets/orchid-big.glb",5:"../assets/orchid-small.glb",6:"../assets/isidore-1.glb",7:"../assets/isidore-2.glb"};
let ringSrcN=0;
/* tone mapping, exposure and lighting: John's rings and the Isidore models (6 and up) each have their own */
const LOOK={ring:["neutral","32","../assets/studio-neutral.hdr"],iso:["agx","24","../assets/studio-isidore.hdr"]};
function setLook(n){const l=n>=6?LOOK.iso:LOOK.ring;rv.setAttribute("tone-mapping",l[0]);rv.setAttribute("exposure",l[1]);rv.setAttribute("environment-image",l[2])}
/* ===== loading the ring models =====
   The models are big (5 to 38 MB), so the page downloads them itself and hands the viewer the finished file:
   - a download that fails or stalls is tried again, and one the visitor has moved on from is stopped, so it does not share the bandwidth with the ring they want
   - only the last ring asked for is shown, however fast they click; going back to the ring that is still in the viewer just fades it back in
   - when the Collection page opens, the viewer, the lighting and ring 1 are fetched quietly so the first ring appears almost at once */
const RINGJS=RINGSRC[1].replace("ring.glb","model-viewer.min.js");
let ringShownN=0,ringSetN=0,ringPhase=0,ringSwapT=0,ringLoaded=false,ringErr=0,ringHooked=false;
const ringBlob={},ringDL={},ringEnv={};let ringPreT=0;
function ringStart(t){t=t||0;if(ringStarted)return;ringStarted=true;
  const s=document.createElement("script");s.type="module";s.src=RINGJS+(t?"?r="+t:"");
  s.onerror=()=>{s.remove();ringStarted=false;if(t<3)setTimeout(()=>{if(ringSrcN)ringStart(t+1)},1500*(t+1))};
  document.head.appendChild(s);
  if(!ringHooked){ringHooked=true;
    /* the Isidore models are meshopt compressed: switch on the decoder the viewer already carries (an empty script url is enough) */
    customElements.whenDefined("model-viewer").then(()=>{customElements.get("model-viewer").meshoptDecoderLocation="data:text/javascript,;"})}}
/* download one file, trying again when it fails or goes silent; d.cancel() stops it */
async function ringPull(url,d,type){
  for(let t=0;;t++){
    if(d.gone)throw new Error("cancelled");
    const ctl=d.ctl=new AbortController();let wd=0;
    try{
      const r=await fetch(url,{signal:ctl.signal,cache:t?"reload":"default"});
      if(!r.ok)throw new Error("HTTP "+r.status);
      const total=+r.headers.get("content-length")||0,parts=[];
      if(r.body&&r.body.getReader){const rd=r.body.getReader();let last=Date.now();
        wd=setInterval(()=>{if(Date.now()-last>20000)ctl.abort()},2000); /* nothing received for 20 s: give up on this try */
        for(;;){const x=await rd.read();if(x.done)break;parts.push(x.value);last=Date.now()}
        clearInterval(wd)}
      else parts.push(await r.blob());
      const blob=new Blob(parts,{type:type});
      if(total&&!r.headers.get("content-encoding")&&blob.size!==total)throw new Error("incomplete download");
      return blob
    }catch(e){clearInterval(wd);if(d.gone||t>=3)throw e;await new Promise(f=>setTimeout(f,1000*(t+1)))}}}
function ringFetch(n){
  if(ringBlob[n])return Promise.resolve(ringBlob[n]);
  if(ringDL[n])return ringDL[n].p;
  for(const k in ringDL)ringDL[k].cancel(); /* a new download starts: stop the ones nobody is waiting for */
  const d={gone:false,ctl:null,cancel(){d.gone=true;if(d.ctl)d.ctl.abort()}};
  d.p=ringPull(RINGSRC[n],d,"model/gltf-binary").then(b=>ringBlob[n]={blob:b,url:""});
  const done=()=>{if(ringDL[n]===d)delete ringDL[n]};d.p.then(done,done);
  ringDL[n]=d;return d.p}
/* the lighting file is fetched the same way first, so the viewer finds it ready (a download that hangs inside the viewer would leave the ring blank) */
function ringWarm(n){const u=(n>=6?LOOK.iso:LOOK.ring)[2];
  if(!ringEnv[u]){ringEnv[u]=ringPull(u,{gone:false,ctl:null},"").then(()=>true);ringEnv[u].catch(()=>{delete ringEnv[u]})}
  return ringEnv[u]}
function ringShow(){rv.style.transitionDuration=ringLoaded?".9s":"";ringLoaded=true;rv.classList.add("on")}
/* hand a downloaded ring to the viewer (fresh: a new address, so the viewer builds it again instead of reusing what it remembers) */
function ringApply(n,fresh){const b=ringBlob[n];if(!b)return;
  if(fresh&&b.url){URL.revokeObjectURL(b.url);b.url=""}
  if(!b.url)b.url=URL.createObjectURL(b.blob);
  ringSetN=n;ringShownN=0;
  setLook(n);if(n>=6){yaw=pitch=vy=vp=0} /* the Isidore models always arrive front on, facing the viewer */
  rv.setAttribute("src",b.url);setScale(targetScale())}
/* bring the viewer to the ring that is wanted now: safe to call at any time, as often as needed */
function ringSync(){const n=ringSrcN;if(!n)return;
  if(ringShownN===n){clearTimeout(ringSwapT);ringPhase=0;ringShow();return} /* the viewer already holds it (maybe half way through fading out): fade it back in */
  const dl=ringFetch(n);dl.catch(()=>{});ringWarm(n).catch(()=>{}); /* both start at once, also while the previous ring is still fading out */
  if(ringPhase===1)return; /* the previous ring is fading out; when it is gone this runs again */
  /* switching rings: fade the current one out first, then swap the model and fade the new one in (no snap) */
  if(rv.classList.contains("on")){ringPhase=1;rv.classList.remove("on");rv.style.transitionDuration=".4s";ringSwapT=setTimeout(()=>{ringPhase=0;ringSync()},420);return}
  Promise.all([dl,ringWarm(n).catch(()=>0)]).then(()=>{if(ringSrcN===n&&ringPhase===0&&ringSetN!==n)ringApply(n)},()=>{})}
function loadRing(n){n=n||1;ringStart();
  if(ringSrcN===n&&(ringShownN===n||ringSetN===n||ringDL[n]||ringPhase===1))return; /* already on its way (or on screen) */
  ringSrcN=n;ringSync()}
/* the Collection page is open: quietly get the viewer, the lighting and ring 1 ready, so the first ring appears almost at once.
   Nothing else is disturbed: if another download is already running (or ring 1 is here) this does nothing */
function ringPreload(){clearTimeout(ringPreT);ringPreT=setTimeout(()=>{
  if(cur.v!=="col")return; /* the visitor has already left */
  ringStart();ringWarm(1).catch(()=>{});
  if(ringBlob[1]||Object.keys(ringDL).length)return;
  ringFetch(1).catch(()=>{})},800)}
rv.addEventListener("load",e=>{
  /* the viewer also reports loads that a newer ring has already replaced: only the current one counts */
  const u=rv.getAttribute("src");if(!ringSetN||!u||(e.detail&&e.detail.url&&e.detail.url!==u))return;
  ringShownN=ringSetN;ringErr=0;
  if(ringShownN!==ringSrcN){ringSync();return} /* the visitor moved on while this one loaded: carry on with the ring they want */
  applyScale(false);setOrient();ringShow()});
rv.addEventListener("error",()=>{
  /* the viewer could not build the model (lighting file or model damaged): try again with a fresh copy, the second time downloading it again */
  const n=ringSetN;if(!n||n!==ringSrcN||ringErr>=2)return;ringErr++;
  setTimeout(()=>{if(ringSrcN!==n)return;rv.removeAttribute("environment-image");
    if(ringErr>1&&ringBlob[n]){if(ringBlob[n].url)URL.revokeObjectURL(ringBlob[n].url);delete ringBlob[n];ringSetN=0;ringSync()}else ringApply(n,true)},800*ringErr)});
addEventListener("online",()=>{if(ringSrcN&&ringShownN!==ringSrcN&&!ringDL[ringSrcN]&&ringPhase===0)ringSync()});
function inertia(){rraf=0;if(drag)return;yaw+=vy;pitch+=vp;vy*=.93;vp*=.93;setOrient();if(Math.abs(vy)+Math.abs(vp)>.01)rraf=requestAnimationFrame(inertia)}
vcr.addEventListener("pointerdown",e=>{if(e.target.closest("a,button,#tg,.cdd")||vcr.classList.contains("ph")||!vcr.classList.contains("cr"))return;drag=true;lx=e.clientX;ly=e.clientY;vy=vp=0;vcr.setPointerCapture(e.pointerId);vcr.style.cursor="grabbing"});
vcr.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;
  yaw+=dx*.45;pitch+=dy*.45;vy=dx*.45;vp=dy*.45;setOrient()});
const end=()=>{if(!drag)return;drag=false;vcr.style.cursor="";if(!rraf)rraf=requestAnimationFrame(inertia)};
vcr.addEventListener("pointerup",end);vcr.addEventListener("pointercancel",end);
let ringStack=null,ringN=0;
const rlCr=document.querySelectorAll("#v-p .rl[data-pg=\"col cr\"] a"),szs=document.querySelectorAll("#v-p .sz button");
function enterRing(p){loadRing(p.n);
  setInq(vcr,"Collection No. 1, Ring "+p.n);
  rlCr.forEach(a=>a.classList.toggle("on",+a.dataset.r===p.n));
  vcr.classList.toggle("ph",p.ph);
  const P=document.getElementById("cr-p"),Rr=document.getElementById("cr-r");P.classList.toggle("on",p.ph);Rr.classList.toggle("on",!p.ph);
  P.setAttribute("href","#c-ring-"+p.n+"-photos");Rr.setAttribute("href","#c-ring-"+p.n);
  rlCr.forEach(a=>a.setAttribute("href","#c-ring-"+a.dataset.r+(p.ph?"-photos":"")));
  /* only the photographs that show this ring, laid out like the Collection page */
  if(!ringStack||ringN!==p.n){ringN=p.n;ringStack=makePile(v("sc-cr"),pileList(PH.filter(e=>e[3].includes(p.n)).map(e=>e[0])))}
  activeStack=p.ph?ringStack:null;if(p.ph)ringStack.reset();
  szs.forEach(b=>b.classList.toggle("on",parseFloat(b.dataset.s)===selSize))}
function leaveRing(){if(cur.v!=="col")activeStack=null}
szs.forEach(b=>b.addEventListener("click",()=>{const s=parseFloat(b.dataset.s);selSize=s;szs.forEach(x=>x.classList.toggle("on",parseFloat(x.dataset.s)===selSize));applyScale(true)}));

/* ===== interlocked page ===== */
const ilS=document.getElementById("ilS"),ILM=[ilS],vil=FRE;let ilStarted=false,ilSize=8,ilCur=0,ilSr=0,ilYaw=-35,ilPitch=15,ilVy=0,ilVp=0,ilDrag=false,ilLx=0,ilLy=0,ilRaf=0,ilLoaded=0;
const ILID=14.04; /* silver ring inner diameter in model units; shown as the selected US size */
const ilUnit=()=>(ilS.clientHeight||640)/(2*RAD*Math.tan(FOV/2*Math.PI/180));
const ilTarget=()=>pxmm*IDMM[ilSize]/ILID/ilUnit();
const ilSet=k=>{ilCur=k;ILM.forEach(m=>m.setAttribute("scale",k+" "+k+" "+k))};
function ilApply(anim){const t=ilTarget();if(!anim||!ilCur){ilSet(t);return}
  cancelAnimationFrame(ilSr);const t0=performance.now(),k0=ilCur;const st=now=>{const u=clamp((now-t0)/900),e=1-Math.pow(1-u,3);ilSet(k0+(t-k0)*e);if(u<1)ilSr=requestAnimationFrame(st)};ilSr=requestAnimationFrame(st)}
const ilOrient=()=>{ilPitch=clamp(ilPitch,-82,82);const o=ilPitch+"deg 0deg "+ilYaw+"deg";ILM.forEach(m=>m.setAttribute("orientation",o))};
function loadIL(){if(ilStarted)return;ilStarted=true;
  if(!document.querySelector('script[src*="model-viewer"]')){const s=document.createElement("script");s.type="module";s.src="../assets/model-viewer.min.js";document.head.appendChild(s)}
  ILM.forEach(m=>m.setAttribute("environment-image","../assets/interlocked.hdr"));ilS.setAttribute("src","../assets/interlocked.glb");ilSet(ilTarget())}
ILM.forEach(m=>m.addEventListener("load",()=>{ilMats();ilSilver(ILENV.fog[3]);ilAniso(ILAN);ilApply(false);ilOrient();ILM.forEach(x=>x.classList.add("on"))}));
function ilInertia(){ilRaf=0;if(ilDrag)return;ilYaw+=ilVy;ilPitch+=ilVp;ilVy*=.93;ilVp*=.93;ilOrient();if(Math.abs(ilVy)+Math.abs(ilVp)>.01)ilRaf=requestAnimationFrame(ilInertia)}
vil.addEventListener("pointerdown",e=>{if(e.target.closest("a,button,#ilg,.cdd")||vil.classList.contains("ph")||!vil.classList.contains("il"))return;ilDrag=true;ilLx=e.clientX;ilLy=e.clientY;ilVy=ilVp=0;vil.setPointerCapture(e.pointerId);vil.style.cursor="grabbing"});
vil.addEventListener("pointermove",e=>{if(!ilDrag)return;const dx=e.clientX-ilLx,dy=e.clientY-ilLy;ilLx=e.clientX;ilLy=e.clientY;ilYaw+=dx*.45;ilPitch+=dy*.45;ilVy=dx*.45;ilVp=dy*.45;ilOrient()});
const ilEnd=()=>{if(!ilDrag)return;ilDrag=false;vil.style.cursor="";if(!ilRaf)ilRaf=requestAnimationFrame(ilInertia)};
vil.addEventListener("pointerup",ilEnd);vil.addEventListener("pointercancel",ilEnd);
function enterIL(p){vil.classList.toggle("ph",p.ph);ilMark();setInq(vil,"Interlocked, Collection No. 1");
  document.getElementById("il-p").classList.toggle("on",p.ph);document.getElementById("il-r").classList.toggle("on",!p.ph);
  if(!p.ph)loadIL();else setTimeout(()=>{if(cur.v==="il")loadIL()},2500); /* the ring is fetched in the background while the photograph is showing */
  document.querySelectorAll("#v-p .sz button").forEach(x=>x.classList.toggle("on",parseFloat(x.dataset.s)===ilSize));
  activeStack=null}
document.querySelectorAll("#v-p .sz button").forEach(b=>b.addEventListener("click",()=>{ilSize=parseFloat(b.dataset.s);document.querySelectorAll("#v-p .sz button").forEach(x=>x.classList.toggle("on",parseFloat(x.dataset.s)===ilSize));ilApply(true)}));
/* gold / silver / both: the other part fades out in place (one scene, so depth stays correct) */
let ilMat={},ilFade=0;
/* Blender Metallic BSDF values (silver: rough .391, aniso 1, rot .541; gold: rough .182, aniso .882, rot 0) mapped to glTF anisotropy and fitted against Cycles renders; tangents are radial about the vertical axis like Blender's default */
const ILGOLD=[.85,.67,.32];let ILSIL=.3,ILGR=.16,ILAN=.8,ILGA=.24,ILRS=.2577,ILRG=0; /* gold base colour tuned to the reference render */
function ilMats(){ilMat={};(ilS.model?ilS.model.materials:[]).forEach(m=>{const k=/002/.test(m.name)?"gold":"silver",f=m.pbrMetallicRoughness.baseColorFactor.slice();if(k==="gold"){f[0]=ILGOLD[0];f[1]=ILGOLD[1];f[2]=ILGOLD[2];m.pbrMetallicRoughness.setBaseColorFactor(f)}m.pbrMetallicRoughness.setRoughnessFactor(k==="gold"?ILGR:ILSIL);ilMat[k]={m,f,a:1}});const pt=vil.dataset.part;if(pt==="gold"||pt==="silver")ilShow(pt)}
const ilScn=()=>{const sy=Object.getOwnPropertySymbols(ilS).find(k=>ilS[k]&&ilS[k].traverse);return sy?ilS[sy]:null};
function ilAniso(v){if(v!=null)ILAN=v;const sc=ilScn();if(!sc)return;sc.traverse(o=>{if(o.isMesh&&o.material&&"anisotropy" in o.material){const g=/002/.test(o.material.name);o.material.anisotropy=g?ILGA:ILAN;o.material.anisotropyRotation=g?ILRG:ILRS;o.material.needsUpdate=true}});sc.queueRender&&sc.queueRender()}
window.ilParams=p=>{if("sr" in p){ILSIL=p.sr;ilMat.silver&&ilMat.silver.m.pbrMetallicRoughness.setRoughnessFactor(ILSIL)}
  if("gr" in p){ILGR=p.gr;ilMat.gold&&ilMat.gold.m.pbrMetallicRoughness.setRoughnessFactor(ILGR)}
  if("sa" in p)ILAN=p.sa;if("ga" in p)ILGA=p.ga;if("rs" in p)ILRS=p.rs;if("rg" in p)ILRG=p.rg;
  if(p.sc)ilSilver(p.sc);if(p.gc){const o=ilMat.gold;if(o){o.f=[p.gc[0],p.gc[1],p.gc[2],1];o.m.pbrMetallicRoughness.setBaseColorFactor([p.gc[0],p.gc[1],p.gc[2],o.a])}}
  ilAniso()};
window.ilAniso=ilAniso;
function ilShow(part){cancelAnimationFrame(ilFade);const t0=performance.now(),want={gold:part==="silver"?0:1,silver:part==="gold"?0:1},from={gold:ilMat.gold?ilMat.gold.a:1,silver:ilMat.silver?ilMat.silver.a:1};
  for(const k in ilMat)if(want[k]<1||from[k]<1)ilMat[k].m.setAlphaMode("BLEND");
  const st=now=>{const u=clamp((now-t0)/320),e=u*u*(3-2*u);for(const k in ilMat){const o=ilMat[k],a=from[k]+(want[k]-from[k])*e;o.a=a;o.m.pbrMetallicRoughness.setBaseColorFactor([o.f[0],o.f[1],o.f[2],a])}
    if(u<1)ilFade=requestAnimationFrame(st);else for(const k in ilMat)if(want[k]>=1)ilMat[k].m.setAlphaMode("OPAQUE")};
  ilFade=requestAnimationFrame(st)}
const ILENV={fog:["../assets/interlocked.hdr","agx",.38,[.55,.59,.66]]};
function ilSilver(c){const o=ilMat.silver;if(!o)return;o.f=[c[0],c[1],c[2],1];o.m.pbrMetallicRoughness.setBaseColorFactor([c[0],c[1],c[2],o.a])}
window.ilSilver=ilSilver;
/* the list: Interlocked, Gold, Silver open the ring (Preview) showing that part; Photos shows the still photograph */
function ilMark(){const ph=vil.classList.contains("ph");document.querySelectorAll("#il-rl a").forEach(x=>x.classList.toggle("on",!ph&&x.dataset.p===(vil.dataset.part||"all")))}
document.querySelectorAll("#il-rl a").forEach(a=>a.addEventListener("click",()=>{const q=a.dataset.p;vil.dataset.part=q;ilShow(q);setTimeout(ilMark,0)}));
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
/* zoomed homepages: a click anywhere except inside the ring that holds the menu (the ring itself and the space outside it) zooms back out */
const ZOOM={"c-menu":{S:1.773,x:-357.1,y:-419.9,m:0,seed:[473,556],cov:["r",1092]},"c-menu-jane":{S:1.866,x:-1208.3,y:-469.4,m:0,seed:[1420,554],cov:["l",828]},"c-menu-isi":{S:2.4658,x:-1406.66,y:-812.54,m:-1,seed:[963,561]}};
const MW=480,MH=270,masks={};
function prepMask(k){const z=ZOOM[k];if(!z||masks[k])return;scenes.c.load();
  const im=scenes.c.img(z.m);if(!im){setTimeout(()=>prepMask(k),300);return}
  const go=()=>{const c=document.createElement("canvas");c.width=MW;c.height=MH;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0,MW,MH);const d=x.getImageData(0,0,MW,MH).data;
    /* exit area = everything except the hole that holds the menu: the ring itself and the space outside it both zoom back out */
    const white=new Uint8Array(MW*MH),hole=new Uint8Array(MW*MH),st=[];for(let i=0;i<MW*MH;i++)white[i]=Math.min(d[i*4],d[i*4+1],d[i*4+2])>=238?1:0;
    const sd=Math.round(z.seed[1]/1080*MH)*MW+Math.round(z.seed[0]/1920*MW);if(white[sd]){hole[sd]=1;st.push(sd)}
    const push=i=>{if(white[i]&&!hole[i]){hole[i]=1;st.push(i)}};
    while(st.length){const i=st.pop(),x2=i%MW,y2=(i/MW)|0;if(x2>0)push(i-1);if(x2<MW-1)push(i+1);if(y2>0)push(i-MW);if(y2<MH-1)push(i+MW)}
    const out=new Uint8Array(MW*MH);for(let i=0;i<MW*MH;i++)out[i]=hole[i]?0:1;
    masks[k]=out};
  im.complete&&im.naturalWidth?go():im.addEventListener("load",go,{once:true})}
document.getElementById("v-c").addEventListener("click",e=>{const k=body.dataset.v,z=ZOOM[k];if(!z||e.target.closest("a"))return;
  const r=document.getElementById("c-stage").getBoundingClientRect(),sx=(e.clientX-r.left)/r.width*1920,sy=(e.clientY-r.top)/r.height*1080;
  let out=false;
  if(z.cov&&(z.cov[0]==="r"?sx>=z.cov[1]:sx<=z.cov[1]))out=true;
  else{const m=masks[k];if(!m)return;const fx=(sx-z.x)/z.S,fy=(sy-z.y)/z.S;
    out=fx<0||fy<0||fx>=1920||fy>=1080||m[Math.min(MH-1,(fy/1080*MH)|0)*MW+Math.min(MW-1,(fx/1920*MW)|0)]===1}
  if(out)location.hash="c"});
/* ===== prices: "Inquire to order" opens an e-mail about the piece ===== */
function setInq(view,what){view.querySelectorAll(".inq").forEach(a=>a.setAttribute("href","mailto:J.J@Isidore.com?subject="+encodeURIComponent("Inquiry: "+what)))}
/* ===== Jane's collection: her photographs (1183 x 762, 28 px apart, the first one right under the white bar; right edge 88 px from the right edge of the window) ===== */
const vjane=FRE,JANE=[1,2,3,4,5,6].map(i=>({src:"jane-v7-"+i,c:true,x:516,y:45+(i-1)*609,w:888,h:588})),JANE_BOTTOM=45+5*609+588; /* A3: 888 x 588, 21 apart, the first right under the white bar */let janeSc=null;
function enterJane(p){setInq(vjane,"Jane, Collection No. 1");
  if(!janeSc)janeSc=makeScroller(v("sc-jane"),JANE,{zoom:true,bottom:JANE_BOTTOM});activeStack=janeSc;janeSc.reset()}
/* ===== still life collection: the three views of the tea set scroll (the last one ends where the first one started), the fruit tray stands alone ===== */
const viso=FRE,TEA=[1,2,3].map(i=>({src:"tea-"+i,c:true,x:547.4,y:211.8+(i-1)*667,w:825.6,h:619.4})),FRUIT=[{url:"../assets/isidore-fruit.webp",c:true,x:547.5,y:230.5,w:825,h:619}];let isoSc=null,isoN=0;
function enterIso(p){setInq(viso,"Isidore, Collection No. 1, Ring "+(p.n-5));viso.querySelectorAll(".rl a").forEach(a=>a.classList.toggle("on",+a.dataset.r===p.n));
  if(!isoSc||isoN!==p.n){isoN=p.n;isoSc=makeScroller(v("sc-iso"),p.n===6?TEA:FRUIT,{max:p.n===6?TEA[2].y-TEA[0].y:0})}
  activeStack=isoSc;isoSc.reset()}
setTimeout(()=>(window.requestIdleCallback||setTimeout)(()=>{[].concat(JANE.map(e=>e.src),["il-v7","tea-1","tea-2","tea-3"]).forEach(n=>{new Image().src="../assets/photos/"+n+".webp"})}),6000);
route();
setTimeout(()=>scenes.c.load(),1800);
/* the 3D viewer, its lighting and the models load only when a ring page is opened */
/* the home view is never scrolled: a link such as #c-jane or #c-menu would otherwise scroll the (hidden-overflow) home page to the element with that id, and the home page then loaded shifted up and cut off */
(function(){const c=document.getElementById("v-c");if(c)c.addEventListener("scroll",()=>{c.scrollTop=0;c.scrollLeft=0})})();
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
