// src/render/boss-intro.js — boss intro cinematic drawing.
import { R, cl, rnd } from '../core/utils.js';
import { H, W } from '../config/screen.js';
import { c } from '../core/canvas.js';
import { box, txt } from './ink.js';
import { drawEnt } from './draw-entity.js';
import { I, P, shake } from '../core/state.js';
import { tr, langFonts } from '../i18n/i18n.js';
import { BOSS_INTRO } from '../config/boss-intro.js';

export function introDraw(){const t=I.t,ez=q=>1-Math.pow(1-cl(q,0,1),3),b1=ez(t/.7);c.save();if(shake>.3)c.translate(rnd(-shake,shake),rnd(-shake,shake));
 c.fillStyle='#000e';c.fillRect(-20,-20,W+40,H+40);
 c.save();c.translate(W/2,H/2);for(let i=0;i<30;i++){const a=i*Math.PI/15+t*.25,r0=100+((t*260+i*41)%200);c.strokeStyle=i%3?'#fff2':'#f442';c.lineWidth=3;c.beginPath();c.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);c.lineTo(Math.cos(a)*(r0+300),Math.sin(a)*(r0+300));c.stroke()}c.restore();
 if(t<1.3){c.fillStyle='rgba(255,0,0,'+(.15+.15*Math.sin(t*20))+')';c.fillRect(0,0,W,H);txt(tr('intro.warning'),W/2,H/2-60,36,'#f33','center')}
 c.fillStyle='#000';c.fillRect(0,0,W,70*b1);c.fillRect(0,H-100*b1,W,100);
 drawEnt({...P,vx:0,swing:0,hit:0,face:1,t},-120+b1*310,335,2.2);
 const bt=ez((t-.6)/.7),bounce=t>1.3&&t<1.7?-Math.abs(Math.sin((t-1.3)*9))*26*(1-(t-1.3)/.4):0,by=t<.6?-400:-300+bt*635+bounce;
 drawEnt({...I.b,vx:0,swing:0,hit:0,face:-1,t,anim:BOSS_INTRO.anim},W-190,by,BOSS_INTRO.bossScale+Math.sin(t*3)*BOSS_INTRO.breathe);
 if(t>1.3&&t<2.2){const k=(t-1.3)/.9;c.strokeStyle='rgba(255,255,255,'+(1-k)+')';c.lineWidth=6;c.beginPath();c.ellipse(W-190,338,40+k*340,10+k*50,0,0,7);c.stroke()}
 if(t>1.9){const k=ez((t-1.9)/.35);c.save();c.translate(W/2-(1-k)*500,126);c.rotate(-.06);box(-210,-26,420,56,'#c22',6);txt(I.b.name.toUpperCase(),0,12,26,'#fff','center');c.restore();txt(tr('intro.levelBoss'),W/2,170,12,'#fd3','center');txt('VS',W/2,H/2+10,40*(1+.05*Math.sin(t*8)),'#fd3','center')}
 const ln=I.L.boss.lines[I.l];if(ln&&t>BOSS_INTRO.textAt){box(50,H-92,700,76,'#fffe',10);txt(I.b.name+':',68,H-68,14,'#c22');const tx=ln.slice(0,I.ch|0),cut=tx.length>62?tx.lastIndexOf(' ',62):-1;c.fillStyle='#000';c.font='bold 15px '+langFonts().body;c.textAlign='left';c.fillText(cut>0?tx.slice(0,cut):tx,68,H-46);if(cut>0)c.fillText(tx.slice(cut+1),68,H-26);if(I.ch>=ln.length&&Math.sin(t*8)>0)txt('▶',W-70,H-30,18,'#c22','center')}
 if(I.wait)txt(tr('intro.waitPlayers'),W/2,H-105,20,'#fff','center');if(I.fl>0){c.fillStyle='rgba(255,255,255,'+I.fl*3+')';c.fillRect(0,0,W,H)}if(R()<.03){c.fillStyle='#fff3';c.fillRect(0,0,W,H)}c.restore()}
