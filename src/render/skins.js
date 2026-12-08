// src/render/skins.js — procedural character skins (hero, robot, boss, flyer, pinata, citizen) and gear drawing.
import { c } from '../core/canvas.js';
import { LAYER } from '../config/asset-contract.js';
import { IMG, img } from '../sprites/sprite-loader.js';
import { box, crc, cross, lim, poly, txt } from './ink.js';
import { BODYDECO } from './body-deco.js';
import { ITEMS } from '../data/items.js';

export const SKINS={ // (flyer + pinata skins added below)
 flyer(e){const fl=Math.sin(e.t*22)*16;[-1,1].forEach(d=>poly('#cde',[[d*10,-52],[d*40,-70+fl],[d*46,-48+fl*.6],[d*12,-40]]));box(-14,-62,28,26,e.col||'#fff',12);cross(-5,-50,4,'#e11',1);c.strokeStyle='#000';c.lineWidth=7;c.beginPath();c.arc(7,-50,4,0,7);c.stroke();c.strokeStyle='#e11';c.lineWidth=3;c.stroke();lim(0,-62,0,-74,'#999');box(-10,-78,20,5,'#999',2)},
 pinata(e){const w=Math.sin(e.t*8)*4;box(-12+w,-24,9,24,'#fc3',4);box(4-w,-24,9,24,'#f6a',4);box(-22,-62,44,40,'#f6a',16);[[-14,-48],[0,-40],[14,-52]].forEach(a=>crc(a[0],a[1],5,'#fd3'));box(-16,-86,32,28,'#fc3',12);cross(-6,-74,4,'#000',1);cross(6,-74,4,'#000',1);poly('#f6a',[[-12,-86],[-8,-100],[-2,-86]]);poly('#6cf',[[2,-86],[8,-100],[12,-86]])}, // each draws one entity with feet at (0,0), facing right
 hero(e){const L=e.equip,it=q=>L[q]&&ITEMS[L[q]],ic=q=>it(q)?.color,w=Math.abs(e.vx)>20?Math.sin(e.t*14)*6:0,sk=e.skinCol||'#8a6a4f',red=e.eyec;
  const part=q=>{const t=it(q);if(t&&IMG['item_'+L[q]]){img('item_'+L[q],0,0,60,90);return}
   if(q=='foot')[-14+w,14-w].forEach(x=>{box(x-13,-17,28,17,ic('foot')||'#4a4a4e',9);c.strokeStyle='#fff7';c.lineWidth=3;c.beginPath();c.arc(x+6,-8,4,0,5);c.stroke();c.lineWidth=2;c.beginPath();c.moveTo(x-6,-14);c.lineTo(x,-12);c.moveTo(x-4,-10);c.lineTo(x+2,-8);c.stroke()});
   if(q=='body'){if(t&&t.look=='cape')poly(t.color,[[-12,-58],[-36,-14],[-6,-22],[10,-22],[36,-14],[12,-58]]);lim(-16,-54,-27,-34+w*.6,sk);lim(16,-54,27,-34-w*.6,sk);crc(-27,-32+w*.6,5,sk);crc(27,-32-w*.6,5,sk);
    box(-17,-34,34,18,e.pants||'#55565a',7);box(-17,-62,34,34,t&&t.look!='cape'?t.color:(e.shirt||'#a0a0a4'),8);c.strokeStyle='#000';c.lineWidth=3;c.beginPath();c.moveTo(-8,-62);c.lineTo(0,-54);c.lineTo(8,-62);c.stroke();if(t&&BODYDECO[t.look])BODYDECO[t.look]();}
   if(q=='talisman'&&t)crc(0,-44,6,t.color);
   if(q=='head'){crc(-30,-76,7,sk);crc(30,-76,7,sk);box(-27,-106,54,50,sk,22);
    c.fillStyle='#000';const P_=[[-26,-100],[-14,-112],[0,-116],[14,-112],[26,-100],[-30,-86],[30,-86],[-8,-104],[10,-104]];P_.forEach(a=>{c.beginPath();c.arc(a[0],a[1],14,0,7);c.fill()});c.fillStyle=e.hair||'#4a2a08';P_.forEach(a=>{c.beginPath();c.arc(a[0],a[1],10,0,7);c.fill()});
    c.fillStyle='#f7c99a';c.beginPath();c.ellipse(8,-112,10,6,.4,0,7);c.fill();
    cross(-11,-76,6,red||'#ddd',red);cross(11,-76,6,red||'#ddd',red);c.strokeStyle='#000';c.lineWidth=3;c.beginPath();c.arc(0,-66,5,.2,2.9);c.moveTo(-17,-87);c.lineTo(-6,-85);c.moveTo(17,-87);c.lineTo(6,-85);c.stroke();c.fillStyle='#e8a08055';c.beginPath();c.arc(-19,-68,5,0,7);c.arc(19,-68,5,0,7);c.fill();c.strokeStyle='#2a1204';c.lineWidth=2.5;for(let i=0;i<5;i++){c.beginPath();c.arc(-20+i*10,-104+(i%2)*6,5,0,4);c.stroke()}if(e.antenna)lim(0,-114,0,-136,'#e11');
    if(t){const g=t.color,k=t.look||'cap';
     if(k=='helm'){box(-31,-122,62,42,g,20);c.fillStyle='#222';[-16,-6,6,16].forEach(x=>c.fillRect(x-3,-98,6,12));poly('#e8dc9c',[[-14,-120],[-8,-142],[0,-128],[8,-144],[14,-120]])}
     else if(k=='crown'){box(-26,-116,52,14,g,4);poly(g,[[-26,-114],[-22,-136],[-12,-120],[0,-140],[12,-120],[22,-136],[26,-114]])}
     else if(k=='cone'){poly(g,[[-30,-104],[0,-152],[30,-104]]);box(-36,-110,72,10,g,5)}
     else if(k=='megahead'){box(-31,-124,62,34,g,18);cross(0,-108,8,'#e11',1);c.fillStyle='#222';[-14,-5,5,14].forEach(x=>c.fillRect(x-2,-96,4,7))}
     else if(k=='sewerhat'){box(-30,-122,60,28,g,16);crc(-12,-104,7,'#cfe');crc(12,-104,7,'#cfe');lim(-12,-95,-12,-84,'#6c4');lim(8,-95,8,-78,'#6c4')}
     else if(k=='ceohat'){box(-26,-152,52,42,g,6);box(-26,-126,52,8,'#fd3',2);box(-38,-114,76,10,g,4)}
     else if(k=='dj'){c.strokeStyle='#000';c.lineWidth=10;c.beginPath();c.arc(0,-92,32,Math.PI,0);c.stroke();c.strokeStyle=g;c.lineWidth=5;c.stroke();crc(-34,-76,12,g);crc(34,-76,12,g);box(-26,-88,52,10,'#222',4)}
     else if(k=='cryohood'){box(-31,-122,62,42,g,20);poly('#eaffff',[[-22,-120],[-13,-148],[-4,-120]]);poly('#eaffff',[[4,-120],[13,-152],[22,-120]])}
     else if(k=='motherdome'){poly(g,[[-34,-94],[-26,-130],[0,-138],[26,-130],[34,-94]]);crc(0,-112,9,'#e11');lim(0,-138,0,-154,'#9f9');crc(0,-156,4,'#6f9')}
     else if(k=='visor')box(-30,-90,60,14,g,7);else if(k=='phones'){c.strokeStyle='#000';c.lineWidth=9;c.beginPath();c.arc(0,-92,30,Math.PI,0);c.stroke();c.strokeStyle=g;c.lineWidth=4;c.stroke();crc(-31,-76,10,g);crc(31,-76,10,g)}
     else{box(-29,-124,58,28,g,16);box(6,-100,38,9,g,4)}}}
   if(q=='shield'&&t){if(t.look=='round')crc(-30,-42,12,t.color);else{poly(t.color,[[-27,-62],[-17,-57],[-17,-37],[-27,-28],[-37,-37],[-37,-57]]);txt('**',-27,-40,11,'#000','center')}}
   if(q=='weapon'&&t){c.save();c.translate(26,-38);c.rotate(e.swing>0?.2+(1-e.swing/.25)*1.9:.55);const k=t.look||'sword';
    if(k=='sun'){poly(t.color,[[-6,0],[6,0],[10,-44],[0,-70],[-10,-44]]);for(let a=0;a<5;a++)poly('#fd3',[[(a-2)*7,-26],[(a-2)*9,-46-(a%2)*10],[(a-2)*7+5,-26]]);poly('#f93',[[-17,-4],[0,-15],[17,-4],[10,7],[0,1],[-10,7]])}
    else if(k=='bolt'){box(-3,-20,6,24,'#753',2);poly('#ff6',[[0,-72],[11,-48],[3,-46],[13,-22],[-6,-44],[1,-47],[-9,-30]])}
    else if(k=='lance'){box(-3,-84,6,88,'#556',2);poly(t.color,[[0,-102],[9,-84],[0,-74],[-9,-84]]);crc(0,-62,7,'#c8f')}
    else if(k=='speaker'){box(-4,-18,8,22,'#444',2);box(-15,-52,30,34,t.color,6);crc(0,-44,8,'#222');crc(0,-27,5,'#222')}
    else if(k=='iceaxe'){box(-3,-54,6,58,'#9ab',2);poly(t.color,[[3,-54],[24,-60],[30,-40],[24,-24],[3,-30]]);poly(t.color,[[-3,-54],[-24,-60],[-30,-40],[-24,-24],[-3,-30]])}
    else if(k=='circuit'){poly(t.color,[[-7,0],[7,0],[9,-50],[0,-74],[-9,-50]]);c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(0,-4);c.lineTo(0,-30);c.lineTo(5,-38);c.lineTo(5,-54);c.moveTo(0,-30);c.lineTo(-5,-40);c.stroke();poly('#264',[[-15,-4],[15,-4],[10,6],[-10,6]])}
    else if(k=='axe'){box(-3,-48,6,50,'#753',2);poly(t.color,[[3,-48],[26,-42],[26,-20],[3,-28]])}
    else if(k=='wand'){box(-3,-44,6,46,'#753',2);poly(t.color,[[0,-70],[6,-56],[20,-56],[9,-47],[13,-33],[0,-41],[-13,-33],[-9,-47],[-20,-56],[-6,-56]])}
    else{poly(t.color,[[-6,0],[6,0],[8,-44],[0,-64],[-8,-44]]);c.fillStyle='#fff8';c.fillRect(-2,-50,3,40);poly('#9cd',[[-17,-4],[0,-15],[17,-4],[10,7],[0,1],[-10,7]])}c.restore()}};
  LAYER.forEach(part)},
 robot(e){const w=Math.abs(e.vx)>20?Math.sin(e.t*14)*5:0,col=e.col||'#fff';box(-14+w,-32,12,32,col,6);box(3-w,-32,12,32,col,6);lim(-16,-64,-32,-36+w,col);lim(16,-64,32,-36-w,col);
  box(-21,-76,42,50,col,20);txt('SYS',0,-44,13,'#e11','center');[[-12,-70],[12,-70],[-12,-30],[12,-30]].forEach(a=>crc(a[0],a[1],2.5,'#999'));c.strokeStyle='#000';c.lineWidth=2.5;c.beginPath();c.moveTo(-15,-56);c.lineTo(15,-56);c.stroke();box(-27,-116,54,42,col,12);cross(-10,-94,6,'#e11',1);c.strokeStyle='#000';c.lineWidth=10;c.beginPath();c.arc(11,-94,6,0,7);c.stroke();c.strokeStyle='#e11';c.lineWidth=5;c.stroke();
  c.lineWidth=2.5;c.strokeStyle='#000';for(let i=-2;i<3;i++){c.beginPath();c.moveTo(i*5,-84);c.lineTo(i*5,-77);c.stroke()}lim(0,-134,0,-152,'#999');crc(0,-154,4,'#e11');box(-31,-134,62,24,'#3a3a3e',14);poly('#3a3a3e',[[-26,-114],[-46,-110],[-42,-102],[-24,-106]]);poly('#c22',[[28,-114],[42,-110],[28,-106]]);if(e.ranged)box(28,-50,22,13,'#888',4);if(e.guard)poly('#9cd',[[26,-96],[44,-86],[44,-42],[32,-28],[20,-42],[20,-86]])},
 boss(e){const col=e.col||'#fff';c.save();c.scale(1.5,1.5);box(-17,-34,14,34,col,6);box(3,-34,14,34,col,6);lim(-26,-70,-44,-34,col);lim(26,-70,46,-30,col);crc(-44,-32,6,col);crc(46,-28,6,col);
  box(-26,-84,52,54,col,14);poly(col,[[-36,-126],[8,-138],[32,-114],[28,-88],[-32,-86],[-40,-108]]);cross(-8,-110,10,'#e11',1);poly('#222',[[-10,-98],[-2,-94],[-9,-88]]);poly('#222',[[6,-98],[14,-94],[7,-88]]);txt('G',20,-112,22,'#222','center');[[-24,-92],[22,-92],[-18,-60],[18,-60]].forEach(a=>crc(a[0],a[1],3,'#999'));c.strokeStyle='#000';c.lineWidth=3;c.beginPath();c.moveTo(-4,-136);c.lineTo(2,-124);c.lineTo(-6,-116);c.stroke();crc(-26,-34,6,col);crc(26,-34,6,col);c.restore()}};
SKINS.citizen=e=>{e.shirt='#a55';e.eyec='#e11';e.antenna=1;SKINS.hero(e)};
