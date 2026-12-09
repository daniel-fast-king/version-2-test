"use strict";
const timers={};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const mq=matchMedia("(prefers-color-scheme: dark)");
function applyTheme(){const dark=S.theme==="dark"||(S.theme==="auto"&&mq.matches);document.documentElement.dataset.theme=dark?"dark":"light";document.documentElement.dataset.size=S.size;document.documentElement.lang=S.lang==="am"?"am":"en";$('meta[name="theme-color"]').content=dark?"#06070B":"#F3F3F0"}
mq.addEventListener("change",()=>{applyTheme()});
function toast(msg,kind){const el=document.createElement("div");el.className="toast "+(kind||"");el.innerHTML=(kind==="ok"?I("check",16,3):kind==="er"?I("info",16):"")+`<span>${esc(msg)}</span>`;$("#toasts").appendChild(el);setTimeout(()=>{el.style.transition=".3s";el.style.opacity=0;el.style.transform="translateY(-10px)";setTimeout(()=>el.remove(),300)},2600)}
function addCoins(n,label){S.coins+=n;S.history.unshift({id:"c_"+Date.now(),label,amount:n,when:"Just now"});save()}
