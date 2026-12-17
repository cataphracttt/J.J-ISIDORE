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
