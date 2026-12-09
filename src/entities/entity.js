// src/entities/entity.js — Entity base class shared by the player and every NPC: stats, abilities, damage, physics.
import { R, cl } from '../core/utils.js';
import { GY, LB, LT } from '../config/screen.js';
import { ITEMS } from '../data/items.js';
import { SETS } from '../data/sets.js';
import { setSlots } from '../items/sets.js';
import { itemStat } from '../items/item-stats.js';
import { ABIL } from '../abilities/abilities.js';
import { SFX } from '../audio/sfx.js';
import { MP, mpSend } from '../multiplayer/multiplayer.js';
import { S, setShake, shake } from '../core/state.js';
import { fx } from '../ui/messages.js';
import { obstacleHalf } from '../game/obstacles.js';
import { FXCTX } from '../render/vfx.js';

export class Entity{constructor(o){Object.assign(this,{name:'?',x:0,y:GY,gz:GY,jh:0,jv:0,vx:0,face:1,lvl:1,xp:0,team:0,skin:'hero',base:{str:5,def:2,spd:3,haste:1,int:3,acc:3,chance:2},equip:{},al:{},slots:[],cd:{},buffs:[],hit:0,up:{},t:0,swing:0,blockT:0,dashT:0,dead:false,hpMul:1},o);this.hp=this.maxHp}
 get maxHp(){return Math.floor((40+this.lvl*10+this.stat('def')*3)*this.hpMul)}
 stat(s){let v=this.base[s]||0;for(const k in this.equip)v+=itemStat(this.equip[k],s,this.up);this.buffs.forEach(b=>{if(b.s==s)v+=b.v});return Math.max(0,v)}
 abils(){const a=Object.keys(this.unl||{}).filter(k=>!ABIL[k].passive);for(const k in this.equip){const x=(ITEMS[this.equip[k]]||{}).abil;if(x&&!a.includes(x))a.push(x)}return a}
 setAbil(){for(const k in SETS){const sl=setSlots(k);if(sl.length&&sl.every(q=>{const it=ITEMS[this.equip[q]];return it&&it.set==k}))return SETS[k].abil}return null}
 castId(id){if(!id||(this.cd[id]||0)>0||this.dead)return;const A=ABIL[id];this.cd[id]=A.cd/(1+this.stat('haste')*.05);FXCTX.ability=id;try{A.run(this,this.al[id]||1)}finally{FXCTX.ability=null}SFX.cast(id)}
 cast(i){const id=this.slots[i];if(!id||(this.cd[id]||0)>0||this.dead)return;const A=ABIL[id];this.cd[id]=A.cd/(1+this.stat('haste')*.05);FXCTX.ability=id;try{A.run(this,this.al[id]||1)}finally{FXCTX.ability=null}SFX.cast(id)}
 hurt(d,src){if(this.dead||this.iframes>0)return;let blk=(this.blockT>0||this.guard)&&(src.x-this.x)*this.face>0;d=Math.max(1,d-this.stat('def')*.5);if(blk)d*=this.guard?.4:.15;
  if(src.stat&&R()<src.stat('acc')*.02)d*=2;d=Math.round(d);this.hp-=d;if(MP.on&&src&&src.isP&&this.team==1&&this.id!=null)mpSend('hit',{i:this.id,d});this.hit=.2;if(this.isP)this.iframes=.5;blk?SFX.block():(this.isP?SFX.hurt():SFX.hit());fx(this.x,this.y-90,(blk?'🛡️':'')+d,blk?'#9cf':'#fff');setShake(Math.max(shake,3));if(this.hp<=0)this.die(src)}
 tick(dt){this.t+=dt;['hit','swing','blockT','dashT','iframes','frz','dashCd'].forEach(k=>{if(this[k]>0)this[k]-=dt});for(const k in this.cd)this.cd[k]-=dt;this.buffs.forEach(b=>b.t-=dt);this.buffs=this.buffs.filter(b=>b.t>0)}
 phys(dt){this.jv-=1500*dt;this.jh+=this.jv*dt;if(this.jh<=0){this.jh=0;this.jv=0}this.gz=cl(this.gz,LT,LB);this.y=this.gz-this.jh;const ox=this.x;this.x+=this.vx*dt;if(this.isP||this.jh<40)for(const o of S.obs)if(o.hp>0){const hw=obstacleHalf(o);if(ox<=o.x-hw&&this.x>o.x-hw)this.x=o.x-hw;else if(ox>=o.x+hw&&this.x<o.x+hw)this.x=o.x+hw}this.x=cl(this.x,20,S.w-20);this.vx*=Math.pow(S.slip?.25:.0004,dt)}
 die(){this.dead=true}}
