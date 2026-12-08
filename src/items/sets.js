// src/items/sets.js — set helpers: pieces of a set, slots a set needs, owned count, core material of an item.
import { ITEMS } from '../data/items.js';
import { COREOF, SETCORE } from '../data/sets.js';
import { P } from '../core/state.js';

export const SETP={}; // BOSS SETS: item.set='id'; 3 pieces equipped = special skill on the set-skill action (sp)
export const setPieces=id=>SETP[id]||(SETP[id]=Object.keys(ITEMS).filter(k=>ITEMS[k].set==id));
export const setSlots=id=>[...new Set(setPieces(id).map(k=>ITEMS[k].slot))]; // a set needs ONE item per slot, any item of the set (e.g. either boss weapon)
export const owned=k=>(Object.values(P.equip).includes(k)?1:0)+(P.inv[k]||0);
export const coreOf=k=>COREOF[k]||(ITEMS[k].set&&SETCORE[ITEMS[k].set]);
