// src/input/bindings.js — the player's current controls (defaults from config/controls.js + their remaps), saved in localStorage.
// setKey/setPad swap with the action that already used that key/button, so two actions never share one.
import { KEYS, KEYS_RESERVED, PAD, PAD_NAMES, TOUCH, CONTROLS_SAVE_KEY } from '../config/controls.js';

export const BIND={keys:{...KEYS},pad:{...PAD},touch:{scale:TOUCH.scale,leftHanded:TOUCH.leftHanded}};
// which device the player used last: 'key' | 'pad' | 'touch' (decides which labels the HUD shows)
export const LAST={dev:matchMedia('(pointer:coarse)').matches?'touch':'key'};

export function loadBindings(){try{const o=JSON.parse(localStorage.getItem(CONTROLS_SAVE_KEY));if(o){Object.assign(BIND.keys,o.keys||{});Object.assign(BIND.pad,o.pad||{});Object.assign(BIND.touch,o.touch||{})}}catch(e){}}
export function saveBindings(){try{localStorage.setItem(CONTROLS_SAVE_KEY,JSON.stringify(BIND))}catch(e){}}
function assign(map,a,v){const other=Object.keys(map).find(k=>k!==a&&map[k]===v);if(other)map[other]=map[a];map[a]=v;saveBindings();return other||null}
export const canBindKey=k=>!!k&&!KEYS_RESERVED.includes(k);
export function setKey(a,k){return canBindKey(k)?assign(BIND.keys,a,k):false}
export function setPad(a,b){return assign(BIND.pad,a,b)}
export function setTouch(o){Object.assign(BIND.touch,o);saveBindings()}
export function resetBindings(){Object.assign(BIND.keys,KEYS);Object.assign(BIND.pad,PAD);Object.assign(BIND.touch,{scale:TOUCH.scale,leftHanded:TOUCH.leftHanded});saveBindings()}

const ARROWS={arrowleft:'←',arrowright:'→',arrowup:'↑',arrowdown:'↓'};
export const keyLabel=k=>k==' '?'SPACE':k==null?'—':ARROWS[k]||(k.length==1?k.toUpperCase():k[0].toUpperCase()+k.slice(1));
export const padLabel=b=>b==null?'—':PAD_NAMES[b]||('#'+b);
const touchLabel=a=>(TOUCH.buttons.find(b=>b[1]==a)||[])[0];
// label of an action for on-screen hints, in the device the player is using
export function keyName(a){if(LAST.dev=='pad')return padLabel(BIND.pad[a]);if(LAST.dev=='touch'&&touchLabel(a))return touchLabel(a);return keyLabel(BIND.keys[a])}
// one-line controls summary (title screen)
export function controlsHint(){const n=keyName,mv=LAST.dev=='touch'?'Joystick':LAST.dev=='pad'?'Stick':['up','left','down','right'].map(n).join('/');return `${mv} move · ${n('jump')} jump · ${n('a1')} ${n('a2')} ${n('a3')} abilities · ${n('sp')} set skill · ${n('use')} use · ${n('next')} switch · ${n('act')} interact · ${n('menu')} menu`}

loadBindings();
