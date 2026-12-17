/* the list: Interlocked, Gold, Silver open the ring (Preview) showing that part; Photos shows the still photograph */
function ilMark(){const ph=vil.classList.contains("ph");document.querySelectorAll("#il-rl a").forEach(x=>x.classList.toggle("on",!ph&&x.dataset.p===(vil.dataset.part||"all")))}
document.querySelectorAll("#il-rl a").forEach(a=>a.addEventListener("click",()=>{const q=a.dataset.p;vil.dataset.part=q;ilShow(q);setTimeout(ilMark,0)}));
