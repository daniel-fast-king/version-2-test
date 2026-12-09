"use strict";
/* ---------- navigation ---------- */
const cur=()=>S.stack[S.stack.length-1]||{name:"home"};
let NAVDIR="tab";
/* remember where each screen was scrolled so Back / tab-return can restore it */
const TABY={};
const scrY=()=>{const f=document.getElementById("screen");const e=f&&f.firstElementChild;return e?e.scrollTop:0};
/* P4C: package flow. PKS = screens that belong to it. Back from any of them leaves the WHOLE flow and lands on the origin screen
   (the screen under the flow). Ask AI replaces the stack with [home, plans] first, so its origin is Home. */
const PKS=["plans","plan","plansub"];
let LASTGO={k:"",t:0};
function go(name,params){const gk=name+JSON.stringify(params||{}),gn=Date.now();if(LASTGO.k===gk&&gn-LASTGO.t<350&&cur().name===name)return;LASTGO={k:gk,t:gn};cur()._sy=scrY();NAVDIR="fwd";S.stack.push({name,params:params||{}});S.ui.dock=false;render(true)}
/* sidebar / secondary destinations: parent is Home, so Back never retraces unrelated pages */
function navRoot(name,params){if(cur().name===name)return;const sy=cur().name==="home"?scrY():0;NAVDIR="fwd";S.ui.dock=false;S.stack=[{name:"home",params:{},_sy:sy},{name,params:params||{}}];render(true)}
const TABORDER=["exams","board","home","settings","me"];
function tab(name){const prev=cur().name;if(prev!==name)TABY[prev]=scrY();const o=TABORDER.indexOf(cur().name),n=TABORDER.indexOf(name);NAVDIR=(o>=0&&n>=0)?(n>o?"tabR":n<o?"tabL":"none"):(n>=0&&o<0?"back":"fwd");S.stack=[{name,params:{}}];S.ui.dock=false;render(true);if(prev!==name&&TABY[name]){const g=document.getElementById("screen").firstElementChild;if(g)g.scrollTop=TABY[name]}}
let lastBack=0;
function back(){const now=Date.now();if(now-lastBack<260)return;lastBack=now;NAVDIR="back";S.ui.dock=false;if(PKS.includes(cur().name)){while(S.stack.length&&PKS.includes(cur().name))S.stack.pop();if(!S.stack.length)S.stack=[{name:"home",params:{}}]}
 else if(S.stack.length>1)S.stack.pop();else S.stack=[{name:"home",params:{}}];render(true)}
/* system / hardware Back (Android WebView, Capacitor): one history entry is armed only while there is something to go back to */
const ROOTS=["home","welcome","login"];
let bArmed=false,bIgn=0;
const backNeeded=()=>!!(MD.modal||MD.info||MD.player||S.ui.ai||S.ui.modal||S.ui.drawer||S.stack.length>1||!ROOTS.includes(cur().name));
function syncBack(){const n=backNeeded();
  if(n&&!bArmed){try{history.pushState({afg:1},"");bArmed=true}catch(_){}}
  else if(!n&&bArmed){bArmed=false;bIgn++;try{history.back()}catch(_){bIgn--}}}
function hardBack(){
  if(mdBack())return;
  if(S.ui.ai){if(A.lim)H.limclose();else if(A.pk)H.pkclose();else if(A.side)H.aisideclose();else H.aiclose();return}
  if(S.ui.modal){H.closemodal();return}
  if(S.ui.drawer){H.closedrawer();return}
  if(cur().name==="test"&&T.phase==="q"){H.endtest();return}
  if(S.stack.length>1||!ROOTS.includes(cur().name))back()}
addEventListener("popstate",()=>{if(bIgn>0){bIgn--;return}bArmed=false;hardBack();syncBack()});
