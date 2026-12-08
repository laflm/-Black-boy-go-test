// src/ui/arcade-menu.js — arcade menu (craft/dismantle/boss crafts).
import { ITEMS } from '../data/items.js';
import { RECIPES } from '../data/recipes.js';
import { ABIL } from '../abilities/abilities.js';
import { P, cur, setCur } from '../core/state.js';
import { ui } from './dialogs.js';
import { byUtil, chips, inSub, nm } from './item-format.js';
import { tr } from '../i18n/i18n.js';

export const isBossR=r=>Object.keys(r.need).some(k=>/^core/.test(k)); // boss crafts = recipes that use a boss core
export function openArcade(tab='craft'){setCur(()=>openArcade(tab));const inv=k=>P.inv[k]||0;
 ui(`<div class="p nav"><h3>${tr('arcade.title')}</h3>${['craft','boss','dismantle'].map(k=>`<button ${k==tab?'disabled':''} onclick="openArcade('${k}')">${tr('arcade.tabs.'+k)}</button>`).join('')}<button class="x" onclick="closeUI()">${tr('menu.leave')}</button></div><div class="p">`+
 chips(tab)+(tab!='dismantle'?RECIPES.map((r,i)=>(tab=='boss')!=isBossR(r)||!inSub(tab,r.out)?'':(r.lv||0)>P.prog?'':`<div class="row"><span>${nm(r.out)}${ITEMS[r.out].abil?' ✨'+ABIL[ITEMS[r.out].abil].name:''} ← ${Object.entries(r.need).map(([k,n])=>nm(k)+' '+inv(k)+'/'+n).join(', ')}</span><button ${Object.entries(r.need).some(([k,n])=>inv(k)<n)?'disabled':''} onclick="A.craft(${i})">${tr('arcade.craft')}</button></div>`).join(''):
 (Object.keys(P.inv).filter(k=>P.inv[k]>0&&ITEMS[k].slot&&inSub('dismantle',k)).sort(byUtil).map(k=>`<div class="row"><span>${nm(k)} x${P.inv[k]}</span><button onclick="A.dis('${k}')">${tr('arcade.dismantle')}</button></div>`).join('')||tr('arcade.noDismantle')))+`</div>`)}
