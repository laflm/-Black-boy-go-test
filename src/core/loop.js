// src/core/loop.js — requestAnimationFrame main loop: read gamepad, update, draw, clear the per-frame 'pressed' states.
import { KP, last, setLast } from './state.js';
import { tbUpdate } from '../input/touch.js';
import { update } from '../game/update.js';
import { draw } from '../render/world.js';
import { pollGamepad } from '../input/gamepad.js';
import { endFrame } from '../input/action-state.js';

export function loop(ts){const dt=Math.min(.05,(ts-last)/1000||0);setLast(ts);pollGamepad();update(dt);draw();tbUpdate();for(const k in KP)delete KP[k];endFrame();requestAnimationFrame(loop)}
