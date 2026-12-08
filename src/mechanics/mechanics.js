// src/mechanics/mechanics.js — MECH — functions run every frame (e.g. "area cleared" detection).
import { P, S } from '../core/state.js';
import { say } from '../ui/messages.js';
import { tr } from '../i18n/i18n.js';

export const MECH=[dt=>{if(P&&S&&!S.lobby&&!S.cleared&&S.ents.every(e=>e.isP||e.remote||e.dead)&&S.stage.type!='boss'&&!S.timed){S.cleared=1;say(tr('game.areaClear'))}}];
