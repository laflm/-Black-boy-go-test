// src/multiplayer/revive.js — mpRevive(): hold E next to a downed ally to revive them for gold.
import { REVIVE } from '../config/gameplay.js';
import { SYM } from '../config/hud.js';
import { SFX } from '../audio/sfx.js';
import { MP, mpSend, reviveCost } from './multiplayer.js';
import { P, S } from '../core/state.js';
import { press } from '../input/keyboard.js';
import { fx, say } from '../ui/messages.js';
import { tr } from '../i18n/i18n.js';

export function mpRevive(dt){if(P.dead){MP.rv=null;return}
 if(MP.rv){const t=S.ents.find(e=>e.remote&&e.mid==MP.rv.id&&e.dead);if(!t||Math.abs(t.x-P.x)>90||Math.abs(t.gz-P.gz)>60){MP.rv=null;return}MP.rv.t+=dt;
  if(MP.rv.t>=REVIVE.hold){const cost=reviveCost(t.lvl);if(P.gold>=cost){P.gold-=cost;mpSend('rev',{to:t.mid});fx(P.x,P.y-110,'-'+cost+SYM.gold,'#fd3');SFX.heal();say(tr('mp.allyRevived',{cost}))}else say(tr('mp.reviveNoGold'));MP.rv=null}return}
 const tg=S.ents.find(e=>e.remote&&e.dead&&Math.abs(e.x-P.x)<70&&Math.abs(e.gz-P.gz)<45);
 if(tg&&press('act')){const cost=reviveCost(tg.lvl);if(P.gold<cost){say(tr('mp.reviveCost',{cost}));return}MP.rv={id:tg.mid,t:0};SFX.warn()}} // press E next to a downed ally, wait 3s
