// src/ui/shop-menu.js — shop menu (buy/sell).
import { SYM } from '../config/hud.js';
import { ITEMS } from '../data/items.js';
import { MP, mpSend } from '../multiplayer/multiplayer.js';
import { P, S, cur, setCur } from '../core/state.js';
import { ui } from './dialogs.js';
import { byUtil, chips, inSub, nm, st } from './item-format.js';
import { tr } from '../i18n/i18n.js';

export let SH=null;
export function openShop(sh,tab='buy'){SH=sh;if(MP.on&&S&&!S.lobby&&!MP.shopRx&&!MP.shopOn){MP.shopOn=1;mpSend('shop',{o:1,i:S.blds.indexOf(sh)})}setCur(()=>openShop(sh,tab));const own=Object.keys(P.inv).filter(k=>P.inv[k]>0);
 ui(`<div class="p nav"><h3>${tr('shop.title')} ${SYM.gold} ${P.gold}</h3>${['buy','sell'].map(k=>`<button ${k==tab?'disabled':''} onclick="openShop(SH,'${k}')">${tr('shop.tabs.'+k)}</button>`).join('')}<button class="x" onclick="closeUI()">${tr('menu.leave')}</button></div><div class="p">`+
 chips(tab)+(tab=='buy'?sh.stock.filter(k=>inSub('buy',k)).sort(byUtil).map(k=>`<div class="row"><span>${nm(k)} ${st(k)||ITEMS[k].desc||''}</span><button onclick="A.buy('${k}')">${ITEMS[k].price}${SYM.gold}</button></div>`).join(''):own.filter(k=>inSub('sell',k)).sort(byUtil).map(k=>`<div class="row"><span>${nm(k)} x${P.inv[k]}</span><button onclick="A.sell('${k}')">${ITEMS[k].price>>1}${SYM.gold}</button></div>`).join('')||tr('shop.nothingToSell'))+`</div>`)}
