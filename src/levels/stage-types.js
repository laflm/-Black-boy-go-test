// src/levels/stage-types.js — STAGE_TYPES — stage mechanics (normal, bonus stages, conveyor, hazard...).
import { R, cl, pick, rnd } from '../core/utils.js';
import { GY, LB, LT } from '../config/screen.js';
import { c } from '../core/canvas.js';
import { txt } from '../render/ink.js';
import { vfx } from '../render/vfx.js';
import { telegraph } from '../enemies/telegraph.js';
import { Enemy } from '../entities/enemy.js';
import { SFX } from '../audio/sfx.js';
import { mpAuth } from '../multiplayer/multiplayer.js';
import { P, cam, setShake, shake } from '../core/state.js';
import { say } from '../ui/messages.js';
import { tr } from '../i18n/i18n.js';

export const STAGE_TYPES={normal:{init(){},update(){},draw(){}},
 pinata:{bonus:1,init(S){S.timer=30;S.timed=1},update(S,dt){if(S.timer>0){S.timer-=dt;S.sp=(S.sp||0)-dt;if(S.sp<=0&&mpAuth()&&S.ents.filter(e=>e.kind=='pinata'&&!e.dead).length<6){S.sp=.7;const e=new Enemy('pinata',S.L.lvl);e.x=cl(P.x+rnd(-300,300),60,S.w-60);e.gz=rnd(LT,LB);S.ents.push(e)}if(S.timer<=0){S.timer=0;S.ents.forEach(e=>{if(e.kind=='pinata')e.dead=true});S.cleared=1;say(tr('stages.timeUp'))}}},draw(){}},
 rain:{bonus:1,init(S){S.timer=25;S.timed=1},update(S,dt){if(S.timer>0){S.timer-=dt;S.sp=(S.sp||0)-dt;S.an=(S.an||0)-dt;if(S.sp<=0){S.sp=.5;const id=R()<.1?pick(['potion_hp','scrap','cog']):'gold';S.drops.push({x:cl(P.x+rnd(-340,340),30,S.w-30),y:-20,gz:rnd(LT,LB),vy:0,id,n:id=='gold'?rnd(1,3)+(S.L.lvl>>2):1})}
   if(S.an<=0){S.an=.8;const ax=cl(P.x+rnd(-160,160),30,S.w-30),az=rnd(LT,LB);telegraph(ax,az,40,.9,()=>{vfx(ax,az-30,'burst',{c:'#999',d:.4});setShake(5);SFX.hit();if(Math.abs(P.x-ax)<40&&Math.abs(P.gz-az)<26)P.hurt(14+S.L.lvl*2,{x:ax})});S.tel[S.tel.length-1].loc=1}
   if(S.timer<=0){S.timer=0;S.cleared=1;say(tr('stages.rainStopped'))}}},draw(){}},
 slip:{bonus:1,init(S){S.slip=1},update(){},draw(){}},
 conveyor:{init(){},update(S,dt){P.x=Math.max(20,P.x-70*dt)},draw(){for(let i=0;i<10;i++)txt('◀',((i*90-Date.now()/8)%900+900)%900,LB+6,20,'#fd3')}}, // belt pushes the hero left

 hazard:{init(S){S.bolts=[];S.bt=1},update(S,dt){S.bt-=dt;if(S.bt<=0){S.bt=1.4;S.bolts.push({x:P.x+rnd(-160,160),t:1})}S.bolts.forEach(b=>{b.t-=dt;if(b.t<=0&&!b.d){b.d=1;if(Math.abs(P.x-b.x)<32)P.hurt(12,{x:b.x})}});S.bolts=S.bolts.filter(b=>b.t>-.2)},
  draw(S){(S.bolts||[]).forEach(b=>{c.fillStyle=b.t>0?'#f333':'#ff8';c.fillRect(b.x-cam-14,0,28,GY)})}}};
