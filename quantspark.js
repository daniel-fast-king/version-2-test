"use strict";
/* ---------- QuantSpark / Rewards Center ----------
   Real data only: S.coins, S.history, S.claimed, PROFILE.*, GOAL_LV and the existing earn rules
   (tasks +30/+20/+10 via H.claim, practice test 8 per correct answer + 10 bonus, daily streak).
   The app has no redeemable reward catalogue, so "Available rewards" shows an honest empty state. */
const EARN_TASKS=[["email","Verify email via Telegram bot",30,"gift"],["tg","Join Telegram channel",20,"gift"],["ig","Follow on Instagram",10,"cam"]];
function actRow(h){const n=+h.amount||0,neg=n<0;return `<div class="rca"><span class="sic">${I(neg?"dash":"link",14,2.4)}</span><div class="f1"><b class="trunc">${esc(h.label)}</b><small class="mut">${esc(h.when||"")}</small></div><b class="rcn${neg?" neg":""}">${neg?"":"+"}${n}</b></div>`}
function prRow(label,val,pct,sub){return `<div class="rcp"><div class="row" style="justify-content:space-between;font-size:.82rem;font-weight:800"><span>${label}</span><span class="mut">${val}</span></div><div class="qbar"><i style="width:${Math.max(0,Math.min(100,pct))}%"></i></div>${sub?`<small class="mut">${sub}</small>`:""}</div>`}
V.spark=()=>{
 const coins=S.coins,pct=Math.min(100,Math.round(coins/GOAL_LV*100)),hist=S.history.slice(0,8),
  done=EARN_TASKS.filter(r=>S.claimed[r[0]]).length,si=streakInfo(),nxt=STREAK_MS.find(m=>m>si.best);
 return `<div class="scr">${topBar("QUANTSPARK")}<div class="px st">
<div class="rch"><div class="rcl">Available balance</div><div class="rcb"><span class="num" data-cu="${coins}">${coins}</span><small>sparks</small></div>
<div class="rcg"><div class="row" style="justify-content:space-between;font-size:.8rem;font-weight:800"><span>${PROFILE.level}</span><span>${coins >= GOAL_LV ? "Scholar goal reached" : `${GOAL_LV-coins} to Scholar`}</span></div><div class="qbar"><i style="width:${pct}%"></i></div></div>
<div class="rcq"><button data-a="rcgo" data-v="rcearn">${I("plus",15,2.6)}Ways to earn</button><button data-a="tab" data-v="board">${I("trophy",15)}Rank #${PROFILE.rank}</button></div></div>
<section class="rcs"><h2 class="disp">Recent activity</h2>${hist.length?`<div class="card rcl2">${hist.map(actRow).join("")}</div>`:`<div class="card rce"><span>${I("clock",22)}</span><b>No activity yet</b><p class="mut">Sparks you earn or spend will show up here.</p></div>`}</section>
<section class="rcs" id="rcearn"><h2 class="disp">Ways to earn</h2>
${EARN_TASKS.map(r=>`<div class="card row gap3 rct"><span class="ic" style="width:44px;height:44px;border-radius:15px;${r[3]==="cam"?"background:var(--p);color:var(--p-fg)":"background:var(--a);color:var(--a-fg)"}">${I(r[3],19)}</span><div class="f1"><b>${r[1]}</b><p class="mut">+${r[2]} sparks</p></div>${S.claimed[r[0]]?`<span class="pill" style="background:var(--s2)">${I("check",12,3)}Done</span>`:`<button class="pill rcgo" data-a="claim" data-v="${r[0]}" data-n="${r[2]}" aria-label="${r[1]}, earn ${r[2]} sparks">Go</button>`}</div>`).join("")}
<button class="card row gap3 rct" data-a="test"><span class="ic" style="width:44px;height:44px;border-radius:15px;background:var(--s2)">${I("flask",19)}</span><div class="f1"><b>Finish a practice test</b><p class="mut">8 sparks per correct answer, plus a 10 bonus</p></div><span class="mut">${I("chevR",16)}</span></button>
<button class="card row gap3 rct" data-a="go" data-v="streak"><span class="ic" style="width:44px;height:44px;border-radius:15px;background:var(--s2)">${I("flame",19)}</span><div class="f1"><b>Keep your daily streak</b><p class="mut">Check in every day to earn streak sparks</p></div><span class="mut">${I("chevR",16)}</span></button></section>
<section class="rcs"><h2 class="disp">Available rewards</h2><div class="card rce"><span>${I("gift",22)}</span><b>Nothing to redeem yet</b><p class="mut">Your sparks are safe. Rewards you can spend them on will appear here once they are released.</p></div></section>
<section class="rcs"><h2 class="disp">Achievements</h2><div class="card rcpl">
${prRow("Scholar level",`${Math.min(coins,GOAL_LV)} / ${GOAL_LV}`,pct,coins>=GOAL_LV?"Goal reached":`${GOAL_LV-coins} sparks to go`)}
${prRow("Earning tasks",`${done} / ${EARN_TASKS.length}`,done/EARN_TASKS.length*100,done===EARN_TASKS.length?"All tasks claimed":"")}
${prRow("Best streak",`${si.best} day${si.best===1?"":"s"}`,nxt?si.best/nxt*100:100,nxt?`Next milestone: ${nxt} days`:"All milestones reached")}
</div></section></div></div>`};
V.rewards=V.spark;
