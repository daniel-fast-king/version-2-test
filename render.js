"use strict";
/* ---------- render ---------- */
let lastScreen="";
const EASE="cubic-bezier(.32,.72,0,1)";
/* depth transitions: same curve + feel as the sidebar */
function slide(sc,old,top){
  const nw=sc.firstElementChild,d=NAVDIR;
  if(!nw||d==="none"||reduceMo.matches)return;
  sc.appendChild(old);old.scrollTop=top;old.style.pointerEvents="none";
  const an=(el,k,o)=>el.animate(k,Object.assign({easing:EASE,fill:"both"},o));
  const dim=document.createElement("div");dim.className="tdim";sc.appendChild(dim);
  const T="translate3d(0,0,0)";let main;
  if(d==="fwd"){
    old.style.zIndex=1;dim.style.zIndex=2;nw.style.zIndex=3;nw.classList.add("tmv");old.classList.add("tbk");
    main=an(nw,[{opacity:.4,transform:"translate3d(100%,0,0)"},{opacity:1,transform:T}],{duration:400});
    an(old,[{transform:T+" scale(1)"},{transform:"translate3d(-22%,0,0) scale(.93)"}],{duration:400});
    an(dim,[{opacity:0},{opacity:.55}],{duration:400});
  }else if(d==="back"){
    nw.style.zIndex=1;dim.style.zIndex=2;old.style.zIndex=3;old.classList.add("tmv");nw.classList.add("tbk");
    main=an(old,[{opacity:1,transform:T},{opacity:.4,transform:"translate3d(100%,0,0)"}],{duration:340});
    an(nw,[{transform:"translate3d(-22%,0,0) scale(.93)"},{transform:T+" scale(1)"}],{duration:340});
    an(dim,[{opacity:.55},{opacity:0}],{duration:340});
  }else if(d==="tabR"||d==="tabL"){
    const s=d==="tabR"?1:-1;dim.remove();old.style.zIndex=1;nw.style.zIndex=2;
    main=an(nw,[{opacity:0,transform:`translate3d(${s*26}%,0,0) scale(.96)`},{opacity:1,transform:T+" scale(1)"}],{duration:380});
    an(old,[{opacity:1,transform:T+" scale(1)"},{opacity:0,transform:`translate3d(${-s*20}%,0,0) scale(.96)`}],{duration:300});
  }else{
    dim.remove();old.style.zIndex=1;nw.style.zIndex=2;
    main=an(nw,[{opacity:0,transform:"translate3d(0,5%,0) scale(.97)"},{opacity:1,transform:T+" scale(1)"}],{duration:380});
    an(old,[{opacity:1,transform:"scale(1)"},{opacity:0,transform:"scale(1.03)"}],{duration:260});
  }
  main.onfinish=()=>{old.remove();dim.remove();nw.getAnimations().forEach(a=>{try{a.cancel()}catch(_){}});nw.style.zIndex="";nw.classList.remove("tmv","tbk")};
}
/* content of the new page rises in one by one (like the sidebar items) */
function reveal(pg,dir){
  if(dir==="back"||dir==="none")return;
  const t=[],skip=e=>e.matches(".rays,.cgav,.cgb");
  [...pg.children].forEach(ch=>{
    if(ch.classList.contains("top")||skip(ch))return;
    if(/\b(px|st|cg)\b/.test(ch.className)&&ch.children.length>1){
      [...ch.children].forEach(c=>{if(skip(c))return;if(c.classList.contains("st")&&c.children.length>1)t.push(...c.children);else t.push(c)});
    }else t.push(ch)});
  const base=dir==="fwd"?90:70;
  t.slice(0,9).forEach((e,i)=>{try{e.animate([{opacity:0,transform:"translate3d(0,18px,0)"},{opacity:1,transform:"none"}],{duration:420,delay:base+i*32,easing:EASE,fill:"backwards"})}catch(_){}});
}
function render(nav){applyTheme();const c=cur(),fn=V[c.name]||V.home;
  if(!nav&&c.name==="exams"&&$("#exlow")){exRefresh();chromeRender();renderLayer();syncBack();return}
  const sc=$("#screen");let old=null,oldTop=0;
  if(nav&&sc.firstElementChild){old=sc.firstElementChild;oldTop=old.scrollTop;sc.removeChild(old)}
  const prevScroll=!nav&&sc.firstElementChild?sc.firstElementChild.scrollTop:0;
  sc.innerHTML=fn(c.params||{});
  const pg=sc.firstElementChild,dir=NAVDIR;
  if(pg&&pg.classList.contains("scr")&&isND(c.name))pg.classList.add("nd");
  if(nav&&dir==="back"&&pg&&c._sy)pg.scrollTop=c._sy;
  if(old)slide(sc,old,oldTop);
  if(nav&&pg&&!reduceMo.matches)reveal(pg,dir);
  NAVDIR="none";
  if(!nav&&pg)pg.scrollTop=prevScroll;
  chromeRender();renderLayer();bindScreen();syncBack()}

let lastKeys="";
function renderLayer(){const L=$("#layer");const old=$("#aiin"),val=old?old.value:"",had=old&&document.activeElement===old;const pl=$("#pkl"),pt=pl?pl.scrollTop:0,pkey=A.lv.join("|")+"|"+A.pk;let h="";if(S.ui.modal)h+=modal(S.ui.modal);if(S.ui.ai)h+=aiView();A.fx={};L.innerHTML=h;const m=$("#msgs");if(m)m.scrollTop=m.scrollHeight;const pl2=$("#pkl");if(pl2&&A._pk===pkey)pl2.scrollTop=pt;A._pk=pkey;const inp=$("#aiin");if(inp){if(val)inp.value=val;if(had)inp.focus();inp.onkeydown=e=>{if(e.key==="Enter")aiSend(inp.value)}}syncBack()}
function bindScreen(){cxInit();exYrs();pageBind();if(typeof plBind==="function")plBind();document.querySelectorAll("[data-cu]").forEach(el=>countUp(el,+el.dataset.cu,900));
  const wl=$("#wel");if(wl){let x0=null;wl.onpointerdown=e=>{if(e.target.closest("button"))return;x0=e.clientX};wl.onpointerup=e=>{if(x0===null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>46){const i=cur().params.i||0;if(dx<0){if(i<4)wGo(i+1)}else wGo(i-1)}}}
  const ph=$("#ph");if(ph)ph.oninput=()=>{const d=ph.value.replace(/\D/g,"").replace(/^0+/,"").slice(0,9),o=[];let i=0;[1,2,2,2,2].forEach(n=>{if(d.length>i){o.push(d.substr(i,n));i+=n}});ph.value=o.join(" ")};
 const vs=$("#vsc");if(vs){vs.onscroll=()=>{const pages=[...vs.querySelectorAll("[data-page]")];let curp=1;pages.forEach(pg=>{if(pg.getBoundingClientRect().top<260)curp=+pg.dataset.page});const p=cur().params;if(p.page!==curp){p.page=curp;const pill=vs.querySelector(".pill");if(pill)pill.textContent=`Page ${curp} / ${p.pages||6}`;pages.forEach(pg=>pg.classList.toggle("cur",+pg.dataset.page===curp));const bm=S.bookmarks.some(b=>b.id===p.id&&b.spot===`Page ${curp}`);const bb=vs.querySelector('[data-a="bm"]');if(bb)bb.style.cssText=bm?"background:var(--a);color:var(--a-fg)":""}}}}
