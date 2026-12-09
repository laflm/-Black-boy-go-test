// src/render/draw-entity.js — drawEnt(): draws any entity with shadow, flip, bob, sprite sheet or procedural skin, gear layers.
import { c, setC } from '../core/canvas.js';
import { LAYER } from '../config/asset-contract.js';
import { IMG, img, sheetDraw } from '../sprites/sprite-loader.js';
import { SKINS } from './skins.js';
import { baseId } from '../items/instances.js';

export function drawEnt(e,x,y,sc=1,ctx){const o=c;if(ctx)setC(ctx);c.save();c.translate(x,y);c.scale(sc,sc);
 if(!e.noShadow){c.fillStyle='#0004';c.beginPath();c.ellipse(0,2+(e.jh||0),e.boss?46:28,7,0,0,7);c.fill()}if(e.hit>0&&!e.boss)c.globalAlpha=.6;
 c.scale(e.face,1);const mv=Math.abs(e.vx)>20;c.translate(0,mv?-Math.abs(Math.sin(e.t*14))*3:Math.sin(e.t*3)*-1.5);if(e.swing>0)c.rotate(.12);const k=e.boss?1.7:(e.sc||1);
 if(sheetDraw(e.skin,e,60*k,100*k)){LAYER.forEach(sl=>{const id=e.equip&&e.equip[sl];if(id)sheetDraw('item_'+baseId(id),e,60*k,100*k)})}else if(!IMG[e.skin]||!img(e.skin,0,0,60*k,100*k))SKINS[e.skin](e);c.restore();setC(o)}
