// src/items/item-stats.js — itemStat(): stat value of an item including forge upgrades.
import { ITEMS } from '../data/items.js';

export function itemStat(id,q,up){const b=((ITEMS[id]||{}).stats||{})[q]||0,l=(up&&up[id])||0;return b>0?b+Math.ceil(b*.15*l):b} // BLACKSMITH: +15% per level
