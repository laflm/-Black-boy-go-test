// src/ui/dialogs.js — DOM menu basics: ui(), closeUI(), quantity picker, ask/sure confirmation popups.
import { $, cl } from '../core/utils.js';
import { MP, mpSend } from '../multiplayer/multiplayer.js';
import { cur } from '../core/state.js';
import { save } from '../save/save.js';
import { A } from './actions.js';
import { CA } from './controls-menu.js';
import { clearPadFocus } from '../input/gamepad.js';
import { tr } from '../i18n/i18n.js';

export const ui=h=>{$('#ui').innerHTML=h;$('#ui').style.display='block';const n=$('#ui .nav');(document.documentElement||{style:{setProperty(){}}}).style.setProperty('--nh',((n&&n.offsetHeight)||56)+14+'px')}; // --nh = navbar height so sticky parts stay below it
export function closeUI(){CA.cancel();clearPadFocus();MP.menu=0;if(MP.shopOn){MP.shopOn=0;mpSend('shop',{o:0})}MP.shopRx=0;$('#ui').style.display='none';$('#ask').style.display='none';$('#inf').style.display='none'}
export let QN=1,QMAX=1,QF=null;export function QA(d){QN=d==99?QMAX:cl(QN+d,1,QMAX);QF()}
export function askQ(label,max,info,yes){QN=1;QMAX=Math.max(1,max);const a=$('#ask');QF=()=>{a.innerHTML=`<div class="p"><h3>${label}</h3><div>${tr('dialog.quantity')} <button onclick="QA(-1)">−</button> <b>${QN}</b> <button onclick="QA(1)">+</button> <button onclick="QA(99)">${tr('dialog.max',{n:QMAX})}</button></div><div>${info(QN)}</div><button onclick="A.y()">${tr('dialog.confirm')}</button> <button class="x" onclick="$('#ask').style.display='none'">${tr('dialog.cancel')}</button></div>`};QF();a.style.display='flex';A.y=()=>{a.style.display='none';yes(QN);save();cur&&cur()}}
export function ask(m,yes){const a=$('#ask');a.innerHTML=`<div class="p"><h3>${m}</h3><button onclick="A.y()">${tr('dialog.yes')}</button><button class="x" onclick="$('#ask').style.display='none'">${tr('dialog.no')}</button></div>`;a.style.display='flex';A.y=()=>{a.style.display='none';yes();save();cur&&cur()}}
export function sure(msg,yes,label=tr('dialog.yesPlain')){const a=$('#ask');a.innerHTML=`<div class="p" style="text-align:center"><h3>${msg}</h3><button class="x" onclick="A.sureY()">${label}</button><button onclick="$('#ask').style.display='none'">${tr('dialog.cancel')}</button></div>`;a.style.display='flex';A.sureY=()=>{a.style.display='none';yes()}}
