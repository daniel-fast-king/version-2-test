"use strict";
/* ---------- state ---------- */
const KEY="afg_app_state_v2";
const S={stack:[],theme:"dark",lang:"en",goal:60,size:"md",coins:PROFILE.coins,downloads:{"notes-0":"saved"},bookmarks:[{id:"notes-0",title:"Physics Ch1 · Motion & Kinematics",kind:"notes",spot:"Page 2"}],readAnn:{},claimed:{},aiUsed:0,aiDay:"",history:[{id:"c1",label:"Physics practice test",amount:42,when:"Today"},{id:"c2",label:"Daily check-in streak",amount:5,when:"Today"},{id:"c3",label:"Math Ch3 quiz",amount:28,when:"Yesterday"}],chats:[],bi:false,qa:{},authed:false,onboarded:false,
 ui:{drawer:false,modal:null,ai:false,timed:false,dock:false}};
const persist=["theme","lang","goal","size","coins","downloads","bookmarks","readAnn","claimed","aiUsed","aiDay","history","chats","bi","qa","authed","onboarded"];
function save(){try{const o={};persist.forEach(k=>o[k]=S[k]);localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
function load(){try{const o=JSON.parse(localStorage.getItem(KEY)||"null");if(o)persist.forEach(k=>{if(o[k]!==undefined)S[k]=o[k]})}catch(e){}}
