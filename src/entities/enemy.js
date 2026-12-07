// src/entities/enemy.js — Enemy class: AI, online (host-authoritative) update, death and drops.
import { R, cl, pick, rnd } from '../core/utils.js';
import { STATS } from '../config/gameplay.js';
import { hitArea, proj } from '../combat/hits.js';
import { Entity } from './entity.js';
import { ENEMY } from '../data/enemies.js';
import { PAT } from '../enemies/patterns.js';
import { SFX } from '../audio/sfx.js';
import { adlib } from '../audio/music.js';
import { MP, PR, mpAuth, nearP, setPR } from '../multiplayer/multiplayer.js';
import { P, S, setP } from '../core/state.js';
import { say } from '../ui/messages.js';
import { drop } from '../game/loot.js';

export class Enemy extends Entity{constructor(k,lvl,o={}){const d=Object.assign({},ENEMY[k],o);super({lvl,team:1,face:-1,acd:1,...d,base:{...d.base}});this.kind=k;for(const s of STATS)this.base[s]=(this.base[s]||0)+Math.floor(lvl/2);this.hp=this.maxHp}
 update(dt){if(MP.on)return this.updMP(dt);return this.upd0(dt)}
 updMP(dt){if(!MP.auth){this.tick(dt);const k=Math.min(1,dt*14);this.x+=((this.tx??this.x)-this.x)*k;this.gz+=((this.tgz??this.gz)-this.gz)*k;this.jh+=((this.tjh??this.jh)-this.jh)*k;this.y=this.gz-this.jh;if(this.fc)this.face=this.fc;this.vx=this.tvx||0;if(this.tsw)this.swing=this.tsw;return}
  const rp=P,tp=nearP(this);setPR(rp);if(tp)setP(tp);try{this.upd0(dt)}finally{setP(rp);setPR(null)}}
 upd0(dt){this.tick(dt);if(this.frz>0){this.vx=0;this.phys(dt);return}this.acd-=dt;if(this.pat&&PAT[this.pat](this,dt)){this.phys(dt);return}const p=P,d=p.x-this.x,ad=Math.abs(d);if(!p.dead&&ad<520){if(!this.guard||(this.tn=(this.tn||0)-dt)<=0){this.face=d>0?1:-1;this.tn=1}const rg=this.ranged?230:60,dz=p.gz-this.gz;this.gz+=cl(dz,-50*dt,50*dt);this.vx=ad>rg?this.face*(40+this.stat('spd')*16):0;if(this.ranged&&ad<130)this.vx=-this.face*70;
  if(ad<=rg+8&&Math.abs(dz)<26&&this.acd<=0){this.acd=1.8/(1+this.stat('haste')*.08);this.swing=.2;this.ranged?proj(this,this.stat('str')*1.6,'#f55'):hitArea(this,75,this.stat('str')*1.7)}}this.phys(dt)}
 die(){this.dead=true;SFX.pop();if(this.split&&mpAuth())for(const d of[-30,30]){const m=new Enemy('mini',this.lvl);m.x=cl(this.x+d,30,S.w-30);m.gz=this.gz;S.ents.push(m)}if(R()<.3||this.boss)adlib();(PR||P).gain(Math.round(this.xp*(1+.25*(this.lvl-1))));const g=rnd(...this.gold);for(let i=0;i<Math.min(g,4);i++)drop(this.x,'gold',Math.ceil(g/Math.min(g,4)),this.gz);for(const k in this.drops)if(R()<this.drops[k]*(1+P.stat('chance')*.06)){drop(this.x,k,1,this.gz);if(R()<P.stat('chance')*.01)drop(this.x,k,1,this.gz)};
  if(R()<.35)say(pick(["Bzzt. Tell my toaster I loved it.","Robot down! Union rep will hear of this.","You monster. He had a 401(k).","Plot twist: that was Dave."]));if(this.boss)S.winT=2.5}}
