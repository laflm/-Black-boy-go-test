// src/sprites/sprite-loader.js — loads single sprites (IMG) and sprite sheets (SHEET), reads sprites/pack.json, draws sheet frames.
import { c } from '../core/canvas.js';
import { ANIMS, SHEETDIM, SHEET_ANIMS } from '../config/asset-contract.js';

export const IMG={};export function loadSprite(k,u){const i=new Image();i.src=u;IMG[k]=i}
export function img(k,x,y,w,h){const i=IMG[k];if(i&&i.complete&&i.naturalWidth){c.drawImage(i,x-w/2,y-h,w,h);return 1}}
export const SHEET={};export function loadSheet(k,u,o){const i=new Image();i.src=u;SHEET[k]={img:i,...o}}
export function loadPack(dir,j){for(const k in (j.sheets||{}))loadSheet(k,dir+j.sheets[k],{...(SHEETDIM[k]||SHEETDIM.hero),...((j.dims||{})[k]||{}),anims:(j.anims||{})[k]||SHEET_ANIMS[k]||ANIMS});for(const k in (j.sprites||{}))loadSprite(k,dir+j.sprites[k])}
export function autoPack(){try{fetch('sprites/pack.json').then(r=>r.ok?r.json():null).then(j=>{if(j)loadPack('sprites/',j)}).catch(()=>{})}catch(e){}}
export function sheetDraw(k,e,w,h){const q=SHEET[k];if(!q||!q.img.complete||!q.img.naturalWidth)return 0;const an=e.anim&&q.anims[e.anim]?e.anim:e.swing>0?'attack':e.hit>0?'hurt':e.busy>0&&q.anims.cast?'cast':Math.abs(e.vx)>20?'walk':'idle',a=q.anims[an]||q.anims.idle;
 const fr=an=='attack'?Math.min(a.n-1,Math.max(0,1-e.swing/.25)*a.n|0):(e.t*a.fps|0)%a.n;const m=(q.sc||1)*(e.sc||1);c.save();c.scale(m,m);c.drawImage(q.img,fr*q.fw,a.row*q.fh,q.fw,q.fh,-(q.ax!=null?q.ax:q.fw/2),-(q.ay!=null?q.ay:q.fh),q.fw,q.fh);c.restore();return 1} // sheets are drawn 1:1 (fw x fh), feet at anchor (ax,ay)
