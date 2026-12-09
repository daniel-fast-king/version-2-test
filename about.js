"use strict";
/* ---------- live data helpers (About + Help) ---------- */
const APPV="2.0";
function dlStats(){let n=0,mb=0;Object.keys(S.downloads).forEach(k=>{if(S.downloads[k]!=="saved")return;n++;const it=LIB.find(i=>i.id===k);mb+=it?it.sizeMb:1.8});return{n,mb}}
function aiLeft(){aiDayCheck();return Math.max(0,15-S.aiUsed)}
function isApp(){try{return matchMedia("(display-mode: standalone)").matches||!!window.Capacitor}catch(e){return false}}
function diagText(){const d=dlStats();return [`AFG v${APPV} · ${PROFILE.nickname} (#${PROFILE.rank})`,`Online: ${navigator.onLine?"yes":"no"} · Offline files: ${d.n} (${d.mb.toFixed(1)} MB)`,`Sparks: ${S.coins} · Streak: ${PROFILE.streak}d · AI left today: ${aiLeft()}/15`,`Screen: ${innerWidth}x${innerHeight} @${devicePixelRatio||1}x · ${navigator.language} · ${isApp()?"installed app":"browser"}`,`Theme: ${S.theme} · Text: ${S.size} · Lang: ${S.lang}`].join("\n")}
function copyText(s){return new Promise(res=>{const fb=()=>{try{const a=document.createElement("textarea");a.value=s;a.style.cssText="position:fixed;opacity:0";document.body.appendChild(a);a.select();const ok=document.execCommand("copy");a.remove();res(ok)}catch(e){res(false)}};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(s).then(()=>res(true),fb);else fb()})}
const GOAL_LV=500;
V.about=()=>{const d=dlStats(),left=aiLeft(),on=navigator.onLine,tp=SUBJECTS.reduce((a,s)=>a+s.papers,0),
 chap=Object.keys(SYL).reduce((a,k)=>a+SYL[k].length,0),claimed=Object.keys(S.claimed).length,
 kinds={notes:0,slides:0,short:0,pod:0};LIB.forEach(i=>{if(kinds[i.kind]!==undefined)kinds[i.kind]++});
 const pct=Math.min(100,Math.round(S.coins/GOAL_LV*100)),last=S.history[0];
 const row=(ic,l,v)=>`<div class="abr"><span class="abri">${I(ic,15)}</span><span class="abrl">${l}</span><b class="abrv">${v}</b></div>`;
 return `<div class="scr">${topBar("ABOUT")}<div class="px abw">
<section class="abh"><div class="abo o1"></div><div class="abo o2"></div><div class="ablogo"><span>AFG</span></div><h1 class="disp">Arbaminch<br>Freshman Guide</h1><p class="abtag">Past exams, notes, slides and practice tests, in one pocket-ready place.</p>
<div class="row gap2" style="justify-content:center;margin-top:14px"><span class="pill abv">v${APPV}</span><span class="pill abv2"><span class="ds${on?"":" bad"}" style="margin-right:5px"></span>${on?"Online":"Offline"}</span></div>
<div class="abst"><div><b class="num" data-cu="${SUBJECTS.length}">${SUBJECTS.length}</b><small>subjects</small></div><i></i><div><b class="num" data-cu="${tp}">${tp}</b><small>past papers</small></div><i></i><div><b class="num" data-cu="7">7</b><small>years</small></div></div></section>
<section class="aby" data-a="go" data-v="spark" role="button" tabindex="0" aria-label="Open QuantSpark and Rewards"><div class="abyt"><div class="av" style="width:62px;height:62px;font-size:1.8rem;background:rgba(0,0,0,.14);box-shadow:none">${PROFILE.avatar}</div><div class="f1"><small>Signed in as</small><h2 class="disp">${esc(PROFILE.nickname)}</h2><small>${PROFILE.level} · ${PROFILE.campus}</small></div><span class="abrk">#${PROFILE.rank}</span></div><div class="qbar"><i style="width:${pct}%"></i></div><p>${S.coins} / ${GOAL_LV} sparks to Scholar</p></section>
<p class="abs">Your numbers, live</p>
<div class="abg">
<div class="abt acc"><span class="tic">${I("link",15,2.4)}</span><div><b class="num" data-cu="${S.coins}">${S.coins}</b><small>sparks${last?` · last +${last.amount}`:""}</small></div></div>
<div class="abt hot"><span class="tic">${I("flame",15,2.4)}</span><div><b class="num" data-cu="${PROFILE.streak}">${PROFILE.streak}</b><small>day streak · best ${PROFILE.bestStreak}</small></div></div>
<div class="abt ink"><span class="tic">${I("trophy",15,2.4)}</span><div><b class="num">#${PROFILE.rank}</b><small>campus rank</small></div></div>
<div class="abt"><span class="tic">${I("clock",15,2.4)}</span><div><b class="num" data-cu="${PROFILE.hours}">${PROFILE.hours}</b><small>study hours</small></div></div>
<div class="abt w2"><div class="abm"><span class="row gap2"><span class="tic">${I("down",15,2.4)}</span><b>Offline storage</b></span><b class="mut" style="font-family:var(--mono);font-size:.82rem">${d.n} file${d.n===1?"":"s"} · ${d.mb.toFixed(1)} MB</b></div><div class="abbar"><i style="width:${Math.min(100,d.mb/40*100)}%"></i></div></div>
<div class="abt w2"><div class="abm"><span class="row gap2"><span class="tic">${I("spark",15,2.4)}</span><b>Ask AI today</b></span><b class="mut" style="font-family:var(--mono);font-size:.82rem">${left} of 15 left</b></div><div class="abdots">${Array.from({length:15},(_,i)=>`<i class="${i<S.aiUsed?"u":""}"></i>`).join("")}</div></div>
</div>
<p class="abs">Inside the app</p>
<div class="abch"><div><b data-cu="${tp}">${tp}</b><small>past papers</small></div><div><b>${kinds.notes}</b><small>study materials</small></div><div><b>${kinds.slides}</b><small>slide decks</small></div><div><b>${kinds.short}</b><small>short notes</small></div><div><b>${kinds.pod}</b><small>podcasts</small></div><div><b>${QS.length}</b><small>test questions</small></div><div><b>${chap}</b><small>chapters</small></div></div>
<p class="abs">Account and device</p>
<div class="abc">${row("cal","Member since",PROFILE.joined)}${row("target","Daily goal",S.goal+" min")}${row("link","Connection",`<span class="ds${on?"":" bad"}"></span>${on?"Online":"Offline"}`)}${row("phone","Running as",isApp()?"Installed app":"Browser")}${row("monitor","Screen",`${innerWidth} × ${innerHeight} @${devicePixelRatio||1}x`)}${row("sun","Look",`${S.theme} · text ${S.size.toUpperCase()}`)}${row("help","Language",S.lang==="am"?"አማርኛ":"English")}${row("gift","Rewards claimed",`${claimed} of 3`)}${row("bookmark","Bookmarks",S.bookmarks.length)}${row("down","Browser storage",`<span id="abstore">…</span>`)}</div>
<button class="btn btn-o" data-a="copydiag">${I("clip",16)}Copy my app info</button>
<section class="abcm"><h3>Built by students, for students</h3><p>Join the freshman community for new papers, notes and updates.</p><div class="row"><a href="https://t.me/amu_freshman_guide" target="_blank" rel="noreferrer">${I("send",15)}Channel</a><a href="https://instagram.com/e9hemera.io" target="_blank" rel="noreferrer">${I("cam",15)}Instagram</a></div></section>
<div class="abft"><b>King Quant community</b><small>e9hemera.io production · AFG v${APPV}</small></div>
<button class="btn btn-p" data-a="nav" data-v="share">${I("share",16)}Share the app</button>
</div></div>`};
