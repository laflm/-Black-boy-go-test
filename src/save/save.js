// src/save/save.js — save()/load() of the player to localStorage.
import { SAVE_FIELDS, SAVE_KEY } from '../config/save.js';
import { Player } from '../entities/player.js';
import { P, setP } from '../core/state.js';
import { sanitizeSave } from './sanitize.js';

export function save(){const o={};SAVE_FIELDS.forEach(k=>o[k]=P[k]);localStorage.setItem(SAVE_KEY,JSON.stringify(o))}
export function load(){try{const o=sanitizeSave(JSON.parse(localStorage.getItem(SAVE_KEY)));if(o){setP(new Player(o));P.unl.dodge=1;P.al.dodge=P.al.dodge||1;return 1}}catch(e){}}
