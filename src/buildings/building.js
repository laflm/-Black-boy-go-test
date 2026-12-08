// src/buildings/building.js — Building base class (draw, near, interact) and House.
import { pick } from '../core/utils.js';
import { BY } from '../config/screen.js';
import { c } from '../core/canvas.js';
import { img } from '../sprites/sprite-loader.js';
import { box, crc, txt } from '../render/ink.js';
import { P, cam } from '../core/state.js';
import { say } from '../ui/messages.js';
import { keyName } from '../input/bindings.js';

export const SHOPTAKEN=new Set();
export class Building{constructor(x,o={}){Object.assign(this,{x,w:100,h:120,name:'House',skin:'house',col:'#7a6a8a'},o)}
 near(){return Math.abs(P.x-this.x)<this.w/2+10}
 draw(){const x=this.x-cam;if(!img(this.skin,x,BY+10,this.w+40,this.h+70)){c.fillStyle='#0003';c.beginPath();c.ellipse(x,BY+4,this.w*.62,8,0,0,7);c.fill();box(x-this.w/2,BY-this.h,this.w,this.h,this.col,8);c.fillStyle='#7a5a3a';c.strokeStyle='#000';c.lineWidth=5;c.beginPath();c.moveTo(x-13,BY);c.lineTo(x-13,BY-24);c.arc(x,BY-24,13,Math.PI,0);c.lineTo(x+13,BY);c.closePath();c.fill();c.stroke();this.deco(x)}txt(this.name,x,BY-this.h-8,14,'#fff','center');if(this.near())txt('['+keyName('act')+']',x,BY+22,14,'#fd3','center')}
 deco(x){c.save();c.translate(x-14,BY-84);c.rotate(.7);box(-14,-5,28,10,'#9a9a70',3);c.restore();crc(x-24,BY-50,8,'#7a9a6a')}interact(){say(pick(["Nobody's home. Or everyone is a robot.","The door says 'Beware of Dog'. The dog is a Roomba.","This house is decor. Devs got lazy. Don't tell them I said so."]))}}
export class House extends Building{}
