// src/render/vfx.js — visual effects (slash, ring, burst, plus, bolt) and vfx() to spawn one.
import { rnd } from '../core/utils.js';
import { c } from '../core/canvas.js';
import { txt } from './ink.js';
import { S } from '../core/state.js';

export const VFX={slash(v,p){c.strokeStyle='rgba(255,255,255,'+(1-p)+')';c.lineWidth=11*(1-p);const a=v.f>0?-1:Math.PI-1;c.beginPath();c.arc(0,0,40+p*80,a,a+2);c.stroke()},
 ring(v,p){c.strokeStyle=v.c;c.globalAlpha=1-p;c.lineWidth=6;c.beginPath();c.arc(0,0,10+p*(v.r||60),0,7);c.stroke()},
 burst(v,p){c.fillStyle=v.c;c.globalAlpha=1-p;for(let i=0;i<8;i++){c.beginPath();c.arc(Math.cos(i*.785)*p*38,Math.sin(i*.785)*p*38,6*(1-p),0,7);c.fill()}},
 plus(v,p){txt('+',0,-p*60,26,v.c,'center')},
 bolt(v,p){c.strokeStyle='#ff8';c.globalAlpha=1-p;c.lineWidth=7;c.beginPath();c.moveTo(0,-220);for(let i=1;i<6;i++)c.lineTo(rnd(-18,18),-220+i*44);c.stroke()}}; // add an ability animation = add a VFX entry, call vfx(x,y,'name')
export function vfx(x,y,k,o={}){S.vfx.push({x,y,k,t:0,d:o.d||.35,f:o.f||1,c:o.c||'#fff',r:o.r})}
