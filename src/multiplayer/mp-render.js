// src/multiplayer/mp-render.js — draws remote players, names, HP bars and revive progress.
import { c } from '../core/canvas.js';
import { SYM } from '../config/hud.js';
import { box, txt } from '../render/ink.js';
import { drawEnt } from '../render/draw-entity.js';
import { MP, mpPeers, mpSc, reviveCost } from './multiplayer.js';
import { P, cam } from '../core/state.js';
import { keyName } from '../input/bindings.js';
import { tr } from '../i18n/i18n.js';

export function mpDraw(){mpPeers().forEach(p=>{const q=p.presence;if(!q||q.sc!=mpSc())return;const g={x:q.x,gz:q.z,jh:q.j,y:q.z-q.j,face:q.f||1,vx:q.v,swing:q.s,hit:q.ht,t:Date.now()/1000,equip:q.e||{},skin:'hero'};drawEnt(g,g.x-cam,g.y);txt((q.n||tr('mp.player')).slice(0,12)+' '+tr('hud.lv')+q.l,g.x-cam,g.y-128,11,'#8ff','center');box(g.x-cam-22,g.y-122,44,5,'#400',2);box(g.x-cam-22,g.y-122,Math.max(2,44*q.h/q.m),5,'#6e6',2)})}
export function drawEntX(e){const x=e.x-cam;if((e.isP||e.remote)&&e.dead){c.save();c.translate(x,e.y);c.rotate(-1.45);c.globalAlpha=.55;drawEnt(e,0,0);c.restore()}else drawEnt(e,x,e.y);
 if(e.remote){txt((e.name||tr('mp.player')).slice(0,12)+' '+(e.lvl||''),x,e.y-(e.dead?40:128),11,e.dead?'#f88':'#8ff','center');
  if(!e.dead){box(x-22,e.y-122,44,5,'#400',2);box(x-22,e.y-122,Math.max(2,44*e.hp/e.maxHp),5,'#6e6',2)}
  else{let pr=0;if(MP.rv&&MP.rv.id==e.mid)pr=MP.rv.t/3;mpPeers().forEach(q=>{const r=q.presence&&q.presence.rv;if(r&&r[0]==e.mid)pr=Math.max(pr,r[1])});
   if(pr>0){box(x-28,e.y-70,56,10,'#040',3);box(x-28,e.y-70,Math.max(4,56*pr),10,'#4e4',3)}else if(!P.dead&&Math.abs(e.x-P.x)<70&&Math.abs(e.gz-P.gz)<45)txt(tr('mp.reviveHint',{key:keyName('act'),cost:reviveCost(e.lvl)+SYM.gold}),x,e.y-58,13,'#fd3','center')}}}
