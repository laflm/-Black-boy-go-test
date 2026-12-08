// src/ui/forge-menu.js — forge (blacksmith) menu.
import { SYM } from '../config/hud.js';
import { ITEMS } from '../data/items.js';
import { coreOf, owned } from '../items/sets.js';
import { forgeCost } from '../items/forge.js';
import { P, cur, setCur } from '../core/state.js';
import { ui } from './dialogs.js';
import { byUtil, chips, ico, inSub, nm, st } from './item-format.js';

export function openForge(){setCur(openForge);const own=[...new Set([...Object.values(P.equip),...Object.keys(P.inv).filter(k=>P.inv[k]>0)])].filter(k=>ITEMS[k]&&ITEMS[k].slot&&inSub('forge',k)).sort(byUtil);
 ui(`<div class="p nav"><h3>BLACKSMITH ${SYM.gold} ${P.gold}</h3><small>Upgrade gear (+15% stats per level, max +10) with gold, or merge a spare copy. Boss gear needs its Core + gold.</small> <button class="x" onclick="closeUI()">Leave</button></div><div class="p">${chips('forge')}`+(own.map(k=>{const l=P.up[k]||0,co=coreOf(k),cost=forgeCost(k,l),eq=Object.values(P.equip).includes(k);
  return `<div class="row"><span>${nm(k)} ${eq?'<small>(equipped)</small>':''} <small>${st(k)}</small></span><span>${l>=10?'MAX':`<button onclick="A.upg('${k}','gold')">+${l+1}: ${cost.gold}${SYM.gold}${co?' + '+ico(co)+'x'+cost.n:''}</button>${!co&&(P.inv[k]||0)>0&&owned(k)>=2?`<button onclick="A.upg('${k}','merge')">Merge (1 spare copy)</button>`:''}`}</span></div>`}).join('')||'No gear to upgrade.')+`</div>`)}
