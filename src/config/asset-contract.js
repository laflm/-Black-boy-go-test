// src/config/asset-contract.js — ASSET CONTRACT (do not rename): SLOTS, LAYER, ANIMS, SHEETDIM — read by the sprite pack and GENESIS Engine.
export const SLOTS=['weapon','shield','head','body','foot','talisman'];
export const LAYER=['foot','body','talisman','head','shield','weapon']; // draw order: weapon+shield on top
export const ANIMS={idle:{row:0,n:4,fps:6},walk:{row:1,n:6,fps:10},attack:{row:2,n:4,fps:14},hurt:{row:3,n:2,fps:8}};
export const SHEETDIM={hero:{fw:260,fh:200,ax:130,ay:180},citizen:{fw:260,fh:200,ax:130,ay:180},robot:{fw:160,fh:200,ax:80,ay:180},flyer:{fw:140,fh:120,ax:70,ay:100},pinata:{fw:120,fh:140,ax:60,ay:120},boss:{fw:260,fh:260,ax:130,ay:235}};
// Per-sheet animations (optional): replaces ANIMS for one sheet, e.g. a boss with more frames or extra rows.
// Extra animation names the game uses when the sheet has them: 'intro' (boss intro cinematic), 'cast' (boss/enemy busy
// with an attack pattern). A pack can also give them in pack.json: "anims":{"boss":{...}} and "dims":{"boss":{fw,fh,ax,ay}}.
export const SHEET_ANIMS={
 // boss:{idle:{row:0,n:4,fps:6},walk:{row:1,n:6,fps:10},attack:{row:2,n:4,fps:14},hurt:{row:3,n:2,fps:8},intro:{row:4,n:6,fps:8},cast:{row:5,n:4,fps:10}},
};
