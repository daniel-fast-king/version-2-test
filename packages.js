"use strict";
/* ---------- P4A · Subscription packages ----------
   ONE source of truth: PKG (below). The carousel, the eight detail pages and the next-step screen all read it.
   P4B: Buy Package hands this package to the Telegram bot (tgBuyUrl in subscription.js). Nothing here charges or
   activates anything; access comes only from the backend (GET /subscription).
   Adding to P4B: extend PKG entries (ids stay stable), fill PK_REVIEWS, replace the "expanded" language/length
   entries with real lists, and replace H.plsub's next-step screen with the real checkout. */

const PK_FMT=n=>(+n).toLocaleString("en-US");
const PK_CUR="ETB";

/* catalogue of formats. d = one-line description shown on the detail page */
const PK_PODCASTS=[
 {id:"deep",name:"Deep Dive",d:"A detailed, in-depth audio explanation of a topic."},
 {id:"brief",name:"Brief",d:"A shorter audio overview for quick revision."},
 {id:"critique",name:"Critique",d:"Audio that examines a topic by questioning it."},
 {id:"debate",name:"Debate",d:"Audio that discusses a topic from different sides."}];
const PK_VIDEOS=[
 {id:"short",name:"Short",d:"A short video on a topic."},
 {id:"explainer",name:"Explainer",d:"A video that explains a topic step by step."}];

/* language / length entitlements.
   {list:[...]}   = exact list known
   {expanded:true,label} = "expanded options" promised, exact list NOT configured yet (set in P4B)
   {full:true,label}     = "all available options" (exact list set in P4B) */
const PK_EXPANDED_LANG={expanded:true,label:"Expanded language options"};
const PK_EXPANDED_LEN={expanded:true,label:"Expanded audio-length options"};
const PK_ALL4=["deep","brief","critique","debate"],PK_BOTHV=["short","explainer"];

const PKG=[ /* P4C order: Special first, then Bronze to Elite. tier = value rank (used for upgrades), NOT list position */
 {id:"tegaru",tier:8,name:"Special",price:2471,ai:1350,discount:{pct:60,price:989},look:"tegaru",
  ent:{pod:PK_ALL4,vid:PK_BOTHV,lang:{full:true,label:"All available languages"},len:{full:true,label:"All available audio lengths"}},
  short:"Highest-tier access at a 60% discount.",
  full:"Special is the highest tier: all available podcast formats, all available video formats, and the full range of available languages and audio lengths, with 1,350 AI messages. It is offered at a 60% discount on the regular price of 2,471 ETB, which is approximately 989 ETB per month.",
  forWho:"Students who want the highest tier of access, with every format and the largest AI allowance, at a discounted price.",
  features:["Highest-tier access","All podcast and video formats","Full language and audio-length options"],
  limit:"No format restrictions"},
 {id:"bronze",tier:1,name:"Bronze",price:450,ai:1000,discount:null,look:"afg",
  ent:{pod:["deep"],vid:[],lang:{list:["Amharic"]},len:{list:["Default"]}},
  short:"The starting package: Deep Dive podcast in Amharic.",
  full:"Bronze is the entry package. It gives you the Deep Dive podcast in Amharic at the default audio length, plus 1,000 AI messages. It does not include video.",
  forWho:"Students who want to start revising with audio, using one in-depth format, and do not need video.",
  features:["Deep Dive podcast","Amharic audio","Default audio length"],
  limit:"No video · Deep Dive only · Amharic only"},
 {id:"silver",tier:2,name:"Silver",price:835,ai:1050,discount:null,look:"afg",
  ent:{pod:["deep","brief"],vid:["short"],lang:{list:["Amharic"]},len:{list:["Default","Short"]}},
  short:"Adds the Brief podcast, Short audio length and Short video.",
  full:"Silver adds the Brief podcast next to Deep Dive, the Short audio length next to Default, and access to the Short video format. Audio is in Amharic. You get 1,050 AI messages.",
  forWho:"Students who want both a detailed and a quick audio option, plus short videos.",
  features:["Adds the Brief podcast","Adds Short video access","Adds the Short audio length"],
  limit:"No Critique or Debate podcast · Short video only"},
 {id:"gold",tier:3,name:"Gold",price:1021,ai:1100,discount:null,look:"afg",
  ent:{pod:["deep","brief","critique"],vid:PK_BOTHV,lang:PK_EXPANDED_LANG,len:PK_EXPANDED_LEN},
  short:"Adds the Critique podcast and Explainer video.",
  full:"Gold adds the Critique podcast and the Explainer video format, so you get three podcast formats and both video formats. Language and audio-length options are expanded. You get 1,100 AI messages.",
  forWho:"Students who want to hear a topic explained and questioned in different ways, with both video formats.",
  features:["Adds the Critique podcast","Adds Explainer video (both video formats)","Expanded audio options"],
  limit:"No Debate podcast"},
 {id:"platinum",tier:4,name:"Platinum",price:1311,ai:1150,discount:null,look:"afg",
  ent:{pod:PK_ALL4,vid:PK_BOTHV,lang:PK_EXPANDED_LANG,len:PK_EXPANDED_LEN},
  short:"All four podcast formats and both video formats.",
  full:"Platinum includes all four podcast formats (Deep Dive, Brief, Critique and Debate) and both video formats, with expanded language and audio-length options. You get 1,150 AI messages.",
  forWho:"Students who want every podcast and video format available in AFG.",
  features:["Adds the Debate podcast: all 4 formats","Both video formats","Expanded language and length options"],
  limit:"No format restrictions"},
 {id:"diamond",tier:5,name:"Diamond",price:1601,ai:1200,discount:null,look:"afg",
  ent:{pod:PK_ALL4,vid:PK_BOTHV,lang:PK_EXPANDED_LANG,len:PK_EXPANDED_LEN},
  short:"Full format access with a larger AI allowance.",
  full:"Diamond includes full podcast-format and full video-format access with expanded language and audio-length options. Compared with Platinum, the clear difference is a larger AI allowance: 1,200 messages.",
  forWho:"Students who study heavily with AFG and expect to ask the AI many questions.",
  features:["Full podcast and video access","Higher-tier learning and media access","1,200 AI messages (+50 over Platinum)"],
  limit:"No format restrictions"},
 {id:"emerald",tier:6,name:"Emerald",price:1891,ai:1250,discount:null,look:"afg",
  ent:{pod:PK_ALL4,vid:PK_BOTHV,lang:PK_EXPANDED_LANG,len:PK_EXPANDED_LEN},
  short:"Full format access with 1,250 AI messages.",
  full:"Emerald includes full podcast-format and full video-format access with expanded language and audio-length options, and 1,250 AI messages. That is 50 more AI messages than Diamond.",
  forWho:"Students who rely on the AI assistant often alongside the audio and video formats.",
  features:["Full podcast and video access","Higher-tier learning and media access","1,250 AI messages (+50 over Diamond)"],
  limit:"No format restrictions"},
 {id:"elite",tier:7,name:"Elite",price:2181,ai:1300,discount:null,look:"afg",
  ent:{pod:PK_ALL4,vid:PK_BOTHV,lang:PK_EXPANDED_LANG,len:PK_EXPANDED_LEN},
  short:"Full format access with 1,300 AI messages.",
  full:"Elite includes full podcast-format and full video-format access with expanded language and audio-length options, and 1,300 AI messages. That is 50 more AI messages than Emerald.",
  forWho:"Students who want a large AI allowance together with every media format.",
  features:["Full podcast and video access","Higher-tier learning and media access","1,300 AI messages (+50 over Emerald)"],
  limit:"No format restrictions"}];

/* Real student reviews only. Empty on purpose. Shape when real ones exist:
   {name:"…",rating:5,text:"…",pkg:"gold"}  (pkg optional: show on one package only) */
const PK_REVIEWS=[];

const pkById=id=>PKG.find(p=>p.id===id);
const pkPay=p=>p.discount?p.discount.price:p.price;
const pkOpt=o=>o.list?o.list.join(", "):o.label;
const pkPods=p=>PK_PODCASTS.filter(x=>p.ent.pod.includes(x.id));
const pkVids=p=>PK_VIDEOS.filter(x=>p.ent.vid.includes(x.id));
const pkNames=a=>a.length?a.map(x=>x.name).join(", "):"Not included";

/* study value, built from what the package really includes */
function pkValue(p){
 const e=p.ent,v=[];
 v.push(["Revise by listening","Go over a topic by audio when you cannot sit down with your notes. Use the formats included in this package to repeat what you studied."]);
 if(e.pod.includes("deep"))v.push(["Understand difficult subjects","Deep Dive podcasts take a topic in detail, which suits chapters that are hard to follow the first time."]);
 if(e.pod.includes("brief"))v.push(["Quick revision when time is short","Brief podcasts give a shorter pass over a topic, useful in the days before an exam."]);
 if(e.pod.includes("critique"))v.push(["Learn from a different angle","Critique podcasts question a topic, which can help you notice gaps in your own understanding."]);
 if(e.pod.includes("debate"))v.push(["See a topic from different sides","Debate podcasts discuss a topic from different sides. Try explaining the answer yourself before you listen."]);
 if(e.vid.length)v.push(["Learn with video",e.vid.length>1?"Short videos for a fast recap and Explainer videos that go through a topic step by step.":"Short videos give you a fast visual recap of a topic."]);
 if(e.lang.expanded||e.lang.full)v.push(["Choose how you listen","This package has "+(e.lang.full?"the full range of available":"expanded")+" language and audio-length options, so you can listen in the way that suits you. The exact list is being finalised."]);
 v.push(["Ask the AI when you are stuck","Your package includes "+PK_FMT(p.ai)+" AI messages for questions about your studies."]);
 v.push(["Prepare for exams","Use the package together with AFG's past exams and Practice: listen to a topic, then test yourself on it."]);
 return v}

/* FAQ: only what is true. Payment, refunds and cancellation are handled in the Telegram bot and confirmed by the AFG backend. */
function pkFaq(p){
 const tgp=pkById("tegaru"),n=PK_FMT(p.ai);
 return [
  ["How do I pay?","Tap Buy Package. AFG opens its Telegram bot with this package selected and the bot takes you through payment. Your package turns on only after AFG verifies the payment."],
  ["How long until my package is active?","As soon as the payment is verified. Open AFG again, or tap Check my subscription on the purchase screen."],
  ["What happens if I cancel?","Cancellation is requested through the bot. Your status shows Cancellation requested and access continues until the end of the paid period."],
  ["Can I upgrade or downgrade?","You can compare all eight packages here. Changing package is done through the bot, and the new package shows in AFG once it is verified."],
  ["What happens when I use all my AI messages?","This package includes "+n+" AI messages. When they are used up, AFG asks you to upgrade. Messages are counted on the server, so reopening the app or using another phone does not change your balance."],
  ["Can I listen to downloaded podcasts offline?","Finished audio and video can be downloaded where a download is offered on the card."],
  ["What happens when my subscription expires?","Creating new audio and video turns off and you return to the free access rules. Your learning progress, account and existing media are kept."],
  ["Will I lose my learning progress if I cancel?","No. Streak, QuantSpark, bookmarks and practice answers are stored separately from your package."],
  ["Can I request a refund?","Refunds are requested through the bot. A refund shows as Refund pending until the payment provider confirms it, and as Refunded only after that."],
  ["How does the Special discount work?","Special has a regular price of "+PK_FMT(tgp.price)+" "+PK_CUR+" per month and a "+tgp.discount.pct+"% discount, which is approximately "+PK_FMT(tgp.discount.price)+" "+PK_CUR+" per month. It is the only package with a discount. Who is eligible is confirmed by the bot when you buy."]]}

/* ---------- carousel card ---------- */
function pkPrice(p,big){
 if(!p.discount)return `<div class="spkp"><b class="num">${PK_FMT(p.price)}</b><span>${PK_CUR} / month</span></div>`;
 return `<div class="spkp tg"><s class="spks" aria-label="Regular price ${PK_FMT(p.price)} ${PK_CUR}">${PK_FMT(p.price)}</s><b class="num">${PK_FMT(p.discount.price)}</b><span>${PK_CUR} / month</span><i class="spkoff">${p.discount.pct}% OFF</i></div>`}
const pkVip=cls=>`<span class="vipl${cls?" "+cls:""}">${I("crown",12,2.6)}<b>VIP PREMIUM</b></span>`;
function pkCard(p,i,on){
 const tg=p.look==="tegaru",e=p.ent;
 const rows=[["Podcasts","head",pkNames(pkPods(p))],["Video","play",pkNames(pkVids(p))],["Languages","info",pkOpt(e.lang)],["Audio length","clock",pkOpt(e.len)]];
 const pay=pkPay(p);
 return `<article class="spk${tg?" tg":""}${on?" on":""}" role="button" tabindex="0" data-a="plan" data-v="${p.id}" data-i="${i}" aria-label="${esc(p.name)} package, ${PK_FMT(pay)} ${PK_CUR} per month, ${PK_FMT(p.ai)} AI messages. Open full details.">
${tg?pkVip():""}<div class="spkh"><span class="spkn disp">${esc(p.name)}</span><span class="spkt">${i+1} / ${PKG.length}</span></div>
${pkPrice(p)}
<div class="spka"><span class="spkai">${I("spark",14,2.4)}</span><b class="num">${PK_FMT(p.ai)}</b><span>AI messages</span></div>
<dl class="spkl">${rows.map(r=>`<div><dt>${I(r[1],12,2.4)}${r[0]}</dt><dd${r[2]==="Not included"?' class="no"':""}>${esc(r[2])}</dd></div>`).join("")}</dl>
<ul class="spkb">${p.features.map(f=>`<li>${I("check",12,3)}<span>${esc(f)}</span></li>`).join("")}</ul>
<p class="spkr">${I("lock",12,2.4)}<span>${esc(p.limit)}</span></p>
<div class="spkf"><span>Tap for full details</span>${I("chevR",14,2.6)}</div></article>`}

let PK_I=0;
V.plans=()=>{
 const i=Math.max(0,Math.min(PKG.length-1,cur().params.i||0));PK_I=i;
 return `<div class="scr">${topBar("PACKAGES")}<div class="px st spkw"><div class="spkhd"><h1 class="disp">Choose your package</h1><p class="mut">Swipe to compare all ${PKG.length} packages. Tap a card to see everything it includes.</p></div></div>
<div class="spkc" id="spkc" role="group" aria-label="Subscription packages, swipe sideways" tabindex="-1">${PKG.map((p,k)=>pkCard(p,k,k===i)).join("")}</div>
<div class="px spkw"><div class="spkn2"><button class="spkar" data-a="plstep" data-v="-1" aria-label="Previous package">${I("chevL",16,2.6)}</button><div class="spkd" role="tablist" aria-label="Package position">${PKG.map((p,k)=>`<button class="${k===i?"on":""}" data-a="plgo" data-v="${k}" aria-label="${esc(p.name)}"${k===i?' aria-current="true"':""}></button>`).join("")}</div><button class="spkar" data-a="plstep" data-v="1" aria-label="Next package">${I("chevR",16,2.6)}</button></div>
<p class="spknote mut">${I("info",13,2.4)}<span>Prices are per month in ${PK_CUR}. Tap a package, then Buy Package to pay through the AFG Telegram bot.</span></p></div></div>`};

/* ---------- detail / sales page ---------- */
function pkIncRow(ok,name,desc){return `<div class="spdi${ok?"":" no"}"><span class="spdc">${I(ok?"check":"dash",13,3)}</span><div class="f1"><b>${esc(name)}</b>${desc?`<p class="mut">${esc(desc)}</p>`:""}</div><small>${ok?"Included":"Not included"}</small></div>`}
V.plan=prm=>{
 const p=pkById(prm.id);if(!p)return V.plans();
 const tg=p.look==="tegaru",e=p.ent,pay=pkPay(p),revs=PK_REVIEWS.filter(r=>!r.pkg||r.pkg===p.id);
 return `<div class="scr">${topBar(p.name.toUpperCase())}<div class="px st spdw">
<button class="spdback" data-a="plback">${I("chevL",14,2.6)}<span>All packages</span></button>
${tg?`<div class="vipbar">${pkVip("in")}</div>`:""}<section class="card spdh${tg?" tg":""}"><div class="spdt"><span class="spdcr">${I("crown",14,2.4)}</span><span>Package ${PKG.indexOf(p)+1} of ${PKG.length}</span>${tg?'<i class="spkoff">Special</i>':""}</div>
<h1 class="disp spdn">${esc(p.name)}</h1><p class="spdsh">${esc(p.short)}</p>
${pkPrice(p)}${tg?`<p class="spdsv">You save ${PK_FMT(p.price-p.discount.price)} ${PK_CUR} each month compared with the regular price.</p>`:""}
<div class="spka"><span class="spkai">${I("spark",14,2.4)}</span><b class="num">${PK_FMT(p.ai)}</b><span>AI messages</span></div></section>
<button class="btn spdcta" data-a="plsub" data-v="${p.id}" style="background:var(--a);color:var(--a-fg);box-shadow:var(--glow-a)">Buy Package · ${esc(p.name)} · ${PK_FMT(pay)} ${PK_CUR}</button>
<p class="spdnx mut">${I("info",13,2.4)}<span>Next: the AFG Telegram bot opens with this package selected. Your package turns on only after the payment is verified.</span></p>
<section class="spds"><h2 class="disp">About this package</h2><p>${esc(p.full)}</p></section>
<section class="spds"><h2 class="disp">Who it is for</h2><p>${esc(p.forWho)}</p></section>
<section class="spds"><h2 class="disp">What is included</h2><div class="card spdl">
<div class="spdi"><span class="spdc spai">${I("spark",13,2.6)}</span><div class="f1"><b>AI messages</b><p class="mut">${PK_FMT(p.ai)} messages included</p></div></div>
<p class="spdg">Podcast formats</p>${PK_PODCASTS.map(x=>pkIncRow(e.pod.includes(x.id),x.name,x.d)).join("")}
<p class="spdg">Video formats</p>${PK_VIDEOS.map(x=>pkIncRow(e.vid.includes(x.id),x.name,x.d)).join("")}
<p class="spdg">Audio languages</p><div class="spdi"><span class="spdc">${I("check",13,3)}</span><div class="f1"><b>${esc(pkOpt(e.lang))}</b>${e.lang.list?"":'<p class="mut">The exact list is being finalised.</p>'}</div></div>
<p class="spdg">Audio lengths</p><div class="spdi"><span class="spdc">${I("check",13,3)}</span><div class="f1"><b>${esc(pkOpt(e.len))}</b>${e.len.list?"":'<p class="mut">The exact list is being finalised.</p>'}</div></div></div></section>
<section class="spds"><h2 class="disp">How it helps you study</h2><div class="spdv">${pkValue(p).map(x=>`<div class="card"><b>${esc(x[0])}</b><p class="mut">${esc(x[1])}</p></div>`).join("")}</div></section>
<section class="spds"><h2 class="disp">Student reviews</h2>${revs.length?revs.map(r=>`<div class="card spdr"><b>${esc(r.name)}</b>${r.rating?`<small class="mut">${"★".repeat(+r.rating)}${"☆".repeat(5-r.rating)}</small>`:""}<p>${esc(r.text)}</p></div>`).join(""):`<div class="card spde"><span>${I("bookmark",22)}</span><b>No reviews yet</b><p class="mut">Real student reviews will appear here once subscribers share them.</p></div>`}</section>
<section class="spds"><h2 class="disp">Questions</h2><div id="spkfaq">${pkFaq(p).map(f=>`<div class="fq"><button data-a="faq" aria-expanded="false"><span>${esc(f[0])}</span><span class="pl">${I("plus",15,2.6)}</span></button><div class="fqb"><div><p>${esc(f[1])}</p></div></div></div>`).join("")}</div></section>
<button class="btn spdcta" data-a="plsub" data-v="${p.id}" style="background:var(--a);color:var(--a-fg);box-shadow:var(--glow-a)">Buy Package · ${esc(p.name)} · ${PK_FMT(pay)} ${PK_CUR}</button>
<button class="spdback b2" data-a="plback">${I("chevL",14,2.6)}<span>Back to all packages</span></button></div></div>`};

/* ---------- purchase screen: hands the selected package to the Telegram bot. Never activates anything itself. ---------- */
let PKSEL=null; /* in memory only: {id,name,monthlyPrice,payablePrice,discountPct,aiMessages} */
V.plansub=prm=>{
 const p=pkById(prm.id);if(!p)return V.plans();
 const pay=pkPay(p),own=SUB.entitled&&SUB.pkgId===p.id;
 return `<div class="scr">${topBar("BUY PACKAGE")}<div class="px st spdw">
${p.look==="tegaru"?`<div class="vipbar">${pkVip("in")}</div>`:""}<section class="card spdh${p.look==="tegaru"?" tg":""}"><div class="spdt"><span class="spdcr">${I("crown",14,2.4)}</span><span>Your selection</span></div><h1 class="disp spdn">${esc(p.name)}</h1>${pkPrice(p)}<div class="spka"><span class="spkai">${I("spark",14,2.4)}</span><b class="num">${PK_FMT(p.ai)}</b><span>AI messages</span></div></section>
${subBanner()}
${own?`<section class="card spdx"><span class="spdxi">${I("check",20,3)}</span><h2 class="disp">You already have ${esc(p.name)}</h2><p class="mut">Your subscription is active${SUB.expiresAt?" until "+new Date(SUB.expiresAt).toLocaleDateString():""}.</p></section>`:
`<section class="card spdx"><h2 class="disp">How buying works</h2><ol class="spstp"><li><b>1</b><span>Open the AFG bot in Telegram. This package is sent with you.</span></li><li><b>2</b><span>Pay in the bot.</span></li><li><b>3</b><span>Come back here. Access turns on once AFG verifies your payment.</span></li></ol>
<p class="mut" style="font-size:.74rem;margin-top:8px">Opening Telegram does not buy anything and changes nothing here.</p></section>
<a class="btn" data-a="tgopen" href="${tgBuyUrl(p)}" target="_blank" rel="noreferrer" style="background:var(--a);color:var(--a-fg);box-shadow:var(--glow-a)">${I("send",16)}<b>Open Telegram · Buy ${esc(p.name)}</b></a>
<button class="btn btn-o" data-a="subcheck">${I("refresh",15)}<b>I have paid · Check my subscription</b></button>
${TG_BUY_READY?"":`<p class="mut" style="font-size:.72rem;display:flex;gap:6px">${I("info",13,2.4)}<span>If the bot does not show this package, send it this message: “${esc(tgBuyText(p))}”</span></p>`}`}
<button class="spdback b2" data-a="plpop">${I("chevL",14,2.6)}<span>Back to ${esc(p.name)} details</span></button></div></div>`};

/* ---------- behaviour ---------- */
const pkCar=()=>document.getElementById("spkc");
const pkStep=c=>{const k=c.querySelectorAll(".spk");return k.length>1?k[1].offsetLeft-k[0].offsetLeft:c.clientWidth};
function pkTo(i,smooth){const c=pkCar();if(!c)return;i=Math.max(0,Math.min(PKG.length-1,i));c.scrollTo({left:i*pkStep(c),behavior:smooth&&!reduceMo.matches?"smooth":"auto"})}
function pkMark(i){PK_I=i;cur().params.i=i;document.querySelectorAll("#spkc .spk").forEach((el,k)=>el.classList.toggle("on",k===i));document.querySelectorAll(".spkd button").forEach((b,k)=>{b.classList.toggle("on",k===i);k===i?b.setAttribute("aria-current","true"):b.removeAttribute("aria-current")});const a=document.querySelectorAll(".spkar");if(a[0])a[0].disabled=i===0;if(a[1])a[1].disabled=i===PKG.length-1}
let PKX=0,PKY=0,PKMOVED=false;
function plBind(){
 const c=pkCar();if(!c)return;
 const i=PK_I;c.style.scrollBehavior="auto";c.scrollLeft=i*pkStep(c);pkMark(i);
 let raf=0;
 c.addEventListener("scroll",()=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const s=pkStep(c);if(!s)return;const k=Math.max(0,Math.min(PKG.length-1,Math.round(c.scrollLeft/s)));if(k!==PK_I)pkMark(k)})},{passive:true});
 c.addEventListener("keydown",e=>{
  if(e.key==="ArrowRight"){e.preventDefault();pkTo(PK_I+1,true)}
  else if(e.key==="ArrowLeft"){e.preventDefault();pkTo(PK_I-1,true)}
  else if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("spk")){e.preventDefault();H.plan(e.target.dataset.v)}});
 /* mouse: drag to scroll (touch and trackpad already scroll natively) */
 c.addEventListener("pointerdown",e=>{
  PKX=e.clientX;PKY=e.clientY;PKMOVED=false;
  if(e.pointerType!=="mouse"||e.button!==0)return;
  const x0=e.clientX,sl=c.scrollLeft,s0=Math.round(sl/pkStep(c));let on=false;
  const mv=m=>{const dx=m.clientX-x0;if(!on&&Math.abs(dx)>6){on=true;PKMOVED=true;c.classList.add("drag")}if(on)c.scrollLeft=sl-dx};
  const up=u=>{removeEventListener("pointermove",mv);removeEventListener("pointerup",up);removeEventListener("pointercancel",up);
   if(!on)return;const dx=u.clientX-x0;c.classList.remove("drag");
   const t=dx<-40?s0+1:dx>40?s0-1:Math.round(c.scrollLeft/pkStep(c));pkTo(t,true);setTimeout(()=>{PKMOVED=false},60)};
  addEventListener("pointermove",mv);addEventListener("pointerup",up);addEventListener("pointercancel",up)});
}
/* a swipe or drag never opens a package */
document.addEventListener("click",e=>{
 const card=e.target.closest&&e.target.closest("#spkc .spk");if(!card)return;
 if(PKMOVED||(e.detail>0&&(Math.abs(e.clientX-PKX)>10||Math.abs(e.clientY-PKY)>10))){e.stopImmediatePropagation();e.preventDefault();PKMOVED=false}},true);

Object.assign(H,{
 plan:v=>{if(pkById(v))go("plan",{id:v})},
 plgo:v=>pkTo(+v,true),
 plstep:v=>pkTo(PK_I+(+v),true),
 plback:()=>{ /* in-page "All packages": one step up to the carousel, never out of the package flow */
  if(cur().name==="plansub"){S.stack.pop();if(cur().name==="plan")S.stack.pop()}else if(cur().name==="plan")S.stack.pop();
  if(cur().name!=="plans")S.stack.push({name:"plans",params:{}});NAVDIR="back";render(true)},
 plpop:()=>{if(S.stack.length>1){S.stack.pop();NAVDIR="back";render(true)}}, /* purchase screen -> its package page */
 plsub:v=>{const p=pkById(v);if(!p)return;PKSEL={id:p.id,name:p.name,monthlyPrice:p.price,payablePrice:pkPay(p),discountPct:p.discount?p.discount.pct:0,aiMessages:p.ai};go("plansub",{id:p.id})}
});

/* P4C · Ask AI entry. Origin = Home: the Ask AI overlay is fully closed and reset, and the stack becomes [home, plans(, plan)],
   so Back from the carousel or a package page lands on Home and Ask AI reopens clean. */
function pkFromAI(id){
 A.lim=false;A.pk=false;A.side=false;A.fx={};S.ui.ai=false;S.ui.modal=null;
 const sy=cur().name==="home"?scrY():0,k=id?PKG.findIndex(p=>p.id===id):0;if(id&&k<0)return;
 NAVDIR="fwd";S.ui.dock=false;
 S.stack=[{name:"home",params:{},_sy:sy},{name:"plans",params:{i:Math.max(0,k)}}];
 if(id)S.stack.push({name:"plan",params:{id}});
 render(true)}
