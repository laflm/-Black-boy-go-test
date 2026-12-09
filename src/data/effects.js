// src/data/effects.js — DATA — look of every visual effect (GENESIS "effects" editor).
// EFFECTS: one entry per effect kind drawn by src/render/vfx.js. A pack image "fx_<kind>" (horizontal strip of square
// frames) replaces the drawing. ABILITY_FX: per-spell override applied to every effect and projectile of that spell:
// tint (replaces the colours), scale (size x), speed (duration ÷), sprite (pack image key drawn instead of the effect),
// projectileSprite (pack image key of its projectiles).
export const EFFECTS={
 slash:{color:'#ffffff',width:11,radius:40,grow:80,arc:2},
 ring:{width:6,radius:10,grow:60},
 burst:{count:8,spread:38,size:6},
 plus:{size:26,rise:60},
 bolt:{color:'#ffff88',width:7,height:220,jitter:18,segments:5},
 projectile:{radius:10,outline:'#000000',trail:.7},
};
export const ABILITY_FX={
 // example: fire:{tint:'#33ccff',scale:1.3},
};
