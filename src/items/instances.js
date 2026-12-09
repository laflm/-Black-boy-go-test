// src/items/instances.js — unique item copies. A forge upgrade turns ONE copy into its own item "<id>~<n>"
// (e.g. "sword~3") with its own level in P.up; the other copies of the same item are not changed.
// An instance reads everything (name, stats, slot, set, look, price...) from its base item.
import { ITEMS } from '../data/items.js';

export const SEP='~';
export const baseId=k=>typeof k==='string'?k.split(SEP)[0]:k;
export const isInstance=k=>typeof k==='string'&&k.includes(SEP);
// makes ITEMS[key] exist for an instance key (hidden from Object.keys(ITEMS), so shops and chests never list it)
export function registerInstance(k){if(ITEMS[k])return true;const b=ITEMS[baseId(k)];if(!isInstance(k)||!b)return false;
 Object.defineProperty(ITEMS,k,{value:Object.create(b),enumerable:false,configurable:true,writable:true});return true}
// new unique copy of base item id for player p
export function newInstance(p,id){const b=baseId(id);let n=(p.uid|0)+1;while(ITEMS[b+SEP+n])n++;p.uid=n;const k=b+SEP+n;registerInstance(k);return k}
// every item key the player has (equipped or in the bag), base ids and instances
export const allOwnedKeys=p=>[...new Set([...Object.values(p.equip||{}),...Object.keys(p.inv||{}).filter(k=>p.inv[k]>0)])];
// an instance that left the bag (sold, dismantled) is forgotten, with its forge level
export function dropIfEmpty(p,k){if(isInstance(k)&&!(p.inv[k]>0)&&!Object.values(p.equip).includes(k)){delete p.inv[k];if(p.up)delete p.up[k]}}
