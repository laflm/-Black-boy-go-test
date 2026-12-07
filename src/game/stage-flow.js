// src/game/stage-flow.js — startStage()/startNext(): starts a stage (shared seed online).
import { MP, mpLeadOK, mpSend } from '../multiplayer/multiplayer.js';
import { P, S } from '../core/state.js';
import { say } from '../ui/messages.js';
import { goStage } from './scenes.js';

export function startStage(lv,si){if(MP.on){if(!mpLeadOK()){say('Only the party leader (or a living ally if the leader is down) can start stages.');return}const seed=Math.random()*1e9|0;mpSend('go',{lv,si,seed});P.cur=lv;goStage(si,seed)}else{P.cur=lv;goStage(si)}}
export function startNext(){if(MP.on&&!mpLeadOK()){if(!MP.wt||Date.now()-MP.wt>3000){MP.wt=Date.now();say('Waiting for the party leader to go on...')}return}startStage(P.cur,S.si+1)}
