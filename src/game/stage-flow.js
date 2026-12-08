// src/game/stage-flow.js — startStage()/startNext(): starts a stage (shared seed online).
import { MP, mpLeadOK, mpSend } from '../multiplayer/multiplayer.js';
import { P, S } from '../core/state.js';
import { say } from '../ui/messages.js';
import { goStage } from './scenes.js';
import { tr } from '../i18n/i18n.js';

export function startStage(lv,si){if(MP.on){if(!mpLeadOK()){say(tr('mp.leaderOnlyStart'));return}const seed=Math.random()*1e9|0;mpSend('go',{lv,si,seed});P.cur=lv;goStage(si,seed)}else{P.cur=lv;goStage(si)}}
export function startNext(){if(MP.on&&!mpLeadOK()){if(!MP.wt||Date.now()-MP.wt>3000){MP.wt=Date.now();say(tr('mp.waitLeader'))}return}startStage(P.cur,S.si+1)}
