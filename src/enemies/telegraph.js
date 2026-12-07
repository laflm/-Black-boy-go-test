// src/enemies/telegraph.js — telegraph(): red ground warning that triggers an attack after a delay.
import { SFX } from '../audio/sfx.js';
import { S } from '../core/state.js';

export function telegraph(x,gz,r,t,cb,ry,q){S.tel.push({x,gz,r,t,cb,ry,q});if(!q)SFX.warn()} // red ground warning, then cb()
