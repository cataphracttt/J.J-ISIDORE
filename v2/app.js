const body=document.body,views={a:v("v-a"),c:v("v-c"),col:v("v-col"),cr:v("v-cr"),about:v("v-about"),il:v("v-il"),jane:v("v-jane"),blank:v("v-blank")};
function v(id){return document.getElementById(id)}
function parse(h){
  if(h==="c-menu"||h==="c-menu-jane"||h==="c-menu-isi")return{v:"c",k:h};
  if(h==="c-about")return{v:"about",k:h};
  if(h==="c-interlocked"||h==="c-interlocked-photos")return{v:"il",k:h,ph:h.endsWith("photos")};
  if(h==="c-collection"||h==="c-collection-b"||h==="c-collection-c")return{v:"col",k:h,b:true,c:true};
  const mi=/^c-isidore(-2)?$/.exec(h);if(mi)return{v:"cr",k:h,n:mi[1]?7:6,ph:false,iso:true}; /* Isidore collection, the ring page layout: 6 Ring 1 (tea set), 7 Ring 2 (fruit tray) */
  const mj=/^c-jane(-photos)?$/.exec(h);if(mj)return{v:"jane",k:h,ph:!!mj[1]}; /* Jane's collection: the photograph, or her photographs as a stack */
  const m=/^c-ring(?:-([1-5]))?(-photos)?$/.exec(h);if(m)return{v:"cr",k:h,n:+(m[1]||1),ph:!!m[2]};
  if(h==="a"||h==="c"||h==="blank")return{v:h,k:h};return{v:"c",k:"c"}}
let cur={v:"a"},readyT=0,uT=0,zT=0,prevK="a",lastX=null,lastY=null;
addEventListener("pointermove",e=>{lastX=e.clientX;lastY=e.clientY},{passive:true});
const NAVID={"c-menu":"mn-j","c-menu-jane":"mn-ja","c-menu-isi":"mn-i"};
function route(){let h=(location.hash||"#c").slice(1);
  /* the zoom needs the animation frames: a visitor who lands straight on a menu (#c-menu...) sees the home page until they are decoded, then the zoom plays */
  if(NAVID[h]&&!scenes.c.ready()){const w=h;scenes.c.when(()=>{if((location.hash||"#c").slice(1)===w)route()});h="c"}
  const p=parse(h);cur=p;
  for(const n in views)views[n].classList.toggle("on",n===p.v);
  closeDD();clearTimeout(readyT);const mnId={"c-menu":"mn-j","c-menu-jane":"mn-ja","c-menu-isi":"mn-i"}[p.k];document.querySelectorAll(".mn").forEach(m=>{m.classList.remove("ready","cu-open");m.classList.toggle("on",m.id===mnId)});if(mnId)readyT=setTimeout(()=>document.getElementById(mnId).classList.add("ready"),1400);
  body.dataset.v=p.k;setCol(p.iso?"#c-isidore":p.v==="jane"?"#c-jane":"#c-collection");
  const s=scenes[p.v];if(s){s.load();s.kick()}
  clearTimeout(uT);clearTimeout(zT);const wasZoom=/^c-menu/.test(prevK);prevK=p.k;
  body.classList.toggle("zout",wasZoom&&p.k==="c");if(wasZoom&&p.k==="c")zT=setTimeout(()=>body.classList.remove("zout"),1000);
  /* the cursor-driven interlock animation stays off for the whole zoom, in and out */
  if(mnId){scenes.c.load();scenes.c.pin(p.k==="c-menu-isi"?1:0);prepMask(p.k)}
  else if(wasZoom&&p.k==="c")uT=setTimeout(()=>scenes.c.unpin(lastX,lastY),900);
  else scenes.c.unpin(lastX,lastY);
  if(p.v==="col"){enterCol(p);ringPreload()}if(p.v==="il")enterIL(p);else if(p.v==="cr")enterRing(p);else if(p.v==="jane")enterJane(p);else leaveRing()}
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
scenes.a=scene("",()=>FRAMES);
scenes.c=scene("c-",()=>Array.from({length:53},(_,i)=>"../assets/frames-c/"+String(i+1).padStart(3,"0")+".webp"));
const act=f=>{const s=scenes[body.dataset.v];s&&f(s)};
addEventListener("pointermove",e=>act(s=>s.aim(e.clientX,e.clientY)),{passive:true});
addEventListener("pointerdown",e=>act(s=>s.aim(e.clientX,e.clientY)),{passive:true});
const rest=()=>Object.values(scenes).forEach(s=>s.rest());
document.documentElement.addEventListener("pointerleave",rest);addEventListener("blur",rest);
document.addEventListener("pointerup",e=>{if(e.pointerType==="touch")rest()});
/* ===== photo stacks ===== */
const PH=[["p0017",674,1009,[1,2,3],439],["a1",666,999,[1,2,3],1170],["p0008",712,475,[1,2,3],402],["a10131",668,502,[1,2],1169],["p0002",608,910,[1,2,3],442],["lips",668,890,[1,2,3],1170],["p0003",413,493,[2],539],["p10017",696,1042,[4,5],1129],["p0016",637,849,[4,5],445]];
const PHY={p0017:[105,1114],a1:[1141,2140],p0008:[1420,1895],a10131:[2166,2668],p0002:[2540,3450],lips:[3447,4337],p0003:[3656,4149],p10017:[4766,5808],p0016:[4959,5808]};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
/* per-layer fade: hold, slow start that accelerates, hold */
const H0=.28*1.6,FW=.6,H1=.12*1.6,LAY=H0+FW+H1; /* hold before / fade / hold after, per layer (buffers +60%) */
const fadeOp=q=>1-Math.pow(clamp((q-H0)/FW),2.4);
let activeStack=null;
function makeStack(root,list,onTop){
  root.textContent="";const n=list.length;
  const imgs=list.map((e,k)=>{const i=new Image();i.decoding="async";i.draggable=false;i.alt="";i.src="../assets/photos/"+e[0]+".webp";
    i.style.width=e[1]/19.2+"cqw";i.style.height=e[2]/19.2+"cqw";if(e[4]!==undefined){i.style.left=e[4]/19.2+"cqw";i.style.top=105/19.2+"cqw";i.style.transform="none"}i.style.zIndex=n-k;root.appendChild(i);return i});
  let pos=0,tgt=0,raf=0,last=0,top=-1;
  function draw(){let t=n-1;for(let k=0;k<n;k++){let o=k===n-1?1:fadeOp(pos-k*LAY);if(list[k][4]!==undefined&&k>0)o=Math.min(o,1-fadeOp(pos-(k-1)*LAY));imgs[k].style.opacity=o;imgs[k].style.visibility=o<.004?"hidden":"visible";if(o>=.5&&t===n-1&&k<n-1||(k===n-1&&t===n-1))t=Math.min(t,k)}
    /* top = first layer still at least half visible */
    let tt=n-1;for(let k=0;k<n-1;k++){if(fadeOp(pos-k*LAY)>=.5){tt=k;break}}
    if(tt!==top){top=tt;onTop&&onTop(list[tt],tt)}}
  function tick(now){const dt=clamp((now-last)/1000||.016,.001,.05);last=now;pos+=(tgt-pos)*(1-Math.exp(-dt*6));if(Math.abs(tgt-pos)<.0005)pos=tgt;draw();raf=pos===tgt?0:requestAnimationFrame(tick)}
  const go=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
  draw();
  return{scroll(d){tgt=clamp(tgt+d,0,(n-1)*LAY);go()},reset(){pos=tgt=0;top=-1;draw()}};
}
addEventListener("wheel",e=>{if(!activeStack||((cur.v==="cr"||cur.v==="il")&&!document.getElementById(cur.v==="il"?"v-il":"v-cr").classList.contains("ph")))return;e.preventDefault();
  const dy=e.deltaMode===1?e.deltaY*32:e.deltaY;activeStack.scroll(dy/820)},{passive:false});
addEventListener("keydown",e=>{if(!activeStack)return;if(["ArrowDown","PageDown"," "].includes(e.key)){activeStack.scroll(.5);e.preventDefault()}else if(["ArrowUp","PageUp"].includes(e.key)){activeStack.scroll(-.5);e.preventDefault()}});
let ty=null;addEventListener("touchstart",e=>{ty=e.touches[0].clientY},{passive:true});
addEventListener("touchmove",e=>{if(!activeStack||ty==null)return;const y=e.touches[0].clientY;activeStack.scroll((ty-y)/420);ty=y},{passive:true});
const ringsEl=document.querySelectorAll("#v-col .rl a");
const vcol=document.getElementById("v-col"),colsc=document.getElementById("colscroll"),colL=vcol.querySelector(".colL"),colR=vcol.querySelector(".colR");
let hlSc=null;
/* underline the rings of the photo nearest the middle of whichever column was scrolled last */
function hlRings(sc){hlSc=sc;const p=document.getElementById("col-stage").clientWidth/1920,mid=(sc.scrollTop+sc.clientHeight/2)/p;let best=null,bd=1e9;
  PH.forEach(e=>{const y=PHY[e[0]],inB=vcol.classList.contains("vb"),side=e[4]<1100?colL:colR;if(inB&&sc!==colsc&&side!==sc)return;
    const d=mid<y[0]?y[0]-mid:mid>y[1]?mid-y[1]:0;if(d<bd){bd=d;best=e}});
  best&&ringsEl.forEach(a=>a.classList.toggle("on",best[3].includes(+a.dataset.r)))}
[colsc,colL,colR].forEach(sc=>sc.addEventListener("scroll",()=>hlRings(sc),{passive:true}));
function enterCol(p){vcol.classList.toggle("vb",!!p.b);vcol.classList.toggle("vc",!!p.c);activeStack=null;colsc.scrollTop=colL.scrollTop=colR.scrollTop=0;cJoin=true;cT.l=cT.r=cP.l=cP.r=0;hlRings(p.b?colL:colsc)}
/* ===== collection: the two columns move together (to the first right photo) only while the right column is at the very top; otherwise the column under the cursor scrolls alone, and the left column can scroll all the way up ===== */
let cJoin=true,cRaf=0;const cT={l:0,r:0},cP={l:0,r:0};
const cMax=sc=>Math.max(0,sc.scrollHeight-sc.clientHeight);
function cLock(){const st=document.getElementById("col-stage"),p=st.clientWidth/1920,H=st.clientHeight;return Math.max(0,Math.min((1141+999/2)*p-H/2,2166*p-H))}
function cStep(){cRaf=0;let go=false;for(const k of["l","r"]){const d=cT[k]-cP[k];if(Math.abs(d)>.4){cP[k]+=d*.2;go=true}else cP[k]=cT[k]}
  colL.scrollTop=cP.l;colR.scrollTop=cP.r;if(go)cRaf=requestAnimationFrame(cStep)}
function cMove(dy,x){const S=cLock(),st=document.getElementById("col-stage").getBoundingClientRect(),right=x>st.left+1140*st.width/1920;
  if(cJoin){ /* both columns together, from the very top of the right column until its first photo is centred */
    const r1=Math.max(0,Math.min(S,cT.r+dy)),a=r1-cT.r,rest=dy-a;cT.r=r1;cT.l=Math.max(0,Math.min(cMax(colL),cT.l+a));
    if(rest>0){cJoin=false;dy=rest}else{if(rest<0)cT.l=Math.max(0,cT.l+rest);dy=0}}
  if(!cJoin&&dy){const k=right?"r":"l",sc=right?colR:colL;cT[k]=Math.max(0,Math.min(cMax(sc),cT[k]+dy));
    if(right&&cT.r<=0)cJoin=true}
  if(!cRaf)cRaf=requestAnimationFrame(cStep)}
vcol.addEventListener("wheel",e=>{if(!vcol.classList.contains("vc")||e.ctrlKey)return;e.preventDefault();
  cMove(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1),e.clientX)},{passive:false});
let cTy=null;vcol.addEventListener("touchstart",e=>{cTy=e.touches[0].clientY},{passive:true});
vcol.addEventListener("touchmove",e=>{if(!vcol.classList.contains("vc")||cTy==null)return;const y=e.touches[0].clientY;cMove(cTy-y,e.touches[0].clientX);cTy=y;e.preventDefault()},{passive:false});
addEventListener("keydown",e=>{if(!vcol.classList.contains("vc")||!vcol.classList.contains("on"))return;const d={ArrowDown:90,ArrowUp:-90,PageDown:innerHeight*.85,PageUp:-innerHeight*.85," ":innerHeight*.85}[e.key];if(d==null)return;e.preventDefault();cMove(d,lastX==null?innerWidth*.7:lastX)});
/* ===== ring page ===== */
const rv=document.getElementById("rv"),vcr=document.getElementById("v-cr");let ringStarted=false;
const ID0=18.1,FOV=10,RAD=968; /* native inner diameter (mm = model units), camera field of view and radius */
const pxmm=96/25.4; /* CSS reference pixels per mm */
let selSize=8,pxU0=0,curScale=0,tgtScale=0,sraf=0,yaw=0,pitch=0,vy=0,vp=0,drag=false,lx=0,ly=0,rraf=0;
/* interior diameter (mm) per US size, from the Tiffany ring size chart */
const IDMM={3:14.1,3.5:14.5,4:14.9,4.5:15.3,5:15.7,5.5:16.1,6:16.5,6.5:16.9,7:17.3,7.5:17.7,8:18.1,8.5:18.5,9:18.9,9.5:19.4,10:19.8,10.5:20.2,11:20.6,11.5:21,12:21.4,12.5:21.8,13:22.2};
const idmm=s=>IDMM[s];
function unitPx(){return (rv.clientHeight||640)/(2*RAD*Math.tan(FOV/2*Math.PI/180))}
function targetScale(){const u=ringSrcN>=6?6:pxmm*idmm(selSize)/ID0; /* the Isidore models are modelled in mm and shown enlarged (6 px per mm, about 520px wide) so they read on the page */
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
vcr.addEventListener("pointerdown",e=>{if(e.target.closest("a,button,#tg,.cdd")||vcr.classList.contains("ph"))return;drag=true;lx=e.clientX;ly=e.clientY;vy=vp=0;vcr.setPointerCapture(e.pointerId);vcr.style.cursor="grabbing"});
vcr.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-lx,dy=e.clientY-ly;lx=e.clientX;ly=e.clientY;
  yaw+=dx*.45;pitch+=dy*.45;vy=dx*.45;vp=dy*.45;setOrient()});
const end=()=>{if(!drag)return;drag=false;vcr.style.cursor="";if(!rraf)rraf=requestAnimationFrame(inertia)};
vcr.addEventListener("pointerup",end);vcr.addEventListener("pointercancel",end);
let ringStack=null,ringN=0;
const rlCr=document.querySelectorAll("#v-cr .rl a"),szs=document.querySelectorAll("#v-cr .sz");
function enterRing(p){loadRing(p.n);
  /* the Collections link of the Isidore pages stays on the Isidore pages */
  const h1=document.querySelector("#v-cr .hd .h1");if(h1)h1.setAttribute("href",p.iso?"#c-isidore":"#c-collection");
  rlCr.forEach(a=>a.classList.toggle("on",+a.dataset.r===p.n));
  vcr.classList.toggle("ph",p.ph);
  document.getElementById("tg-r").classList.toggle("on",!p.ph);document.getElementById("tg-p").classList.toggle("on",p.ph);
  document.getElementById("tg-p").onclick=()=>{location.hash="c-ring-"+p.n+"-photos"};
  document.getElementById("tg-r").onclick=()=>{location.hash="c-ring-"+p.n};
  rlCr.forEach(a=>{if(+a.dataset.r<6)a.setAttribute("href","#c-ring-"+a.dataset.r+(p.ph?"-photos":""))});
  if(!p.iso&&ringN!==p.n){ringN=p.n;ringStack=makeStack(document.getElementById("pst-cr"),PH.filter(e=>e[3].includes(p.n)),null)}
  activeStack=p.ph?ringStack:null;if(p.ph)ringStack.reset()}
function leaveRing(){if(cur.v!=="col")activeStack=null}
szs.forEach(b=>b.addEventListener("click",()=>{const s=parseFloat(b.dataset.s);selSize=s;szs.forEach(x=>x.classList.toggle("on",parseFloat(x.dataset.s)===selSize));applyScale(true)}));

/* ===== interlocked page ===== */
const ilS=document.getElementById("ilS"),ILM=[ilS],vil=document.getElementById("v-il");let ilStarted=false,ilSize=8,ilCur=0,ilSr=0,ilYaw=-35,ilPitch=15,ilVy=0,ilVp=0,ilDrag=false,ilLx=0,ilLy=0,ilRaf=0,ilStack=null,ilLoaded=0;
const ILID=14.04; /* silver ring inner diameter in model units; shown as the selected US size */
const ILPH=[["il-a1",813,612],["il-a2",813,612],["il-a3",813,612]];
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
vil.addEventListener("pointerdown",e=>{if(e.target.closest("a,button,#ilg,.cdd")||vil.classList.contains("ph"))return;ilDrag=true;ilLx=e.clientX;ilLy=e.clientY;ilVy=ilVp=0;vil.setPointerCapture(e.pointerId);vil.style.cursor="grabbing"});
vil.addEventListener("pointermove",e=>{if(!ilDrag)return;const dx=e.clientX-ilLx,dy=e.clientY-ilLy;ilLx=e.clientX;ilLy=e.clientY;ilYaw+=dx*.45;ilPitch+=dy*.45;ilVy=dx*.45;ilVp=dy*.45;ilOrient()});
const ilEnd=()=>{if(!ilDrag)return;ilDrag=false;vil.style.cursor="";if(!ilRaf)ilRaf=requestAnimationFrame(ilInertia)};
vil.addEventListener("pointerup",ilEnd);vil.addEventListener("pointercancel",ilEnd);
function enterIL(p){loadIL();vil.classList.toggle("ph",p.ph);
  document.getElementById("il-r").classList.toggle("on",!p.ph);document.getElementById("il-p").classList.toggle("on",p.ph);
  document.getElementById("il-p").onclick=()=>{location.hash="c-interlocked-photos"};
  document.getElementById("il-r").onclick=()=>{location.hash="c-interlocked"};
  if(!ilStack)ilStack=makeStack(document.getElementById("pst-il"),ILPH,null);
  activeStack=p.ph?ilStack:null;if(p.ph)ilStack.reset()}
document.querySelectorAll("#v-il .sz").forEach(b=>b.addEventListener("click",()=>{ilSize=parseFloat(b.dataset.s);document.querySelectorAll("#v-il .sz").forEach(x=>x.classList.toggle("on",parseFloat(x.dataset.s)===ilSize));ilApply(true)}));
/* gold / silver / both: the other part fades out in place (one scene, so depth stays correct) */
let ilMat={},ilFade=0;
/* Blender Metallic BSDF values (silver: rough .391, aniso 1, rot .541; gold: rough .182, aniso .882, rot 0) mapped to glTF anisotropy and fitted against Cycles renders; tangents are radial about the vertical axis like Blender's default */
const ILGOLD=[.85,.67,.32];let ILSIL=.3,ILGR=.16,ILAN=.8,ILGA=.24,ILRS=.2577,ILRG=0; /* gold base colour tuned to the reference render */
function ilMats(){ilMat={};(ilS.model?ilS.model.materials:[]).forEach(m=>{const k=/002/.test(m.name)?"gold":"silver",f=m.pbrMetallicRoughness.baseColorFactor.slice();if(k==="gold"){f[0]=ILGOLD[0];f[1]=ILGOLD[1];f[2]=ILGOLD[2];m.pbrMetallicRoughness.setBaseColorFactor(f)}m.pbrMetallicRoughness.setRoughnessFactor(k==="gold"?ILGR:ILSIL);ilMat[k]={m,f,a:1}})}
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
document.querySelectorAll("#il-rl a").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();vil.dataset.part=a.dataset.p;document.querySelectorAll("#il-rl a").forEach(x=>x.classList.toggle("on",x===a));ilShow(a.dataset.p)}));
/* header dropdowns: open on hover, toggle on click */
const MENUS={h1:["c1",[["Collection No. 1","#c-collection"]]],h2:["c2",[["Interlocked","#c-interlocked"]]]};
function setCol(h){document.querySelectorAll(".cdd.c1 a").forEach(a=>a.setAttribute("href",h))} /* Collections: the collection of the person whose pages these are */
function closeDD(){document.querySelectorAll(".cdd").forEach(d=>d._reset&&d._reset())}
document.querySelectorAll(".hd").forEach(h=>{for(const k in MENUS){const a=h.querySelector("."+k),d=document.createElement("div");d.className="cdd "+MENUS[k][0];
  MENUS[k][1].forEach(([n,href])=>{const l=document.createElement("a");l.textContent=n;l.href=href;d.appendChild(l)});h.appendChild(d);
  let hov=false,pin=false,sup=false,t=0;const show=()=>d.classList.toggle("open",(hov&&!sup)||pin);
  const enter=e=>{if(e.pointerType==="touch")return;clearTimeout(t);document.querySelectorAll(".cdd").forEach(o=>{if(o!==d&&o._reset)o._reset()});hov=true;show()};
  const leave=e=>{if(e.pointerType==="touch")return;clearTimeout(t);t=setTimeout(()=>{hov=false;sup=false;show()},140)};
  a.addEventListener("pointerenter",enter);d.addEventListener("pointerenter",enter);a.addEventListener("pointerleave",leave);d.addEventListener("pointerleave",leave);
  a.setAttribute("href","#");a.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();if(d.classList.contains("open")){pin=false;sup=true}else{document.querySelectorAll(".cdd").forEach(o=>{if(o!==d&&o._reset)o._reset()});pin=true}show()});
  d._reset=()=>{hov=pin=sup=false;clearTimeout(t);show()}}});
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
/* ===== Jane's collection: the photograph with its price, and all her photographs as a stack (Photos) ===== */
function setInq(view,what){view.querySelectorAll(".inq").forEach(a=>a.setAttribute("href","mailto:J.J@Isidore.com?subject="+encodeURIComponent("Inquiry: "+what)))}
const vjane=document.getElementById("v-jane"),JPH=[["jane-1",1240,822],["jane-2",1240,822],["jane-3",1240,822],["jane-4",1240,822],["jane-5",1240,822]];let janeStack=null;
function enterJane(p){vjane.classList.toggle("ph",p.ph);const t=document.getElementById("tg-j");t.classList.toggle("on",p.ph);t.onclick=()=>{location.hash=p.ph?"c-jane":"c-jane-photos"};
  setInq(vjane,"Jane, Collection No. 1");
  if(!janeStack)janeStack=makeStack(document.getElementById("pst-jane"),JPH,null);activeStack=p.ph?janeStack:null;if(p.ph)janeStack.reset()}
/* warm caches */
setTimeout(()=>(window.requestIdleCallback||setTimeout)(()=>PH.concat(ILPH,JPH).forEach(e=>{new Image().src="../assets/photos/"+e[0]+".webp"})),5000);
route();
setTimeout(()=>scenes.c.load(),1800);
/* the 3D viewer, its lighting and the models load only when a ring page is opened */
/* the home view is never scrolled: a link such as #c-jane or #c-menu would otherwise scroll the (hidden-overflow) home page to the element with that id, and the home page then loaded shifted up and cut off */
(function(){const c=document.getElementById("v-c");if(c)c.addEventListener("scroll",()=>{c.scrollTop=0;c.scrollLeft=0})})();
/* page switcher (bottom right): hidden until the pointer is within 15 px of it, then it fades in; the burger opens and closes the list of pages */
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
  /* v4 only: the typography boxes keep their old slow fade */
  const s3=document.getElementById("sw3");
  if(s3&&matchMedia("(hover:hover)").matches){let t=0,near=false;const fadeLater=ms=>{clearTimeout(t);t=setTimeout(()=>{if(!near)R.classList.add("sw-fade")},ms)};
    addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;const q=s3.getBoundingClientRect(),m=14,n=e.clientX>=q.left-m&&e.clientX<=q.right+m&&e.clientY>=q.top-m&&e.clientY<=q.bottom+m;
      if(n===near)return;near=n;if(n){clearTimeout(t);R.classList.remove("sw-fade")}else fadeLater(900)},{passive:true});
    fadeLater(2000)}})();
