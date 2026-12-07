// src/core/loop.js — requestAnimationFrame main loop.
import { KP, last, setLast } from './state.js';
import { tbUpdate } from '../input/touch.js';
import { update } from '../game/update.js';
import { draw } from '../render/world.js';

export function loop(ts){const dt=Math.min(.05,(ts-last)/1000||0);setLast(ts);update(dt);draw();tbUpdate();for(const k in KP)delete KP[k];requestAnimationFrame(loop)}
