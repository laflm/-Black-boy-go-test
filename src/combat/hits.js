// src/combat/hits.js — damage helpers: foes(), melee hitArea(), obstacle hits, projectiles.
import { pick, rnd } from '../core/utils.js';
import { GY, LB, LT } from '../config/screen.js';
import { FXCTX, vfx } from '../render/vfx.js';
import { SFX } from '../audio/sfx.js';
import { MP, mpSend } from '../multiplayer/multiplayer.js';
import { S, setShake, shake } from '../core/state.js';
import { say } from '../ui/messages.js';
import { drop } from '../game/loot.js';
import { tr, tl } from '../i18n/i18n.js';
import { OBSTACLES } from '../data/obstacles.js';
import { ABILITY_FX } from '../data/effects.js';

export const foes=e=>S.ents.filter(f=>f.team!=e.team&&!f.dead);
export function hitArea(e,rng,dmg){foes(e).forEach(f=>{if((f.x-e.x)*e.face>-12&&Math.abs(f.x-e.x)<rng+(f.boss?30:0)&&Math.abs(f.gz-e.gz)<38&&Math.abs((f.jh||0)-(e.jh||0))<55)f.hurt(dmg,e)});if(e.isP)S.obs.forEach(o=>{if(o.hp>0&&(o.x-e.x)*e.face>-12&&Math.abs(o.x-e.x)<rng+30)hitObs(o,dmg)})}
export function hitObs(o,d){if(o.hp<=0)return;o.hp-=1; // every hit counts as 1 (barriers break in 1-3 hits, src/data/obstacles.js)
if(MP.on&&!MP.ap)mpSend('obs',{i:S.obs.indexOf(o),d});o.hit=.2;vfx(o.x,GY-50,'burst',{c:'#a86',d:.3});SFX.hit();if(o.hp<=0){vfx(o.x,GY-40,'ring',{c:'#a86',r:90,d:.5});setShake(8);SFX.boom();{const g=(OBSTACLES[o.type]||{gold:[2,8]}).gold;for(let k=0;k<3;k++)drop(o.x,'gold',rnd(g[0],g[1]+1),rnd(LT,LB))};say(pick(tl('combat.wallSmash')))}} // breakable walls
export function proj(e,dmg,col,off=0){proj0(e,dmg,col,off);if(MP.on&&e.isP){const q=S.proj[S.proj.length-1];mpSend('pj',{x:q.x|0,y:q.y|0,gz:q.gz|0,vx:q.vx|0,col})}}
export function proj0(e,dmg,col,off=0){const f=FXCTX.ability&&ABILITY_FX[FXCTX.ability]||{};S.proj.push({x:e.x+e.face*20,y:e.y-45+off,gz:e.gz+off,vx:e.face*(260+e.stat('acc')*15),dmg,team:e.team,col:f.tint||col,s:f.scale||1,sprite:f.projectileSprite,t:3,src:e})}
