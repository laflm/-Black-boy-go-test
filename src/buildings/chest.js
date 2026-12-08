// src/buildings/chest.js — Chest (random loot).
import { pick, rnd } from '../core/utils.js';
import { BY, GY, LB, LT } from '../config/screen.js';
import { c } from '../core/canvas.js';
import { img } from '../sprites/sprite-loader.js';
import { box, poly, txt } from '../render/ink.js';
import { ITEMS } from '../data/items.js';
import { vfx } from '../render/vfx.js';
import { Building } from './building.js';
import { SFX } from '../audio/sfx.js';
import { cam } from '../core/state.js';
import { say } from '../ui/messages.js';
import { drop } from '../game/loot.js';
import { keyName } from '../input/bindings.js';

export class Chest extends Building{constructor(x,lvl){super(x,{name:'',w:60,h:46});this.lvl=lvl;this.open=0}
 draw(){const x=this.x-cam,o=this.open;if(!img(o?'chest_open':'chest',x,BY+8,76,70)){c.fillStyle='#0003';c.beginPath();c.ellipse(x,BY+4,38,7,0,0,7);c.fill();box(x-28,BY-26,56,26,'#a6702f',6);if(o){poly('#8a5a22',[[x-28,BY-26],[x-24,BY-50],[x+24,BY-54],[x+28,BY-26]]);txt('✨',x,BY-30,18,'#fd3','center')}else{box(x-28,BY-46,56,22,'#b8803a',8);box(x-5,BY-30,10,12,'#fd3',3)}}if(!o&&this.near())txt('['+keyName('act')+'] open',x,BY+22,14,'#fd3','center')}
 interact(){if(this.open)return;this.open=1;SFX.pick();vfx(this.x,BY-40,'burst',{c:'#fd3',d:.6});drop(this.x,'gold',rnd(20,50)+this.lvl*8,GY);
  const pool=Object.keys(ITEMS).filter(k=>!ITEMS[k].mat&&(ITEMS[k].slot||ITEMS[k].pot)&&!ITEMS[k].abil&&ITEMS[k].price<=60+this.lvl*45);for(let k=0;k<2;k++)drop(this.x,pick(pool),1,rnd(LT,LB));drop(this.x,pick(['cog','chip','scrap']),rnd(1,3),GY);say(pick(['Chest opened! It was not a mimic. This time.','Loot! The chest tips its lid politely.']))}} // treasure chest
