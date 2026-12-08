// src/ui/title-menu.js — title menu: continue, new game, quit to title.
import { $ } from '../core/utils.js';
import { SAVE_KEY } from '../config/save.js';
import { cv } from '../core/canvas.js';
import { SYM } from '../config/hud.js';
import { Player } from '../entities/player.js';
import { LEVELS } from '../data/levels.js';
import { mpLeave } from '../multiplayer/multiplayer.js';
import { G, I, P, S, setG, setI, setP, setS } from '../core/state.js';
import { load } from '../save/save.js';
import { goLobby } from '../game/scenes.js';
import { closeUI, ui } from './dialogs.js';
import { sndBtns } from './item-format.js';
import { controlsHint } from '../input/bindings.js';
import { tr, lang } from '../i18n/i18n.js';
import { LANGUAGES } from '../config/languages.js';

export async function quitToTitle(){try{await mpLeave()}catch(e){}setG('title');setS(null);setP(null);setI(null);closeUI();titleMenu()}
export function titleMenu(){let sv=null;try{sv=JSON.parse(localStorage.getItem(SAVE_KEY))}catch(e){}const r=cv.getBoundingClientRect(),top=Math.round((r.top||0)+(r.height||400)*(r.height<330?.36:.44));
 ui(`<div class="p tmenu" style="margin-top:${top}px"><button class="big" onclick="${sv?'cont()':'newGame()'}">▶ ${sv?tr('title.continue'):tr('title.start')}</button>${sv?`<div class="sv">${tr('hud.lv')} ${sv.lvl||1} · ${sv.gold||0} ${SYM.gold} · ${tr('title.mission',{n:Math.min((sv.prog||0)+1,LEVELS.length),total:LEVELS.length})}</div><button class="x" onclick="A.newAsk()">${tr('title.newGame')}</button>`:''}<div class="trow">${sndBtns()}<button onclick="A.fs()">⛶ ${tr('title.fullscreen')}</button><button onclick="CA.open()">🎮 ${tr('controls.title')}</button><button onclick="A.lang()">🌐 ${LANGUAGES[lang()].name}</button></div><small>${controlsHint()}</small></div>`);$('#ui').style.background='transparent'}
export function newGame(){setP(new Player({}));closeUI();$('#ui').style.background='';goLobby()}
export function cont(){if(load()){closeUI();$('#ui').style.background='';goLobby()}}
