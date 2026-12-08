// src/data/skill-tree.js — DATA — skill tree nodes: prerequisite, skill-point cost, description.
export const TREE={dodge:{cost:0},melee:{cost:0},block:{cost:0},magic:{cost:0},
 dash:{req:'melee',cost:2},rage:{req:'block',cost:2},fire:{req:'magic',cost:3},freeze:{req:'magic',cost:3},
 heal:{req:'block',cost:2},whirl:{req:'dash',cost:3},quake:{req:'dash',cost:4},adren:{req:'rage',cost:3},nova:{req:'fire',cost:4},
 shockwave:{req:'quake',cost:5},bubble:{req:'heal',cost:3},snipe:{req:'magic',cost:3},chain:{req:'fire',cost:4},lifesong:{req:'heal',cost:4},timewarp:{req:'adren',cost:5}};
