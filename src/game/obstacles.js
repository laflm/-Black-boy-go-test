// src/game/obstacles.js — places the breakable barriers of a stage (rules and types in src/data/obstacles.js).
import { R, pick } from '../core/utils.js';
import { OBSTACLES, OBSTACLE_RULES } from '../data/obstacles.js';

export function makeObstacles(st,L){const types=(L&&L.obstacles||Object.keys(OBSTACLES)).filter(t=>OBSTACLES[t]);if(!types.length)return [];
 const mk=x=>{const type=pick(types),h=Math.max(1,Math.min(3,OBSTACLES[type].hits|0));return {x:x|0,type,hp:h,maxHp:h}};
 const out=[];if(R()<OBSTACLE_RULES.chance)out.push(mk(st.len*.5));if(st.len>=OBSTACLE_RULES.longStage&&R()<OBSTACLE_RULES.secondChance)out.push(mk(st.len-420));return out}
export const obstacleHalf=o=>((OBSTACLES[o.type]||{width:56}).width/2)+6;
