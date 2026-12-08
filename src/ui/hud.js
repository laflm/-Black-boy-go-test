// src/ui/hud.js — HUD: HP/XP bars, gold, ability cooldowns, boss bar, stage card, level-up banner.
import { H, W } from '../config/screen.js';
import { need } from '../config/gameplay.js';
import { c } from '../core/canvas.js';
import { SYM } from '../config/hud.js';
import { box, txt } from '../render/ink.js';
import { drawEnt } from '../render/draw-entity.js';
import { ITEMS } from '../data/items.js';
import { ABIL } from '../abilities/abilities.js';
import { MP, mpPeers } from '../multiplayer/multiplayer.js';
import { LVUP, P, S, qs, qt } from '../core/state.js';
import { keyName } from '../input/bindings.js';
import { tr, langFonts } from '../i18n/i18n.js';

export function hud(){P.dhp=(P.dhp??P.hp)+(P.hp-(P.dhp??P.hp))*.12;P.dxp=(P.dxp??P.xp)+(P.xp-(P.dxp??P.xp))*.12;c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=5;c.beginPath();c.arc(40,42,32,0,7);c.fill();c.stroke();c.save();c.beginPath();c.arc(40,42,28,0,7);c.clip();drawEnt({...P,vx:0,swing:0,hit:0,face:1},40,120,.9);c.restore();
 box(70,14,230,24,'#400',10);box(70,14,Math.max(8,230*P.dhp/P.maxHp),24,'#f00',10);txt(Math.ceil(P.hp)+'/'+P.maxHp,185,33,13,'#fff','center');
 box(70,44,190,12,'#fff',6);box(70,44,Math.max(6,190*P.dxp/need(P.lvl)),12,'#ad7',6);
 txt(SYM.lvl+P.lvl,70,80,15);txt(P.gold+' '+SYM.gold,130,80,15,'#fd3');txt((P.inv.scrap||0)+' '+SYM.scrap,215,80,15);if(P.pt+P.sp)txt(tr('hud.pointsToSpend',{key:keyName('menu')}),300,80,13,'#9f9');
 P.slots.forEach((id,i)=>{const x=W-224+i*54,cd=Math.max(0,P.cd[id]||0);box(x,10,48,48,cd>0?'#aaa':'#fff',8);txt(ABIL[id].icon,x+24,44,26,'#fff','center');if(cd>0){c.fillStyle='#000a';c.fillRect(x+3,13,42,42*Math.min(1,cd/ABIL[id].cd));txt(cd.toFixed(1),x+24,40,12,'#fff','center')}txt(keyName(['a1','a2','a3'][i]),x+24,72,13,'#fd3','center')});{const sa=P.setAbil(),x=W-224+3*54,cd=sa?Math.max(0,P.cd[sa]||0):0;box(x,10,48,48,sa?(cd>0?'#aaa':'#fd3'):'#555',8);txt(sa?ABIL[sa].icon:'🔒',x+24,44,26,'#fff','center');if(cd>0){c.fillStyle='#000a';c.fillRect(x+3,13,42,42*Math.min(1,cd/ABIL[sa].cd));txt(cd.toFixed(0),x+24,40,12,'#fff','center')}txt(keyName('sp'),x+24,72,13,'#fd3','center')}
 const u=P.usable();if(u.length){const id=u[P.sel%u.length];txt(tr('hud.itemLine',{use:keyName('use'),item:ITEMS[id].name,n:P.inv[id],next:keyName('next')}),W-12,96,13,'#9f9','right')}
 if(qt>0)sayBox(qs);hud2()}
export function hud2(){ // boss bar, stage card, level-up banner
 if(MP.on&&P.dead){txt(tr('hud.youAreDown'),W/2,170,34,'#f66','center');txt(tr('hud.downHelp',{key:keyName('act')}),W/2,196,13,'#fff','center');mpPeers().forEach(q=>{const r=q.presence&&q.presence.rv;if(r&&r[0]==MP.id){box(W/2-80,206,160,14,'#040',4);box(W/2-80,206,Math.max(4,160*r[1]),14,'#4e4',4)}})}if(MP.on)txt('🎮 '+MP.code+' x'+(mpPeers().length+1),W/2+10,22,13,'#8ff','center');if(S.timed&&S.timer>0)txt('⏱ '+Math.ceil(S.timer),W/2+10,52,28,'#fd3','center');const bb=S.ents.find(e=>e.boss&&!e.dead);if(bb){box(180,H-28,440,18,'#400',6);box(180,H-28,Math.max(6,440*bb.hp/bb.maxHp),18,'#e22',6);txt(bb.name,W/2,H-32,15,'#fff','center')}
 if(S.card&&S.card.t>0){const k=S.card.t,x=k>2.1?(2.4-k)/.3:k<.4?k/.4:1;c.save();c.globalAlpha=Math.min(1,x);c.translate((1-Math.min(1,x))*-200,0);box(W/2-230,150,460,50,'#fd3',10);c.restore();c.globalAlpha=Math.min(1,x);txt(S.card.txt,W/2,183,20,'#000','center');c.globalAlpha=1}
 if(LVUP>0){const k=LVUP/1.6;c.save();c.translate(W/2,210);c.scale(1+(1-k)*.4,1+(1-k)*.4);c.globalAlpha=Math.min(1,k*2);txt(tr('hud.levelUp'),0,0,44,'#fd3','center');c.restore()}}
// message box under the HUD: shrinks the text (14px down to 11px) and wraps it on 2 lines so long translations fit
function sayBox(msg){const F=langFonts().body,maxW=576,mw=x=>{const m=c.measureText(x);return (m&&m.width)||0};let sz=14,lines=[msg];c.font='bold '+sz+'px '+F;
 while(sz>11&&mw(msg)>maxW){sz--;c.font='bold '+sz+'px '+F}
 if(mw(msg)>maxW){const w=msg.split(' ');let a='',i=0;while(i<w.length&&mw(a+(a?' ':'')+w[i])<=maxW){a+=(a?' ':'')+w[i];i++}lines=[a,w.slice(i).join(' ')]}
 c.globalAlpha=Math.min(1,qt);box(100,104,600,lines.length>1?50:34,'#fffd',12);c.globalAlpha=1;c.fillStyle='#000';c.textAlign='center';
 lines.forEach((l,k)=>c.fillText(l,W/2,lines.length>1?124+k*18:126))}
