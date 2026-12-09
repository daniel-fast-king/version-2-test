"use strict";
/* ---------- Ask AI ---------- */
const A={topics:[],draft:[],lv:[],pk:false,side:false,lim:false,chat:true,msgs:[],typing:false,cid:null,fx:{},srv:null,_pk:""};
/* Limit message comes from the SERVER. Put your Worker URL in LIMIT_URL; it must return JSON {title, body}. Until then this Amharic default shows. */
const LIMIT_URL="";
const LIMIT_DEFAULT={title:"ነገ ይመለሱ",body:"በ24 ሰዓት ውስጥ ይታደሳል። ማታ 2:00 ይመለሱ።"};
async function loadLimitMsg(){if(!LIMIT_URL)return;try{const r=await fetch(LIMIT_URL,{cache:"no-store"});const j=await r.json();if(j&&j.body){A.srv={title:j.title||LIMIT_DEFAULT.title,body:j.body};if(A.lim)renderLayer()}}catch(e){}}
function aiNow(){const o=108e5,n=Date.now(),d=new Date(n+o);return{now:n,day:d.getUTCFullYear()+"-"+(d.getUTCMonth()+1)+"-"+d.getUTCDate(),resetAt:Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()+1)-o}}
function aiDayCheck(){const d=aiNow().day;if(S.aiDay!==d){S.aiDay=d;S.aiUsed=0;save()}}
function label(k){const [s,id]=k.split("|");const c=chapters(s).find(x=>x.n===parseInt(id));if(!c)return s;return id.includes(".")?`${s} · ${id} ${c.s[parseInt(id.split(".")[1])-1]}`:`${s} · Ch${id} ${c.t}`}
function shortLabel(k){const [s,id]=k.split("|");return id&&id.includes(".")?`${s} · ${id}`:`${s} · Ch${parseInt(id)||1}`}
/* shared topic-picker logic: used by Ask AI (state A, prefix "pk") and by the Library media popup (prefix "mp") */
function chapStateT(st,s,c){if(st.draft.includes(s+"|"+c.n))return 2;return c.s.some((_,i)=>st.draft.includes(s+"|"+c.n+"."+(i+1)))?1:0}
const chapState=(s,c)=>chapStateT(A,s,c);
function pkChapSet(st,s,n){const c=chapters(s).find(x=>x.n===+n),k=s+"|"+c.n,x=chapStateT(st,s,c);st.draft=st.draft.filter(y=>y!==k&&!y.startsWith(k+"."));if(x!==2)st.draft.push(k)}
function pkSecSet(st,s,n,i){const c=chapters(s).find(x=>x.n===+n),ck=s+"|"+c.n,sk=ck+"."+(i+1);
 if(st.draft.includes(ck)){st.draft=st.draft.filter(x=>x!==ck);c.s.forEach((_,j)=>{if(j!==i)st.draft.push(ck+"."+(j+1))})}
 else if(st.draft.includes(sk))st.draft=st.draft.filter(x=>x!==sk);
 else{st.draft.push(sk);if(c.s.every((_,j)=>st.draft.includes(ck+"."+(j+1)))){st.draft=st.draft.filter(x=>!x.startsWith(ck+"."));st.draft.push(ck)}}}
const pkTick=st=>`<span class="tick ${st===2?"on":st===1?"part":""}">${I(st===1?"dash":"check",14,3)}</span>`;
function pkRowsHtml(st,pre){const cur=st.lv[0],chs=cur?chapters(cur):[],ch=st.lv[1]?chs.find(z=>z.n===st.lv[1]):null;
 if(!cur)return SUBJECTS.map(z=>{const cnt=st.draft.filter(k=>k.startsWith(z.name+"|")).length;return `<button class="pkr" data-a="${pre}sub" data-v="${z.name}"><div class="f1"><b>${z.name}</b><small>${z.code} · ${z.topic}${cnt?` · ${cnt} selected`:""}</small></div><span class="mut">${I("chevR",16)}</span></button>`}).join("");
 if(!ch)return chs.map(c=>`<div class="pkr"><button class="row gap3 f1" style="text-align:left" data-a="${pre}chap" data-v="${c.n}">${pkTick(chapStateT(st,cur,c))}<div class="f1"><b>Ch${c.n} · ${esc(c.t)}</b><small>${c.n}.1 – ${c.n}.${c.s.length} · ${c.s.length} sections</small></div></button><button class="mut ic" style="width:30px;height:30px" data-a="${pre}go" data-v="${c.n}" aria-label="Open">${I("chevR",16)}</button></div>`).join("");
 return ch.s.map((s,i)=>{const on=st.draft.includes(cur+"|"+ch.n)||st.draft.includes(cur+"|"+ch.n+"."+(i+1));return `<button class="pkr" data-a="${pre}sec" data-v="${i}">${pkTick(on?2:0)}<div class="f1"><b>${ch.n}.${i+1} ${esc(s)}</b></div></button>`}).join("")}
function aiView(){const Q=aiQuota(),used=Q.used,left=Q.left,locked=left<=0;if(locked&&A.topics.length)A.topics=[];
const go=k=>A.fx[k]?" go":"";
const head=`<div class="aih"><button class="aib" data-a="aiside" aria-label="Chat history">${I("menu",19)}</button><span class="aiav">${I("spark",18)}</span><b class="disp" style="font-size:1.35rem;font-weight:800;letter-spacing:-.03em">Ask AI</b><span class="aidot"></span><button class="aib" style="margin-left:auto" data-a="aiclose" aria-label="Close">${I("x",17)}</button></div>`;
const n=A.topics.length;
const attach=locked?"":`<div class="aiatt">${n?`<div class="aihint sel"><b>${n} topic${n>1?"s":""} attached</b></div>`:`<div class="aihint"><b>Choose a topic to ask the AI</b><span class="hand">👉</span></div>`}<button class="aifab" data-a="aipk" aria-label="Attach topic">${I("clip",20)}</button></div>${n?"":`<p class="aisub">Ask about the page you are currently in</p>`}`;
const msgs=`<div class="msgs" id="msgs"><div class="bub">Ask me anything from your freshman notes and past exams.</div>${A.msgs.map(m=>`<div class="bub ${m.me?"me":""}">${esc(m.text)}${m.src?`<small>📎 ${esc(m.src)}</small>`:""}</div>`).join("")}${A.typing?`<div class="bub typing"><span class="tspan"></span><span class="tspan"></span><span class="tspan"></span></div>`:""}</div>`;
const tilt=[-5,4,-3,5,-4,3];
const cards=n?`<div class="atts">${A.topics.map((k,i)=>{const [s,id]=k.split("|"),sec=id.includes("."),sub=SUBJECTS.find(z=>z.name===s),code=(sub?sub.code.split(" ")[0]:s.slice(0,4)).toUpperCase();return `<div class="acard c${i%3}${go("cards")}" style="--r:${tilt[i%6]}deg;--i:${i}"><button class="acx" data-a="airm" data-v="${esc(k)}" aria-label="Remove">${I("x",9,3.6)}</button><span class="acs">${esc(code)}</span><b class="acn">${sec?id:"Ch"+(parseInt(id)||1)}</b></div>`}).join("")}</div>`:"";
const foot=locked?`<div class="aif"><button class="ailock" data-a="ailim">${I("lock",17)}${t("Continue to chat")}</button></div>`:`<div class="aif"><div class="aibox">${cards}<div class="aifield"><input id="aiin" placeholder="Ask from your notes…" autocomplete="off"><span class="aileft">${PK_FMT(left)} left</span><button class="aisend" data-a="aisend" aria-label="Send">${I("arrowUp",22,2.6)}</button></div></div></div>`;
let side="";if(A.side)side=`<div class="sidescrim${go("side")}" data-a="aisideclose"></div><aside class="side${go("side")}"><div class="row" style="justify-content:space-between;padding:0 4px 12px"><b style="font-size:1.05rem;font-weight:800">Chat history</b><button class="aib" style="background:var(--card)" data-a="aisideclose" aria-label="Close">${I("x",16)}</button></div><button class="btn btn-p" style="height:44px;font-size:.85rem" data-a="ainew">${I("plus",15,2.6)}New chat</button><div class="sidelist">${S.chats.length?S.chats.map(c=>`<button class="sitem ${c.id===A.cid?"on":""}" data-a="aiopen" data-v="${c.id}"><b>${esc(c.title)}</b><small>${c.msgs.length} messages</small></button>`).join(""):`<p class="mut" style="font-size:.74rem;padding:12px">No chats yet. Ask something and it will show up here.</p>`}</div><div class="sidefoot"><p class="mut quota">${Q.paid?`${PK_FMT(used)} of ${PK_FMT(Q.limit)} messages used`:Q.server?`${used} of ${FREE_AI} free messages used`:`${used} of 15 free messages used today`}</p><button class="sclear" data-a="aiclear" ${S.chats.length?"":"disabled"}>Clear history</button></div></aside>`;
let pk="";if(A.pk){const cur=A.lv[0],chs=cur?chapters(cur):[],ch=A.lv[1]?chs.find(z=>z.n===A.lv[1]):null;const title=ch?`Ch${ch.n} · ${ch.t}`:cur||"Choose a topic",crumb=ch?`${cur} › Ch${ch.n}`:cur?`${chs.length} chapters`:`${SUBJECTS.length} subjects`;
  const rows=pkRowsHtml(A,"pk");
  pk=`<div class="pk${go("pk")}" data-a="pkscrim"><div class="pkc"><div class="row gap2" style="padding:4px 2px 12px">${cur?`<button class="aib" data-a="pkback" aria-label="Back">${I("chevL",17)}</button>`:""}<div class="f1" style="min-width:0"><b class="disp trunc" style="display:block;font-size:1.15rem;font-weight:800;letter-spacing:-.025em">${esc(title)}</b><p class="mut" style="font-size:.68rem;font-weight:700;margin-top:2px">${esc(crumb)}</p></div><button class="aib" data-a="pkclose" aria-label="Close">${I("x",16)}</button></div><div id="pkl" style="flex:1;overflow:auto">${rows}</div><button class="btn btn-p" style="margin-top:12px" data-a="pkdone">${t("Done")}${A.draft.length?` <span class="ic" style="width:22px;height:22px;border-radius:99px;background:var(--a);color:var(--a-fg);font-size:.68rem;font-weight:800">${A.draft.length}</span>`:""}</button></div></div>`}
let lim="";if(A.lim){const cp=subPkg(),paid=!!cp,list=paid?PKG.filter(p=>p.tier>cp.tier):PKG;
  const am=S.lang==="am",sv=am&&A.srv?A.srv:null,ttl=sv?sv.title:am?LIMIT_DEFAULT.title:"Come back tomorrow",bd=sv?sv.body:am?LIMIT_DEFAULT.body:"Your messages renew within 24 hours. Come back at 8:00 PM.";
  lim=`<div class="pk${go("lim")}" data-a="limscrim"><div class="pkl lim alm"><div class="lk">${I("lock",24)}</div><h3 class="disp">${esc(ttl)}</h3><p class="lmsg">${esc(bd)}</p><button class="btn btn-a lcta" data-a="limall">${I("crown",16)}<b>${t(paid?"Upgrade to continue chatting":"Subscribe to continue chatting")}</b></button><button class="btn btn-ghost" style="margin:6px auto 0;width:auto" data-a="limclose">${t("Maybe later")}</button></div></div>`}

return `<div class="ai${go("ai")}" data-a="aibg"><div class="aip${go("ai")}">${head}${attach}${msgs}${foot}${side}${pk}${lim}</div></div>`}
let AI_BUSY=false;
function aiShowLimit(){A.topics=[];A.lim=true;A.fx={lim:1};renderLayer()}
async function aiSend(text){text=(text||"").trim();if(!text||AI_BUSY)return;
 if(aiQuota().left<=0){aiShowLimit();return}
 if(!AFG_API){ /* no backend connected: old on-device demo path (not secure, not a real AI) */
  aiDayCheck();S.aiUsed=Math.min(FREE_AI,S.aiUsed+1);A.msgs.push({me:1,text});A.typing=true;A.chat=true;
  if(!A.cid){A.cid="ch_"+Date.now();S.chats.unshift({id:A.cid,title:text.slice(0,40),msgs:[]})}
  save();renderLayer();
  setTimeout(()=>{const src=(A.topics[0]?shortLabel(A.topics[0]):"Physics · Ch1");A.typing=false;A.msgs.push({text:`For "${text.slice(0,42)}": break it into known values first, apply v = d ÷ t (or F = ma), and always check SI units before picking an answer.`,src:`${src} notes · p.12`});const c=S.chats.find(c=>c.id===A.cid);if(c)c.msgs=A.msgs.slice();save();if(S.aiUsed>=FREE_AI)aiShowLimit();else renderLayer()},820);return}
 /* backend path: the server counts the message only if it accepts and answers it (idempotent on request_id) */
 AI_BUSY=true;const mine={me:1,text};A.msgs.push(mine);A.typing=true;A.chat=true;renderLayer();
 try{const j=await api("/ai/message",{method:"POST",body:{request_id:newRid(),text,topics:A.topics.slice()}});
  A.typing=false;const u=j.usage||{};if(u.used!=null)SUB.aiUsed=Math.max(0,+u.used);
  A.msgs.push({text:String(j.reply||""),src:j.src||""});
  if(!A.cid){A.cid="ch_"+Date.now();S.chats.unshift({id:A.cid,title:text.slice(0,40),msgs:[]})}
  const c=S.chats.find(c=>c.id===A.cid);if(c)c.msgs=A.msgs.slice();save();
  if(aiQuota().left<=0)aiShowLimit();else renderLayer()}
 catch(e){A.typing=false;A.msgs=A.msgs.filter(m=>m!==mine);
  if(e.status===402||e.code==="ai_limit"){if(e.data&&e.data.usage&&e.data.usage.used!=null)SUB.aiUsed=+e.data.usage.used;else SUB.aiUsed=aiQuota().limit;aiShowLimit()}
  else{renderLayer();toast("Message not sent. It was not counted.","er")}}
 AI_BUSY=false}
function startLimTimer(){loadLimitMsg()}
