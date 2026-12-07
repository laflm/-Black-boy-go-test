// src/buildings/church.js — Chapel building (heals).
import { pick } from '../core/utils.js';
import { BY } from '../config/screen.js';
import { box, txt } from '../render/ink.js';
import { heal } from '../data/items.js';
import { vfx } from '../render/vfx.js';
import { Building } from './building.js';
import { SFX } from '../audio/sfx.js';
import { P } from '../core/state.js';
import { say } from '../ui/messages.js';

export class Church extends Building{constructor(x){super(x,{name:'CHAPEL',skin:'church',col:'#c4ab92',w:110,h:90})}interact(){heal(P,P.maxHp);vfx(P.x,P.y-50,'plus',{c:'#6f6',d:.9});vfx(P.x,P.y-30,'ring',{c:'#6f6',r:90,d:.7});SFX.heal();say(pick(['The chapel heals you. Tithe: one (1) good joke.','Fully healed! The priest is a Roomba. Do not ask.','Amen! HP restored.']))}deco(x){box(x-6,BY-this.h-36,12,36,this.col,3);box(x-17,BY-this.h-26,34,11,this.col,3);txt('✖',x-26,BY-46,30,'#b44')}}
