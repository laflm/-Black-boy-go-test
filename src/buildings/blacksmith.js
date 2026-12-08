// src/buildings/blacksmith.js — Forge building (upgrade/merge gear).
import { BY } from '../config/screen.js';
import { box, crc } from '../render/ink.js';
import { Building } from './building.js';
import { say } from '../ui/messages.js';
import { openForge } from '../ui/forge-menu.js';
import { tr } from '../i18n/i18n.js';

export class Blacksmith extends Building{constructor(x){super(x,{name:'FORGE',skin:'forge',w:110,h:100,col:'#8a5a4a'})}deco(x){box(x+30,BY-this.h-30,18,34,'#6a4a3a',3);box(x-44,BY-28,46,12,'#444',3);box(x-38,BY-40,34,14,'#555',4);for(let k=0;k<3;k++)crc(x+39+Math.sin(Date.now()/300+k)*4,BY-this.h-40-((Date.now()/30+k*14)%42),4+k,'#bbb')}interact(){say(tr('buildings.forgeHello'));openForge()}}
