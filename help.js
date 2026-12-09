"use strict";
const FAQ=()=>{const d=dlStats(),left=aiLeft();return[
{q:"How do I study past exams offline?",k:"download offline exam save paper internet",a:`Open <b>Past exams</b>, swipe to a subject, pick a year and tap the download icon. Saved papers open without internet. You have <b>${d.n}</b> file${d.n===1?"":"s"} saved (${d.mb.toFixed(1)} MB).`},
{q:"Why can't I open a file?",k:"open file download clock waiting network",a:`Slides, materials and podcasts must be downloaded once before they open. If the icon shows a clock, the download is waiting for network and resumes by itself. <b>Short notes</b> are always offline.`},
{q:"How do I earn sparks?",k:"sparks coins points earn rewards test",a:`Finish practice tests (8 per correct answer plus a 10 bonus), keep your daily streak, and claim <b>Rewards</b> (email +30, Telegram +20, Instagram +10). You have <b>${S.coins}</b> sparks and rank <b>#${PROFILE.rank}</b>.`},
{q:"How does my streak work?",k:"streak flame day fire",a:`Study at least once a day to keep the flame alive. You are on a <b>${PROFILE.streak}-day</b> streak and your best is <b>${PROFILE.bestStreak}</b>. Open the flame at the top of any page to see your week.`},
{q:"How many Ask AI messages do I get?",k:"ask ai messages limit chat free subscribe",a:`<b>15 free messages</b> a day. Today you used <b>${S.aiUsed}</b> and have <b>${left}</b> left. Tap the paperclip to attach chapters so answers come from your notes. Ask AI is off during timed tests. Need more? Subscribe from the limit popup.`},
{q:"I forgot my password",k:"forgot password reset telegram bot login",a:`On the login screen tap <b>Forgot password</b>. It opens our Telegram bot (@${BOT}); share your phone number there and set a new password.`},
{q:"It says another device is active",k:"device another phone one account login reset",a:`One account works on one phone at a time. Open the bot in Telegram and use the device reset link, then log in again here.`},
{q:"How do I free up space?",k:"space storage delete cache clear remove",a:`Open <b>Downloads</b> from the menu and tap the bin on any file, or go to <b>Settings</b> and tap <b>Clear offline cache</b>. You are using <b>${d.mb.toFixed(1)} MB</b> now.`},
{q:"How do timed tests work?",k:"timed test timer practice mode minutes",a:`Pick 5, 10 or 15 minutes. The time is locked, Ask AI is off, and you see your score and sparks at the end. <b>Practice</b> mode shows right and wrong answers instantly.`},
{q:"Change language, text size or theme",k:"language amharic text size theme dark light settings",a:`Open <b>Settings</b> (gear in the bottom bar). You can switch light, dark or auto, English or አማርኛ, your daily goal (now <b>${S.goal} min</b>) and the text size.`},
{q:"When do COC papers arrive?",k:"coc papers soon coming",a:`COC papers are coming soon. New papers always show up under <b>Announcements</b> first.`}]};
V.help=p=>{const d=dlStats(),left=aiLeft(),on=navigator.onLine,first=PROFILE.nickname.split(" ")[0],fb=p.fb=p.fb||{r:0,c:"",nd:false};
 const row=(ic,l,v)=>`<div class="abr"><span class="abri">${I(ic,15)}</span><span class="abrl">${l}</span><b class="abrv">${v}</b></div>`;
 const link=(ic,l,v,h)=>`<a class="lnk" href="${h}" target="_blank" rel="noreferrer"><span class="ii">${I(ic,16)}</span><div class="f1"><small class="mut" style="font-size:.72rem">${l}</small><b class="trunc" style="display:block">${v}</b></div><span class="mut">${I("chevR",15)}</span></a>`;
 return `<div class="scr">${topBar("HELP")}<div class="px hpw">
<div class="hph"><h1 class="disp"><span style="font-weight:500">Hi ${esc(first)},</span><br>how can we help?</h1>
<label class="hps" id="hps">${I("zin",18)}<input id="hq" placeholder="Search: download, streak, password…" autocomplete="off"><button type="button" data-a="hclr" aria-label="Clear">${I("x",14,3)}</button></label>
<div class="hpc">${["Download","Streak","Sparks","Password","Space"].map(x=>`<button data-a="hchip" data-v="${x.toLowerCase()}">${x}</button>`).join("")}</div></div>
<div class="hpq"><button class="hpa aix" data-a="ai"><span class="tic">${I("spark",16)}</span><div><b>Ask AI</b><small>${left} messages left</small></div></button>
<button class="hpa acc" data-a="fbgo"><span class="tic">${I("send",16)}</span><div><b>Report a problem</b><small>Takes a minute</small></div></button>
<button class="hpa ink" data-a="replay"><span class="tic">${I("play",14)}</span><div><b>Replay tour</b><small>The welcome slides</small></div></button>
<a class="hpa" href="https://t.me/LONDQOW" target="_blank" rel="noreferrer"><span class="tic">${I("mail",16)}</span><div><b>Chat with us</b><small>Telegram</small></div></a></div>
<p class="abs">Your app right now</p>
<div class="abc">${row("link","Connection",`<span class="ds${on?"":" bad"}"></span>${on?"Online":"Offline"}`)}${row("user","Account",S.authed?"Signed in":"Guest")}${row("down","Offline files",`${d.n} · ${d.mb.toFixed(1)} MB`)}${row("spark","Ask AI today",`${left} of 15 left`)}${row("info","App version","v"+APPV)}</div>
<button class="btn btn-o" style="height:46px;font-size:.84rem" data-a="copydiag">${I("clip",15)}Copy app info for support</button>
<p class="abs">Common questions</p>
<div id="faqs">${FAQ().map(f=>`<div class="fq" data-s="${esc((f.q+" "+f.k).toLowerCase())}"><button data-a="faq" aria-expanded="false"><span>${f.q}</span><span class="pl">${I("plus",15,2.6)}</span></button><div class="fqb"><div><p>${f.a}</p></div></div></div>`).join("")}</div>
<div class="hpe" id="hpempty" hidden><span>No answer for “<b data-q></b>”</span><button class="btn btn-a" style="height:44px;width:auto;padding:0 20px;font-size:.84rem" data-a="ai">${I("spark",15)}Ask AI instead</button></div>
<p class="abs">Send feedback</p>
<section class="fbk" id="fbk"><h3>How is AFG for you?</h3><p class="sub">Your words go straight to the team.</p>
<div class="fbe">${["😡","😕","😐","🙂","😍"].map((e,i)=>`<button class="${fb.r===i+1?"on":""}" data-a="fbr" data-v="${i+1}" aria-label="${i+1} of 5">${e}</button>`).join("")}</div>
<div class="fbt">${["Bug","Idea","Missing exam","Other"].map(x=>`<button class="${fb.c===x?"on":""}" data-a="fbc" data-v="${x}">${x}</button>`).join("")}</div>
<textarea id="fbtx" maxlength="500" placeholder="Tell us what happened or what you would love to see…"></textarea>
<button class="fbd" data-a="fbd"><span>Attach app info (helps us fix it faster)</span><span class="sw ${fb.nd?"":"on"}"></span></button>
<div class="fbs"><button class="btn btn-p" data-a="fbsend">${I("send",15)}Send on Telegram</button><button class="btn btn-o" data-a="fbmail">${I("mail",15)}Email</button></div></section>
<p class="abs">Contact</p>
<div class="card hct">${link("mail","email","danielgebrehiwet2005@gmail.com","mailto:danielgebrehiwet2005@gmail.com")}${link("phone","phone","+251 902 652 464","tel:+251902652464")}${link("cam","instagram","e9hemera.io","https://instagram.com/e9hemera.io")}${link("cam","instagram","daniel_g.br","https://instagram.com/daniel_g.br")}${link("send","telegram","@LONDQOW","https://t.me/LONDQOW")}</div>
<div class="abft"><b>King Quant community</b><small>e9hemera.io production · AFG v${APPV}</small></div>
</div></div>`};
V.info=p=>V.help(p);
function hFilter(){const i=$("#hq");if(!i)return;const v=i.value.toLowerCase().trim(),terms=v.split(/\s+/).filter(Boolean);let n=0;document.querySelectorAll(".fq").forEach(f=>{const ok=terms.every(t=>f.dataset.s.includes(t));f.classList.toggle("hide",!ok);if(ok)n++});const e=$("#hpempty");if(e){e.hidden=n>0;const s=e.querySelector("[data-q]");if(s)s.textContent=i.value.trim()}const w=$("#hps");if(w)w.classList.toggle("has",!!v)}
function pageBind(){const hq=$("#hq");if(hq)hq.oninput=hFilter;
 const st=$("#abstore");if(st){if(navigator.storage&&navigator.storage.estimate)navigator.storage.estimate().then(e=>{if(!st.isConnected)return;const u=(e.usage||0)/1048576,q=(e.quota||0)/1048576;st.textContent=q?`${u<10?u.toFixed(1):Math.round(u)} MB / ${q>=1024?(q/1024).toFixed(1)+" GB":Math.round(q)+" MB"}`:`${u.toFixed(1)} MB`}).catch(()=>{st.textContent="n/a"});else st.textContent="n/a"}}
function fbText(){const p=cur().params,fb=p.fb||{},tx=(($("#fbtx")||{}).value||"").trim();if(!tx&&!fb.r){toast("Pick a rating or write a few words first","er");return null}
 return `AFG feedback\nRating: ${fb.r?fb.r+"/5":"-"}${fb.c?" · "+fb.c:""}\n\n${tx||"(no message)"}${fb.nd?"":"\n\n---\n"+diagText()}`}

