// src/render/body-deco.js — chest art drawn on boss-set body armor (look -> drawing).
import { c } from '../core/canvas.js';
import { box, crc, cross, lim, poly } from './ink.js';

export const BODYDECO={ // unique chest art for boss sets (look -> draw)
 megaplate(){cross(0,-46,7,'#e11',1);crc(-17,-60,6,'#eee');crc(17,-60,6,'#eee')},sewercoat(){[-10,0,10].forEach(x=>lim(x,-34,x,-24+Math.abs(x)*.4,'#6c4'));box(-18,-66,36,8,'#5a4',3)},
 ceosuit(){poly('#c22',[[-3,-60],[3,-60],[5,-42],[0,-36],[-5,-42]]);poly('#fff',[[-9,-62],[0,-52],[-3,-62]]);poly('#fff',[[9,-62],[0,-52],[3,-62]])},
 djjacket(){c.strokeStyle='#6ff';c.lineWidth=3;c.beginPath();c.moveTo(-12,-60);c.lineTo(-12,-34);c.moveTo(12,-60);c.lineTo(12,-34);c.stroke();crc(0,-46,5,'#fd3')},
 cryoparka(){box(-21,-67,42,11,'#eaffff',5);crc(0,-44,4,'#9df')},motherplating(){c.strokeStyle='#6f9';c.lineWidth=2;c.beginPath();c.moveTo(-12,-58);c.lineTo(-12,-48);c.lineTo(-4,-44);c.lineTo(-4,-36);c.moveTo(12,-58);c.lineTo(8,-48);c.lineTo(12,-40);c.stroke();crc(0,-46,5,'#6f9')}};
