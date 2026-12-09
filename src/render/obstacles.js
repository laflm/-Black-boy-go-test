// src/render/obstacles.js — draws a barrier: the pack image "obstacle_<type>" if present, else the drawn version
// (one piece per walking lane), plus one pip per hit left.
import { c } from '../core/canvas.js';
import { cam } from '../core/state.js';
import { LT } from '../config/screen.js';
import { rnd } from '../core/utils.js';
import { box, crc, txt } from './ink.js';
import { img } from '../sprites/sprite-loader.js';
import { OBSTACLES } from '../data/obstacles.js';
import { tr } from '../i18n/i18n.js';

const LANES=[345,385,425];
const LB_BOTTOM=432; // bottom of the image when the pack provides one (feet line of the front lane)
const LOOKS={
 crate(x,z,k,w){box(x-w/2,z-44,w,44,k.body,4);c.strokeStyle=k.edge;c.lineWidth=3;c.beginPath();c.moveTo(x-w/2,z-44);c.lineTo(x+w/2,z);c.moveTo(x+w/2,z-44);c.lineTo(x-w/2,z);c.stroke();box(x-w/2,z-24,w,5,k.dark,2)},
 barricade(x,z,k,w){box(x-w/2+4,z-14,8,14,k.post,2);box(x+w/2-12,z-14,8,14,k.post,2);box(x-w/2,z-40,w,22,k.body,5);c.save();c.beginPath();c.rect(x-w/2,z-40,w,22);c.clip();c.fillStyle=k.stripe;for(let i=-2;i<5;i++){c.beginPath();c.moveTo(x-w/2+i*16,z-18);c.lineTo(x-w/2+i*16+10,z-18);c.lineTo(x-w/2+i*16+22,z-40);c.lineTo(x-w/2+i*16+12,z-40);c.fill()}c.restore()},
 wall(x,z,k,w){box(x-w/2,z-50,w,50,k.body,3);box(x-w/2,z-28,w/2,14,k.dark,2);box(x,z-50,w/2,14,k.dark,2);[[-1,-40],[1,-40],[-1,-12],[1,-12]].forEach(([s,y])=>crc(x+s*(w/2-8),z+y,3,k.bolt))},
};
export function drawObstacle(o){if(o.hp<=0)return;const T=OBSTACLES[o.type]||OBSTACLES.crate,k=T.colors,w=T.width,x=o.x-cam+(o.hit>0?rnd(-3,4):0);
 if(!img('obstacle_'+o.type,x,LB_BOTTOM,w+30,140))LANES.forEach(z=>(LOOKS[o.type]||LOOKS.crate)(x,z,k,w));
 for(let i=0;i<o.maxHp;i++)crc(x-(o.maxHp-1)*11+i*22,LT-58,8,i<o.hp?'#fd3':'#555');
 txt(tr('world.smashMe'),x,LT-72,16,'#fff','center')}
