// src/ui/skill-menus.js — skill tree and loadout screens, ability descriptions.
import { NSKILL, upCost } from '../config/gameplay.js';
import { SYM } from '../config/hud.js';
import { ITEMS } from '../data/items.js';
import { SETS } from '../data/sets.js';
import { setPieces, setSlots } from '../items/sets.js';
import { ABIL } from '../abilities/abilities.js';
import { TREE } from '../data/skill-tree.js';
import { P } from '../core/state.js';
import { ico } from './item-format.js';
import { keyName } from '../input/bindings.js';
import { tr } from '../i18n/i18n.js';

export function depth(id){return TREE[id].req?1+depth(TREE[id].req):0}
export const ITEMABIL=['storm','voidpull','meteor','drain','orbital','flood','takeover'];
export const ABILDESC={}; // texts: abilities.<id>.desc in src/i18n/lang/*.js (filled by src/i18n/bind-data.js) // hover texts
export const tip=id=>tr('tree.tip',{desc:ABILDESC[id],cd:(ABIL[id].cd/(1+P.stat('haste')*.05)).toFixed(1),lvl:P.al[id]||1});
export function treeHTML(){const kids=id=>Object.keys(TREE).filter(k=>TREE[k].req==id),roots=Object.keys(TREE).filter(k=>!TREE[k].req);
 const card=id=>{const T=TREE[id]||{},B=ABIL[id],ok=P.unl[id]||(!TREE[id]&&P.seen[id]),can=!T.req||P.unl[T.req];P.al[id]=P.al[id]||1;
  return `<div class="p tip tn" data-t="${tip(id)}" style="margin:4px 0;opacity:${ok||can?1:.55}"><b>${B.icon} ${B.name}</b> ${ok?tr('hud.lv').toLowerCase()+P.al[id]:'🔒'}<br><small>${T.desc||tr('tree.setSkillNote')}${T.req?' · '+tr('tree.needs',{name:ABIL[T.req].name}):''}</small><br>`+(ok?`<button ${P.sp<upCost(P.al[id])?'disabled':''} onclick="A.up('${id}')">${tr('tree.upgrade')} ${upCost(P.al[id])}${SYM.sp}</button>`:`<button ${!can||P.sp<T.cost?'disabled':''} onclick="A.ul('${id}')">${tr('tree.unlock')} ${T.cost}${SYM.sp}</button>`)+`</div>`};
 const br=id=>{const k=kids(id);return `<div class="br">${card(id)}${k.length?`<div class="ch">${k.map(br).join('')}</div>`:''}</div>`};const xt=ITEMABIL.filter(id=>P.seen[id]);
 return `<div class="p"><h3>${tr('tree.title',{pts:SYM.sp+' '+P.sp})}</h3>${roots.map(br).join('')}</div>`+(xt.length?`<div class="p"><h3>${tr('tree.bossSkills')}</h3><div style="display:flex;flex-wrap:wrap;gap:6px">${xt.map(card).join('')}</div></div>`:'')}
export function setInfo(){return Object.keys(SETS).map(k=>{const pc=setPieces(k),eq=Object.values(P.equip),sl=setSlots(k),n=sl.filter(q=>{const it=ITEMS[P.equip[q]];return it&&it.set==k}).length,own=pc.filter(x=>eq.includes(x)||P.inv[x]>0).length;return `<div class="row tip" data-t="${tip(SETS[k].abil)}"><span>${SETS[k].name}: ${pc.map(x=>ico(x)).join('')} ${tr('tree.setProgress',{n:'<b>'+n+'/'+sl.length+'</b>',own})}</span><span>${ABIL[SETS[k].abil].icon} ${ABIL[SETS[k].abil].name}${n==sl.length?' ✅':''}</span></div>`}).join('')}
export function loadoutHTML(){return `<div class="p"><h3>${tr('loadout.title',{n:NSKILL})}</h3>`+P.slots.map((id,i)=>`<div class="row tip" data-t="${tip(id)}"><b>${keyName(['a1','a2','a3'][i])}</b><span>${ABIL[id].icon} ${ABIL[id].name} ${tr('hud.lv').toLowerCase()}${P.al[id]||1}</span></div>`).join('')+`</div><div class="p"><h3>${tr('loadout.special',{key:keyName('sp')})}</h3>${setInfo()}</div><div class="p"><h3>${tr('loadout.known')}</h3>`+P.abils().map(a=>`<div class="row tip" data-t="${tip(a)}"><span>${ABIL[a].icon} ${ABIL[a].name}${P.unl[a]?'':' '+tr('loadout.fromItem')} · ${tr('loadout.cd',{n:ABIL[a].cd})}</span><span>${P.slots.map((_,i)=>`<button ${P.slots[i]==a?'disabled':''} onclick="A.sl(${i},'${a}')">→${keyName(['a1','a2','a3'][i])}</button>`).join('')}</span></div>`).join('')+`</div>`}
