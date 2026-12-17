function enterIL(p){vil.classList.toggle("ph",p.ph);ilMark();setInq(vil,"Interlocked, Collection No. 1");
  document.getElementById("il-p").classList.toggle("on",p.ph);document.getElementById("il-r").classList.toggle("on",!p.ph);
  if(!p.ph)loadIL();else setTimeout(()=>{if(cur.v==="il")loadIL()},2500); /* the ring is fetched in the background while the photograph is showing */
  document.querySelectorAll("#v-il .sz button").forEach(x=>x.classList.toggle("on",parseFloat(x.dataset.s)===ilSize));
  activeStack=null}
document.querySelectorAll("#v-il .sz button").forEach(b=>b.addEventListener("click",()=>{ilSize=parseFloat(b.dataset.s);document.querySelectorAll("#v-il .sz button").forEach(x=>x.classList.toggle("on",parseFloat(x.dataset.s)===ilSize));ilApply(true)}));
