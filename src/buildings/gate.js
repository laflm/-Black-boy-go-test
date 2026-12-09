// src/buildings/gate.js — Gate building (level select / next stage).
import { LEVELS } from '../data/levels.js';
import { Building } from './building.js';
import { MP, mpLeadOK } from '../multiplayer/multiplayer.js';
import { P } from '../core/state.js';
import { say } from '../ui/messages.js';
import { ui } from '../ui/dialogs.js';
import { tr } from '../i18n/i18n.js';
import { startStage } from '../game/stage-flow.js';

export class Gate extends Building{constructor(x){super(x,{name:'GO!',skin:'gate',col:'#c55',w:80})}interact(){if(MP.on&&!mpLeadOK()){say(tr('buildings.gateLeaderOnly'));return}const L=LEVELS[P.cur]||LEVELS[0];say(tr('buildings.gateNext',{n:P.cur+1,level:L.name}));startStage(P.cur,0)}} // GO! = the mission of this lobby (no level choice)
