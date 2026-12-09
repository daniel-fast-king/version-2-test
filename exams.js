"use strict";
const exKey=(s,ty,yr)=>"exam-"+s.name+"-"+ty+"-"+yr;
function exLow(p,anim){const ty=p.ty||"final",si=p.si||0,s=SUBJECTS[si],kind=ty==="mid"?"Mid":"Final";const yr=(p.yr&&s.years.includes(p.yr))?p.yr:s.years[0];p.yr=yr;
 const st=S.downloads[exKey(s,ty,yr)]||"idle",saved=st==="saved";
 const act=saved?`<span class="row gap2"><span class="cb ok">${I("check",15,3)}</span><button class="cb" data-a="exdel" aria-label="Delete">${I("trash",14)}</button></span>`:st==="downloading"?`<span class="cb"><span class="spin" style="display:grid">${I("refresh",15)}</span></span>`:st==="paused"?`<button class="cb" data-a="exdl" aria-label="Waiting for network">${I("clock",15)}</button>`:`<button class="cb" data-a="exdl" aria-label="Download">${I("down",15)}</button>`;
 return `<div class="${anim==="all"?"exfade":""}"><div class="row" style="justify-content:space-between"><p class="eyebrow" style="color:var(--fg)">Years · ${s.name}</p><span class="mut" style="font-size:.7rem;font-weight:600">${s.years.length} available</span></div>
<div class="yrs">${s.years.map(y=>`<button class="${y===yr?"on":""}" data-a="year" data-v="${y}">${y}</button>`).join("")}</div>
<div class="exc ${anim==="card"?"exin":""}"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:12px"><div><span class="pill" style="background:rgba(var(--a-rgb),.25);color:var(--fg);font-size:.66rem;padding:3px 10px">${I("book",11)}${kind} Exam</span><h3 class="disp" style="font-size:1.28rem;margin-top:10px;font-weight:800;letter-spacing:-.03em">${s.name} · ${kind} ${yr}</h3><p class="mut" style="font-size:.72rem;margin-top:4px">4 pages · 1.8 MB · Interactive ready</p></div>${act}</div>
<div class="ex3"><button data-a="view" data-v="picture">${I("img",20)}Picture</button><button data-a="view" data-v="pdf">${I("file",20)}${saved?"Open PDF":"PDF"}</button><button class="ia" data-a="test">${I("play",20)}Interactive</button></div></div>
<button class="btn btn-p exprac" data-a="test">Practice ${kind} · ${s.name} ${yr}</button></div>`}
function exYrs(){const y=document.querySelector("#exlow .yrs"),b=y&&y.querySelector(".on");if(b)y.scrollLeft=Math.max(0,b.offsetLeft-(y.clientWidth-b.offsetWidth)/2)}
function exRefresh(anim){const el=$("#exlow");if(!el)return;const y=el.querySelector(".yrs"),sl=y?y.scrollLeft:0;el.innerHTML=exLow(cur().params,anim);const y2=el.querySelector(".yrs");if(y2)y2.scrollLeft=sl}
const GLY={Physics:"ψ",Math:"∫",Logic:"∴",English:"Aa",Geography:"◎",Psychology:"Ψ"};
function cxCard(x,i,ty){const k=i%3,cls=k===0?"c-a":k===1?"c-ink":"c-card";return `<div class="cxi ${cls}" data-i="${i}"><div class="cxc" data-g="${GLY[x.name]||""}"><div class="row" style="justify-content:space-between"><span class="cxcode">${x.code}</span><span class="cxgo">${I("arrowUR",20,2.2)}</span></div><div><p class="cxn">${x.papers}</p><p class="cxlab">${ty==="mid"?"Mid":"Final"} papers</p><p class="cxt disp">${x.name}</p><p class="cxsub">${x.topic}</p></div></div></div>`}
V.exams=p=>{const ty=p.ty||"final";p.si=p.si||0;
return `<div class="scr" id="exsc">${topBar("PAST EXAMS")}<div class="exhd"><span class="exl">Pick a subject</span><div class="exty"><button class="${ty==="mid"?"on":""}" data-a="exty" data-v="mid">Mid</button><button class="${ty==="final"?"on":""}" data-a="exty" data-v="final">Final</button><button class="soon" data-a="coc">COC</button></div></div>
<div class="cx"><div class="cxs" id="cxs">${SUBJECTS.map((x,i)=>cxCard(x,i,ty)).join("")}</div><div class="dots" id="cxd">${SUBJECTS.map((_,i)=>`<i data-i="${i}"></i>`).join("")}</div></div>
<div class="px" id="exlow">${exLow(p)}</div></div>`};

/* ----- 3D carousel: drag, fling, spring ----- */
const CX={pos:0,vel:0,raf:0,act:-1,n:0};
const reduceMo=matchMedia("(prefers-reduced-motion: reduce)");
function cxLayout(){const cs=document.querySelectorAll("#cxs .cxi");cs.forEach((el,i)=>{const d=i-CX.pos,a=Math.abs(d);el.style.transform=`translate3d(${d*72}%,0,${-a*140}px) rotateY(${Math.max(-54,Math.min(54,d*-36))}deg) scale(${1-Math.min(a,2)*.12})`;el.style.opacity=Math.max(.1,1-Math.min(a,2.5)*.42);el.style.zIndex=100-Math.round(a*10)})}
function countUp(el,to,dur){if(reduceMo.matches){el.textContent=to;return}const t0=performance.now();el.textContent=0;const f=t=>{if(!el.isConnected)return;const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);el.textContent=Math.round(to*e);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
function cxActive(n,init){n=Math.max(0,Math.min(SUBJECTS.length-1,n));if(n===CX.act)return;CX.act=n;
 document.querySelectorAll("#cxs .cxi").forEach((el,i)=>el.classList.toggle("on",i===n));
 document.querySelectorAll("#cxd i").forEach((el,i)=>el.classList.toggle("on",i===n));
 const num=document.querySelector(`#cxs .cxi[data-i="${n}"] .cxn`);if(num)countUp(num,SUBJECTS[n].papers,500);
 if(!init){const p=cur().params;p.si=n;p.yr=null;exRefresh("all");try{navigator.vibrate&&navigator.vibrate(6)}catch(_){}}}
function cxAnim(target){cancelAnimationFrame(CX.raf);target=Math.max(0,Math.min(SUBJECTS.length-1,target));
 if(reduceMo.matches){CX.pos=target;CX.vel=0;cxLayout();cxActive(target);return}
 let x=CX.pos,v=CX.vel,last=performance.now();const K=240,C=26;
 const step=t=>{const dt=Math.min(.032,(t-last)/1e3);last=t;const sub=4,h=dt/sub;for(let i=0;i<sub;i++){v+=(-K*(x-target)-C*v)*h;x+=v*h}
  CX.pos=x;CX.vel=v;cxLayout();cxActive(Math.round(x));
  if(Math.abs(x-target)<.0008&&Math.abs(v)<.01){CX.pos=target;CX.vel=0;cxLayout();cxActive(target);return}
  CX.raf=requestAnimationFrame(step)};CX.raf=requestAnimationFrame(step)}
function cxInit(){const st=$("#cxs");if(!st)return;cancelAnimationFrame(CX.raf);const N=SUBJECTS.length;CX.pos=cur().params.si||0;CX.vel=0;CX.act=-1;cxLayout();cxActive(Math.round(CX.pos),true);
 let d=null,moved=false,smp=[];
 st.onpointerdown=e=>{cancelAnimationFrame(CX.raf);CX.vel=0;d={id:e.pointerId,x:e.clientX,lx:e.clientX};moved=false;smp=[[performance.now(),e.clientX]]};
 st.onpointermove=e=>{if(!d||e.pointerId!==d.id)return;if(!moved){if(Math.abs(e.clientX-d.x)<6)return;moved=true;try{st.setPointerCapture(e.pointerId)}catch(_){}}
  const dx=e.clientX-d.lx;d.lx=e.clientX;CX.pos=Math.max(-.4,Math.min(N-.6,CX.pos-dx/170));cxLayout();cxActive(Math.round(CX.pos));
  const now=performance.now();smp.push([now,e.clientX]);while(smp.length>2&&now-smp[0][0]>100)smp.shift()};
 const end=e=>{if(!d||e.pointerId!==d.id)return;const was=moved,dd=d;d=null;
  if(was){let vx=0;if(smp.length>1){const a=smp[0],b=smp[smp.length-1],dt=(b[0]-a[0])/1e3;if(dt>0)vx=(b[1]-a[1])/dt}
   if(performance.now()-(smp[smp.length-1]||[0])[0]>120)vx=0;CX.vel=-vx/170;cxAnim(Math.round(CX.pos-vx/850));return}
  if(e.type==="pointerup"){const el=document.elementFromPoint(e.clientX,e.clientY),c=el&&el.closest(".cxi");if(c){const i=+c.dataset.i;if(i!==CX.act)cxAnim(i)}}else cxAnim(Math.round(CX.pos))};
 st.onpointerup=end;st.onpointercancel=end;
 document.querySelectorAll("#cxd i").forEach(el=>el.onclick=()=>cxAnim(+el.dataset.i))}

