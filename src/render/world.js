// src/render/world.js — draw(): renders one frame (background, buildings, entities, effects, HUD).
import { rnd } from '../core/utils.js';
import { GY, H, LT, W } from '../config/screen.js';
import { c } from '../core/canvas.js';
import { BOIL, box, setBOIL, txt } from './ink.js';
import { ITEMS } from '../data/items.js';
import { drawVfx } from './vfx.js';
import { EFFECTS } from '../data/effects.js';
import { STAGE_TYPES } from '../levels/stage-types.js';
import { drawEntX } from '../multiplayer/mp-render.js';
import { G, S, cam, fadeT, shake } from '../core/state.js';
import { paper } from './paper.js';
import { hud } from '../ui/hud.js';
import { introDraw } from './boss-intro.js';
import { titleDraw } from './title-screen.js';
import { tr } from '../i18n/i18n.js';
import { drawObstacle } from './obstacles.js';
import { themeOf } from './themes.js';
import { IMG, img } from '../sprites/sprite-loader.js';

// background of the current level: theme from src/data/themes.js (sky, stars, moon, buildings, ground)
export function bg(){const T=themeOf(S.L);const t=Date.now()/1000;
 if(!(T.sky.image&&img(T.sky.image,W/2,GY,W,GY))){const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,T.sky.top);g.addColorStop(1,T.sky.bottom);c.fillStyle=g;c.fillRect(0,0,W,H)}
 const st=T.stars||{};if(st.count>0){const ar=(st.area||.75)*GY;c.fillStyle=st.color||'#fff';for(let i=0;i<st.count;i++){const hx=(Math.sin(i*127.1)*43758.5453)%1,hy=(Math.sin(i*311.7)*24634.6345)%1,hs=(Math.sin(i*74.7)*12345.678)%1;
   const x=(((Math.abs(hx)*W*1.5-cam*(st.parallax||0))%(W+20))+W+20)%(W+20)-10,y=Math.abs(hy)*ar,r=(st.minSize||1)+Math.abs(hs)*((st.maxSize||2)-(st.minSize||1));
   c.globalAlpha=.35+.65*Math.abs(Math.sin(t*(st.twinkle||1)+i*1.7));c.beginPath();c.arc(x,y,r,0,7);c.fill()}c.globalAlpha=1}
 const mo=T.moon;if(mo){if(mo.glow){c.fillStyle=mo.glow;c.beginPath();c.arc(mo.x,mo.y,mo.r*2.2,0,7);c.fill()}c.fillStyle=mo.color;c.beginPath();c.arc(mo.x,mo.y,mo.r,0,7);c.fill()}
 const B=T.buildings;if(!(B.image&&IMG[B.image])){for(let i=0;i<B.count;i++){const x=i*B.spacing-(cam*B.parallax%B.spacing)-60,h=B.minHeight+(i*37%B.heightVariation);box(x,GY-h-30,B.width,h,B.colors[i%B.colors.length],6);if(B.trim)box(x,GY-h-30,B.width,7,B.trim,3);c.fillStyle=B.windows;for(let k=0;k<3;k++)c.fillRect(x+12+k*24,GY-h-14,12,14)}}
 else{const im=IMG[B.image],w=im.naturalWidth||W;for(let x=-(cam*B.parallax%w);x<W;x+=w)c.drawImage(im,x,GY-30-(im.naturalHeight||200))}
 const G=T.ground;c.fillStyle=G.color;c.fillRect(0,G.top,W,H-G.top);c.fillStyle=G.line;c.fillRect(0,G.top,W,4);c.fillStyle=G.marks;for(let k=0;k<8;k++)c.fillRect(((k*160-cam)%800+800)%800,350+k%3*28,70,4)}
export function draw(){setBOIL(Date.now()/130|0);c.save();if(shake>.3)c.translate(rnd(-shake,shake),rnd(-shake,shake));
 if(G=='title'){titleDraw();c.restore();return}
 bg();S.blds.forEach(b=>b.draw());S.obs.forEach(drawObstacle);S.drops.forEach(d=>{const x=d.x-cam;c.fillStyle=d.id=='gold'?'#fd3':ITEMS[d.id].slot?'#f9f':'#9cf';c.strokeStyle='#000';c.lineWidth=3;c.beginPath();c.arc(x,d.y,8,0,7);c.fill();c.stroke()});
 S.tel.forEach(t=>{if(t.q)return;c.fillStyle='rgba(255,40,40,'+(.25+.2*Math.sin(Date.now()/60))+')';c.beginPath();c.ellipse(t.x-cam,t.gz,t.r,t.ry||t.r*.28,0,0,7);c.fill();c.strokeStyle='#f22';c.lineWidth=3;c.stroke()});if(S.stage)STAGE_TYPES[S.stage.type]?.draw(S);
 S.ents.slice().sort((a,b)=>a.gz-b.gz).forEach(e=>{drawEntX(e);if(e.frz>0){c.fillStyle='#8df6';c.fillRect(e.x-cam-24,e.y-112,48,112)}if(e.swing>0){const a0=e.face>0?-1:Math.PI-1;c.strokeStyle='#fffb';c.lineWidth=6;c.beginPath();c.arc(e.x-cam,e.y-45,e.dashT>0?110:80,a0,a0+2);c.stroke()}if(e.team&&!e.dead){const w=e.boss?120:44;c.fillStyle='#000';c.fillRect(e.x-cam-w/2-2,e.y-(e.boss?240:118),w+4,9);c.fillStyle='#e22';c.fillRect(e.x-cam-w/2,e.y-(e.boss?238:116),w*Math.max(0,e.hp)/e.maxHp,5);if(!e.boss)txt(e.name+' '+e.lvl,e.x-cam,e.y-122,10,'#fff','center')}if(e.blockT>0){c.strokeStyle='#9cf';c.lineWidth=4;c.beginPath();c.arc(e.x-cam+e.face*20,e.y-45,34,-1.2,1.2);c.stroke()}});
 S.proj.forEach(p=>{const e=EFFECTS.projectile,r=e.radius*(p.s||1),im=p.sprite&&IMG[p.sprite];if(im&&im.complete&&im.naturalWidth){c.save();c.translate(p.x-cam,p.y);if(p.vx<0)c.scale(-1,1);c.drawImage(im,-r*1.5,-r*1.5,r*3,r*3);c.restore();return}c.fillStyle=p.col;c.strokeStyle=e.outline;c.lineWidth=3;c.beginPath();c.arc(p.x-cam,p.y,r,0,7);c.fill();c.stroke()});
 S.vfx.forEach(v=>{c.save();c.translate(v.x-cam,v.y);drawVfx(v);c.restore()});S.fx.forEach(f=>txt(f.s,f.x-cam,f.y,16,f.col,'center'));
 if(S.cleared&&!S.lobby&&Math.sin(Date.now()/150)>0)txt(tr('world.go'),W-70,200,30,'#fd3','center');
 c.restore();paper();if(G=='intro')introDraw();else hud();if(fadeT>0){c.fillStyle='rgba(0,0,0,'+fadeT+')';c.fillRect(0,0,W,H)}}
