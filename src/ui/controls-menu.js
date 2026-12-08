// src/ui/controls-menu.js — CONTROLS screen: remap keyboard keys and gamepad buttons, touch size / left-handed, reset.
// Shown as a tab of the in-game menu (menu('controls')) and from the title screen (CA.open()).
// Buttons call CA.* (published on window by ui/inline-handlers.js).
import { $ } from '../core/utils.js';
import { ACTIONS, TOUCH } from '../config/controls.js';
import { G, cur, setCur } from '../core/state.js';
import { BIND, keyLabel, padLabel, setKey, setPad, setTouch, resetBindings, canBindKey } from '../input/bindings.js';
import { KEYCAP } from '../input/keyboard.js';
import { PADCAP, PADSTATE } from '../input/gamepad.js';
import { layoutTouch, isTouchDevice } from '../input/touch.js';
import { ui } from './dialogs.js';
import { say } from './messages.js';
import { titleMenu } from './title-menu.js';
import { tr } from '../i18n/i18n.js';

let wait=null,note='';   // wait = {type:'key'|'pad', a:action} while listening for the new key/button
const actionName=a=>tr('controls.actions.'+a);
const refresh=()=>{if($('#ui').style.display=='block'&&cur)cur()};

export function controlsHTML(){
 const row=a=>`<div class="row"><span style="flex:1">${actionName(a)}</span>`+
  `<button onclick="CA.key('${a}')" ${wait&&wait.type=='key'&&wait.a==a?'class="x"':''}>⌨️ ${wait&&wait.type=='key'&&wait.a==a?tr('controls.pressKey'):keyLabel(BIND.keys[a])}</button>`+
  `<button onclick="CA.pad('${a}')" ${wait&&wait.type=='pad'&&wait.a==a?'class="x"':''}>🎮 ${wait&&wait.type=='pad'&&wait.a==a?tr('controls.pressButton'):padLabel(BIND.pad[a])}</button></div>`;
 const s=BIND.touch.scale||1;
 return `<div class="p"><h3>${tr('controls.title')}</h3>${note?`<div style="color:#fd3">${note()}</div>`:''}`+
  `<div><small>${PADSTATE.connected?tr('controls.padConnected')+PADSTATE.id.slice(0,40):tr('controls.noPadLine')} ${tr('controls.help')}</small></div>`+
  ACTIONS.map(row).join('')+`</div>`+
  `<div class="p"><h3>${tr('controls.touch')}</h3><div class="row"><span style="flex:1">${tr('controls.size')} <b>${Math.round(s*100)}%</b></span><button onclick="CA.size(-1)">−</button><button onclick="CA.size(1)">+</button></div>`+
  `<div class="row"><span style="flex:1">${tr('controls.hand')} <b>${BIND.touch.leftHanded?tr('controls.leftHanded'):tr('controls.rightHanded')}</b></span><button onclick="CA.hand()">${tr('controls.swap')}</button></div>`+
  `${isTouchDevice()?'':'<small>'+tr('controls.touchOnly')+'</small>'}</div>`+
  `<div class="p"><button class="x" onclick="CA.reset()">${tr('controls.reset')}</button></div>`}

// standalone screen (title menu)
export function openControls(){setCur(openControls);ui(`<div class="p nav"><button onclick="CA.back()">◀ ${tr('menu.back')}</button></div>`+controlsHTML());$('#ui').style.background=''}

function listen(type,a){cancel();wait={type,a};note='';
 if(type=='key')KEYCAP.fn=k=>{wait=null;if(k=='escape'){note=()=>tr('controls.cancelled')}else if(!canBindKey(k)){note=()=>tr('controls.reserved',{key:keyLabel(k)})}else{const o=setKey(a,k);note=o?()=>tr('controls.swapped',{key:keyLabel(k),from:actionName(o),now:keyLabel(BIND.keys[o])}):''}refresh()};
 else PADCAP.fn=b=>{wait=null;const o=setPad(a,b);note=o?()=>tr('controls.swapped',{key:padLabel(b),from:actionName(o),now:padLabel(BIND.pad[o])}):'';refresh()};
 refresh()}
function cancel(){KEYCAP.fn=null;PADCAP.fn=null;wait=null}

export const CA={
 key(a){listen('key',a)},
 pad(a){if(!PADSTATE.connected){note=()=>tr('controls.noPad');refresh();return}listen('pad',a)},
 size(d){const s=Math.round(Math.min(TOUCH.scaleMax,Math.max(TOUCH.scaleMin,(BIND.touch.scale||1)+d*.1))*10)/10;setTouch({scale:s});layoutTouch();refresh()},
 hand(){setTouch({leftHanded:!BIND.touch.leftHanded});layoutTouch();refresh()},
 reset(){cancel();resetBindings();layoutTouch();note=()=>tr('controls.restored');refresh()},
 open(){cancel();note='';openControls()},
 back(){cancel();note='';if(G=='title')titleMenu();else say(tr('controls.saved'))},
 cancel,
};
