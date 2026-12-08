// src/combat/hits.js — damage helpers: foes(), melee hitArea(), obstacle hits, projectiles.
import { pick, rnd } from '../core/utils.js';
import { GY, LB, LT } from '../config/screen.js';
import { vfx } from '../render/vfx.js';
import { SFX } from '../audio/sfx.js';
import { MP, mpSend } from '../multiplayer/multiplayer.js';
import { S, setShake, shake } from '../core/state.js';
import { say } from '../ui/messages.js';
import { drop } from '../game/loot.js';

export const foes=e=>S.ents.filter(f=>f.team!=e.team&&!f.dead);
export function hitArea(e,rng,dmg){foes(e).forEach(f=>{if((f.x-e.x)*e.face>-12&&Math.abs(f.x-e.x)<rng+(f.boss?30:0)&&Math.abs(f.gz-e.gz)<38&&Math.abs((f.jh||0)-(e.jh||0))<55)f.hurt(dmg,e)});if(e.isP)S.obs.forEach(o=>{if(o.hp>0&&(o.x-e.x)*e.face>-12&&Math.abs(o.x-e.x)<rng+30)hitObs(o,dmg)})}
export function hitObs(o,d){if(o.hp<=0)return;o.hp-=d;if(MP.on&&!MP.ap)mpSend('obs',{i:S.obs.indexOf(o),d});o.hit=.2;vfx(o.x,GY-50,'burst',{c:'#a86',d:.3});SFX.hit();if(o.hp<=0){vfx(o.x,GY-40,'ring',{c:'#a86',r:90,d:.5});setShake(8);SFX.boom();for(let k=0;k<3;k++)drop(o.x,'gold',rnd(2,8),rnd(LT,LB));say(pick(['Barricade smashed! Property damage: priceless.','CRASH! The wall had it coming.']))}} // breakable walls
export function proj(e,dmg,col,off=0){proj0(e,dmg,col,off);if(MP.on&&e.isP){const q=S.proj[S.proj.length-1];mpSend('pj',{x:q.x|0,y:q.y|0,gz:q.gz|0,vx:q.vx|0,col})}}
export function proj0(e,dmg,col,off=0){S.proj.push({x:e.x+e.face*20,y:e.y-45+off,gz:e.gz+off,vx:e.face*(260+e.stat('acc')*15),dmg,team:e.team,col,t:3,src:e})}
