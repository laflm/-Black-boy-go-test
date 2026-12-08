// src/i18n/bind-data.js — connects the data tables to the translation files: ITEMS[id].name, ENEMY[id].name,
// ABIL[id].name, ABILDESC[id], TREE[id].desc, SETS[id].name, LEVELS[i].name / boss.name / boss.lines,
// STAGE_TYPES[t].name / rules and HINTS[k] all read src/i18n/lang/<language>.js (keys below).
// New item / enemy / level...: add its texts to en.js (and the other languages) under the same key pattern.
import { bindText, has } from './i18n.js';
import { ITEMS } from '../data/items.js';
import { ENEMY } from '../data/enemies.js';
import { SETS } from '../data/sets.js';
import { TREE } from '../data/skill-tree.js';
import { ABIL } from '../abilities/abilities.js';
import { ABILDESC } from '../ui/skill-menus.js';
import { LEVELS } from '../data/levels.js';
import { STAGE_TYPES } from '../levels/stage-types.js';
import { HINTS } from '../data/hints.js';

export function bindDataTexts(){
 for(const k in ITEMS){bindText(ITEMS[k],'name','items.'+k+'.name');if(has('items.'+k+'.desc','en'))bindText(ITEMS[k],'desc','items.'+k+'.desc')}
 for(const k in ENEMY)if(has('enemies.'+k,'en')||ENEMY[k].name)bindText(ENEMY[k],'name','enemies.'+k);
 for(const k in SETS)bindText(SETS[k],'name','sets.'+k);
 for(const k in TREE)bindText(TREE[k],'desc','tree.'+k);
 for(const k in ABIL){bindText(ABIL[k],'name','abilities.'+k+'.name');if(has('abilities.'+k+'.desc','en'))bindText(ABILDESC,k,'abilities.'+k+'.desc')}
 LEVELS.forEach((L,i)=>{bindText(L,'name','levels.'+i+'.name');if(L.boss){bindText(L.boss,'name','levels.'+i+'.boss');bindText(L.boss,'lines','levels.'+i+'.lines')}});
 for(const k in STAGE_TYPES)if(has('stages.'+k+'.name','en')){bindText(STAGE_TYPES[k],'name','stages.'+k+'.name');bindText(STAGE_TYPES[k],'rules','stages.'+k+'.rules')}
 for(const k in HINTS)bindText(HINTS,k,'hints.'+k);
}
bindDataTexts();
