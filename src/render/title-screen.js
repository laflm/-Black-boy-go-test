// src/render/title-screen.js — title screen drawing.
import { IDENTITY } from '../config/identity.js';
import { GY, H, W } from '../config/screen.js';
import { c } from '../core/canvas.js';
import { txt } from './ink.js';
import { drawEnt } from './draw-entity.js';

export function titleDraw(){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,IDENTITY.colors.titleSkyTop);g.addColorStop(1,IDENTITY.colors.titleSkyBottom);c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle=IDENTITY.colors.titleGround;c.fillRect(0,GY,W,H);
 const t=Date.now()/1000,a={vx:0,face:1,swing:0,hit:0,equip:{weapon:'sword',head:'cap'},skin:'hero',t},b={vx:0,face:-1,swing:0,hit:0,equip:{},skin:'robot',t:t+1};
 drawEnt(a,200+Math.sin(t)*10,GY,1.8);drawEnt(b,600,GY,1.8);c.save();c.translate(W/2,120+Math.sin(t*2)*6);c.rotate(Math.sin(t)*.03);txt(IDENTITY.titleLines[0],0,0,70,IDENTITY.titleColors[0],'center');txt(IDENTITY.titleLines[1],0,64,60,IDENTITY.titleColors[1],'center');c.restore();
 txt('AZERTY: Z/Q/S/D move · SPACE jump · J K L abilities · H set skill · I use · O switch · E interact · M menu',W/2,H-14,13,'#fff','center')}
