// src/ui/hud.js — HUD: HP/XP bars, gold, ability cooldowns, boss bar, stage card, level-up banner.
import { H, W } from '../config/screen.js';
import { need } from '../config/gameplay.js';
import { c } from '../core/canvas.js';
import { SYM, HUD } from '../config/hud.js';
import { box, txt } from '../render/ink.js';
import { drawEnt } from '../render/draw-entity.js';
import { ITEMS } from '../data/items.js';
import { ABIL } from '../abilities/abilities.js';
import { MP, mpPeers } from '../multiplayer/multiplayer.js';
import { LVUP, P, S, qs, qt } from '../core/state.js';
import { keyName } from '../input/bindings.js';
import { tr, langFonts } from '../i18n/i18n.js';

const X=v=>v<0?W+v:v,Y=v=>v<0?H+v:v; // negative = from the right / bottom edge (config/hud.js)
export function hud(){const U=HUD;P.dhp=(P.dhp??P.hp)+(P.hp-(P.dhp??P.hp))*.12;P.dxp=(P.dxp??P.xp)+(P.xp-(P.dxp??P.xp))*.12;
 {const o=U.portrait;if(o.show){const x=X(o.x),y=Y(o.y);c.fillStyle=o.ring;c.strokeStyle=o.outline;c.lineWidth=5;c.beginPath();c.arc(x,y,o.r,0,7);c.fill();c.stroke();c.save();c.beginPath();c.arc(x,y,o.r-4,0,7);c.clip();drawEnt({...P,vx:0,swing:0,hit:0,face:1},x,y+78*o.r/32,.9*o.r/32);c.restore()}}
 {const o=U.hp;if(o.show){const x=X(o.x),y=Y(o.y);box(x,y,o.w,o.h,o.back,10);box(x,y,Math.max(8,o.w*P.dhp/P.maxHp),o.h,o.fill,10);txt(Math.ceil(P.hp)+'/'+P.maxHp,x+o.w/2,y+o.h-5,o.textSize,o.text,'center')}}
 {const o=U.xp;if(o.show){const x=X(o.x),y=Y(o.y);box(x,y,o.w,o.h,o.back,6);box(x,y,Math.max(6,o.w*P.dxp/need(P.lvl)),o.h,o.fill,6)}}
 {const o=U.level;if(o.show)txt(SYM.lvl+P.lvl,X(o.x),Y(o.y),o.size,o.color)}{const o=U.gold;if(o.show)txt(P.gold+' '+SYM.gold,X(o.x),Y(o.y),o.size,o.color)}
 {const o=U.scrap;if(o.show)txt((P.inv.scrap||0)+' '+SYM.scrap,X(o.x),Y(o.y),o.size,o.color)}{const o=U.points;if(o.show&&P.pt+P.sp)txt(tr('hud.pointsToSpend',{key:keyName('menu')}),X(o.x),Y(o.y),o.size,o.color)}
 {const o=U.skills;if(o.show){const sz=o.size,st=sz+o.gap,y=Y(o.y),slot=(i,id,set)=>{const x=X(o.x)+i*st,cd=id?Math.max(0,P.cd[id]||0):0;box(x,y,sz,sz,set?(id?(cd>0?o.cooling:o.setReady):o.locked):(cd>0?o.cooling:o.ready),8);txt(id?ABIL[id].icon:'🔒',x+sz/2,y+sz*.71,o.iconSize,'#fff','center');
   if(cd>0){c.fillStyle=o.shade;c.fillRect(x+3,y+3,sz-6,(sz-6)*Math.min(1,cd/ABIL[id].cd));txt(set?cd.toFixed(0):cd.toFixed(1),x+sz/2,y+sz*.62,12,'#fff','center')}txt(keyName(set?'sp':['a1','a2','a3'][i]),x+sz/2,y+sz+14,o.keySize,o.keyColor,'center')};
  P.slots.forEach((id,i)=>slot(i,id,0));slot(3,P.setAbil(),1)}}
 {const o=U.itemLine,u=P.usable();if(o.show&&u.length){const id=u[P.sel%u.length];txt(tr('hud.itemLine',{use:keyName('use'),item:ITEMS[id].name,n:P.inv[id],next:keyName('next')}),X(o.x),Y(o.y),o.size,o.color,o.x<0?'right':'left')}}
 if(qt>0&&U.message.show)sayBox(qs);hud2()}
export function hud2(){const U=HUD; // boss bar, stage card, level-up banner
 if(MP.on&&P.dead){txt(tr('hud.youAreDown'),W/2,170,34,'#f66','center');txt(tr('hud.downHelp',{key:keyName('act')}),W/2,196,13,'#fff','center');mpPeers().forEach(q=>{const r=q.presence&&q.presence.rv;if(r&&r[0]==MP.id){box(W/2-80,206,160,14,'#040',4);box(W/2-80,206,Math.max(4,160*r[1]),14,'#4e4',4)}})}
 if(MP.on&&U.party.show)txt('🎮 '+MP.code+' x'+(mpPeers().length+1),W/2+10,Y(U.party.y),U.party.size,U.party.color,'center');if(S.timed&&S.timer>0&&U.timer.show)txt('⏱ '+Math.ceil(S.timer),W/2+10,Y(U.timer.y),U.timer.size,U.timer.color,'center');
 {const o=U.bossBar,bb=S.ents.find(e=>e.boss&&!e.dead);if(bb&&o.show){const y=Y(o.y),x=W/2-o.w/2;box(x,y,o.w,o.h,o.back,6);box(x,y,Math.max(6,o.w*bb.hp/bb.maxHp),o.h,o.fill,6);txt(bb.name,W/2,y-4,o.textSize,o.text,'center')}}
 {const o=U.stageCard;if(o.show&&S.card&&S.card.t>0){const k=S.card.t,x=k>2.1?(2.4-k)/.3:k<.4?k/.4:1,y=Y(o.y);c.save();c.globalAlpha=Math.min(1,x);c.translate((1-Math.min(1,x))*-200,0);box(W/2-o.w/2,y,o.w,o.h,o.back,10);c.restore();c.globalAlpha=Math.min(1,x);txt(S.card.txt,W/2,y+o.h*.66,o.size,o.text,'center');c.globalAlpha=1}}
 {const o=U.levelUp;if(o.show&&LVUP>0){const k=LVUP/1.6;c.save();c.translate(W/2,Y(o.y));c.scale(1+(1-k)*.4,1+(1-k)*.4);c.globalAlpha=Math.min(1,k*2);txt(tr('hud.levelUp'),0,0,o.size,o.color,'center');c.restore()}}}
// message box under the HUD: shrinks the text (14px down to 11px) and wraps it on 2 lines so long translations fit
function sayBox(msg){const M=HUD.message,F=langFonts().body,maxW=M.w-24,mw=x=>{const m=c.measureText(x);return (m&&m.width)||0};let sz=M.size,lines=[msg];c.font='bold '+sz+'px '+F;
 while(sz>M.minSize&&mw(msg)>maxW){sz--;c.font='bold '+sz+'px '+F}
 if(mw(msg)>maxW){const w=msg.split(' ');let a='',i=0;while(i<w.length&&mw(a+(a?' ':'')+w[i])<=maxW){a+=(a?' ':'')+w[i];i++}lines=[a,w.slice(i).join(' ')]}
 c.globalAlpha=Math.min(1,qt);box(W/2-M.w/2,Y(M.y),M.w,lines.length>1?50:34,M.back,12);c.globalAlpha=1;c.fillStyle=M.text;c.textAlign='center';
 lines.forEach((l,k)=>c.fillText(l,W/2,Y(M.y)+(lines.length>1?20+k*18:22)))}
