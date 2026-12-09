"use strict";
/* ---------- components ---------- */
function topBar(title,opts={}){
  const home=cur().name==="home";
  const left=`${home?"":`<button class="rb" data-a="back" aria-label="Back">${I("back",18)}</button>`}<button class="rb" data-a="drawer" aria-label="Menu">${I("menu",18)}</button>`;
  return `<div class="top"><div class="tl">${left}</div><div class="t">${esc(title)}</div><button class="chip" data-a="go" data-v="streak"><span class="fl">${I("flame",14,2.4)}</span>${PROFILE.streak}</button><button class="chip c" data-a="go" data-v="spark">${I("link",14,2.4)}<span data-coins>${S.coins}</span></button></div>`;
}
const TABS=["exams","board","home","settings","me"];
const isND=c=>!TABS.includes(c)&&!["welcome","login"].includes(c);
function chrome(){
  const c=cur().name,dockOn=TABS.includes(c);
  if(["welcome","login"].includes(c))return "";
  const open=!dockOn&&S.ui.dock;
  const ic={exams:"book",board:"trophy",home:"home",settings:"gear",me:"user"},lab={exams:"Past exams",board:"Leaderboard",home:"Home",settings:"Settings",me:"Me"};
  let h="";
  if(!dockOn)h+=`<div class="cstrip"></div>`;
  if(open)h+=`<div class="dscrim" data-a="dockt"></div>`;
  if(dockOn||open)h+=`<nav class="dock${open?" pop":""}">${TABS.map(k=>`<button class="${k==="home"?"home ":""}${c===k?"on":""}" data-a="tab" data-v="${k}" aria-label="${lab[k]}">${I(ic[k],k==="home"?22:20)}</button>`).join("")}</nav>`;
  if(!dockOn&&!open)h+=`<button class="upbtn" data-a="dockt" aria-label="Navigation bar">${I("chevU",16,3)}</button>`;
  if(c!=="test")h+=`<button class="askpill" data-a="ai" aria-label="Ask AI">${I("spark",15)}<span class="al">${t("Ask AI")}</span></button>`;
  return h;
}
/* patch the bottom chrome instead of rebuilding it: pieces slide in / out, the rest just moves */
function chromeRender(){
  const ch=$("#chrome"),tmp=document.createElement("div");tmp.innerHTML=chrome();
  const key=e=>e.classList[0],nws=[...tmp.children],nk=new Set(nws.map(key)),live=new Map();
  [...ch.children].forEach(e=>{if(e.classList.contains("cout")){if(nk.has(key(e)))e.remove();return}live.set(key(e),e)});
  nws.forEach(n=>{const k=key(n),o=live.get(k);
    if(!o){n.classList.add("cin");n.addEventListener("animationend",ev=>{if(ev.target===n)n.classList.remove("cin")});ch.appendChild(n);return}
    const keep=(o.classList.contains("cin")?" cin":"")+"";
    o.className=n.className+keep;
    if(k==="dock"){[...n.children].forEach((b,i)=>{if(o.children[i])o.children[i].className=b.className})}
    else if(o.innerHTML!==n.innerHTML)o.innerHTML=n.innerHTML;
    live.delete(k)});
  live.forEach(o=>{o.classList.add("cout");setTimeout(()=>o.remove(),340)});
}
/* Ask AI button: never sit on top of the page's own controls.
   1) full pill  2) round icon-only button  3) same, lifted in small steps  4) last resort: tucked to the edge.
   Runs after the page transition has settled and after scrolling stops. */
/* Ask AI pill: fixed size and position (no auto-fit). */
function ring(p,size=58,stroke=6,col="currentColor",bg="rgba(0,0,0,.15)"){const r=(size-stroke)/2,c=2*Math.PI*r;return `<svg width="${size}" height="${size}"><circle cx="${size/2}" cy="${size/2}" r="${r}" stroke="${bg}" stroke-width="${stroke}" fill="none"/><circle cx="${size/2}" cy="${size/2}" r="${r}" stroke="${col}" stroke-width="${stroke}" fill="none" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-p)}" style="transition:stroke-dashoffset 1s"/></svg>`}
const kindIcon={notes:"notebook",slides:"pres",short:"file",pod:"head"};
function dlBtn(it){const st=S.downloads[it.id]||"idle";
 if(it.kind==="short")return `<span class="off">Offline</span>`;
 if(st==="saved")return `<span class="row gap2"><span class="cb ok">${I("check",15,3)}</span><button class="cb" data-a="del" data-v="${it.id}" aria-label="Delete">${I("trash",14)}</button></span>`;
 if(st==="downloading")return `<span class="cb"><span class="spin" style="display:grid">${I("refresh",15)}</span></span>`;
 if(st==="paused")return `<button class="cb" data-a="dl" data-v="${it.id}" title="Waiting for network">${I("clock",15)}</button>`;
 return `<button class="cb" data-a="dl" data-v="${it.id}" aria-label="Download">${I("down",15)}</button>`}
function itemRow(it){return `<div class="item" data-a="open" data-v="${it.id}" role="button"><span class="ii t-${it.tone}">${I(kindIcon[it.kind],19)}</span><div class="f1"><b class="trunc">${esc(it.title)}</b><small>${esc(it.meta)}</small></div>${dlBtn(it)}</div>`}
/* ---------- screens ---------- */
const V={};
