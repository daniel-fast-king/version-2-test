"use strict";
/* ---------- P4B · Study Library: Podcast & Video ----------
   Non-subscribers: locked preview that leads to the packages.  Subscribers: Audio / Video workspace + "Add New" popup.
   Requests, statuses and files come ONLY from the backend (api()). Nothing here fabricates media or marks anything Ready.
   The topic picker is the Ask AI picker: same data (SUBJECTS / chapters), same row markup, same select logic (pkRowsHtml, pkChapSet, pkSecSet in ai.js). */

const MD={tab:"audio",items:[],loaded:false,loading:false,err:"",modal:null,player:null,busy:false,rid:"",busyIds:{},sig:"",info:null,bodySig:""};
const MD_POD_D={deep:"A lively two-host discussion that unpacks and connects ideas and sources.",brief:"A short overview of the most important concepts.",critique:"An expert-style review with constructive feedback.",debate:"Two hosts explore different perspectives."};
const MD_VID_D={short:["9:16","Vertical video for short learning content."],explainer:["16:9","Horizontal video for longer, more detailed explanations."]};
const MD_PLAY='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',MD_PAUSE='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',MD_SEARCH='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',MD_FS='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
const mdFmtName=(type,id)=>{const f=(type==="audio"?PK_PODCASTS:PK_VIDEOS).find(x=>x.id===id);return f?f.name:(id||"")};
const mdUrl=u=>/^(https:\/\/|\/)/.test(u||"")?u:"";
const mdDur=s=>{s=Math.round(+s||0);return s?Math.floor(s/60)+":"+String(s%60).padStart(2,"0"):""};
const mdTime=x=>{x=Math.max(0,Math.floor(x||0));return Math.floor(x/60)+":"+String(x%60).padStart(2,"0")};

/* ---------- data ---------- */
async function mdLoad(){
 if(!AFG_API){MD.loaded=true;return}
 if(MD.loading)return;MD.loading=true;
 try{const j=await api("/media/requests"),it=Array.isArray(j.items)?j.items:[],sig=JSON.stringify(it),ch=sig!==MD.sig||MD.err;MD.sig=sig;MD.items=it;MD.err="";MD.loaded=true;MD.loading=false;if(ch){mdScreen();if(MD.info)mdRender()}}
 catch(e){MD.err=e.code||"error";MD.loading=false;MD.loaded=true;mdScreen()}}
function mdScreen(){if(cur().name==="library"&&cur().params.k==="pod"&&!MD.modal&&!MD.player){if(document.getElementById("mdswap"))mdPatch(false);else render()}}
function mdEnter(){if(!SUB.ready&&!SUB.loading)subLoad();if(mdEntitled()&&!MD.loaded&&!MD.loading&&!mdTestOnly())mdLoad()}
setInterval(()=>{if(AFG_API&&mdEntitled()&&!document.hidden&&cur().name==="library"&&cur().params.k==="pod"&&MD.items.some(i=>i.status==="pending"||i.status==="processing"))mdLoad()},15000);

/* ---------- Library view ---------- */
function mdView(){
 setTimeout(mdEnter,0);
 if(AFG_API&&!SUB.ready)return `<div class="mdld">${I("refresh",16)}<span>Checking your subscription…</span></div>`;
 return subBanner()+vipBanner()+(mdEntitled()?mdWork():mdPreview())}

/* non-subscriber: attractive locked preview. Every tap goes to the packages. */
function mdPreview(){
 const bars=[.4,.7,.5,.9,.6,.8,.35,.65,.95,.5,.75,.4].map(h=>`<i style="--h:${h}"></i>`).join("");
 return `<section class="mdp"><div class="mdph"><span class="mdbadge">${I("crown",11,2.6)}PREMIUM</span><h2 class="disp">Podcast &amp; Video</h2><p class="mut">Turn your study topics into audio and video lessons.</p></div>
${SUB.err&&AFG_API?`<div class="sbn"><span>${I("info",16,2.4)}</span><div><b>Could not verify your subscription</b><p>Check your connection. <button class="mdlink" data-a="subcheck">Try again</button></p></div></div>`:""}
<div class="mdpc2"><button class="mdpv au" data-a="mdlock" aria-label="Audio preview, subscription required"><span class="mdpt1"><span class="mdpi">${I("head",18)}</span><span class="mdpl">${I("lock",11,2.6)}Locked</span></span><span class="mdviz"><span class="mdwv">${bars}</span></span><span class="mdtx"><b>Audio</b><small>Two-host podcasts from your topics</small></span></button>
<button class="mdpv vi" data-a="mdlock" aria-label="Video preview, subscription required"><span class="mdpt1"><span class="mdpi">${I("play",16)}</span><span class="mdpl">${I("lock",11,2.6)}Locked</span></span><span class="mdviz"><span class="mdfr"><span>${I("play",13)}</span></span><span class="mdvl"><i></i><i></i></span></span><span class="mdtx"><b>Video</b><small>Short and Explainer videos</small></span></button></div>
<button class="mdlk" data-a="mdlock"><span class="mdlki">${I("lock",18)}</span><div class="f1"><b>Subscription required</b><p>Become a subscribed member to unlock more audio and video learning experiences.</p></div><span class="mdlka">${I("chevR",16)}</span></button></section>`}

/* subscriber workspace */
function mdItemsFor(T){return MD.items.filter(i=>i.type===T).slice().sort((a,b)=>String(b.created_at||"").localeCompare(String(a.created_at||"")))}
function mdBodyHtml(){
 const T=MD.tab,items=mdItemsFor(T);let body;
 if(!AFG_API&&!mdTestOnly())body=`<div class="mdem">${I("info",20)}<b>Media service not connected</b><p class="mut">AFG cannot create or load audio and video until the backend is connected.</p></div>`;
 else if(!mdTestOnly()&&(!MD.loaded||(MD.loading&&!MD.items.length)))body=`<div class="mdld">${I("refresh",16)}<span>Loading your ${T}…</span></div>`;
 else if(!mdTestOnly()&&MD.err&&!MD.items.length)body=`<div class="mdem">${I("info",20)}<b>Could not load your ${T}</b><p class="mut">Check your connection.</p><button class="btn btn-o mdsm" data-a="mdreload">Try again</button></div>`;
 else if(!items.length)body=`<div class="mdem">${I(T==="audio"?"head":"play",22)}<b>No ${T} yet</b><p class="mut">Tap <b>+ Add New</b> to turn topics into ${T}.</p></div>`;
 else body=`<div class="mdls">${items.map(mdCard).join("")}</div>`;
 return body}
function mdWork(){
 const T=MD.tab,p=mdPkg(),cnt=t=>MD.items.filter(i=>i.type===t).length;
 return `<div class="mdseg" role="tablist" aria-label="Media type"><button role="tab" aria-selected="${T==="audio"}" class="${T==="audio"?"on":""}" data-a="mdtab" data-v="audio">${I("head",15)}<span>Audio</span><i data-n="audio">${cnt("audio")}</i></button><button role="tab" aria-selected="${T==="video"}" class="${T==="video"?"on":""}" data-a="mdtab" data-v="video">${I("play",15)}<span>Video</span><i data-n="video">${cnt("video")}</i></button></div>
<div class="mdbar"><span class="mdplan">${I("crown",12,2.4)}${esc(p.name)}</span><button class="mdadd" data-a="mdnew">${I("plus",15,2.8)}Add New</button></div><div id="mdswap" class="mdswap">${mdBodyHtml()}</div>`}
/* in-place update: only the tab state, the counts and the list change; the page, header and popups stay untouched */
function mdPatch(tabChanged){
 const sw=document.getElementById("mdswap");if(!sw||!mdEntitled()){render();return}
 document.querySelectorAll(".mdseg button").forEach(b=>{const on=b.dataset.v===MD.tab;b.classList.toggle("on",on);b.setAttribute("aria-selected",on)});
 document.querySelectorAll(".mdseg i[data-n]").forEach(i=>{i.textContent=MD.items.filter(x=>x.type===i.dataset.n).length});
 const h=mdBodyHtml();if(h===MD.bodySig&&!tabChanged)return;MD.bodySig=h;
 sw.innerHTML=h;if(tabChanged){sw.classList.remove("sw");void sw.offsetWidth;sw.classList.add("sw")}}

const MD_ST={pending:["Pending","Your request is waiting."],processing:["Processing","Your {k} is being prepared…"],ready:["Ready","Your media is ready."],failed:["Failed","Your request could not be completed."]};
function mdStat(it){const st=["pending","processing","ready","failed"].includes(it.status)?it.status:"pending",ok=st==="ready"&&!!mdUrl(it.media_url);return{st,ok,eff:st==="ready"&&!ok?"processing":st}}
function mdTitle(it){const au=it.type==="audio",L=Array.isArray(it.topic_labels)?it.topic_labels.filter(Boolean):[],f=mdFmtName(it.type,it.format);
 const base=L.length?String(L[0]).split(" · ")[0].trim()+(L.length>1?" +"+(L.length-1):""):(it.title||(au?"Audio":"Video"));
 return f&&!base.includes(f)?base+" — "+f:base}
function shortLabel0(x){x=String(x||"");const p=x.split("|");return p[p.length-1].trim()||x}
function mdCard(it){
 const au=it.type==="audio",kind=au?"audio":"video",{st,ok,eff}=mdStat(it),url=mdUrl(it.media_url),dl=ok?mdUrl(it.download_url||it.media_url):"",art=mdUrl(au?it.artwork_url:it.thumbnail_url),ttl=mdTitle(it);
 const meta=[mdFmtName(it.type,it.format),it.language,au&&it.length&&it.length!=="Default"?it.length:"",!au&&it.format==="short"?"9:16":!au?"16:9":"",mdDur(it.duration_sec)].filter(Boolean);
 const msg=st==="failed"?(it.error?String(it.error):MD_ST.failed[1]):ok?MD_ST.ready[1]:(MD_ST[eff][0]+" — "+MD_ST[eff][1].replace("{k}",kind));
 const act=ok?`<button class="mdpb" data-a="mdplay" data-v="${esc(it.id)}" aria-label="Play ${esc(ttl)}">${MD_PLAY}</button>${dl?`<a class="mdib" href="${esc(dl)}" download target="_blank" rel="noreferrer" aria-label="Download" data-a="mdnoop">${I("down",16)}</a>`:""}`:st==="failed"?`<button class="mdrt" data-a="mdretry" data-v="${esc(it.id)}">${I("refresh",13,2.6)}Retry</button>`:`<span class="mdsp2" aria-hidden="true"></span>`;
 return `<article class="mdc ${au?"au":"vi"}" role="button" tabindex="0" data-a="mdcard" data-v="${esc(it.id)}" aria-label="${esc(ttl)}. ${esc(msg)}"><div class="mdart${au?"":" v"}">${art?`<img src="${esc(art)}" alt="" loading="lazy">`:I(au?"head":"play",20)}</div><div class="f1 mdi"><b class="mdt2">${esc(ttl)}</b><div class="mdmeta">${meta.map(m=>`<span>${esc(m)}</span>`).join("")}</div><p class="mdst s-${ok?"ready":eff}">${esc(msg)}</p></div><div class="mdact">${act}</div></article>`}

/* ---------- request info popup (Pending / Processing / Failed): small, centred, never overflows ---------- */
function mdInfoHtml(it){
 const au=it.type==="audio",{st,ok,eff}=mdStat(it),T=Array.isArray(it.topic_labels)&&it.topic_labels.length?it.topic_labels:(Array.isArray(it.topics)?it.topics.map(x=>typeof x==="string"?label(x):String(x)):[]);
 const rows=[["Format",mdFmtName(it.type,it.format)],["Language",it.language],au?["Length",it.length&&it.length!=="Default"?it.length:"Default"]:["Aspect",it.format==="short"?"9:16":"16:9"]].filter(r=>r[1]);
 const state=st==="failed"?"FAILED":(ok?"READY":eff.toUpperCase()),dots=st==="failed"||ok?"":"...";
 return `<div class="mdscr ctr" data-a="mdinfobg"><div class="mdif" role="dialog" aria-modal="true" aria-label="Request details">
<div class="mdih"><span class="mdart${au?"":" v"} sm">${I(au?"head":"play",16)}</span><div class="f1"><b class="mdit">${esc(mdTitle(it))}</b><small>${au?"Audio":"Video"} · ${esc(mdFmtName(it.type,it.format)||"—")}</small></div></div>
<div class="mdib2"><h5>Selected sources</h5><ul class="mdsrc">${T.length?T.map(x=>`<li>${esc(shortLabel0(x))}</li>`).join(""):`<li>—</li>`}</ul>
<h5>Customization</h5><dl class="mdcs">${rows.map(r=>`<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join("")}</dl>${st==="failed"?`<p class="mdfe">${esc(it.error?String(it.error):MD_ST.failed[1])}</p>`:""}</div>
<div class="mdif2"><div class="mdpg s-${ok?"ready":eff}">${st==="failed"||ok?"":`<span class="mdsp2" aria-hidden="true"></span>`}<b>PROGRESS: ${state}${dots}</b></div><div class="mdbt">${st==="failed"?`<button class="btn btn-o mdsm" data-a="mdretry" data-v="${esc(it.id)}">${I("refresh",13,2.6)}Retry</button>`:""}<button class="btn btn-a mdsm" data-a="mdinfoclose">Close</button></div></div></div></div>`}
function mdInfoOpen(id){MD.info={id};mdRender();syncBack()}
function mdInfoClose(){MD.info=null;mdRender();syncBack()}

/* ---------- Add New popup ---------- */
function mdDef(type){const e=pkEnt(mdPkg()),al=type==="audio"?e.pod:e.vid,f=(type==="audio"?PK_PODCASTS:PK_VIDEOS).find(x=>al.includes(x.id));return{fmt:f?f.id:"",lang:e.lang[0]||"",len:e.len.includes("Default")?"Default":(e.len[0]||"")}}
function mdOpenNew(){
 if(!mdEntitled()){go("plans",{});return}
 const type=MD.tab,d=mdDef(type);MD.rid=newRid();MD.busy=false;
 MD.modal={type,step:"source",pk:{draft:[],lv:[]},q:"",fmt:d.fmt,lang:d.lang,len:d.len,msg:"",err:""};mdRender(true);syncBack()}
function mdCloseModal(){MD.modal=null;mdRender();syncBack()}
function mdRender(reset){
 if(MD.modal&&!mdEntitled()){MD.modal=null;MD.busy=false;syncBack()}
 const L=$("#mdlayer"),m=MD.modal;if(!L)return;if(!m){if(MD.info){const it=MD.items.find(x=>x.id===MD.info.id);if(it&&!(mdStat(it).ok)){const b0=L.querySelector(".mdsrc"),sy0=b0?b0.scrollTop:0,h=mdInfoHtml(it);if(L.dataset.h!==h){L.innerHTML=h;L.dataset.h=h;const b1=L.querySelector(".mdsrc");if(b1)b1.scrollTop=sy0}L.dataset.step="info";return}MD.info=null;syncBack()}L.innerHTML="";L.dataset.step="";L.dataset.h="";L.dataset.type="";return}
 const old=$("#mdbody"),sy=old&&!reset&&L.dataset.step===m.step?old.scrollTop:0;
 const ex=L.querySelector(".mdm");
 if(ex&&L.dataset.type===m.type&&!MD.info){ /* patch in place: the popup shell never re-mounts, so nothing blinks */
  const t=document.createElement("div");t.innerHTML=mdModalHtml(m);
  const nb=t.querySelector("#mdbody"),nf=t.querySelector(".mdmf"),nt=t.querySelector(".mdmt"),ob=$("#mdbody"),of=ex.querySelector(".mdmf"),ot=ex.querySelector(".mdmt");
  if(nb&&ob&&nf&&of&&nt&&ot){ob.innerHTML=nb.innerHTML;of.innerHTML=nf.innerHTML;ot.innerHTML=nt.innerHTML;L.dataset.step=m.step;ob.scrollTop=sy;return}}
 L.innerHTML=mdModalHtml(m);L.dataset.step=m.step;L.dataset.type=m.type;L.dataset.h="";const b=$("#mdbody");if(b)b.scrollTop=sy}
function mdModalHtml(m){
 const au=m.type==="audio",K=au?"Audio":"Video",src=m.step==="source",n=m.pk.draft.length;
 const can=n>0&&!MD.busy&&mdAllowed(m.type,m.fmt,m.lang,m.len);
 return `<div class="mdscr" data-a="mdscrim"><div class="mdm" role="dialog" aria-modal="true" aria-label="New ${K.toLowerCase()}">
<div class="mdmh"><b class="disp">New ${K.toLowerCase()}</b><button class="aib" data-a="mdclose" aria-label="Close">${I("x",16)}</button></div>
<div class="mdmt" role="tablist"><button role="tab" aria-selected="${src}" class="${src?"on":""}" data-a="mdstep" data-v="source">${K} Source</button><button role="tab" aria-selected="${!src}" class="${src?"":"on"}" data-a="mdstep" data-v="customize">${K} Customize</button></div>
<div class="mdmb" id="mdbody">${src?mdSource(m):mdCustom(m)}</div>
<div class="mdmf">${src?`<button class="btn btn-a" data-a="mdstep" data-v="customize"${n?"":" disabled"}>Continue to Customize${n?` · ${n} selected`:""}</button>`:`<button class="btn btn-o mdfb" data-a="mdstep" data-v="source">${I("chevL",15,2.6)}Back</button><button class="btn btn-a" data-a="mdsubmit"${can?"":" disabled"}>${MD.busy?"Creating…":`Create ${K.toLowerCase()}`}</button>`}</div></div></div>`}

/* SOURCE: the Ask AI picker, plus selected chips and a search box */
function mdSource(m){
 const au=m.type==="audio",pk=m.pk,cur0=pk.lv[0],ch=pk.lv[1]?chapters(cur0).find(z=>z.n===pk.lv[1]):null;
 const chips=pk.draft.map(k=>`<button class="mdchip" data-a="mprm" data-v="${esc(k)}" aria-label="Remove ${esc(label(k))}"><span class="trunc">${esc(shortLabel(k))}</span>${I("x",11,3)}</button>`).join("");
 const crumb=!m.q&&cur0?`<div class="row gap2 mdcr"><button class="aib" data-a="mpback" aria-label="Back">${I("chevL",16)}</button><b class="trunc">${esc(ch?`${cur0} › Ch${ch.n} · ${ch.t}`:cur0)}</b></div>`:"";
 return `<div class="mdsel">${chips||`<p class="mut">Pick the topics you want to turn into ${au?"audio":"video"}.</p>`}</div>
<label class="mdsr">${MD_SEARCH}<input id="mdq" type="search" placeholder="Search subjects, chapters, topics" autocomplete="off" value="${esc(m.q)}"></label>${crumb}<div id="mdlist">${mdRows(m)}</div>`}
function mdRows(m){return m.q.trim()?mdSearchRows(m):pkRowsHtml(m.pk,"mp")}
function mdSearchRows(m){
 const q=m.q.trim().toLowerCase();let h="";
 SUBJECTS.forEach(z=>chapters(z.name).forEach(c=>{
  const ct=(z.name+" ch"+c.n+" "+c.t).toLowerCase().includes(q),secs=c.s.map((s,i)=>[s,i]).filter(x=>(c.n+"."+(x[1]+1)+" "+x[0]).toLowerCase().includes(q));
  if(!ct&&!secs.length)return;
  h+=`<div class="pkr"><button class="row gap3 f1" style="text-align:left" data-a="mpqc" data-v="${esc(z.name)}|${c.n}">${pkTick(chapStateT(m.pk,z.name,c))}<div class="f1"><b>${esc(z.name)} · Ch${c.n} ${esc(c.t)}</b><small>Whole chapter</small></div></button></div>`;
  secs.forEach(x=>{const on=m.pk.draft.includes(z.name+"|"+c.n)||m.pk.draft.includes(z.name+"|"+c.n+"."+(x[1]+1));h+=`<button class="pkr mdsb" data-a="mpqs" data-v="${esc(z.name)}|${c.n}|${x[1]}">${pkTick(on?2:0)}<div class="f1"><b>${c.n}.${x[1]+1} ${esc(x[0])}</b></div></button>`})}));
 return h||`<p class="mut" style="padding:14px 4px;font-size:.78rem">No topic matches “${esc(m.q)}”.</p>`}

/* CUSTOMIZE: audio and video get different option sets. Options outside the package are blurred, locked and never selectable. */
function mdCustom(m){
 const au=m.type==="audio",p=mdPkg(),e=pkEnt(p),fmts=au?PK_PODCASTS:PK_VIDEOS,al=au?e.pod:e.vid;
 const opt=(kind,val,title,desc,ok,sel,shape)=>{
  const inner=`${shape?`<i class="mdar ${shape}"></i>`:""}<b>${esc(title)}</b>${desc?`<small>${esc(desc)}</small>`:""}`;
  return ok?`<button class="mdo${sel?" on":""}" role="radio" aria-checked="${sel}" data-a="mdset" data-v="${kind}:${esc(val)}">${inner}${sel?`<span class="mdck">${I("check",11,3.4)}</span>`:""}</button>`
   :`<div class="mdo lk" role="radio" aria-checked="false" aria-disabled="true" data-a="mdlocked" data-v="${esc(title)}"><div class="mdob" aria-hidden="true">${inner}</div><span class="mdlkb">${I("lock",13,2.6)}<em>Not in ${esc(p.name)}</em></span><span class="sr">${esc(title)}, not included in your package</span></div>`};
 const fmt=fmts.map(f=>opt("fmt",f.id,f.name,au?MD_POD_D[f.id]:MD_VID_D[f.id][1],al.includes(f.id),m.fmt===f.id,au?"":(MD_VID_D[f.id][0]==="9:16"?"pv":"ph"))).join("");
 const lang=MD_LANGS_ALL.map(l=>opt("lang",l,l,"",e.lang.includes(l),m.lang===l)).join("");
 const len=MD_LENS_ALL.map(l=>opt("len",l,l,"",e.len.includes(l),m.len===l)).join("");
 const n=m.pk.draft.length;
 return `<h4 class="mdh4">${au?"Podcast format":"Video format"}</h4><div class="mdg ${au?"g2":"g1"}" role="radiogroup" aria-label="Format">${fmt}</div>
${al.length?"":`<p class="mdnote">${au?"Audio":"Video"} is not included in your ${esc(p.name)} package.</p>`}
<h4 class="mdh4">Language</h4><div class="mdg g2" role="radiogroup" aria-label="Language">${lang}</div>
${au?`<h4 class="mdh4">Audio length</h4><div class="mdg g3" role="radiogroup" aria-label="Audio length">${len}</div>`:""}
${m.msg?`<div class="mdnote">${esc(m.msg)} <button class="mdlink" data-a="mdplans">View packages</button></div>`:""}
${m.err?`<div class="mdnote bad">${esc(m.err)}</div>`:""}
<p class="mdsum">${n?`${n} topic${n>1?"s":""}`:"<b>No topic yet</b> · go back to Source"} · ${esc(mdFmtName(m.type,m.fmt)||"—")} · ${esc(m.lang||"—")}${au?" · "+esc(m.len||"—"):""}</p>`}

async function mdSubmit(){
 const m=MD.modal;if(!m||MD.busy)return;
 if(!mdEntitled()){mdCloseModal();go("plans",{});return}
 const au=m.type==="audio";
 if(!m.pk.draft.length){m.err="Choose at least one topic in Source.";mdRender();return}
 if(!mdAllowed(m.type,m.fmt,m.lang,m.len)){m.err="That option is not included in your package.";mdRender();return}
 if(mdTestOnly()){m.err="Testing access is a UI preview only. Nothing was created and no request was sent. A real package is needed to generate audio or video.";mdRender();return}
 MD.busy=true;m.err="";mdRender();
 const body={client_request_id:MD.rid,type:m.type,package_id:SUB.pkgId,topics:m.pk.draft.slice(),topic_labels:m.pk.draft.map(label),format:m.fmt,language:m.lang};
 if(au)body.length=m.len;else body.aspect=m.fmt==="short"?"9:16":"16:9";
 try{const j=await api("/media/requests",{method:"POST",body}),r=j.request||j.item;if(!r||!r.id)throw Object.assign(new Error("bad"),{code:"bad_response"});
  if(!r.status)r.status="pending";if(!MD.items.some(x=>x.id===r.id))MD.items.unshift(r);MD.sig=JSON.stringify(MD.items);MD.tab=m.type;MD.busy=false;MD.modal=null;mdRender();syncBack();MD.loaded=true;MD.err="";
  if(cur().name==="library"&&cur().params.k==="pod")mdScreen();toast(`Request sent. Your ${au?"audio":"video"} is pending.`,"ok")}
 catch(e){MD.busy=false;const t={not_connected:"The media service is not connected yet. Nothing was created.",network:"No connection. Nothing was created. Try again.",not_entitled:"Your package does not include this option.",ai_limit:"Limit reached."}[e.code];
  if(MD.modal===m){m.err=t||"Could not create the request. Nothing was created. Try again.";mdRender()}}}
async function mdRetry(id){
 if(MD.busyIds[id])return;MD.busyIds[id]=1;
 try{const j=await api("/media/requests/"+encodeURIComponent(id)+"/retry",{method:"POST",body:{}}),r=j.request||j.item,i=MD.items.findIndex(x=>x.id===id);if(r&&i>=0)MD.items[i]=r;else if(i>=0)MD.items[i].status="pending";toast("Request sent again","ok")}
 catch(e){toast("Could not retry. Try again.","er")}
 delete MD.busyIds[id];if(cur().name==="library")mdScreen();if(MD.info)mdRender()}

/* ---------- players (audio: artwork + seek + speed; video: true 9:16 / 16:9, never stretched) ---------- */
function mdPlayerHtml(it){
 const au=it.type==="audio",url=mdUrl(it.media_url),dl=mdUrl(it.download_url||it.media_url),art=mdUrl(it.artwork_url||it.thumbnail_url),port=!au&&(it.aspect==="9:16"||it.format==="short");
 const meta=[mdFmtName(it.type,it.format),it.language,au&&it.length&&it.length!=="Default"?it.length:""].filter(Boolean).join(" · ");
 const ctl=`<input type="range" id="mdsk" min="0" max="1000" value="0" aria-label="Seek"><div class="mdtm"><span id="mdt0">0:00</span><span id="mdt1">${mdDur(it.duration_sec)||"--:--"}</span></div>`;
 const btns=`<button class="mdsp3" id="mdsp" data-a="mdspeed" aria-label="Speed">1×</button><button class="mdpp" id="mdpp" data-a="mdpp" aria-label="Play or pause">${MD_PLAY}</button>${au?"":`<button class="mdsp3" data-a="mdfs" aria-label="Fullscreen">${MD_FS}</button>`}${dl?`<a class="mdsp3" href="${esc(dl)}" download target="_blank" rel="noreferrer" aria-label="Download">${I("down",16)}</a>`:""}`;
 if(au)return `<div class="mdpls" data-a="mdpbg"><div class="mdpa" role="dialog" aria-label="Audio player"><button class="aib mdpx" data-a="mdpclose" aria-label="Close">${I("x",16)}</button><div class="mdpart">${art?`<img src="${esc(art)}" alt="">`:I("head",40)}</div><b class="disp mdpt">${esc(it.title||"Audio")}</b><small class="mut">${esc(meta)}</small>${ctl}<div class="mdpc3">${btns}</div><audio id="mdmed" src="${esc(url)}" preload="metadata"></audio></div></div>`;
 return `<div class="mdvs" role="dialog" aria-label="Video player"><div class="mdvh"><button class="aib" data-a="mdpclose" aria-label="Close">${I("x",16)}</button><b class="trunc">${esc(it.title||"Video")}</b></div><div class="mdvst"><div class="mdvf ${port?"p":"l"}" id="mdvf"><video id="mdmed" src="${esc(url)}" ${art?`poster="${esc(art)}"`:""} playsinline preload="metadata"></video></div></div><div class="mdvc">${ctl}<div class="mdpc3">${btns}</div></div></div>`}
function mdPlay(id){
 const it=MD.items.find(x=>x.id===id);if(!it||it.status!=="ready"||!mdUrl(it.media_url)||!mdEntitled())return;
 MD.player={id};const L=$("#mdplayer");L.innerHTML=mdPlayerHtml(it);syncBack();
 const m=$("#mdmed"),sk=$("#mdsk"),t0=$("#mdt0"),t1=$("#mdt1"),pp=$("#mdpp");let drag=false;
 m.addEventListener("timeupdate",()=>{if(!drag&&m.duration)sk.value=Math.round(m.currentTime/m.duration*1000);t0.textContent=mdTime(m.currentTime)});
 m.addEventListener("loadedmetadata",()=>{if(isFinite(m.duration))t1.textContent=mdTime(m.duration)});
 m.addEventListener("play",()=>{pp.innerHTML=MD_PAUSE});m.addEventListener("pause",()=>{pp.innerHTML=MD_PLAY});m.addEventListener("ended",()=>{pp.innerHTML=MD_PLAY});
 m.addEventListener("error",()=>toast("This file could not be played.","er"));
 sk.addEventListener("input",()=>{drag=true;if(m.duration)t0.textContent=mdTime(sk.value/1000*m.duration)});
 sk.addEventListener("change",()=>{if(m.duration)m.currentTime=sk.value/1000*m.duration;drag=false});
 m.play().catch(()=>{})}
function mdPlayerClose(){
 if(document.fullscreenElement){try{document.exitFullscreen()}catch(e){}}
 const m=$("#mdmed");if(m){try{m.pause();m.removeAttribute("src");m.load()}catch(e){}}
 MD.player=null;const L=$("#mdplayer");if(L)L.innerHTML="";syncBack()}
/* Android Back / Esc: fullscreen -> player -> previous tab -> popup */
function mdBack(){
 if(MD.info&&!MD.modal){mdInfoClose();return true}
 if(document.fullscreenElement){try{document.exitFullscreen()}catch(e){}return true}
 if(MD.player){mdPlayerClose();return true}
 if(MD.modal){if(MD.modal.step==="customize"&&!MD.busy){MD.modal.step="source";mdRender(true);return true}mdCloseModal();return true}
 return false}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&(MD.modal||MD.player)){e.stopImmediatePropagation();mdBack()}},true);
document.addEventListener("input",e=>{if(e.target&&e.target.id==="mdq"&&MD.modal){MD.modal.q=e.target.value;const l=$("#mdlist");if(l)l.innerHTML=mdRows(MD.modal)}});

/* ---------- handlers ---------- */
const mdPk=()=>MD.modal&&MD.modal.pk;
Object.assign(H,{
 mdlock:()=>go("plans",{}),
 mdplans:()=>{MD.modal=null;mdRender();go("plans",{})},
 mdtab:v=>{if(!mdEntitled()||(v!=="audio"&&v!=="video"))return;if(MD.tab===v)return;MD.tab=v;mdPatch(true)},
 mdnew:()=>mdOpenNew(),
 mdreload:()=>{MD.loading=false;MD.loaded=false;MD.err="";mdLoad()},
 mdclose:()=>mdCloseModal(),
 mdscrim:(v,el,e)=>{if(e.target===el)mdCloseModal()},
 mdstep:v=>{const m=MD.modal;if(!m||(v!=="source"&&v!=="customize")||m.step===v)return;m.step=v;m.err="";mdRender(true)},
 mdset:v=>{const m=MD.modal;if(!m||!mdEntitled())return;const i=v.indexOf(":"),k=v.slice(0,i),x=v.slice(i+1),e=pkEnt(mdPkg());
  if(k==="fmt"&&(m.type==="audio"?e.pod:e.vid).includes(x))m.fmt=x;else if(k==="lang"&&e.lang.includes(x)&&MD_LANGS_ALL.includes(x))m.lang=x;else if(k==="len"&&m.type==="audio"&&e.len.includes(x)&&MD_LENS_ALL.includes(x))m.len=x;else return;
  m.msg="";m.err="";mdRender()},
 mdlocked:v=>{const m=MD.modal;if(!m)return;m.msg=`${v} is not included in your ${mdPkg().name} package.`;mdRender()}, /* never selects anything */
 mdsubmit:()=>mdSubmit(),
 mdcard:v=>{const it=MD.items.find(x=>x.id===v);if(!it)return;if(mdStat(it).ok){mdPlay(v)}else mdInfoOpen(v)},mdnoop:()=>{},mdinfoclose:()=>mdInfoClose(),mdinfobg:(v,el,e)=>{if(e.target===el)mdInfoClose()},
 mdplay:v=>mdPlay(v),mdretry:v=>mdRetry(v),
 mdpclose:()=>mdPlayerClose(),mdpbg:(v,el,e)=>{if(e.target===el)mdPlayerClose()},
 mdpp:()=>{const m=$("#mdmed");if(!m)return;if(m.paused)m.play().catch(()=>toast("Could not play this file.","er"));else m.pause()},
 mdspeed:()=>{const m=$("#mdmed"),b=$("#mdsp");if(!m||!b)return;const r=[1,1.25,1.5,2,.75],i=(r.indexOf(m.playbackRate)+1)%r.length;m.playbackRate=r[i];b.textContent=r[i]+"×"},
 mdfs:()=>{const f=$("#mdvf");if(!f)return;if(document.fullscreenElement)document.exitFullscreen();else if(f.requestFullscreen)f.requestFullscreen().catch(()=>{});else if(f.webkitRequestFullscreen)f.webkitRequestFullscreen()},
 mpsub:v=>{const p=mdPk();if(!p)return;p.lv=[v];mdRender(true)},
 mpgo:v=>{const p=mdPk();if(!p)return;p.lv=[p.lv[0],+v];mdRender(true)},
 mpback:()=>{const p=mdPk();if(!p)return;p.lv=p.lv.slice(0,-1);mdRender(true)},
 mpchap:v=>{const p=mdPk();if(!p)return;pkChapSet(p,p.lv[0],v);mdRender()},
 mpsec:v=>{const p=mdPk();if(!p)return;pkSecSet(p,p.lv[0],p.lv[1],+v);mdRender()},
 mpqc:v=>{const p=mdPk();if(!p)return;const a=v.split("|");pkChapSet(p,a[0],a[1]);mdRender()},
 mpqs:v=>{const p=mdPk();if(!p)return;const a=v.split("|");pkSecSet(p,a[0],a[1],+a[2]);mdRender()},
 mprm:v=>{const p=mdPk();if(!p)return;p.draft=p.draft.filter(x=>x!==v);mdRender()}
});

document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target&&e.target.classList&&e.target.classList.contains("mdc")){e.preventDefault();H.mdcard(e.target.dataset.v)}});
