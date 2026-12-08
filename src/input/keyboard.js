// src/input/keyboard.js — input entry point for the game: down(action) / press(action) answer for EVERY device
// (keyboard via the player's key bindings, touch and gamepad via input/action-state.js). Also key events and focus handling.
import { KEYS_ALT } from '../config/controls.js';
import { cv } from '../core/canvas.js';
import { G, K, KP } from '../core/state.js';
import { BIND, LAST } from './bindings.js';
import { actionHeld, pressed, clearSource, setAction } from './action-state.js';

// held this frame / went down this frame
export const down=a=>!!(K[BIND.keys[a]]||K[KEYS_ALT[a]]||actionHeld(a));
export const press=a=>!!(KP[BIND.keys[a]]||KP[KEYS_ALT[a]]||pressed[a]);
export const typing=e=>{const t=e.target;return !!(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName||''))};
export function releaseKeys(){for(const k in K)K[k]=0;clearSource('touch');clearSource('pad');if(window.joyReset)joyReset()}
// CONTROLS menu: while KEYCAP.fn is set, the next key press is given to it instead of the game
export const KEYCAP={fn:null};
export function kdown(e){if(typing(e))return;const k=e.key.toLowerCase();LAST.dev='key';
 if(KEYCAP.fn){e.preventDefault();const f=KEYCAP.fn;KEYCAP.fn=null;f(k);return}
 if(!K[k])KP[k]=1;K[k]=1;if(k==' '||k.startsWith('arrow'))e.preventDefault()}
export function kup(e){if(typing(e))return;K[e.key.toLowerCase()]=0}
addEventListener('keydown',kdown);addEventListener('keyup',kup);addEventListener('focusin',e=>{if(typing(e))releaseKeys()});addEventListener('blur',releaseKeys);
document.addEventListener&&document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseKeys()});
// tap the screen during the boss intro = interact (skips the text)
cv.addEventListener('pointerdown',()=>{if(G=='intro'){setAction('touch','act',1);setAction('touch','act',0)}});
