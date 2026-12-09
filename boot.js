"use strict";
/* ---------- boot ---------- */
load();aiDayCheck();
S.stack=[{name:!S.onboarded?"welcome":S.authed?"home":"login",params:{}}];
render(true);subLoad();
