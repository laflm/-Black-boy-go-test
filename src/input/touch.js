// src/input/touch.js — touch controls: virtual joystick and action buttons, live cooldown on buttons.
import { $ } from '../core/utils.js';
import { KEYS, TOUCH } from '../config/controls.js';
import { ABIL } from '../abilities/abilities.js';
import { G, K, KP, P } from '../core/state.js';

if(matchMedia('(pointer:coarse)').matches){const t=$('#tc');t.style.display='block';t.style.height=TOUCH.padHeight;
 // virtual joystick (left thumb) replaces the 4 arrows; flick the same direction twice = dash
 const jb=document.createElement('div');jb.id='joy';jb.innerHTML='<i></i>';t.appendChild(jb);let jid=null;const knob=jb.firstChild;
 const jset=(x,y)=>{const r=jb.getBoundingClientRect(),rad=r.width/2,dx=x-(r.left+rad),dy=y-(r.top+rad),d=Math.min(1,Math.hypot(dx,dy)/rad),a=Math.atan2(dy,dx);knob.style.transform=`translate(${Math.cos(a)*d*rad*.6}px,${Math.sin(a)*d*rad*.6}px)`;
  [['left',dx/rad<-TOUCH.joyThreshold],['right',dx/rad>TOUCH.joyThreshold],['up',dy/rad<-TOUCH.joyThreshold],['down',dy/rad>TOUCH.joyThreshold]].forEach(([n,on])=>{const k=KEYS[n];if(on&&!K[k])KP[k]=1;K[k]=on?1:0})};window.joySet=jset;
 const jfind=e=>[...e.changedTouches].find(q=>q.identifier===jid);
 jb.addEventListener('touchstart',e=>{e.preventDefault();const q=e.changedTouches[0];jid=q.identifier;jset(q.clientX,q.clientY)},{passive:false});
 jb.addEventListener('touchmove',e=>{e.preventDefault();const q=jfind(e);if(q)jset(q.clientX,q.clientY)},{passive:false});
 window.joyReset=()=>{jid=null;knob.style.transform=''};const jend=e=>{if(jfind(e)){jid=null;knob.style.transform='';['left','right','up','down'].forEach(n=>K[KEYS[n]]=0)}};jb.addEventListener('touchend',jend);jb.addEventListener('touchcancel',jend);
 // right thumb arc: [label,key,right px,bottom px,size,ability slot]. Order matches the HUD: J K L then the set skill H.
 window.TB=[];TOUCH.buttons.forEach(([l,k,x,y,sz,sl])=>{const b=document.createElement('button');b.innerHTML=l;b.style.right=x+'px';b.style.bottom=y+'px';b.style.width=b.style.height=sz+'px';if(sz>=58)b.style.fontSize='18px';
  b.ontouchstart=e=>{e.preventDefault();KP[k]=1;K[k]=1};b.ontouchend=b.ontouchcancel=e=>{e.preventDefault();K[k]=0};t.appendChild(b);if(sl!=null||k=='h')TB.push([b,k,sl,l])})}
export function tbUpdate(){if(!window.TB)return;const tc=$('#tc');if(tc)tc.style.visibility=G=='title'?'hidden':'visible';if(!P)return;TB.forEach(([b,k,sl,l])=>{const id=sl!=null?P.slots[sl]:P.setAbil(),A_=id&&ABIL[id],cd=id?Math.max(0,P.cd[id]||0):0,h=A_?`<span style="font-size:20px">${A_.icon}</span><br><small>${l}${cd>0?' '+cd.toFixed(0):''}</small>`:l;if(b.dataset.h!==h){b.innerHTML=h;b.dataset.h=h}b.style.opacity=cd>0?.4:.85})} // live icon + cooldown on each skill button
