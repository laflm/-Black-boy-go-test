// src/input/touch.js — touch controls: virtual joystick + action buttons (layout from config/controls.js TOUCH,
// size and left-handed mode from the player's settings), live ability icon + cooldown on the skill buttons.
import { $ } from '../core/utils.js';
import { TOUCH } from '../config/controls.js';
import { ABIL } from '../abilities/abilities.js';
import { G, P } from '../core/state.js';
import { BIND, LAST } from './bindings.js';
import { setAction, clearSource } from './action-state.js';
import { tr } from '../i18n/i18n.js';

export const isTouchDevice=()=>matchMedia('(pointer:coarse)').matches;
let jid=null,knob=null;

// (Re)builds the touch pad. Called at start-up and when the player changes size / hand in CONTROLS.
export function layoutTouch(){
 if(!isTouchDevice())return;
 const t=$('#tc'),s=BIND.touch.scale||1,lh=!!BIND.touch.leftHanded,side=lh?'left':'right',other=lh?'right':'left';
 t.innerHTML='';t.style.display='block';t.style.height=Math.round(TOUCH.padHeight*s)+'px';clearSource('touch');jid=null;
 // virtual joystick (one thumb); flick the same direction twice = dash
 const jb=document.createElement('div');jb.id='joy';jb.innerHTML='<i></i>';jb.style.width=jb.style.height=Math.round(TOUCH.joySize*s)+'px';
 jb.style[other]='18px';jb.style[side]='auto';t.appendChild(jb);knob=jb.firstChild;
 const jset=(x,y)=>{const r=jb.getBoundingClientRect(),rad=r.width/2,dx=x-(r.left+rad),dy=y-(r.top+rad),d=Math.min(1,Math.hypot(dx,dy)/rad),a=Math.atan2(dy,dx),th=TOUCH.joyThreshold;
  knob.style.transform=`translate(${Math.cos(a)*d*rad*.6}px,${Math.sin(a)*d*rad*.6}px)`;
  [['left',dx/rad<-th],['right',dx/rad>th],['up',dy/rad<-th],['down',dy/rad>th]].forEach(([n,on])=>setAction('touch',n,on))};
 window.joySet=jset;
 const jfind=e=>[...e.changedTouches].find(q=>q.identifier===jid);
 jb.addEventListener('touchstart',e=>{e.preventDefault();LAST.dev='touch';const q=e.changedTouches[0];jid=q.identifier;jset(q.clientX,q.clientY)},{passive:false});
 jb.addEventListener('touchmove',e=>{e.preventDefault();const q=jfind(e);if(q)jset(q.clientX,q.clientY)},{passive:false});
 const jend=e=>{if(jfind(e))window.joyReset()};jb.addEventListener('touchend',jend);jb.addEventListener('touchcancel',jend);
 // action buttons (other thumb)
 window.TB=[];TOUCH.buttons.forEach(([l,a,x,y,sz,sl])=>{l=tr('touch.'+a,null,l);const b=document.createElement('button');b.innerHTML=l;b.dataset.act=a;
  b.style[side]=Math.round(x*s)+'px';b.style[other]='auto';b.style.bottom=Math.round(y*s)+'px';b.style.width=b.style.height=Math.round(sz*s)+'px';if(sz>=58)b.style.fontSize='18px';
  b.ontouchstart=e=>{e.preventDefault();LAST.dev='touch';setAction('touch',a,1)};b.ontouchend=b.ontouchcancel=e=>{e.preventDefault();setAction('touch',a,0)};
  t.appendChild(b);if(sl!=null||a=='sp')TB.push([b,a,sl,l])})}
window.joyReset=()=>{jid=null;if(knob)knob.style.transform='';['left','right','up','down'].forEach(n=>setAction('touch',n,0))};
layoutTouch();

export function tbUpdate(){if(!window.TB)return;const tc=$('#tc');if(tc)tc.style.visibility=G=='title'?'hidden':'visible';if(!P)return;TB.forEach(([b,a,sl,l])=>{const id=sl!=null?P.slots[sl]:P.setAbil(),A_=id&&ABIL[id],cd=id?Math.max(0,P.cd[id]||0):0,h=A_?`<span style="font-size:20px">${A_.icon}</span><br><small>${l}${cd>0?' '+cd.toFixed(0):''}</small>`:l;if(b.dataset.h!==h){b.innerHTML=h;b.dataset.h=h}b.style.opacity=cd>0?.4:.85})} // live icon + cooldown on each skill button
