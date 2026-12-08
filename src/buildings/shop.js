// src/buildings/shop.js — Shop building.
import { R } from '../core/utils.js';
import { BY } from '../config/screen.js';
import { box, crc, txt } from '../render/ink.js';
import { ITEMS } from '../data/items.js';
import { Building, SHOPTAKEN } from './building.js';
import { MP } from '../multiplayer/multiplayer.js';
import { say } from '../ui/messages.js';
import { openShop } from '../ui/shop-menu.js';
import { tr } from '../i18n/i18n.js';

export class Shop extends Building{constructor(x){super(x,{name:'SHOP',skin:'shop',col:'#c4ab92'});const pool=Object.keys(ITEMS).filter(k=>ITEMS[k].shop&&(MP.on||!SHOPTAKEN.has(k)));this.stock=pool.sort(()=>R()-.5).slice(0,5);this.stock.forEach(k=>SHOPTAKEN.add(k));this.stock.push('potion_hp','potion_big','potion_str','potion_spd','potion_haste')}
 deco(x){box(x-this.w/2-4,BY-this.h-10,this.w+8,26,'#c4ab92',5);txt(tr('buildings.sign.shop'),x,BY-this.h+10,17,'#000','center');crc(x-22,BY-70,15,'#7a5a3a');crc(x-22,BY-70,9,'#9cd')}interact(){say(tr('buildings.shopHello'));openShop(this)}}
