"use strict";
/* ---------- P4C · TEMPORARY UI-TESTING UNLOCK (isolated; delete this file + its hooks to remove) ----------
   NOT a subscription, NOT a payment, NOT secure. The code below is visible to anyone who opens the app.
   It only lets the Library show the subscriber interface so the premium UI can be inspected.
   It does NOT touch: SUB, PKG, prices, the AI allowance (aiQuota), payment records or the backend.
   Real entitlement (SUB / subEntitled / subPkg) is unchanged; only media.js and mdAllowed ask mdEntitled()/mdPkg().
   Later: replace viptSubmit() with a server-side referral-code check. */
const VIPT_CODE="102938";
const VIPT_KEY="afg_vip_ui_test";
const VIPT={on:false};
try{VIPT.on=localStorage.getItem(VIPT_KEY)==="1"}catch(e){}
/* virtual package for the UI only: every format, every language, every length. Never added to PKG. */
const VIPT_PKG={id:"vip-ui-test",name:"Testing access",ent:{pod:PK_ALL4.slice(),vid:PK_BOTHV.slice(),lang:{list:MD_LANGS_ALL.slice()},len:{list:MD_LENS_ALL.slice()}},ai:0,test:true};
const mdTestOnly=()=>VIPT.on&&!SUB.entitled;           /* testing unlock is what gives access (no real subscription) */
const mdEntitled=()=>SUB.entitled||VIPT.on;
const mdPkg=()=>SUB.entitled?pkById(SUB.pkgId):VIPT.on?VIPT_PKG:null;
function vipBanner(){return mdTestOnly()?`<div class="sbn vipt"><span>${I("info",16,2.4)}</span><div><b>UI testing access</b><p>This is not a real subscription. You can explore every option, but no audio or video is created.</p></div></div>`:""}
function viptSave(){try{localStorage.setItem(VIPT_KEY,VIPT.on?"1":"0")}catch(e){}}
function viptModal(m){
 return `<div class="scrim" data-a="closemodal"></div><div class="modal"><div><div class="mi">${I("crown",20)}</div><h3>VIP Referral Code</h3>
${VIPT.on?`<p>Testing access is <b>on</b>. The Library shows every audio and video option. It is not a paid subscription and your AI allowance is unchanged.</p><button class="btn btn-bad" data-a="vipoff">Turn off testing access</button>`
:`<p>Enter your code to unlock the premium screens for UI testing. Nothing is bought.</p><input id="vipin" class="vipin" type="text" inputmode="numeric" autocomplete="off" placeholder="Code" maxlength="12" aria-label="VIP referral code"><p class="vipe" role="alert">${m.err?esc(m.err):""}</p><button class="btn btn-a" data-a="vipgo">Unlock for testing</button>`}
<button class="btn btn-ghost" style="margin:6px auto 0;width:auto" data-a="closemodal">${VIPT.on?"Close":"Cancel"}</button></div></div>`}
function viptRefresh(){if(MD.modal){MD.modal=null;MD.busy=false;mdRender()}if(!mdEntitled()&&MD.player)mdPlayerClose();render()}
function viptSubmit(){
 const i=$("#vipin"),v=i?i.value.trim():"";
 if(v!==VIPT_CODE){S.ui.modal={type:"vip",err:"That code is not valid."};renderLayer();setTimeout(()=>{const x=$("#vipin");if(x){x.value=v;x.focus()}},30);return}
 VIPT.on=true;viptSave();S.ui.modal=null;viptRefresh();toast("Testing access on. Not a real subscription.","ok")}
function viptOff(){VIPT.on=false;viptSave();S.ui.modal=null;viptRefresh();toast("Testing access turned off")}
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target&&e.target.id==="vipin"){e.preventDefault();viptSubmit()}});
