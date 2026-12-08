// src/buildings/portal.js — Party portal building (online play).
import { BY } from '../config/screen.js';
import { c } from '../core/canvas.js';
import { txt } from '../render/ink.js';
import { Building } from './building.js';
import { MP } from '../multiplayer/multiplayer.js';
import { openParty } from '../ui/party-menu.js';
import { cam } from '../core/state.js';
import { say } from '../ui/messages.js';
import { keyName } from '../input/bindings.js';
import { tr } from '../i18n/i18n.js';

export class Portal extends Building{constructor(x){super(x,{name:'PARTY',w:90,h:110})}draw(){const x=this.x-cam,t=Date.now()/400;c.fillStyle='#0003';c.beginPath();c.ellipse(x,BY+4,44,8,0,0,7);c.fill();for(let k=3;k>=0;k--){c.strokeStyle='#000';c.lineWidth=14-k*2;c.beginPath();c.ellipse(x,BY-56,34-k*6,52-k*8,0,0,7);c.stroke();c.strokeStyle=['#a3f','#6cf','#f6d','#fff'][k];c.lineWidth=8-k*2;c.beginPath();c.ellipse(x,BY-56,34-k*6,52-k*8,t*(k%2?1:-1)*.3,0,7);c.stroke()}txt(tr('buildings.sign.party'),x,BY-118,14,'#fff','center');if(MP.on)txt(MP.code,x,BY-104,12,'#8ff','center');if(this.near())txt('['+keyName('act')+']',x,BY+22,14,'#fd3','center')}interact(){say(tr('buildings.portalHello'));openParty()}} // online party portal
