// src/game/scenes.js — scene building: lobby, stages, boss, seeded RNG, level finish.
import { R, pick, rnd, setR } from '../core/utils.js';
import { LB, LT } from '../config/screen.js';
import { REVIVE } from '../config/gameplay.js';
import { Enemy } from '../entities/enemy.js';
import { LEVELS } from '../data/levels.js';
import { HINTS, RS } from '../data/hints.js';
import { showRules } from '../ui/rules-popup.js';
import { STAGE_TYPES } from '../levels/stage-types.js';
import { House, SHOPTAKEN } from '../buildings/building.js';
import { Shop } from '../buildings/shop.js';
import { Arcade } from '../buildings/arcade.js';
import { Church } from '../buildings/church.js';
import { Chest } from '../buildings/chest.js';
import { Blacksmith } from '../buildings/blacksmith.js';
import { Gate } from '../buildings/gate.js';
import { SFX } from '../audio/sfx.js';
import { MP } from '../multiplayer/multiplayer.js';
import { Portal } from '../buildings/portal.js';
import { G, I, P, S, cam, fadeT, setCam, setFadeT, setG, setI, setS } from '../core/state.js';
import { say } from '../ui/messages.js';
import { save } from '../save/save.js';
import { keyName } from '../input/bindings.js';
import { tr, tl } from '../i18n/i18n.js';
import { makeObstacles } from './obstacles.js';

export function scene(w,blds){setS({w,blds,ents:[P],proj:[],drops:[],fx:[],vfx:[],tel:[],obs:[]});P.x=100;P.hp=P.hp>0?P.hp:Math.max(1,(MP.on?P.maxHp*REVIVE.nextStageHpPct:1)|0);P.dead=false;MP.dn=0;MP.rv=null;setCam(0);setG('play');setFadeT(1)}
export function goLobby(){SHOPTAKEN.clear();scene(1700,[new Portal(150),new House(300),new Shop(620),new Arcade(1000),new Blacksmith(820),new Church(1300),new Gate(1580)]);S.lobby=1;P.cur=Math.max(0,Math.min(P.cur|0,LEVELS.length-1));S.L=LEVELS[P.cur];say(tr('game.lobbyWelcome',{level:S.L.name,key:keyName('menu')}));save()}
export function mul(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}} // seeded RNG: same seed = same stage on every player's screen
export function goStage(i,seed){const sv=R;setR(mul(seed==null?(Math.random()*1e9|0):seed));try{goStage0(i)}finally{setR(sv)}S.ents.forEach((e,k)=>{e.id=k});S.nid=S.ents.length}
export function goStage0(i){const L=LEVELS[P.cur];const boss=i>=L.stages.length,st=boss?{type:'normal',len:900,boss:1}:L.stages[i];
 scene(st.len,st.shop?[new Shop(450)]:[]);S.stage=Object.assign({},st,{type:boss?'boss':st.type});S.si=i;S.L=L;S.card={t:2.4,txt:L.name+' · '+(boss?tr('game.boss'):tr('game.stageOf',{n:i+1,total:L.stages.length}))};if(!boss&&!(STAGE_TYPES[st.type]||{}).bonus){S.obs=makeObstacles(st,L);if(i%3==1||R()<.12)S.blds.push(new Chest(rnd(620,st.len-500),L.lvl))}(STAGE_TYPES[st.type]||STAGE_TYPES.normal).init(S);
 if(boss){const b=new Enemy(L.boss.kind,L.lvl+3,{name:L.boss.name});b.x=700;S.ents.push(b);setI({t:0,l:0,ch:0,b,L});setG('intro');SFX.boom()}
 else for(let k=0;k<st.n;k++){const e=new Enemy(pick(st.pool||['robot','citizen','shooter']),L.lvl+(i>>1));e.x=480+k*(st.len-700)/st.n+rnd(0,80);e.gz=rnd(LT,LB);S.ents.push(e)}
 say(boss?'':pick(tl('game.stageStart')).replace('{n}',i+1));if(!boss){const hk=(st.pool||[]).find(q=>HINTS[q]);if(hk)say(HINTS[hk]);const T=STAGE_TYPES[st.type];if(T&&T.rules&&(T.bonus||!RS[st.type])){RS[st.type]=1;showRules(T)}}}
// level beaten: next level's lobby; after the last level, back to level 1 (P.prog = best progress, unlocks recipes)
export function finish(){P.prog=Math.max(P.prog,P.cur+1);P.gain(0);const last=P.cur+1>=LEVELS.length;P.cur=last?0:P.cur+1;save();goLobby();say(last?tr('game.allLevelsCleared'):tr('game.levelCleared'))}
