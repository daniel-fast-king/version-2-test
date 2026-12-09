"use strict";
const LTABS=[["notes","Materials","notebook"],["slides","Slides","pres"],["short","Short","file"],["pod","Media","head"]];
const LTITLE={notes:"Materials",slides:"Slides",short:"Short notes",pod:"Podcast & Video"};
V.library=p=>{const k=p.k||"notes";return `<div class="scr">${topBar("LIBRARY")}<div class="px"><p class="eyebrow">Pocket library</p><h1 class="disp" style="font-size:2rem;margin-top:6px"><span style="font-weight:500">Study</span> ${LTITLE[k]}</h1><div class="ltabs">${LTABS.map(x=>`<button class="${k===x[0]?"on":""}" data-a="ltab" data-v="${x[0]}">${I(x[2],15)}${x[1]}</button>`).join("")}</div>${k==="pod"?mdView():`<div class="st" style="margin-top:6px">${LIB.filter(i=>i.kind===k).map(itemRow).join("")}</div>`}</div></div>`};
