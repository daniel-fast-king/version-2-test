"use strict";
/* ---------- P4B · subscription state, entitlements, Telegram purchase link, backend client ----------
   Truth lives on the backend. Nothing here is saved to localStorage and nothing here can switch a subscription on:
   SUB is filled ONLY from GET /subscription. Every premium action is checked again by the backend. */

const SUB_STATUS_LABEL={none:"Not subscribed",pending:"Payment pending",active:"Active",expired:"Expired",cancel_requested:"Cancellation requested",cancelled:"Cancelled",refund_pending:"Refund pending",refunded:"Refunded"};
const SUB_ACCESS=["active","cancel_requested"]; /* statuses that keep access until expiry */
const MD_LANGS_ALL=["Amharic","English"],MD_LENS_ALL=["Default","Short","Long"]; /* what "expanded / all" resolves to */

const SUB={ready:false,loading:false,err:"",status:"none",entitled:false,pkgId:"",pkgName:"",amount:0,period:"",purchasedAt:"",expiresAt:"",aiLimit:0,aiUsed:0,payRef:"",tgRef:"",renewal:"",cancel:""};

/* ---- backend client ---- */
function apiToken(){try{return localStorage.getItem("afg_session_token")||""}catch(e){return""}} /* transport only: the backend verifies it */
async function api(path,o){
 o=o||{};if(!AFG_API)throw Object.assign(new Error("not_connected"),{code:"not_connected"});
 const h={"Content-Type":"application/json"},tk=apiToken();if(tk)h.Authorization="Bearer "+tk;
 let r;try{r=await fetch(AFG_API.replace(/\/$/,"")+path,{method:o.method||"GET",headers:h,body:o.body?JSON.stringify(o.body):undefined,cache:"no-store"})}catch(e){throw Object.assign(new Error("network"),{code:"network"})}
 let j=null;try{j=await r.json()}catch(e){}
 if(!r.ok)throw Object.assign(new Error((j&&j.error)||"http_"+r.status),{code:(j&&j.error)||"http_"+r.status,status:r.status,data:j});
 return j||{}}
const newRid=()=>(window.crypto&&crypto.randomUUID)?crypto.randomUUID():"r"+Date.now().toString(36)+Math.random().toString(36).slice(2,10);

/* ---- subscription state ---- */
function subApply(j){
 const ok=Object.keys(SUB_STATUS_LABEL);
 SUB.status=ok.includes(j.status)?j.status:"none";
 SUB.pkgId=j.package_id||"";SUB.pkgName=j.package_name||"";SUB.amount=+j.amount_paid||0;SUB.period=j.billing_period||"";
 SUB.purchasedAt=j.purchased_at||"";SUB.expiresAt=j.expires_at||"";SUB.payRef=j.payment_reference||"";SUB.tgRef=j.telegram_reference||"";
 SUB.renewal=j.renewal_status||"";SUB.cancel=j.cancellation_status||"";
 SUB.aiUsed=Math.max(0,+j.ai_used||0);
 /* access = backend says entitled AND the package is one we know AND it has not passed its expiry (display guard; backend also enforces) */
 const exp=SUB.expiresAt?Date.parse(SUB.expiresAt):0,live=!exp||exp>Date.now()-6e4;
 SUB.entitled=j.entitled===true&&SUB_ACCESS.includes(SUB.status)&&!!pkById(SUB.pkgId)&&live;
 SUB.aiLimit=SUB.entitled?(pkById(SUB.pkgId).ai):FREE_AI; /* allowance comes from the central package table */
 if(!SUB.entitled&&SUB.status==="active")SUB.status="expired"}
async function subLoad(){
 if(!AFG_API){SUB.ready=true;return}
 if(SUB.loading)return;SUB.loading=true;
 try{subApply(await api("/subscription"));SUB.err=""}catch(e){SUB.err=e.code||"error"}
 SUB.loading=false;SUB.ready=true;if(!mdEntitled()){if(MD.modal){MD.modal=null;MD.busy=false;mdRender();syncBack()}if(MD.player)mdPlayerClose()}
 subRefresh()}
function subRefresh(){const n=cur().name;if(n==="library"||n==="plansub")render();if(S.ui.ai)renderLayer()}
const subEntitled=()=>SUB.entitled;
const subPkg=()=>SUB.entitled?pkById(SUB.pkgId):null;

/* ---- entitlements (single resolver; the backend table in p4b_backend.sql must match) ---- */
function pkEnt(p){if(!p)return{pod:[],vid:[],lang:[],len:[]};const e=p.ent;return{pod:e.pod.slice(),vid:e.vid.slice(),lang:(e.lang.list||MD_LANGS_ALL).slice(),len:(e.len.list||MD_LENS_ALL).slice()}}
function mdAllowed(type,fmt,lang,len){const e=pkEnt(mdPkg());if(!mdEntitled())return false;
 if(type==="audio")return e.pod.includes(fmt)&&e.lang.includes(lang)&&e.len.includes(len);
 if(type==="video")return e.vid.includes(fmt)&&e.lang.includes(lang);return false}

/* ---- AI allowance (display; the backend is what actually allows or refuses a message) ---- */
function aiQuota(){
 if(AFG_API){const lim=SUB.entitled?SUB.aiLimit:FREE_AI;return{server:true,paid:SUB.entitled,limit:lim,used:SUB.aiUsed,left:Math.max(0,lim-SUB.aiUsed)}}
 aiDayCheck();return{server:false,paid:false,limit:FREE_AI,used:S.aiUsed,left:Math.max(0,FREE_AI-S.aiUsed)}}

/* ---- Telegram purchase ---- */
const tgBuyUrl=p=>`https://t.me/${BOT}?start=buy_${p.id}_${pkPay(p)}`; /* start payload: letters, digits, _ and - only */
const tgBuyText=p=>`I want to buy the ${p.name} package (${PK_FMT(pkPay(p))} ${PK_CUR}/month). Package ID: ${p.id}`;

/* ---- banner for non-active states (library + purchase screen) ---- */
function subBanner(){
 const m={pending:["Payment pending","We are waiting for confirmation of your payment. Access starts only after it is verified."],
  refund_pending:["Refund pending","Your refund is being processed. It is not complete until the payment provider confirms it."],
  cancel_requested:["Cancellation requested","Your access continues until "+(SUB.expiresAt?new Date(SUB.expiresAt).toLocaleDateString():"the end of the period")+"."],
  expired:["Subscription expired","Premium creation is off. Your learning progress and existing media are kept."],
  cancelled:["Subscription cancelled","Premium creation is off. Your learning progress is kept."],
  refunded:["Refunded","Your payment was refunded. Premium creation is off."]}[SUB.status];
 if(!m)return"";return `<div class="sbn ${SUB.status}"><span>${I(SUB.status==="pending"||SUB.status==="refund_pending"?"clock":"info",16,2.4)}</span><div><b>${m[0]}</b><p>${m[1]}</p></div></div>`}

Object.assign(H,{
 subcheck:async()=>{if(!AFG_API){toast("The AFG server is not connected yet.","er");return}const b=SUB.status;await subLoad();
  if(SUB.err){toast("Could not reach AFG. Try again.","er");return}
  if(SUB.entitled)toast("Subscription active: "+SUB.pkgName,"ok");else if(SUB.status==="pending")toast("Payment is still pending.","");else toast("No active subscription found yet.","")},
 tgopen:()=>{PKX_OPENED=true}
});
let PKX_OPENED=false;
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&AFG_API)subLoad()});
