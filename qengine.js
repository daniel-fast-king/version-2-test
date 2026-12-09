"use strict";
/* ---------- AFG question engine (reusable: every subject uses these functions) ----------
   qxBody(q,st,A)   the question as the student sees it: MCQ buttons, True/False, or a Show-answer button
   qxReveal(q,st)   the learning area: answer, explanation, model answer, worked solution, learning boxes
   qxPairs(b)       one block of sentences. English first, its full Amharic translation directly under it
   S.bi (saved)     false = English only, true = English + Amharic
   st = {p:null}  not answered   {p:index}  picked an option   {p:-1}  answer was revealed with Show answer */
const QL={given:["Given","የተሰጠ"],find:["Required","የሚፈለገው"],pfind:["To prove","የሚረጋገጠው"],rule:["Formula / rule","ቀመር / ደንብ"],prule:["Rule / theorem","ደንብ / ንድፈ ሐሳብ"],sub:["Substitution","መተካት"],steps:["Step-by-step calculation","ስሌት ደረጃ በደረጃ"],psteps:["Reasoning","ምክንያታዊ ደረጃዎች"],final:["Final answer","የመጨረሻ መልስ"],pfinal:["Conclusion","መደምደሚያ"],
 expl:["Explanation","ማብራሪያ"],model:["Model answer","ምሳሌ መልስ"],sol:["Worked solution","የተሰራ መልስ"],correct:["Correct answer","ትክክለኛው መልስ"],
 rem:["Answer","መልስ"],trap:["Trap","ወጥመድ"],conn:["Comes again","እንደገና ይመጣል"],trick:["Trick","ዘዴ"],eg:["Example","ምሳሌ"],
 show:["Show answer","መልስ አሳይ"],showsol:["Show worked solution","የተሰራውን መልስ አሳይ"],yours:["Your answer","የእርስዎ መልስ"],
 right:["Correct!","ትክክል ነው!"],wrong:["Not quite","ትክክል አይደለም"],revealed:["Answer revealed","መልሱ ታይቷል"],
 miss:["Amharic translation is not available yet for this part.","የአማርኛ ትርጉም ለዚህ ክፍል ገና አልተጨመረም።"],
 draft:["Draft Amharic · needs review by a native speaker","ረቂቅ ትርጉም · በአማርኛ ተናጋሪ መገምገም ያስፈልገዋል"],
 none:["No explanation has been added for this question yet.","ለዚህ ጥያቄ ማብራሪያ ገና አልተጨመረም።"]};
const qxL=k=>esc(QL[k][0])+(S.bi?` <span class="qla" lang="am">· ${esc(QL[k][1])}</span>`:"");
const QTYPE={mcq:"Multiple choice",tf:"True / False",short:"Short answer",explain:"Explain · Discuss",calc:"Calculation",proof:"Proof & logic"};
let QX_CUR=null,QX_MISS=false;
const qxNote=()=>{const m=S.bi&&QX_MISS;QX_MISS=false;return m?`<p class="qmiss">${qxL("miss")}</p>`:""};

/* curved English / English + Amharic switch */
const qxSw=()=>`<button class="lsw${S.bi?" on":""}" role="switch" aria-checked="${!!S.bi}" data-a="bilang" aria-label="Explanation language: English, or English and Amharic"><span class="l1">EN</span><span class="l2" lang="am">EN + አማ</span><i></i></button>`;

/* ----- sentences ----- */
function qxPairs(b,asList){
  if(!b||!b.en||!b.en.length)return "";
  const am=b.am,ok=Array.isArray(am)&&am.length===b.en.length;
  const one=(s,i)=>{let h=`<p class="qen">${esc(s)}</p>`;
    if(S.bi&&ok)h+=am[i]?`<p class="qam" lang="am">${esc(am[i])}</p>`:`<p class="qmiss">${qxL("miss")}</p>`;
    return h};
  let h=b.en.map((s,i)=>asList?`<li class="qp">${one(s,i)}</li>`:`<div class="qp">${one(s,i)}</div>`).join("");
  if(asList)h=`<ul class="ql">${h}</ul>`;
  if(S.bi&&!ok)QX_MISS=true;
  return h}
const qxMath=m=>m&&m.length?m.map(l=>`<code class="mth">${esc(l)}</code>`).join(""):"";
const qxTable=t=>t?`<div class="qtw"><table><tr>${t.head.map(h=>`<th>${esc(h)}</th>`).join("")}</tr>${t.rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</table></div>`:"";
const qxBlk=b=>b?qxPairs(b,b.list)+qxMath(b.m)+qxTable(b.table):"";
const qxSec=(k,inner,cls)=>inner?`<div class="qs ${cls||""}"><h5>${qxL(k)}</h5>${inner}</div>`:"";

/* ----- worked solution: given -> required -> rule -> substitution -> steps -> final answer ----- */
function qxSol(s){
  const pr=s.kind==="proof";let h="";
  h+=qxSec("given",qxBlk(s.given));
  h+=qxSec(pr?"pfind":"find",qxBlk(s.find));
  h+=qxSec(pr?"prule":"rule",qxBlk(s.rule));
  h+=qxSec("sub",qxBlk(s.sub));
  if(s.steps&&s.steps.length)h+=qxSec(pr?"psteps":"steps",`<ol class="qst">${s.steps.map(st=>`<li>${st.t?`<b class="qsh">${esc(st.t)}</b>`:""}${qxBlk(st)}</li>`).join("")}</ol>`);
  if(s.pf)h+=qxSec(pr?"psteps":"steps",`<div class="qtw"><table class="pf"><tr><th>#</th><th>Statement</th><th>Reason</th></tr>${s.pf.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join("")}</table></div>`);
  h+=qxSec(pr?"pfinal":"final",qxBlk(s.final),"fin");
  return h}

/* ----- the learning area ----- */
function qxReveal(q,st){
  QX_CUR=q;QX_MISS=false;const t=q.type,ch=t==="mcq"||t==="tf",p=st.p;
  let h=`<section class="qx" aria-live="polite"><div class="qxh"><h4>${qxL("expl")}</h4>${qxSw()}</div>`;
  if(ch){
    const ok=p===q.answer,lab=String.fromCharCode(65+q.answer)+" · ";
    if(p>=0)h+=`<div class="qv ${ok?"ok":"bad"}"><b>${ok?qxL("right"):qxL("wrong")}</b></div>`;
    else h+=`<div class="qv info"><b>${qxL("revealed")}</b></div>`;
    h+=`<div class="qca"><small>${qxL("correct")}</small><strong>${t==="tf"?"":esc(lab)}${esc(q.options[q.answer])}</strong></div>`}
  if(q.note)h+=`<p class="qnote">${esc(q.note)}</p>`;
  if(q.model)h+=qxSec("model",qxBlk(q.model));
  if(q.sol)h+=`<div class="qsol">${qxSol(q.sol)}</div>`;
  if(q.x)h+=ch?`<div class="qs">${qxBlk(q.x)}</div>`:qxSec("expl",qxBlk(q.x));
  if(!q.x&&!q.model&&!(q.sol&&(q.sol.steps||q.sol.pf||q.sol.given)))h+=`<p class="qnote">${qxL("none")}</p>`;
  [["rem","📌"],["trick","🧠"],["trap","🚧"],["conn","🔁"],["eg","💡"]].forEach(([k,e])=>{if(q[k]&&q[k].en&&q[k].en.length)h+=`<div class="qbx" data-k="${k}"><h5><span class="qbi" aria-hidden="true">${e}</span>${qxL(k)}</h5>${qxPairs(q[k])}</div>`});
  const note=qxNote();if(note)h=h.replace('</div>','</div>'+note);
  return h+`</section>`}

/* ----- the question itself. A = names of the actions this screen uses; extra = data attributes ----- */
function qxBody(q,st,A,opt){
  opt=opt||{};const ex=opt.attr||"",t=q.type,done=st.p!=null,blind=!!opt.blind;
  if(t==="mcq"||t==="tf"){
    const cell=(o,k)=>{let c="",tag="";
      if(done&&!blind){if(k===q.answer){c="good";if(st.p>=0&&st.p!==k)tag=qxL("correct")}else if(k===st.p){c="badd";tag=qxL("yours")}}
      else if(done&&blind&&k===st.p)c="sel";
      const lab=t==="tf"?`<span class="tfi">${k===0?"✓":"✗"}</span>`:`<span class="k">${String.fromCharCode(65+k)}</span>`;
      return `<button class="${t==="tf"?"tfb":"opt"} ${c}" data-a="${A.pick}" data-v="${k}" ${ex} ${done?'aria-disabled="true"':""}>${lab}<span class="qot">${esc(o)}</span>${tag?`<em class="qtag">${tag}</em>`:""}</button>`};
    const body=q.options.map(cell).join("");
    const act=done?"":(A.show&&!opt.noShow?`<button class="qshow" data-a="${A.show}" ${ex}>${qxL("show")}</button>`:"");
    return t==="tf"?`<div class="tfg">${body}</div>${act}`:body+act}
  if(done)return "";
  return `<button class="btn btn-p qsb" data-a="${A.show}" ${ex}>${I("eye",16)}${qxL(t==="calc"||t==="proof"?"showsol":"show")}</button>`}
