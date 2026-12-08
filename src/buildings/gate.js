// src/buildings/gate.js — Gate building (level select / next stage).
import { LEVELS } from '../data/levels.js';
import { Building } from './building.js';
import { MP, mpLeadOK } from '../multiplayer/multiplayer.js';
import { P } from '../core/state.js';
import { say } from '../ui/messages.js';
import { ui } from '../ui/dialogs.js';
import { tr } from '../i18n/i18n.js';

export class Gate extends Building{constructor(x){super(x,{name:'GO!',skin:'gate',col:'#c55',w:80})}interact(){if(MP.on&&!mpLeadOK()){say(tr('buildings.gateLeaderOnly'));return}ui('<div class="p"><h3>'+tr('gate.missions')+'</h3>'+LEVELS.map((L,i)=>`<div class="row"><span>${i+1}. ${L.name} (${tr('hud.lv')}${L.lvl}+)</span><button ${i>P.prog?'disabled':''} onclick="A.go(${i})">${i>P.prog?'🔒':tr('buildings.go')}</button></div>`).join('')+'<button class="x" onclick="closeUI()">'+tr('menu.back')+'</button></div>')}}
