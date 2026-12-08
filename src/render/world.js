// src/render/world.js — draw(): renders one frame (background, buildings, entities, effects, HUD).
import { rnd } from '../core/utils.js';
import { GY, H, LT, W } from '../config/screen.js';
import { c } from '../core/canvas.js';
import { BOIL, box, setBOIL, txt } from './ink.js';
import { ITEMS } from '../data/items.js';
import { VFX } from './vfx.js';
import { STAGE_TYPES } from '../levels/stage-types.js';
import { drawEntX } from '../multiplayer/mp-render.js';
import { G, S, cam, fadeT, shake } from '../core/state.js';
import { paper } from './paper.js';
import { hud } from '../ui/hud.js';
import { introDraw } from './boss-intro.js';
import { titleDraw } from './title-screen.js';
import { tr } from '../i18n/i18n.js';

export function bg(){const g=c.createLinearGradient(0,0,0,GY);const sk=S.L?.sky||['#cfe9f3','#f3ead6'];g.addColorStop(0,sk[0]);g.addColorStop(1,sk[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
 for(let i=0;i<14;i++){const x=i*140-(cam*.4%140)-60,h=90+(i*37%80);box(x,GY-h-30,90,h,i%2?'#8a7aa0':'#a89888',6);c.fillStyle='#fd38';for(let k=0;k<3;k++)c.fillRect(x+12+k*24,GY-h-14,12,14)}
 c.fillStyle='#d8c6a4';c.fillRect(0,320,W,H-320);c.fillStyle='#000';c.fillRect(0,320,W,4);c.fillStyle='#0002';for(let k=0;k<8;k++)c.fillRect(((k*160-cam)%800+800)%800,350+k%3*28,70,4)}
export function draw(){setBOIL(Date.now()/130|0);c.save();if(shake>.3)c.translate(rnd(-shake,shake),rnd(-shake,shake));
 if(G=='title'){titleDraw();c.restore();return}
 bg();S.blds.forEach(b=>b.draw());S.obs.forEach(o=>{if(o.hp<=0)return;const x=o.x-cam+(o.hit>0?rnd(-3,4):0),f=o.hp/o.maxHp;[345,385,425].forEach(z=>{box(x-28,z-44,56,44,f>.5?'#b98a52':'#9a6e3c',4);c.strokeStyle='#000';c.lineWidth=3;c.beginPath();c.moveTo(x-28,z-44);c.lineTo(x+28,z);c.moveTo(x+28,z-44);c.lineTo(x-28,z);c.stroke()});box(x-30,LT-54,60,7,'#400',3);box(x-30,LT-54,Math.max(4,60*f),7,'#e44',3);txt(tr('world.smashMe'),x,LT-60,16,'#fff','center')});S.drops.forEach(d=>{const x=d.x-cam;c.fillStyle=d.id=='gold'?'#fd3':ITEMS[d.id].slot?'#f9f':'#9cf';c.strokeStyle='#000';c.lineWidth=3;c.beginPath();c.arc(x,d.y,8,0,7);c.fill();c.stroke()});
 S.tel.forEach(t=>{if(t.q)return;c.fillStyle='rgba(255,40,40,'+(.25+.2*Math.sin(Date.now()/60))+')';c.beginPath();c.ellipse(t.x-cam,t.gz,t.r,t.ry||t.r*.28,0,0,7);c.fill();c.strokeStyle='#f22';c.lineWidth=3;c.stroke()});if(S.stage)STAGE_TYPES[S.stage.type]?.draw(S);
 S.ents.slice().sort((a,b)=>a.gz-b.gz).forEach(e=>{drawEntX(e);if(e.frz>0){c.fillStyle='#8df6';c.fillRect(e.x-cam-24,e.y-112,48,112)}if(e.swing>0){const a0=e.face>0?-1:Math.PI-1;c.strokeStyle='#fffb';c.lineWidth=6;c.beginPath();c.arc(e.x-cam,e.y-45,e.dashT>0?110:80,a0,a0+2);c.stroke()}if(e.team&&!e.dead){const w=e.boss?120:44;c.fillStyle='#000';c.fillRect(e.x-cam-w/2-2,e.y-(e.boss?240:118),w+4,9);c.fillStyle='#e22';c.fillRect(e.x-cam-w/2,e.y-(e.boss?238:116),w*Math.max(0,e.hp)/e.maxHp,5);if(!e.boss)txt(e.name+' '+e.lvl,e.x-cam,e.y-122,10,'#fff','center')}if(e.blockT>0){c.strokeStyle='#9cf';c.lineWidth=4;c.beginPath();c.arc(e.x-cam+e.face*20,e.y-45,34,-1.2,1.2);c.stroke()}});
 S.proj.forEach(p=>{c.fillStyle=p.col;c.strokeStyle='#000';c.lineWidth=3;c.beginPath();c.arc(p.x-cam,p.y,10,0,7);c.fill();c.stroke()});
 S.vfx.forEach(v=>{c.save();c.translate(v.x-cam,v.y);VFX[v.k](v,v.t/v.d);c.restore()});S.fx.forEach(f=>txt(f.s,f.x-cam,f.y,16,f.col,'center'));
 if(S.cleared&&!S.lobby&&Math.sin(Date.now()/150)>0)txt(tr('world.go'),W-70,200,30,'#fd3','center');
 c.restore();paper();if(G=='intro')introDraw();else hud();if(fadeT>0){c.fillStyle='rgba(0,0,0,'+fadeT+')';c.fillRect(0,0,W,H)}}
