// src/abilities/abilities.js — ABIL — every ability: name, icon, cooldown and run(entity, level) behaviour.
import { SYM } from '../config/hud.js';
import { heal } from '../data/items.js';
import { foes, hitArea, hitObs, proj } from '../combat/hits.js';
import { vfx } from '../render/vfx.js';
import { telegraph } from '../enemies/telegraph.js';
import { SFX } from '../audio/sfx.js';
import { S, setShake, shake } from '../core/state.js';
import { fx } from '../ui/messages.js';

export const ABIL={
 melee:{name:'Slash',icon:'🗡️',cd:.45,run(e,l){e.swing=.2;vfx(e.x,e.y-45,'slash',{f:e.face,d:.25});hitArea(e,105,e.stat('str')*1.5*(1+.25*(l-1)))}},
 block:{name:'Block',icon:'🛡️',cd:.6,run(e,l){e.blockT=.5+.1*l;vfx(e.x+e.face*20,e.y-45,'ring',{c:'#9cf',r:50,d:.4})}},
 magic:{name:'Magic Ball',icon:'🔮',cd:8,run(e,l){proj(e,e.stat('int')*2.2*(1+.25*(l-1)),'#6cf')}},
 dash:{name:'Dash Slash',icon:'💨',cd:3,run(e,l){e.vx=e.face*520;e.dashT=.2;e.swing=.3;vfx(e.x,e.y-45,'slash',{f:e.face,d:.4});vfx(e.x-e.face*40,e.y-45,'slash',{f:e.face,d:.3});hitArea(e,150,e.stat('str')*2*(1+.2*(l-1)))}},
 heal:{name:'Patch Up',icon:'🩹',cd:15,run(e,l){heal(e,20+10*l+e.stat('int'));vfx(e.x,e.y-60,'plus',{c:'#6f6',d:.8});vfx(e.x,e.y-40,'ring',{c:'#6f6',r:70,d:.6})}}};
ABIL.storm={name:'Storm Call',icon:'⚡',cd:10,run(e,l){foes(e).filter(f=>Math.abs(f.x-e.x)<380).forEach(f=>{vfx(f.x,f.y,'bolt',{d:.35});f.hurt((e.stat('int')*2.2+e.stat('str'))*(1+.2*(l-1)),e)})}}; // unique ability from Stormrod
ABIL.voidpull={name:'Void Pull',icon:'🌀',cd:12,run(e,l){const cx=e.x+e.face*90;vfx(cx,e.y-40,'ring',{c:'#a3f',r:140,d:.6});foes(e).forEach(f=>{if(Math.abs(f.x-e.x)<320){f.x+=(cx-f.x)*.7;f.hurt(e.stat('str')*2.5*(1+.2*(l-1)),e)}})}}; // unique ability from Voidlance
ABIL.fire={name:'Fire Ball',icon:'🔥',cd:5,run(e,l){proj(e,e.stat('int')*3*(1+.25*(l-1)),'#f80')}};
// SKILL TREE: add a node = ABIL entry + TREE entry (req = parent id, cost = skill points)
export const buff=(e,q,v,t)=>e.buffs.push({s:q,v,t}),sweep=(e,r,d)=>{foes(e).forEach(f=>{if(Math.abs(f.x-e.x)<r&&Math.abs(f.gz-e.gz)<45)f.hurt(d,e)});if(e.isP)S.obs.forEach(o=>{if(o.hp>0&&Math.abs(o.x-e.x)<r)hitObs(o,d)})};
ABIL.whirl={name:'Whirlwind',icon:'🌪️',cd:5,run(e,l){e.swing=.25;vfx(e.x,e.y-45,'slash',{f:1,d:.3});vfx(e.x,e.y-45,'slash',{f:-1,d:.3});sweep(e,120,e.stat('str')*1.8*(1+.2*(l-1)))}};
ABIL.quake={name:'Ground Slam',icon:'💥',cd:9,run(e,l){vfx(e.x,e.y,'ring',{c:'#a86',r:170,d:.5});sweep(e,170,e.stat('str')*2.4*(1+.2*(l-1)));setShake(8)}};
ABIL.freeze={name:'Frost Nova',icon:'❄️',cd:11,run(e,l){vfx(e.x,e.y-40,'ring',{c:'#8df',r:210,d:.6});foes(e).forEach(f=>{if(Math.abs(f.x-e.x)<210){f.frz=2+l;f.hurt(e.stat('int')*1.2,e)}})}};
ABIL.nova={name:'Spark Nova',icon:'✨',cd:9,run(e,l){const f0=e.face;[1,-1].forEach(d=>{e.face=d;proj(e,e.stat('int')*2*(1+.2*(l-1)),'#fd6')});e.face=f0}};
ABIL.rage={name:'Berserk',icon:'😡',cd:20,run(e,l){buff(e,'str',4+l*2,8);vfx(e.x,e.y-40,'ring',{c:'#f44',r:80,d:.5})}};
ABIL.adren={name:'Adrenaline',icon:'⚡',cd:20,run(e,l){buff(e,'haste',3+l,8);buff(e,'spd',2,8);vfx(e.x,e.y-40,'ring',{c:'#fd3',r:80,d:.5})}};
ABIL.meteor={name:'Meteor Shower',icon:'☄️',cd:14,run(e,l){foes(e).filter(f=>Math.abs(f.x-e.x)<420).slice(0,5).forEach(f=>{vfx(f.x,f.y,'bolt',{d:.4});vfx(f.x,f.y-20,'burst',{c:'#f80',d:.5});f.hurt(e.stat('int')*3*(1+.2*(l-1)),e)})}}; // item-only
ABIL.drain={name:'Vampire Bite',icon:'🧛',cd:3,run(e,l){e.swing=.2;vfx(e.x,e.y-45,'slash',{f:e.face,d:.25});let n=0;foes(e).forEach(f=>{if((f.x-e.x)*e.face>-12&&Math.abs(f.x-e.x)<95&&Math.abs(f.gz-e.gz)<38){f.hurt(e.stat('str')*1.8*(1+.2*(l-1)),e);n++}});if(n)heal(e,8*n+l*3)}}; // item-only
ABIL.shockwave={name:'Shockwave',icon:'🌊',cd:10,run(e,l){vfx(e.x,e.y,'ring',{c:'#9cf',r:260,d:.6});sweep(e,260,e.stat('str')*2.2*(1+.2*(l-1)));setShake(10)}};
ABIL.bubble={name:'Bubble Shield',icon:'🫧',cd:14,run(e,l){e.iframes=.8+.2*l;vfx(e.x,e.y-45,'ring',{c:'#bef',r:70,d:.8})}};
ABIL.snipe={name:'Snipe Shot',icon:'🎯',cd:6,run(e,l){proj(e,e.stat('int')*4*(1+.25*(l-1))+e.stat('acc')*2,'#fff');S.proj[S.proj.length-1].vx*=2}};
ABIL.chain={name:'Triple Fire',icon:'🔥',cd:7,run(e,l){[-32,0,32].forEach(o=>proj(e,e.stat('int')*1.8*(1+.2*(l-1)),'#f60',o))}};
ABIL.lifesong={name:'Life Song',icon:'🎶',cd:22,run(e,l){heal(e,40+14*l+e.stat('int')*2);buff(e,'def',3+l,10);vfx(e.x,e.y-60,'plus',{c:'#6f6',d:.9});vfx(e.x,e.y-40,'ring',{c:'#fd3',r:90,d:.7})}};
ABIL.timewarp={name:'Time Warp',icon:'⏳',cd:30,run(e,l){foes(e).forEach(f=>{if(Math.abs(f.x-e.x)<420)f.frz=1.5+.5*l});vfx(e.x,e.y-40,'ring',{c:'#c9f',r:300,d:.8})}};
ABIL.bass={name:'Bass Drop',icon:'🔊',cd:9,run(e,l){vfx(e.x+e.face*60,e.y-40,'ring',{c:'#f6d',r:200,d:.5});setShake(9);foes(e).forEach(f=>{if((f.x-e.x)*e.face>-20&&Math.abs(f.x-e.x)<260){f.x+=e.face*160;f.hurt((e.stat('str')+e.stat('int'))*1.6*(1+.2*(l-1)),e)}})}}; // item-only (DJ Glitch craft)
ABIL.blizzard={name:'Blizzard',icon:'🌨️',cd:16,run(e,l){vfx(e.x,e.y-40,'ring',{c:'#cff',r:320,d:.8});foes(e).forEach(f=>{if(Math.abs(f.x-e.x)<320){f.frz=2+l*.5;f.hurt(e.stat('int')*2*(1+.2*(l-1)),e)}})}}; // item-only
ABIL.overload={name:'Overload',icon:'☢️',cd:25,run(e,l){vfx(e.x,e.y-40,'ring',{c:'#6f9',r:340,d:.7});vfx(e.x,e.y-40,'burst',{c:'#fff',d:.6});setShake(14);sweep(e,340,(e.stat('str')+e.stat('int'))*3*(1+.2*(l-1)))}}; // item-only (final boss)
ABIL.laser={name:'Prism Laser',icon:'🔆',cd:12,run(e,l){for(let i=0;i<8;i++)vfx(e.x+e.face*i*70,e.y-45,'burst',{c:'#6ff',d:.35});foes(e).forEach(f=>{if((f.x-e.x)*e.face>0&&Math.abs(f.x-e.x)<600&&Math.abs(f.gz-e.gz)<45)f.hurt(e.stat('int')*3.5*(1+.2*(l-1)),e)})}}; // item-only
ABIL.dodge={name:'Quick Dash',icon:'💨',cd:0,passive:1,run(){}}; // passive: double-tap dash gets faster/longer per level
ABIL.orbital={name:'Orbital Strike',icon:'🛰️',cd:28,run(e,l){const m=1+.2*(l-1);foes(e).filter(f=>Math.abs(f.x-e.x)<650).slice(0,5).forEach(f=>{const px=f.x,pz=f.gz;telegraph(px,pz,85,.8,()=>{vfx(px,pz-30,'burst',{c:'#f66',d:.6});vfx(px,pz,'ring',{c:'#f66',r:85,d:.4});setShake(7);foes(e).forEach(g=>{if(Math.abs(g.x-px)<85&&Math.abs(g.gz-pz)<50)g.hurt((e.stat('str')+e.stat('int'))*4*m,e)})})})}};
ABIL.flood={name:'Toxic Flood',icon:'☣️',cd:26,run(e,l){const m=1+.2*(l-1);vfx(e.x,e.y,'ring',{c:'#7c4',r:520,d:.8});setShake(8);foes(e).forEach(f=>{if(Math.abs(f.x-e.x)<520){f.frz=1.2;f.hurt((e.stat('int')*3+e.stat('str')*2)*m,e)}})}};
ABIL.takeover={name:'Hostile Takeover',icon:'💼',cd:30,run(e,l){const m=1+.2*(l-1);vfx(e.x,e.y-40,'ring',{c:'#fb7',r:450,d:.7});let n=0;foes(e).forEach(f=>{if(Math.abs(f.x-e.x)<450){f.hurt((e.stat('str')+e.stat('int'))*3*m,e);n++}});if(e.isP&&n){e.gold+=15*n;fx(e.x,e.y-110,'+'+15*n+SYM.gold,'#fd3')}}};
ABIL.beat={name:'Drop the Beat',icon:'🎧',cd:26,run(e,l){const m=1+.2*(l-1);for(let k=0;k<3;k++)telegraph(e.x,e.gz,1,.35*k+.02,()=>{vfx(e.x,e.y-40,'ring',{c:'#f6d',r:260,d:.4});setShake(8);SFX.boom();sweep(e,260,(e.stat('str')+e.stat('int'))*1.8*m)},1,1)}};
ABIL.zero={name:'Absolute Zero',icon:'🧊',cd:32,run(e,l){const m=1+.2*(l-1);vfx(e.x,e.y-40,'ring',{c:'#cff',r:700,d:1});setShake(6);foes(e).forEach(f=>{if(Math.abs(f.x-e.x)<700){f.frz=3;f.hurt(e.stat('int')*3*m,e)}})}};
ABIL.purge={name:'System Purge',icon:'💾',cd:45,run(e,l){const m=1+.2*(l-1);vfx(e.x,e.y-40,'ring',{c:'#6f9',r:800,d:1});setShake(12);foes(e).forEach(f=>{if(f.boss)f.hurt((e.stat('str')+e.stat('int'))*5*m,e);else f.hurt(99999,e)})}};
