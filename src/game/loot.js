// src/game/loot.js — drop(): spawns a loot pickup.
import { rnd } from '../core/utils.js';
import { GY } from '../config/screen.js';
import { S } from '../core/state.js';

export function drop(x,id,n,gz=GY){S.drops.push({x:x+rnd(-20,20),y:gz-60,gz,vy:-200,id,n})}
