// src/render/vfx.js — visual effects (slash, ring, burst, plus, bolt) and vfx() to spawn one. Look: src/data/effects.js.
import { rnd } from '../core/utils.js';
import { c } from '../core/canvas.js';
import { txt } from './ink.js';
import { S } from '../core/state.js';
import { IMG } from '../sprites/sprite-loader.js';
import { EFFECTS, ABILITY_FX } from '../data/effects.js';

export const FXCTX={ability:null}; // the spell being cast (set by Entity.cast), used to apply ABILITY_FX
const E_=k=>EFFECTS[k]||{};
export const VFX={slash(v,p){const e=E_('slash'),s=v.s||1;c.strokeStyle=v.tint||e.color;c.globalAlpha=1-p;c.lineWidth=e.width*(1-p)*s;const a=v.f>0?-1:Math.PI-1;c.beginPath();c.arc(0,0,(e.radius+p*e.grow)*s,a,a+e.arc);c.stroke()},
 ring(v,p){const e=E_('ring'),s=v.s||1;c.strokeStyle=v.c;c.globalAlpha=1-p;c.lineWidth=e.width*s;c.beginPath();c.arc(0,0,(e.radius+p*(v.r||e.grow))*s,0,7);c.stroke()},
 burst(v,p){const e=E_('burst'),s=v.s||1;c.fillStyle=v.c;c.globalAlpha=1-p;for(let i=0;i<e.count;i++){const a=i*Math.PI*2/e.count;c.beginPath();c.arc(Math.cos(a)*p*e.spread*s,Math.sin(a)*p*e.spread*s,e.size*(1-p)*s,0,7);c.fill()}},
 plus(v,p){const e=E_('plus');txt('+',0,-p*e.rise,e.size*(v.s||1),v.c,'center')},
 bolt(v,p){const e=E_('bolt');c.strokeStyle=v.tint||e.color;c.globalAlpha=1-p;c.lineWidth=e.width*(v.s||1);c.beginPath();c.moveTo(0,-e.height);for(let i=1;i<=e.segments;i++)c.lineTo(rnd(-e.jitter,e.jitter),-e.height+i*e.height/e.segments);c.stroke()}}; // add an ability animation = add a VFX entry, call vfx(x,y,'name')
// draws an effect: pack image (fx_<kind> or the spell's sprite) if loaded, else the VFX drawing
export function drawVfx(v){const p=v.t/v.d,key=v.sprite||('fx_'+v.k),im=IMG[key];
 if(im&&im.complete&&im.naturalWidth){const fh=im.naturalHeight,n=Math.max(1,Math.round(im.naturalWidth/fh)),fr=Math.min(n-1,p*n|0),sz=((v.r||60)+40)*(v.s||1);c.globalAlpha=1-p*.5;c.drawImage(im,fr*fh,0,fh,fh,-sz/2,-sz/2,sz,sz);return}
 (VFX[v.k]||VFX.burst)(v,p)}
export function vfx(x,y,k,o={}){const f=FXCTX.ability&&ABILITY_FX[FXCTX.ability]||{};S.vfx.push({x,y,k,t:0,d:(o.d||.35)/(f.speed||1),f:o.f||1,c:f.tint||o.c||'#fff',tint:f.tint,r:o.r,s:f.scale||1,sprite:f.sprite})}
