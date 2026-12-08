// src/items/forge.js — forgeCost(): gold and material cost of a forge upgrade.
import { ITEMS } from '../data/items.js';
import { coreOf } from './sets.js';

export const forgeCost=(k,l)=>({gold:Math.ceil(ITEMS[k].price*(coreOf(k)?.5:.3)*(l+1)),mat:coreOf(k),n:l+1});
