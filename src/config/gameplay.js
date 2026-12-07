// src/config/gameplay.js — CONFIG — player start kit, revive rules, stats list, ability slots, XP curve and upgrade costs.
// Starting kit of a NEW player (a function so every new game gets fresh objects).
export const PLAYER_START=()=>({name:'Boy',isP:1,gold:50,
 inv:{potion_hp:2,cap:1,wshield:1,tunic:1,boots:1},equip:{weapon:'sword'},
 unl:{melee:1,block:1,magic:1,dodge:1},al:{melee:1,block:1,magic:1,dodge:1},slots:['melee','block','magic'],
 seen:{},nick:'Hero',tap:{},dashCd:0,dvz:0,pt:0,sp:0,prog:0,cur:0,sel:0});
// Online revive: hold E for `hold` seconds next to a downed ally, pay cost(allyLevel) gold, ally gets hpPct of max HP.
// Allies still down at the next stage come back with nextStageHpPct.
export const REVIVE={hold:3,hpPct:.3,nextStageHpPct:.2,cost:l=>30+10*(l||1)};
export const STATS=['str','def','spd','haste','int','acc','chance'];
export const NSKILL=3; // number of equippable ability slots
export const upCost=l=>l; // skill upgrade cost rises with level
export const stCost=b=>1+Math.floor(b/4); // stat upgrade cost rises with stat
// XP needed to go from level l to l+1
export const need=l=>Math.floor(20*Math.pow(l,1.5));
