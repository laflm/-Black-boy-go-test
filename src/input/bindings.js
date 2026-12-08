// src/input/bindings.js — the player's current controls (defaults from config/controls.js + their remaps), saved in localStorage.
// setKey/setPad swap with the action that already used that key/button, so two actions never share one.
import { KEYS, KEYS_RESERVED, PAD, PAD_NAMES, TOUCH, CONTROLS_SAVE_KEY } from '../config/controls.js';
import { tr } from '../i18n/i18n.js';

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
export const keyLabel=k=>k==' '?tr('keys.space'):k==null?'—':ARROWS[k]||(k.length==1?k.toUpperCase():k[0].toUpperCase()+k.slice(1));
export const padLabel=b=>b==null?'—':tr('pad.'+b,null,PAD_NAMES[b]||('#'+b));
const touchLabel=a=>{const b=TOUCH.buttons.find(b=>b[1]==a);return b?tr('touch.'+a,null,b[0]):undefined};
// label of an action for on-screen hints, in the device the player is using
export function keyName(a){if(LAST.dev=='pad')return padLabel(BIND.pad[a]);if(LAST.dev=='touch'&&touchLabel(a))return touchLabel(a);return keyLabel(BIND.keys[a])}
// one-line controls summary (title screen)
export function controlsHint(){const n=keyName,mv=LAST.dev=='touch'?tr('hint.joystick'):LAST.dev=='pad'?tr('hint.stick'):['up','left','down','right'].map(n).join('/');return tr('hint.line',{move:mv,jump:n('jump'),a1:n('a1'),a2:n('a2'),a3:n('a3'),sp:n('sp'),use:n('use'),next:n('next'),act:n('act'),menu:n('menu')})}

loadBindings();
