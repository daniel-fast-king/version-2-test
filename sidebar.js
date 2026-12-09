"use strict";
/* ---------- overlays ---------- */
/* Sidebar = secondary destinations only.
   Already in the bottom bar (so NOT repeated here): Past exams, Leaderboard, Home, Settings, Me.
   The profile card at the top of the sidebar opens Me. */
const NAVG=[
 ["Learning",[["flask","Practice","test"],["notebook","Study library","library"],["brain","Weak spots","weak"]]],
 ["Your progress",[["flame","Streak","streak"],["link","QuantSpark & Rewards","spark"]]],
 ["Your library",[["down","Downloads","downloads"],["bookmark","Bookmarks","bookmarks"]]],
 ["Communication",[["bell","Announcements","announcements",1]]],
 ["Account",[["crown","Subscription packages","plans"],["help","Help & feedback","help"],["info","About","about"],["share","Share app","share"]]]];
function drawer(){const unread=ANN.some(a=>!S.readAnn[a.id]),c=cur().name,here=c==="rewards"?"spark":(c==="plan"||c==="plansub")?"plans":c;
 return `<div class="scrim dsc go" data-a="closedrawer"></div><aside class="drw go" role="dialog" aria-modal="true" aria-label="Menu"><div class="dtop" style="--i:0"><button class="dprof" data-a="nav" data-v="me"><div class="av" style="width:54px;height:54px;font-size:1.6rem">${PROFILE.avatar}</div><div><h2 class="disp">${esc(PROFILE.nickname)}</h2><span class="mut" style="font-size:.85rem;font-weight:700">#${PROFILE.rank} · ${PROFILE.level}</span></div></button><button class="rb" data-a="closedrawer" aria-label="Close">${I("x",16)}</button></div><nav>${NAVG.map((g,gi)=>`<section class="dg" style="--i:${gi+1}"><p class="dl">${t(g[0])}</p>${g[1].map(n=>`<button class="${here===n[2]?"on":""}" data-a="nav" data-v="${n[2]}"${here===n[2]?' aria-current="page"':""}><span class="ni">${I(n[0],18)}</span><span class="nl">${t(n[1])}</span>${n[3]&&unread?`<span class="dot"></span>`:""}</button>`).join("")}</section>`).join("")}</nav><div class="dfoot">King Quant community</div></aside>`}
function openDrawer(){S.ui.drawer=true;$("#dlayer").innerHTML=drawer();$("#app").classList.add("dopen");syncBack()}
function closeDrawer(quiet){const d=$(".drw"),s=$(".dsc");$("#app").classList.remove("dopen");S.ui.drawer=false;if(!quiet)syncBack();if(!d)return;d.classList.add("out");if(s)s.classList.add("out");setTimeout(()=>{if(!S.ui.drawer)$("#dlayer").innerHTML=""},280)}
