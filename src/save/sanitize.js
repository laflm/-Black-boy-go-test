// src/save/sanitize.js — cleans an old save when content was removed from the game (items, abilities, levels):
// unknown items leave the bag / equipment / forge levels, unknown abilities leave the skills, progress is capped
// to the levels that exist. Called by load() before the player is created, so old saves never crash the game.
import { ITEMS } from '../data/items.js';
import { ABIL } from '../abilities/abilities.js';
import { LEVELS } from '../data/levels.js';
import { PLAYER_START } from '../config/gameplay.js';

export function sanitizeSave(o){
 if(!o||typeof o!=='object')return o;
 const keep=(obj,ok)=>{if(obj&&typeof obj=='object')for(const k of Object.keys(obj))if(!ok(k,obj[k]))delete obj[k]};
 keep(o.inv,k=>!!ITEMS[k]);
 keep(o.equip,(slot,id)=>!!ITEMS[id]&&ITEMS[id].slot===slot);
 keep(o.up,k=>!!ITEMS[k]);
 keep(o.al,k=>!!ABIL[k]);keep(o.unl,k=>!!ABIL[k]);
 if(Array.isArray(o.slots)){const def=PLAYER_START().slots;o.slots=o.slots.map((a,i)=>ABIL[a]&&!ABIL[a].passive?a:def[i]||def[0])}
 if(typeof o.prog==='number')o.prog=Math.max(0,Math.min(o.prog,LEVELS.length));
 if(typeof o.cur==='number')o.cur=Math.max(0,Math.min(o.cur,LEVELS.length-1));
 return o;
}
