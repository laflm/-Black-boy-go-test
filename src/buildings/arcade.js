// src/buildings/arcade.js — Arcade building (crafting).
import { BY } from '../config/screen.js';
import { box, txt } from '../render/ink.js';
import { Building } from './building.js';
import { say } from '../ui/messages.js';
import { openArcade } from '../ui/arcade-menu.js';
import { tr } from '../i18n/i18n.js';

export class Arcade extends Building{constructor(x){super(x,{name:'ARCADE',skin:'arcade',col:'#9090c8'})}deco(x){box(x-this.w/2-6,BY-this.h-10,this.w+12,20,'#7a78b8',6);box(x-28,BY-100,56,36,'#e8f4ff',5);txt('B M',x,BY-52,22,'#fff','center')}interact(){say(tr('buildings.arcadeHello'));openArcade()}}
