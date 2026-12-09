"use strict";
/* ---------- assets ---------- */
const IMG={w1:"afg-welcome-1.webp",w2:"afg-welcome-2.webp",w3:"afg-welcome-3.webp",w4:"afg-welcome-4.webp",w5:"afg-welcome-5.webp",login:"afg-login.png",home:"afg-home.webp"};
Object.values(IMG).forEach(u=>{const im=new Image();im.src=u});
/* ---------- P4B · backend configuration (the ONLY two things to fill in) ----------
   AFG_API    : base URL of your backend (Cloudflare Worker / Supabase Edge Function), no trailing slash.
                Empty = backend not connected: the app treats everyone as NOT subscribed, premium media cannot be
                created, and the AI limit falls back to the old on-device counter (NOT secure). See P4B_CHANGES.md.
   TG_BUY_READY: set true only after the bot (@AFG_GuideBot) handles /start buy_<packageId>_<price>. */
const AFG_API="";
const TG_BUY_READY=false;
const FREE_AI=15;
