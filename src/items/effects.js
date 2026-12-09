// src/items/effects.js — turns the declarative `effect` of a consumable (src/data/items.js) into its use() function.
// effect fields: heal (number of HP or 'full'), buff ({stat:value}, 'all' = every stat), time (seconds of the buff).
import { ITEMS, heal } from '../data/items.js';
import { STATS } from '../config/gameplay.js';

export function makeUse(ef){return e=>{if(ef.heal!=null)heal(e,ef.heal==='full'?9999:+ef.heal);
 if(ef.buff)for(const [s,v] of Object.entries(ef.buff))(s==='all'?STATS:[s]).forEach(q=>e.buffs.push({s:q,v:+v,t:+(ef.time||20)}))}}
export function bindItemEffects(){for(const k in ITEMS){const it=ITEMS[k];if(it.effect)it.use=makeUse(it.effect);else if(it.pot&&!it.use)it.use=()=>{}}}
bindItemEffects();
