// src/ui/menu.js — main menu tabs (equip, loadout, tree, stats, items, controls).
import { $ } from '../core/utils.js';
import { STATS, stCost } from '../config/gameplay.js';
import { c } from '../core/canvas.js';
import { SYM } from '../config/hud.js';
import { SLOTS } from '../config/asset-contract.js';
import { drawEnt } from '../render/draw-entity.js';
import { ITEMS } from '../data/items.js';
import { ABIL } from '../abilities/abilities.js';
import { P, cur, setCur } from '../core/state.js';
import { ui } from './dialogs.js';
import { byUtil, chips, inSub, nm, sndBtns, st } from './item-format.js';
import { loadoutHTML, tip, treeHTML } from './skill-menus.js';
import { controlsHTML } from './controls-menu.js';
import { tr, lang } from '../i18n/i18n.js';
import { LANGUAGES } from '../config/languages.js';

export function tabs(t){return `<div class="p nav">${['equip','loadout','tree','stats','items','controls'].map(k=>`<button ${k==t?'disabled':''} onclick="menu('${k}')">${tr('menu.tabs.'+k)}</button>`).join('')}${sndBtns()}<button onclick="A.lang()">🌐 ${LANGUAGES[lang()].name}</button><button class="x" onclick="closeUI()">${tr('menu.close')}</button><button class="x" onclick="A.quit()">${tr('menu.quit')}</button> <b>${SYM.gold} ${P.gold} · ${tr('hud.lv')}${P.lvl} · ${SYM.pt}${P.pt} ${SYM.sp}${P.sp}</b></div>`}
export function menu(t){setCur(()=>menu(t));let h=tabs(t);
 if(t=='equip'){const dl=(k,sl)=>{const cu=P.equip[sl]?(ITEMS[P.equip[sl]].stats||{}):{},nw=ITEMS[k].stats||{};return STATS.filter(x=>(nw[x]||0)!=(cu[x]||0)).map(x=>{const d=(nw[x]||0)-(cu[x]||0);return `<span style="color:${d>0?'#7f7':'#f77'}">${tr('stats.'+x).toLowerCase()}${d>0?'+':''}${d}</span>`}).join(' ')};
  h+=`<div class="p" style="display:flex;gap:12px;flex-wrap:wrap"><div class="stk" style="width:190px"><canvas id="pv" width="180" height="210" style="background:#cfe9f3;border:4px solid #000;border-radius:12px;width:180px"></canvas>${STATS.map(x=>`<div class="row"><span>${tr('stats.'+x)}</span><b>${P.stat(x)}</b></div>`).join('')}<div class="row"><span>${tr('stats.hp')}</span><b>${P.maxHp}</b></div></div><div style="flex:1;min-width:260px">`+SLOTS.map(sl=>{const e=P.equip[sl],o=Object.keys(P.inv).filter(k=>P.inv[k]>0&&ITEMS[k].slot==sl);return `<div class="row" style="background:#0004;border-radius:8px;padding:4px 6px;margin-top:6px"><b style="width:74px">${tr('slots.'+sl)}</b><span style="flex:1">${e?nm(e)+' <small>'+st(e)+(ITEMS[e].abil?' ✨'+ABIL[ITEMS[e].abil].name:'')+'</small>':'<i>'+tr('menu.empty')+'</i>'}</span>${e?`<button class="x" onclick="A.un('${sl}')">✕</button>`:''}</div>`+o.map(k=>`<div class="row tip" ${ITEMS[k].abil?`data-t="${tip(ITEMS[k].abil)}"`:''} style="padding-left:16px"><span>${nm(k)} x${P.inv[k]} <small>${dl(k,sl)}${ITEMS[k].abil?' ✨'+ABIL[ITEMS[k].abil].name:''}</small></span><button onclick="A.eq('${k}')">${tr('menu.equip')}</button></div>`).join('')}).join('')+`</div></div>`}
 if(t=='controls')h+=controlsHTML();
 if(t=='loadout')h+=loadoutHTML();if(t=='tree')h+=treeHTML();
 if(t=='stats')h+=`<div class="p"><h3>${tr('menu.statsTitle',{pts:SYM.pt+' '+P.pt})}</h3>`+STATS.map(s=>`<div class="row"><span style="width:60%">${tr('stats.'+s)}: <b>${P.stat(s)}</b> <small>(${tr('menu.base',{n:P.base[s]})})</small><div class="bar"><i style="width:${Math.min(100,P.stat(s)*2.5)}%"></i></div></span><button ${P.pt<stCost(P.base[s])?'disabled':''} onclick="A.st('${s}')">+1 (${stCost(P.base[s])})</button></div>`).join('')+`<div>${tr('menu.statsHelp',{hp:P.maxHp})}</div></div>`;
 if(t=='items')h+=`<div class="p"><h3>${tr('menu.bag')}</h3>${chips('items')}`+(Object.keys(P.inv).filter(k=>P.inv[k]>0&&inSub('items',k)).sort(byUtil).map(k=>`<div class="row"><span>${nm(k)} x${P.inv[k]} ${ITEMS[k].desc||st(k)}</span>${ITEMS[k].use?`<button onclick="A.us('${k}')">${tr('menu.use')}</button>`:''}</div>`).join('')||tr('menu.bagEmpty'))+`</div>`;
 ui(h);if(t=='equip'){const p=$('#pv');c.save();drawEnt({...P,vx:0,swing:0,hit:0,face:1,t:0},90,190,1.5,p.getContext('2d'));c.restore()}}
