// src/ui/forge-menu.js — forge (blacksmith) menu.
import { SYM } from '../config/hud.js';
import { ITEMS } from '../data/items.js';
import { coreOf, owned } from '../items/sets.js';
import { forgeCost } from '../items/forge.js';
import { P, cur, setCur } from '../core/state.js';
import { ui } from './dialogs.js';
import { byUtil, chips, ico, inSub, nm, st } from './item-format.js';
import { tr } from '../i18n/i18n.js';
import { baseId } from '../items/instances.js';

// one row per equipped item + one row per bag entry (plain copies are stacked, upgraded copies are unique)
export function openForge(){setCur(openForge);const rows=[...Object.values(P.equip).map(k=>({k,src:'eq'})),...Object.keys(P.inv).filter(k=>P.inv[k]>0&&ITEMS[k]&&ITEMS[k].slot).map(k=>({k,src:'inv',n:P.inv[k]}))].filter(r=>inSub('forge',baseId(r.k))).sort((a,b)=>byUtil(baseId(a.k),baseId(b.k)));
 ui(`<div class="p nav"><h3>${tr('forge.title')} ${SYM.gold} ${P.gold}</h3><small>${tr('forge.help')}</small> <button class="x" onclick="closeUI()">${tr('menu.leave')}</button></div><div class="p">${chips('forge')}`+(rows.map(({k,src,n})=>{const b=baseId(k),l=P.up[k]||0,co=coreOf(b),cost=forgeCost(b,l),eq=src=='eq',spare=(P.inv[b]||0)-(!eq&&k===b?1:0);
  return `<div class="row"><span>${nm(k)}${n>1?' x'+n:''} ${eq?'<small>'+tr('forge.equipped')+'</small>':''} <small>${st(k)}</small></span><span>${l>=10?'MAX':`<button onclick="A.upg('${k}','gold','${src}')">+${l+1}: ${cost.gold}${SYM.gold}${co?' + '+ico(co)+'x'+cost.n:''}</button>${!co&&spare>=1?`<button onclick="A.upg('${k}','merge','${src}')">${tr('forge.merge')}</button>`:''}`}</span></div>`}).join('')||tr('forge.nothing'))+`</div>`)}
