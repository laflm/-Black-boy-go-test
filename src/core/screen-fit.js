// src/core/screen-fit.js — keeps the 16:9 canvas fitted to the screen (resize, rotation, mobile keyboard).
import { $ } from './utils.js';
import { cv } from './canvas.js';
import { MP } from '../multiplayer/multiplayer.js';
import { G } from './state.js';
import { releaseKeys } from '../input/keyboard.js';
import { titleMenu } from '../ui/title-menu.js';

export function fitScreen(){const vv=window.visualViewport,w=(vv&&vv.width)||window.innerWidth||800,h=(vv&&vv.height)||window.innerHeight||450,k=Math.min(w/16,h/9);cv.style.width=(k*16)+'px';cv.style.height=(k*9)+'px';if(document.body)document.body.style.height=h+'px';
 try{window.scrollTo(0,0)}catch(e){}releaseKeys();MP.rv=null;const n=$('#ui .nav');(document.documentElement||{style:{setProperty(){}}}).style.setProperty('--nh',((n&&n.offsetHeight)||56)+14+'px');if(G=='title'&&$('#ui').style.display=='block')titleMenu()}
['resize','orientationchange'].forEach(ev=>addEventListener(ev,()=>{fitScreen();setTimeout(fitScreen,150);setTimeout(fitScreen,500)}));try{if(window.visualViewport)visualViewport.addEventListener('resize',fitScreen)}catch(e){}
