// src/config/hud.js — CONFIG — HUD: symbols, and the position / size / colour of every HUD element (GENESIS "ui" editor).
// Coordinates are on the 800x450 game screen. A negative x is measured from the RIGHT edge (x:-224 = 224 px from the right),
// a negative y from the BOTTOM edge. size = text size in px. show:false hides an element.
export const SYM={hp:'❤️',xp:'⭐',gold:'🪙',scrap:'⚙️',lvl:'LV',pt:'💪',sp:'🧠'}; // swap for <img> later
export const HUD={
 portrait:{show:true,x:40,y:42,r:32,ring:'#fff',outline:'#000'},
 hp:{show:true,x:70,y:14,w:230,h:24,back:'#400',fill:'#f00',text:'#fff',textSize:13},
 xp:{show:true,x:70,y:44,w:190,h:12,back:'#fff',fill:'#ad7'},
 level:{show:true,x:70,y:80,size:15,color:'#fff'},
 gold:{show:true,x:130,y:80,size:15,color:'#fd3'},
 scrap:{show:true,x:215,y:80,size:15,color:'#fff'},
 points:{show:true,x:300,y:80,size:13,color:'#9f9'},
 skills:{show:true,x:-224,y:10,size:48,gap:6,ready:'#fff',cooling:'#aaa',setReady:'#fd3',locked:'#555',shade:'#000a',keyColor:'#fd3',keySize:13,iconSize:26},
 itemLine:{show:true,x:-12,y:96,size:13,color:'#9f9'},
 message:{show:true,y:104,w:600,back:'#fffd',text:'#000',size:14,minSize:11},
 bossBar:{show:true,y:-28,w:440,h:18,back:'#400',fill:'#e22',text:'#fff',textSize:15},
 stageCard:{show:true,y:150,w:460,h:50,back:'#fd3',text:'#000',size:20},
 levelUp:{show:true,y:210,size:44,color:'#fd3'},
 timer:{show:true,y:52,size:28,color:'#fd3'},
 party:{show:true,y:22,size:13,color:'#8ff'},
};
