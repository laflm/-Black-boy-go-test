// src/render/paper.js — paper grain overlay (generated once).
import { R, rnd } from '../core/utils.js';
import { H, W } from '../config/screen.js';
import { c } from '../core/canvas.js';

export let PAPT=null;export function paper(){if(!PAPT){const q=document.createElement('canvas');q.width=q.height=96;const x=q.getContext('2d');for(let i=0;i<300;i++){x.fillStyle='rgba(60,40,0,'+R()*.08+')';x.fillRect(R()*96,R()*96,rnd(1,3),rnd(1,3))}PAPT=c.createPattern(q,'repeat')}c.fillStyle=PAPT;c.fillRect(0,0,W,H)} // paper grain
