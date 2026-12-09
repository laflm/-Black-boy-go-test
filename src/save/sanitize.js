// src/save/sanitize.js — cleans an old save when content was removed from the game (items, abilities, levels):
// unknown items leave the bag / equipment / forge levels, unknown abilities leave the skills, progress is capped
// to the levels that exist. Called by load() before the player is created, so old saves never crash the game.
import { ITEMS } from '../data/items.js';
import { ABIL } from '../abilities/abilities.js';
import { LEVELS } from '../data/levels.js';
import { PLAYER_START } from '../config/gameplay.js';
import { baseId, isInstance, registerInstance, newInstance } from '../items/instances.js';

export function sanitizeSave(o){
 if(!o||typeof o!=='object')return o;
 // upgraded copies "<id>~<n>" must exist in ITEMS before the checks below
 for(const k of [...Object.keys(o.inv||{}),...Object.values(o.equip||{}),...Object.keys(o.up||{})])if(isInstance(k))registerInstance(k);
 const keep=(obj,ok)=>{if(obj&&typeof obj=='object')for(const k of Object.keys(obj))if(!ok(k,obj[k]))delete obj[k]};
 keep(o.inv,k=>!!ITEMS[k]);
 keep(o.equip,(slot,id)=>!!ITEMS[id]&&ITEMS[id].slot===slot);
 keep(o.up,k=>!!ITEMS[k]);
 keep(o.al,k=>!!ABIL[k]);keep(o.unl,k=>!!ABIL[k]);
 // old saves: an upgrade on an item id applied to every copy -> give each copy its own upgraded instance
 if(o.up){o.inv=o.inv||{};o.equip=o.equip||{};for(const b of Object.keys(o.up)){if(isInstance(b)||!(o.up[b]>0))continue;const lvl=o.up[b];delete o.up[b];
  for(const s of Object.keys(o.equip))if(o.equip[s]===b){const k=newInstance(o,b);o.equip[s]=k;o.up[k]=lvl}
  for(let n=o.inv[b]||0;n>0;n--){const k=newInstance(o,b);o.inv[k]=1;o.up[k]=lvl}delete o.inv[b]}}
 if(Array.isArray(o.slots)){const def=PLAYER_START().slots;o.slots=o.slots.map((a,i)=>ABIL[a]&&!ABIL[a].passive?a:def[i]||def[0])}
 if(typeof o.prog==='number')o.prog=Math.max(0,Math.min(o.prog,LEVELS.length));
 if(typeof o.cur==='number')o.cur=Math.max(0,Math.min(o.cur,LEVELS.length-1));
 return o;
}
