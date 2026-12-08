// src/data/enemies.js — DATA — every enemy type: stats, skin, behaviour pattern, drops.
export const ENEMY={
 robot:{skin:'robot',base:{str:4,def:1,spd:2,haste:1,int:0,acc:0},hpMul:.5,xp:8,gold:[2,6],drops:{scrap:.6,cog:.2,potion_hp:.08,cap:.06,boots:.05,tunic:.05,greaves:.04,potion_haste:.03,slippers:.05,lid:.05,hoodie:.04}},
 citizen:{skin:'citizen',base:{str:3,def:0,spd:2,haste:1,int:0,acc:0},hpMul:.45,xp:6,gold:[1,5],drops:{scrap:.4,chip:.05,wshield:.06,tunic:.05,potion_hp:.05,robe:.04,visor:.04,potion_def:.04}},
 shooter:{skin:'robot',ranged:1,base:{str:3,def:0,spd:2,haste:1,int:0,acc:2},hpMul:.4,xp:10,gold:[3,8],drops:{cog:.4,chip:.1,potion_spd:.06,charm:.05,clover:.04,helm:.04,bshield:.03,wand:.03,wizhat:.03,dice:.03,potion_int:.04}},
 boss:{skin:'boss',boss:1,pat:'mega',base:{str:8,def:4,spd:2,haste:3,int:0,acc:2},hpMul:6,xp:120,gold:[80,120],drops:{core:1,chip:1,cog:1,potion_str:1,plate:1,goldsword:.7,megahelm:.35,megaplate:.35}},
 boss2:{skin:'boss',col:'#9e9',boss:1,pat:'charge',base:{str:11,def:6,spd:3,haste:3,int:0,acc:2},hpMul:7,xp:300,gold:[150,220],drops:{core2:1,chip:2,cog:2,bshield:.5,potion_hp:1,katana:.4,cape:.4,amulet:.3,sewerhat:.35,sewercoat:.35}},
 boss3:{skin:'boss',col:'#fb7',boss:1,pat:'ceo',base:{str:11,def:7,spd:3,haste:3,int:0,acc:3},hpMul:6,xp:700,gold:[250,350],drops:{core3:1,chip:3,cog:3,potion_str:1,potion_spd:1,crown:.5,potion_big:1,rocket:.4,ceohat:.35,ceosuit:.35}},
 bat:{skin:'flyer',col:'#bbd',pat:'fly',base:{str:6,def:0,spd:5,haste:2,int:0,acc:0},hpMul:.3,xp:12,gold:[3,8],drops:{scrap:.4,cog:.2,potion_haste:.04}},
 bomber:{skin:'flyer',col:'#fa6',pat:'bomber',base:{str:9,def:1,spd:4,haste:1,int:0,acc:0},hpMul:.45,xp:20,gold:[6,14],drops:{cog:.4,chip:.12,potion_spd:.05}},
 shield:{skin:'robot',col:'#8ac',guard:1,base:{str:7,def:5,spd:2,haste:1,int:0,acc:0},hpMul:1,xp:20,gold:[6,14],drops:{scrap:.6,cog:.3,riot:.03,lid:.1}},
 exploder:{skin:'robot',col:'#fa5',pat:'bomb',base:{str:8,def:0,spd:5,haste:1,int:0,acc:0},hpMul:.35,xp:16,gold:[4,10],drops:{scrap:.5,cog:.25,chip:.08}},
 splitter:{skin:'robot',col:'#cfc',split:1,base:{str:6,def:2,spd:3,haste:1,int:0,acc:0},hpMul:.8,xp:18,gold:[5,12],drops:{scrap:.5,cog:.3}},
 mini:{skin:'robot',col:'#cfc',sc:.6,base:{str:4,def:0,spd:5,haste:2,int:0,acc:0},hpMul:.2,xp:4,gold:[1,3],drops:{scrap:.2}},
 medic:{skin:'robot',col:'#fcc',pat:'medic',base:{str:2,def:1,spd:2,haste:1,int:0,acc:0},hpMul:.6,xp:24,gold:[8,16],drops:{chip:.2,potion_hp:.2,potion_big:.05}},
 pinata:{skin:'pinata',pat:'wander',base:{str:0,def:0,spd:3,haste:1,int:0,acc:0},hpMul:.25,xp:2,gold:[5,11],drops:{chip:.15}},
 drone:{skin:'robot',col:'#fc6',ranged:1,base:{str:5,def:0,spd:6,haste:3,int:0,acc:2},hpMul:.35,xp:14,gold:[4,9],drops:{cog:.4,chip:.12,potion_haste:.05,neonkicks:.03}},
 frostbot:{skin:'robot',col:'#9df',base:{str:8,def:5,spd:2,haste:1,int:0,acc:0},hpMul:1.3,xp:22,gold:[8,16],drops:{scrap:.6,cog:.4,chip:.15,frostplate:.03,cryocore:.03}},
 sentinel:{skin:'robot',col:'#e99',ranged:1,base:{str:7,def:3,spd:2,haste:2,int:0,acc:3},hpMul:.8,xp:26,gold:[10,20],drops:{cog:.5,chip:.2,potion_big:.05,mirror:.04,mecha:.03}},
 
 
 brute:{skin:'robot',col:'#aab',base:{str:6,def:4,spd:1,haste:1,int:0,acc:0},hpMul:1.2,xp:16,gold:[6,12],drops:{scrap:.6,cog:.4,greaves:.08,plate:.04,bshield:.05,tower:.04,axe:.04,rocket:.03}}};
