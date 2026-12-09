// src/data/obstacles.js — DATA — breakable barriers that block the path in normal stages.
// hits: number of hits to break it (any hit counts as 1, max 3). width: blocking width in px. gold: [min,max] per coin
// dropped (3 coins). colors: drawing colours (used when the pack has no image "obstacle_<type>").
export const OBSTACLES={
 crate:{hits:1,width:56,gold:[1,4],colors:{body:'#b98a52',dark:'#7a5530',edge:'#000'}},
 barricade:{hits:2,width:60,gold:[2,6],colors:{body:'#e8c547',stripe:'#d22',post:'#4a4a52',edge:'#000'}},
 wall:{hits:3,width:64,gold:[3,8],colors:{body:'#8a8a96',dark:'#5e5e6a',bolt:'#d0d0d8',edge:'#000'}},
};
// How many barriers: chance of one barrier in a normal stage, chance of a 2nd one in long stages (len >= longStage).
// A level can restrict the types with obstacles:['crate','barricade'] (src/data/levels.js).
export const OBSTACLE_RULES={chance:.6,secondChance:.25,longStage:2600};
