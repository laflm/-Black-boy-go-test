// src/entities/player.js — Player class: input handling, inventory, XP/levels, dash, item use.
import { cl, pick } from '../core/utils.js';
import { PLAYER_START, need } from '../config/gameplay.js';
import { ITEMS } from '../data/items.js';
import { vfx } from '../render/vfx.js';
import { Entity } from './entity.js';
import { SFX } from '../audio/sfx.js';
import { adlib } from '../audio/music.js';
import { LVUP, S, setLVUP } from '../core/state.js';
import { down, press } from '../input/keyboard.js';
import { fx, say } from '../ui/messages.js';

export class Player extends Entity{constructor(o){super(Object.assign(PLAYER_START(),o));this.hp=this.maxHp}
 usable(){return Object.keys(this.inv).filter(k=>this.inv[k]>0&&ITEMS[k].use)}
 useItem(){const u=this.usable();if(!u.length)return;const id=u[this.sel%u.length];ITEMS[id].use(this);this.inv[id]--;fx(this.x,this.y-100,ITEMS[id].name,'#9f9');this.sel=0}
 gain(n){this.xp+=n;while(this.xp>=need(this.lvl)){this.xp-=need(this.lvl);this.lvl++;this.pt++;this.sp++;this.hp=this.maxHp;SFX.lvl();adlib();setLVUP(1.6);say(pick(["LEVEL UP! Nobody asked, but congrats.","Level up! The dev did not balance this. Enjoy.","DING! +1 stat point, +1 skill point. Spend them or the menu gets lonely."]))}}
 die(){this.dead=true}
 update(dt){this.tick(dt);for(const [a,dx,dz] of [['left',-1,0],['right',1,0],['up',0,-1],['down',0,1]])if(press(a)){if(this.t-(this.tap[a]??-9)<.25&&this.dashCd<=0){const dl=this.al.dodge||1,sm=1+.12*(dl-1);this.dashT=.18+.03*(dl-1);this.dashCd=Math.max(.3,.7-.04*(dl-1));this.iframes=.2+.02*(dl-1);this.vx=dx*540*sm;this.dvz=dz*460*sm;if(dx)this.face=dx;vfx(this.x,this.y-30,'ring',{c:'#fff',r:50,d:.25});SFX.swing()}this.tap[a]=this.t} // double-tap a direction = dash
  if(this.dashT<=0)this.dvz=0;else this.gz+=this.dvz*dt;if(this.dashT<=0){const d=(down('right')?1:0)-(down('left')?1:0),sp=130+this.stat('spd')*18;const dz=(down('down')?1:0)-(down('up')?1:0);if(d){this.vx=S.slip?cl(this.vx+d*1100*dt,-sp*1.3,sp*1.3):d*sp;this.face=d}this.gz+=dz*sp*.7*dt;if(press('jump')&&this.jh<=0)this.jv=560}
  ['a1','a2','a3'].forEach((a,i)=>{if(press(a))this.cast(i)});if(press('use'))this.useItem();if(press('sp')){const sa=this.setAbil();if(sa)this.castId(sa);else say('Equip a full boss set (3 pieces) to unlock the special skill!')}if(press('next'))this.sel++;this.phys(dt)}}
