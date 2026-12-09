"use strict";
/* ---------- Streak page ----------
   Only real data is used: PROFILE.streak (current), PROFILE.bestStreak (personal record) and the
   existing coin history (to know whether today's check-in already happened).
   Calendar days are DERIVED from the current streak length (a streak is, by definition, consecutive
   days). Days before the streak are shown as "no record" - nothing is invented. */
const STREAK_MS=[3,7,14,30,60,100];
const DAYL=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
function streakInfo(){
 const cur=Math.max(0,PROFILE.streak|0),best=Math.max(PROFILE.bestStreak|0,cur);
 const done=S.history.some(h=>/check-in/i.test(h.label)&&(h.when==="Today"||h.when==="Just now"));
 const today=new Date();today.setHours(0,0,0,0);
 const end=new Date(today);if(!done)end.setDate(end.getDate()-1);
 const start=new Date(end);start.setDate(start.getDate()-(cur-1));
 return{cur,best,done,today,end,start}}
const sameDay=(a,b)=>a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();
function dayState(d,si){if(d>si.today)return"fut";if(si.cur>0&&d>=si.start&&d<=si.end)return"on";if(sameDay(d,si.today))return"td";return""}
function skCal(v){
 const si=streakInfo(),t0=si.today;let out="",n=0;
 if(v==="month"){
  const y=t0.getFullYear(),m=t0.getMonth(),first=(new Date(y,m,1).getDay()+6)%7,dim=new Date(y,m+1,0).getDate();
  let cells="";for(let i=0;i<first;i++)cells+=`<i class="e"></i>`;
  for(let k=1;k<=dim;k++){const d=new Date(y,m,k),st=dayState(d,si);if(st==="on")n++;cells+=`<i class="${st}${sameDay(d,t0)?" now":""}" aria-label="${k}${st==="on"?", streak day":""}"><b>${k}</b></i>`}
  return `<div class="skh"><b class="disp">${new Date(y,m,1).toLocaleString("en",{month:"long"})} ${y}</b><span class="mut">${n} streak day${n===1?"":"s"}</span></div><div class="skm"><div class="skw">${DAYL.map(x=>`<span>${x[0]}</span>`).join("")}</div><div class="skg">${cells}</div></div>`}
 const mon=new Date(t0);mon.setDate(t0.getDate()-((t0.getDay()+6)%7));
 let cells="";for(let i=0;i<7;i++){const d=new Date(mon);d.setDate(mon.getDate()+i);const st=dayState(d,si);if(st==="on")n++;
  cells+=`<div class="skd ${st}${sameDay(d,t0)?" now":""}"><small>${DAYL[i]}</small><span>${st==="on"?I("check",16,3.2):d.getDate()}</span></div>`}
 return `<div class="skh"><b class="disp">This week</b><span class="mut">${n} of 7 days</span></div><div class="skwk">${cells}</div>`}
const skLeg=()=>`<div class="skl"><span><i class="on"></i>Streak day</span><span><i class="td"></i>Today</span><span><i></i>No record</span></div>`;
V.streak=p=>{const si=streakInfo(),{cur,best}=si,v=p.v||"week",nxt=STREAK_MS.find(m=>m>cur),
 toBest=best-cur;
 return `<div class="scr">${topBar("STREAK")}<div class="px st">
<div class="skhero"><div class="skfl">${I("flame",34,2.2)}</div><div class="skn"><span class="num" data-cu="${cur}">${cur}</span><small>day streak</small></div><p class="sksub">${cur===0?"Study today to start a new streak.":si.done?"Today is done. Come back tomorrow to keep it going.":"Study today to keep your streak alive."}</p></div>
<div class="sks"><div class="card"><small>Current</small><b class="num">${cur}</b><span class="mut">day${cur===1?"":"s"}</span></div><div class="card rec"><small>Personal record</small><b class="num">${best}</b><span class="mut">day${best===1?"":"s"}</span></div></div>
<div class="card skrp"><div class="row" style="justify-content:space-between;font-size:.8rem;font-weight:800"><span>${cur>=best?"You are at your record":`${toBest} day${toBest===1?"":"s"} to beat your record`}</span><span class="mut">${cur} / ${best}</span></div><div class="qbar"><i style="width:${best?Math.min(100,cur/best*100):0}%"></i></div></div>
<div class="card skcard"><div class="seg sktabs"><button class="${v==="week"?"on":""}" data-a="sktab" data-v="week">Week</button><button class="${v==="month"?"on":""}" data-a="sktab" data-v="month">Month</button></div><div id="skcal">${skCal(v)}</div>${skLeg()}<p class="sknote">Only your current streak is stored on this device, so days before it show as no record.</p></div>
<div class="card skms"><div class="skh"><b class="disp">Milestones</b><span class="mut">${STREAK_MS.filter(m=>best>=m).length} of ${STREAK_MS.length} reached</span></div>
${nxt?`<div class="sknx"><div class="row" style="justify-content:space-between;font-size:.8rem;font-weight:800"><span>Next: ${nxt}-day streak</span><span class="mut">${nxt-cur} to go</span></div><div class="qbar"><i style="width:${Math.min(100,cur/nxt*100)}%"></i></div></div>`:`<p class="mut" style="font-size:.8rem;margin-top:10px">Every milestone reached. Legend.</p>`}
<div class="skb">${STREAK_MS.map(m=>{const got=best>=m,isNow=cur>=m;return `<div class="${got?"got":""}"><span>${I(got?"trophy":"lock",18,2.2)}</span><b class="num">${m}</b><small>${got?(isNow?"Active":"Reached"):"Locked"}</small></div>`}).join("")}</div></div>
<div class="cgbt" style="margin-top:14px"><button class="btn btn-a" data-a="test">${I("play",14)}Practice now</button><button class="btn btn-o" data-a="go" data-v="spark">${I("link",14,2.4)}Rewards</button></div></div></div>`};
