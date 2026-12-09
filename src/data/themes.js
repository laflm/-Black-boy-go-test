// src/data/themes.js — DATA — background of each level (a level picks one with theme:'name' in src/data/levels.js).
// Every colour of the background is here: sky gradient, stars, moon, the 2 rows of background buildings, ground.
// Optional pack images replace a layer: sky.image (stretched), buildings.image (repeated) = sprite keys of sprites/pack.json.
const GROUND_DAY={color:'#d8c6a4',line:'#000',marks:'#0002',top:320};
const BUILDINGS_DAY={colors:['#a89888','#8a7aa0'],windows:'#fd38',trim:null,count:14,spacing:140,width:90,minHeight:90,heightVariation:80,parallax:.4};
export const THEMES={
 day:{sky:{top:'#cfe9f3',bottom:'#f3ead6'},stars:{count:0},moon:null,buildings:{...BUILDINGS_DAY},ground:{...GROUND_DAY}},
 sewer:{sky:{top:'#3d5a4a',bottom:'#7a8a5a'},stars:{count:0},moon:null,buildings:{...BUILDINGS_DAY},ground:{...GROUND_DAY}},
 tower:{sky:{top:'#4a2a5a',bottom:'#a0667a'},stars:{count:0},moon:null,buildings:{...BUILDINGS_DAY},ground:{...GROUND_DAY}},
 // level 1: night sky with twinkling stars, very dark grey and red buildings
 night:{sky:{top:'#03040b',bottom:'#1a1d3a'},
  stars:{count:110,color:'#ffffff',minSize:.8,maxSize:2.4,twinkle:2.2,area:.78,parallax:.05},
  moon:{x:540,y:60,r:22,color:'#f4f0d6',glow:'#f4f0d622'},
  buildings:{colors:['#1b1b21','#26262e','#7a141c'],windows:'#ff2a3d',trim:'#c4161f',count:14,spacing:140,width:90,minHeight:90,heightVariation:80,parallax:.4},
  ground:{...GROUND_DAY}},
};
export const DEFAULT_THEME='day';
