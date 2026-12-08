// src/enemies/patterns.js — PAT — boss and special enemy behaviours (one function per pattern name).
import { cl, rnd } from '../core/utils.js';
import { LB, LT } from '../config/screen.js';
import { heal } from '../data/items.js';
import { hitArea, proj } from '../combat/hits.js';
import { vfx } from '../render/vfx.js';
import { buff } from '../abilities/abilities.js';
import { telegraph } from './telegraph.js';
import { Enemy } from '../entities/enemy.js';
import { SFX } from '../audio/sfx.js';
import { P, S, setShake, shake } from '../core/state.js';
import { say } from '../ui/messages.js';

// BOSS PATTERNS: ENEMY[..].pat -> PAT[name](e,dt); return true to take over movement this frame. Add a pattern = add a key.
export const PAT={
 mega(e,dt){e.pt=(e.pt??4)-dt;e.busy=(e.busy||0)-dt;if(!e.sum&&e.hp<e.maxHp*.5){e.sum=1;for(const d of[-160,160]){const m=new Enemy('robot',e.lvl-1);m.x=cl(e.x+d,40,S.w-40);m.gz=rnd(LT,LB);S.ents.push(m)}say('Boss: "Interns! Assemble!"')}
  if(e.pt<=0){e.pt=6;e.busy=1.1;telegraph(e.x,e.gz,180,1,()=>{vfx(e.x,e.y,'ring',{c:'#f44',r:180,d:.5});setShake(10);SFX.boom();if(!e.dead&&Math.abs(P.x-e.x)<180&&Math.abs(P.gz-e.gz)<70)P.hurt(e.stat('str')*1.8,e)})}e.vx=0;return e.busy>0},
 charge(e,dt){e.pt=(e.pt??3)-dt;e.vt=(e.vt??7)-dt;
  if(e.cw>0){e.cw-=dt;e.vx=0;if(e.cw<=0){e.ct=.55;e.face=P.x>e.x?1:-1}return true}
  if(e.ct>0){e.ct-=dt;e.vx=e.face*520;e.gz+=cl(P.gz-e.gz,-60*dt,60*dt);hitArea(e,60,e.stat('str')*1.6);return true}
  if(e.vt<=0){e.vt=8;for(const o of[-45,0,45])proj(e,e.stat('str')*1.2,'#7d4',o);SFX.magic()}
  if(e.pt<=0){e.pt=5;e.cw=.9;e.face=P.x>e.x?1:-1;telegraph(e.x+e.face*140,e.gz,150,.9,()=>{})}return false},
 ceo(e,dt){e.pt=(e.pt??3)-dt;const f=e.hp/e.maxHp;
  if(!e.p2&&f<.6){e.p2=1;for(const d of[-200,200]){const m=new Enemy('shooter',e.lvl-1);m.x=cl(e.x+d,40,S.w-40);S.ents.push(m)}say('CEO: "Meet my... consultants."')}
  if(!e.p3&&f<.3){e.p3=1;e.base.haste+=3;vfx(e.x,e.y-60,'ring',{c:'#f44',r:120,d:.6});say('CEO: "THIS MEETING COULD HAVE BEEN AN EMAIL!"')}
  if(e.pt<=0){e.pt=e.p3?3:4.5;vfx(e.x,e.y-60,'burst',{c:'#fb7'});e.x=cl(P.x-P.face*130,40,S.w-40);e.gz=P.gz;e.face=P.x>e.x?1:-1;vfx(e.x,e.y-60,'burst',{c:'#fb7'});SFX.warn();for(const o of[-60,-30,0,30,60])proj(e,e.stat('str')*1.1,'#fb7',o)}return false},
 fly(e,dt){e.pt=(e.pt??2)-dt;const d=P.x-e.x;e.jv=0; // flyers hover out of melee reach: jump, use magic, or wait for the dive
  if(e.fm=='dive'){e.dtm-=dt;e.jh=Math.max(0,e.jh-300*dt);e.vx=e.face*230;if(e.jh<35)hitArea(e,55,e.stat('str')*1.4);if(e.dtm<=0){e.fm='hover';e.pt=2.6}}
  else{e.jh+=((95+Math.sin(e.t*3)*8)-e.jh)*Math.min(1,3*dt);e.face=d>0?1:-1;e.gz+=cl(P.gz-e.gz,-70*dt,70*dt);e.vx=Math.abs(d)>150?e.face*(70+e.stat('spd')*14):0;if(e.pt<=0&&Math.abs(d)<340&&Math.abs(P.gz-e.gz)<80){e.fm='dive';e.dtm=.55;SFX.warn()}}return true},
 bomber(e,dt){e.pt=(e.pt??2)-dt;e.jv=0;e.jh+=((110+Math.sin(e.t*3)*6)-e.jh)*Math.min(1,3*dt);const d=P.x-e.x;e.face=d>0?1:-1;e.gz+=cl(P.gz-e.gz,-70*dt,70*dt);e.vx=Math.abs(d)>70?e.face*(90+e.stat('spd')*12):0;
  if(e.pt<=0&&Math.abs(d)<260){e.pt=2.6;const bx=P.x,bz=P.gz;telegraph(bx,bz,70,.8,()=>{vfx(bx,bz-20,'burst',{c:'#fa6',d:.5});SFX.boom();if(Math.abs(P.x-bx)<70&&Math.abs(P.gz-bz)<40)P.hurt(e.stat('str')*1.5,e)})}return true},
 bomb(e,dt){const d=P.x-e.x,ad=Math.abs(d);e.face=d>0?1:-1;e.gz+=cl(P.gz-e.gz,-80*dt,80*dt);if(e.fuse>0){e.fuse-=dt;e.vx=0;return true}
  if(ad<70&&Math.abs(P.gz-e.gz)<30){e.fuse=.9;telegraph(e.x,e.gz,95,.9,()=>{vfx(e.x,e.y-30,'burst',{c:'#f80',d:.5});vfx(e.x,e.y,'ring',{c:'#f80',r:95,d:.4});SFX.boom();if(Math.abs(P.x-e.x)<95&&Math.abs(P.gz-e.gz)<45)P.hurt(e.stat('str')*2,e);if(!e.dead)e.hurt(99999,e)});return true}
  e.vx=ad<500?e.face*(110+e.stat('spd')*18):0;return true},
 medic(e,dt){e.pt=(e.pt??2)-dt;const d=P.x-e.x;e.face=d>0?1:-1;e.vx=Math.abs(d)<200?-e.face*80:Math.abs(d)>380?e.face*80:0;e.gz+=cl(P.gz-e.gz,-40*dt,40*dt);
  if(e.pt<=0){e.pt=3;let any=0;S.ents.forEach(a=>{if(a.team==e.team&&!a.dead&&a!==e&&Math.abs(a.x-e.x)<260&&a.hp<a.maxHp){heal(a,a.maxHp*.2);vfx(a.x,a.y-60,'plus',{c:'#6f6',d:.7});any=1}});if(any)SFX.heal()}return true},
 wander(e,dt){e.wt=(e.wt??0)-dt;if(e.wt<=0){e.wt=1;e.dx=rnd(-130,131);e.wz=rnd(-45,46)}e.vx=e.dx;e.gz+=e.wz*dt;e.face=e.dx>0?1:-1;return true},
 dj(e,dt){e.pt=(e.pt??3)-dt;e.st=(e.st??8)-dt;if(e.pt<=0){e.pt=e.hp<e.maxHp*.5?2.2:3.2;const gz=P.gz,px=P.x;telegraph(px,gz,520,.9,()=>{vfx(px,gz-20,'ring',{c:'#f6d',r:300,d:.4});setShake(6);SFX.boom();if(!e.dead&&Math.abs(P.gz-gz)<30&&Math.abs(P.x-px)<520)P.hurt(e.stat('str')*1.5,e)},24)}
  if(e.st<=0){e.st=9;for(const d of[-180,180]){const m=new Enemy('drone',e.lvl-2);m.x=cl(e.x+d,40,S.w-40);S.ents.push(m)}say('DJ: "Backup dancers, drop in!"')}return false},
 frost(e,dt){e.pt=(e.pt??3)-dt;e.st=(e.st??6)-dt;
  if(e.pt<=0){e.pt=4;const px=P.x,gz=P.gz;telegraph(px,gz,110,.9,()=>{vfx(px,gz-20,'ring',{c:'#cff',r:110,d:.4});if(!e.dead&&Math.abs(P.x-px)<110&&Math.abs(P.gz-gz)<45){P.hurt(e.stat('str')*1.3,e);buff(P,'spd',-5,3)}})}
  if(e.st<=0){e.st=7;for(let i=0;i<4;i++){const sx=cl(e.x+(P.x>e.x?1:-1)*(120+i*110),40,S.w-40),sg=e.gz;telegraph(sx,sg,70,.6+i*.25,()=>{vfx(sx,sg-20,'burst',{c:'#cff',d:.5});if(!e.dead&&Math.abs(P.x-sx)<70&&Math.abs(P.gz-sg)<40)P.hurt(e.stat('str')*1.2,e)})}}
  if(!e.sum&&e.hp<e.maxHp*.5){e.sum=1;for(const d of[-180,180]){const m=new Enemy('frostbot',e.lvl-2);m.x=cl(e.x+d,40,S.w-40);S.ents.push(m)}say('Cryo-Mother: "Say hi to your cousins."')}return false},
 mother(e,dt){e.pt=(e.pt??3)-dt;const f=e.hp/e.maxHp;if(!e.p3&&f<.3){e.p3=1;e.base.haste+=3;say('M.O.T.H.E.R.: "ERROR: PATIENCE NOT FOUND."')}
  if(e.pt<=0){e.pt=f<.5?2:3;const k=rnd(0,4);
   if(k==0)telegraph(e.x,e.gz,200,.9,()=>{vfx(e.x,e.y,'ring',{c:'#6f9',r:200,d:.5});setShake(10);SFX.boom();if(!e.dead&&Math.abs(P.x-e.x)<200&&Math.abs(P.gz-e.gz)<75)P.hurt(e.stat('str')*1.6,e)});
   else if(k==1){const gz=P.gz,px=P.x;telegraph(px,gz,520,.8,()=>{vfx(px,gz-20,'ring',{c:'#6f9',r:300,d:.4});if(!e.dead&&Math.abs(P.gz-gz)<30)P.hurt(e.stat('str')*1.4,e)},24)}
   else if(k==2){e.face=P.x>e.x?1:-1;for(const o of[-60,-30,0,30,60])proj(e,e.stat('str')*1,'#6f9',o);SFX.magic()}
   else if(S.ents.filter(x=>x.team==1&&!x.dead).length<5){for(const d of[-170,170]){const m=new Enemy('sentinel',e.lvl-3);m.x=cl(e.x+d,40,S.w-40);S.ents.push(m)}}}
  return false}};
