"use strict";
/* Leaderboard: top 10 only (podium + ranks 4-10). Rows come straight from BOARD; nothing is made up.
   If the data holds fewer than 10 students, fewer are shown. The current user appears in the list only if
   truly in the top 10; otherwise in a separate "Your position" block. */
const TOPN=10;
function boardRows(k){return BOARD[k].rows.filter(r=>r.rank>3&&r.rank<=TOPN).sort((a,b)=>a.rank-b.rank)}
const dlt=r=>r.delta?`<span class="ld ${r.up?"up":"dn"}">${I(r.up?"arrowUp":"arrowUp",10,3)}${String(r.delta).replace(/[+-]/,"")}</span>`:"";
V.board=p=>{const k=p.k||"week",d=BOARD[k],ring={1:"#ffc94a",2:"#cfd6e6",3:"#e0924f"},rows=boardRows(k),
 pod=[2,1,3].map(pl=>d.podium.find(x=>x.place===pl)).filter(Boolean),inTop=PROFILE.rank<=TOPN;
return `<div class="scr">${topBar("LEADERBOARD")}<div class="px st"><div class="seg" style="margin-top:6px">${[["week","This week"],["all","All time"],["campus","My campus"]].map(x=>`<button class="${k===x[0]?"on":""}" data-a="btab" data-v="${x[0]}">${x[1]}</button>`).join("")}</div>
<div class="lbh"><div class="pods">${pod.map(x=>`<div class="pc p${x.place}">${x.place===1?`<i class="pcrown">${I("crown",30,2)}</i>`:""}<div class="pav" style="--ring:${ring[x.place]}"><span>${x.avatar}</span></div><b class="pn">${esc(x.name)}</b><span class="ps">${I("arrowUp",12,3)}${x.coins}</span><div class="pst" style="--ring:${ring[x.place]}"><b class="num">${x.place}</b></div></div>`).join("")}</div></div>
<div class="lbl">${inTop?`<p class="lyou">You are in the top ${TOPN} at #${PROFILE.rank}</p>`:""}${rows.map((r,i)=>`<div class="lr" style="--i:${i}"><span class="rk">${r.rank}</span><span class="la">${r.avatar}</span><div class="ln"><b class="trunc">${esc(r.name)}</b><span class="lsc">${I("arrowUp",11,3)}${r.coins}</span></div>${dlt(r)}</div>`).join("")}
${inTop?"":`<div class="lgap" aria-hidden="true"><i></i><i></i><i></i></div><p class="lyl">Your position</p><div class="lr me"><span class="rk">#${PROFILE.rank}</span><span class="la">${PROFILE.avatar}</span><div class="ln"><b>You</b><span class="lsc">${I("arrowUp",11,3)}${S.coins}</span></div><span class="lout">Outside top ${TOPN}</span></div>`}</div></div></div>`};
function crownAv(){return `<div class="cgav"><i class="cgcr">${I("crown",42,2)}</i>${PROFILE.avatar}</div>`}
function diamond(inner){return `<div class="cgb"><i class="cgl"></i><div class="dia"><div class="di">${inner}</div></div><i class="cgl r"></i></div>`}
