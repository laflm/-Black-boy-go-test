// src/items/sets.js — set helpers: pieces of a set, slots a set needs, owned count, core material of an item.
import { ITEMS } from '../data/items.js';
import { COREOF, SETCORE } from '../data/sets.js';
import { P } from '../core/state.js';
import { baseId } from './instances.js';

export const SETP={}; // BOSS SETS: item.set='id'; 3 pieces equipped = special skill on the set-skill action (sp)
export const setPieces=id=>SETP[id]||(SETP[id]=Object.keys(ITEMS).filter(k=>ITEMS[k].set==id));
export const setSlots=id=>[...new Set(setPieces(id).map(k=>ITEMS[k].slot))]; // a set needs ONE item per slot, any item of the set (e.g. either boss weapon)
export const owned=k=>{const b=baseId(k);return Object.values(P.equip).filter(x=>baseId(x)===b).length+Object.keys(P.inv).filter(x=>baseId(x)===b).reduce((n,x)=>n+(P.inv[x]||0),0)}; // copies of an item, upgraded ones included
export const coreOf=k=>COREOF[k]||(ITEMS[k].set&&SETCORE[ITEMS[k].set]);
