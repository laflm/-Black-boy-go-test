// src/data/levels.js — DATA — levels: theme (background, src/data/themes.js), stages (type, enemy count, pool), boss and boss lines.
export const stg=(type,n,pool,o={})=>({type,n,len:1500+n*150,pool,...o}); // stage helper: type, enemy count, enemy pool, extras (shop:1, len:..)
export const LEVELS=[
 {lvl:1,theme:'night',stages:[stg('normal',6,['robot','citizen']),stg('normal',8,['robot','citizen','shooter'],{shop:1}),stg('hazard',8,['robot','citizen','shooter','bat'])],
  boss:{kind:'boss'}},
 {lvl:4,theme:'sewer',stages:[stg('normal',8,['robot','brute','shooter']),stg('pinata',0,null,{len:1800}),stg('hazard',9,['citizen','robot','shooter','bat'],{shop:1}),stg('normal',10,['brute','shooter','shield']),stg('hazard',10,['brute','shooter','robot','bat'])],
  boss:{kind:'boss2'}},
 {lvl:7,theme:'tower',stages:[stg('conveyor',10,['robot','brute','shooter','exploder']),stg('normal',10,['brute','shield','shooter'],{shop:1}),stg('rain',0,null,{len:1800}),stg('conveyor',11,['brute','shooter','bomber']),stg('hazard',12,['brute','shooter','shield','exploder'])],
  boss:{kind:'boss3'}},
];
