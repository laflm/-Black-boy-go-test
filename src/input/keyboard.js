// src/input/keyboard.js — keyboard input: down()/press() by action name, key events, focus handling.
import { KEYS } from '../config/controls.js';
import { cv } from '../core/canvas.js';
import { G, K, KP } from '../core/state.js';

export const down=a=>K[KEYS[a]]||(a=='left'&&K.arrowleft)||(a=='right'&&K.arrowright)||(a=='up'&&K.arrowup)||(a=='down'&&K.arrowdown);
export const press=a=>KP[KEYS[a]]||(a=='left'&&KP.arrowleft)||(a=='right'&&KP.arrowright)||(a=='up'&&KP.arrowup)||(a=='down'&&KP.arrowdown);
export const typing=e=>{const t=e.target;return !!(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName||''))};
export function releaseKeys(){for(const k in K)K[k]=0;if(window.joyReset)joyReset()}
export function kdown(e){if(typing(e))return;const k=e.key.toLowerCase();if(!K[k])KP[k]=1;K[k]=1;if(k==' '||k.startsWith('arrow'))e.preventDefault()}
export function kup(e){if(typing(e))return;K[e.key.toLowerCase()]=0}
addEventListener('keydown',kdown);addEventListener('keyup',kup);addEventListener('focusin',e=>{if(typing(e))releaseKeys()});addEventListener('blur',releaseKeys);
document.addEventListener&&document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseKeys()});
cv.addEventListener('pointerdown',()=>{if(G=='intro')KP.e=1});
