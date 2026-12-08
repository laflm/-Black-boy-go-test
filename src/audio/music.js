// src/audio/music.js — trap-style background music sequencer and ad-libs.
import { pick } from '../core/utils.js';
import { AC, ac, inMus, mus, muteM, noise, setInMus, setMus, tone } from './synth.js';
import { P } from '../core/state.js';
import { fx } from '../ui/messages.js';
import { tr, tl } from '../i18n/i18n.js';

export function playStep(n,time){setInMus(true);try{ps_(n,time)}finally{setInMus(false)}}
export function ps_(n,time){const s=n%32,dl=time-(AC?AC.currentTime:0),f=s<16?38.9:43.65; // beat: 140bpm grid, half-time snare
 if(s%2==0)noise(.03,.07,9000,dl);if([6,7,14,15,22,23,30,31,13].includes(s))noise(.025,.07,9000,dl+.05);
 if([0,7,10,16,23,26,29].includes(s))tone(f*1.6,.55,'sine',.55,f,dl);if(s==8||s==24)noise(.14,.2,1500,dl);
 const bell={0:330,3:392,6:494,10:392,16:330,19:392,22:587,26:494}[s];if(bell)tone(bell,.4,'triangle',.07,0,dl)}
export function startMusic(){if(mus||muteM||!ac())return;let n=0,next=AC.currentTime+.1;setMus(setInterval(()=>{while(next<AC.currentTime+.25){playStep(n++,next);next+=60/140/4}},60))}
export function adlib(){fx(P.x,P.y-120,pick(tl('adlib')),pick(['#fd3','#f6f','#6ff']))}
addEventListener('pointerdown',startMusic);addEventListener('keydown',startMusic);
