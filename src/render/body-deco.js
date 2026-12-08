// src/render/body-deco.js — chest art drawn on boss-set body armor (look -> drawing).
import { c } from '../core/canvas.js';
import { box, crc, cross, lim, poly } from './ink.js';

export const BODYDECO={ // unique chest art for boss sets (look -> draw)
 megaplate(){cross(0,-46,7,'#e11',1);crc(-17,-60,6,'#eee');crc(17,-60,6,'#eee')},sewercoat(){[-10,0,10].forEach(x=>lim(x,-34,x,-24+Math.abs(x)*.4,'#6c4'));box(-18,-66,36,8,'#5a4',3)},
 ceosuit(){poly('#c22',[[-3,-60],[3,-60],[5,-42],[0,-36],[-5,-42]]);poly('#fff',[[-9,-62],[0,-52],[-3,-62]]);poly('#fff',[[9,-62],[0,-52],[3,-62]])},
 
 };
