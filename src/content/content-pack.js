// src/content/content-pack.js — loads a CONTENT PACK made with GENESIS Engine and merges it over the built-in data.
// File: content/content.json next to index.html (or ?content=<url of a json> in the address bar to try one).
// Everything is optional; unknown or invalid entries are skipped with a warning (CONTENT_REPORT), so a bad pack never
// breaks the game. Format and every field: genesis/adapter.json ("content") and genesis/PATCH_NOTES.md.
import { ITEMS } from '../data/items.js';
import { ENEMY } from '../data/enemies.js';
import { SETS, SETCORE, COREOF } from '../data/sets.js';
import { RECIPES } from '../data/recipes.js';
import { LEVELS, stg } from '../data/levels.js';
import { THEMES } from '../data/themes.js';
import { OBSTACLES, OBSTACLE_RULES } from '../data/obstacles.js';
import { EFFECTS, ABILITY_FX } from '../data/effects.js';
import { STAGE_TYPES } from '../levels/stage-types.js';
import { PAT } from '../enemies/patterns.js';
import { SKINS } from '../render/skins.js';
import { ABIL } from '../abilities/abilities.js';
import { HUD } from '../config/hud.js';
import { UI_THEME } from '../config/ui-theme.js';
import { IDENTITY } from '../config/identity.js';
import { BOSS_INTRO } from '../config/boss-intro.js';
import { SHEET_ANIMS, SLOTS } from '../config/asset-contract.js';
import { STATS } from '../config/gameplay.js';
import { DICT } from '../i18n/i18n.js';
import { LANGUAGES } from '../config/languages.js';
import { bindItemEffects } from '../items/effects.js';
import { bindDataTexts } from '../i18n/bind-data.js';
import { applyIdentity } from '../core/apply-identity.js';

export const CONTENT_FORMAT='bbg-content',CONTENT_VERSION=1;
export const CONTENT_REPORT={loaded:false,source:null,applied:[],warnings:[]};
const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
const deep=(dst,src)=>{for(const [k,v] of Object.entries(src||{})){if(isObj(v)&&isObj(dst[k]))deep(dst[k],v);else dst[k]=v}return dst};
const warn=m=>CONTENT_REPORT.warnings.push(m);

function checkItem(id,it){if(it.slot&&!SLOTS.includes(it.slot))return 'unknown slot '+it.slot;
 if(it.stats)for(const s of Object.keys(it.stats))if(!STATS.includes(s))return 'unknown stat '+s;
 if(it.abil&&!ABIL[it.abil])return 'unknown ability '+it.abil;return null}
function checkEnemy(id,e){if(e.pat&&!PAT[e.pat])return 'unknown pattern '+e.pat;if(e.skin&&!SKINS[e.skin])return 'unknown skin '+e.skin;return null}

export function applyContent(pack,source='content'){
 const R=CONTENT_REPORT;R.source=source;if(!isObj(pack)){warn('content pack is not an object');return R}
 if(pack.format&&pack.format!==CONTENT_FORMAT)warn('format '+pack.format+' (expected '+CONTENT_FORMAT+')');
 // texts first: new items / levels may rely on them
 for(const [lang,flat] of Object.entries(pack.texts||{})){if(!DICT[lang]||!LANGUAGES[lang]){warn('texts: language '+lang+' not in the game');continue}
  for(const [key,val] of Object.entries(flat||{})){const p=key.split('.');let o=DICT[lang];p.slice(0,-1).forEach(s=>{if(!isObj(o[s]))o[s]={};o=o[s]});o[p[p.length-1]]=val}R.applied.push('texts.'+lang)}
 for(const id of pack.removeItems||[])if(ITEMS[id]){delete ITEMS[id];R.applied.push('-item '+id)}
 for(const [id,it] of Object.entries(pack.items||{})){if(!isObj(it)){warn('item '+id+' ignored');continue}const e=checkItem(id,it);if(e){warn('item '+id+': '+e);continue}
  if(ITEMS[id]){const cur=ITEMS[id];for(const [k,v] of Object.entries(it))if(k!=='name'&&k!=='desc')cur[k]=v}else ITEMS[id]={...it};R.applied.push('item '+id)}
 for(const [id,s] of Object.entries(pack.sets||{})){if(!s||!ABIL[s.abil]){warn('set '+id+': unknown ability');continue}SETS[id]=Object.assign(SETS[id]||{},{abil:s.abil});if(s.core){if(!ITEMS[s.core])warn('set '+id+': core item '+s.core+' missing');else SETCORE[id]=s.core}R.applied.push('set '+id)}
 Object.assign(COREOF,pack.itemCores||{});
 if(Array.isArray(pack.recipes)){const ok=pack.recipes.filter(r=>r&&ITEMS[r.out]&&isObj(r.need)&&Object.keys(r.need).every(k=>ITEMS[k]));if(ok.length<pack.recipes.length)warn((pack.recipes.length-ok.length)+' recipe(s) use unknown items');RECIPES.length=0;RECIPES.push(...ok);R.applied.push('recipes')}
 for(const id of pack.removeEnemies||[])if(ENEMY[id]){delete ENEMY[id];R.applied.push('-enemy '+id)}
 for(const [id,en] of Object.entries(pack.enemies||{})){if(!isObj(en)){warn('enemy '+id+' ignored');continue}const e=checkEnemy(id,en);if(e){warn('enemy '+id+': '+e);continue}
  if(en.drops)for(const k of Object.keys(en.drops))if(!ITEMS[k]){warn('enemy '+id+': drop '+k+' missing, removed');delete en.drops[k]}
  if(ENEMY[id]){const cur=ENEMY[id];for(const [k,v] of Object.entries(en))if(k!=='name')cur[k]=v}else ENEMY[id]={skin:'robot',base:{str:4,def:1,spd:2,haste:1,int:0,acc:0},hpMul:.5,xp:8,gold:[2,6],drops:{},...en};R.applied.push('enemy '+id)}
 for(const [k,v] of Object.entries(pack.themes||{})){THEMES[k]=isObj(THEMES[k])?deep(THEMES[k],v):v;R.applied.push('theme '+k)}
 for(const [k,v] of Object.entries(pack.obstacles||{})){const o=OBSTACLES[k]=isObj(OBSTACLES[k])?deep(OBSTACLES[k],v):{hits:1,width:56,gold:[1,4],colors:{...OBSTACLES.crate.colors},...v};o.hits=Math.max(1,Math.min(3,o.hits|0));R.applied.push('obstacle '+k)}
 if(isObj(pack.obstacleRules)){Object.assign(OBSTACLE_RULES,pack.obstacleRules);R.applied.push('obstacleRules')}
 if(Array.isArray(pack.levels)){const out=[];pack.levels.forEach((L,i)=>{if(!isObj(L)||!Array.isArray(L.stages)||!L.boss||!ENEMY[L.boss.kind]){warn('level '+(i+1)+': needs stages and an existing boss');return}
   const stages=L.stages.map(s=>{if(!STAGE_TYPES[s.type]){warn('level '+(i+1)+': unknown stage type '+s.type);return null}const pool=(s.pool||[]).filter(k=>ENEMY[k]&&!ENEMY[k].boss);return stg(s.type,s.n|0,s.pool?pool:null,{...(s.len?{len:s.len}:{}),...(s.shop?{shop:1}:{})})}).filter(Boolean);
   if(!stages.length){warn('level '+(i+1)+': no valid stage');return}out.push({lvl:L.lvl||1+i*3,theme:THEMES[L.theme]?L.theme:'day',...(L.obstacles?{obstacles:L.obstacles}:{}),stages,boss:{kind:L.boss.kind}})});
  if(out.length){LEVELS.length=0;LEVELS.push(...out);R.applied.push('levels ('+out.length+')')}else warn('levels: none valid, built-in levels kept')}
 deep(EFFECTS,pack.effects);deep(ABILITY_FX,pack.abilityFx);if(pack.effects||pack.abilityFx)R.applied.push('effects');
 for(const [id,a] of Object.entries(pack.abilities||{})){if(!ABIL[id]){warn('ability '+id+' does not exist (new behaviours need code)');continue}if(a.icon)ABIL[id].icon=a.icon;if(a.cd!=null)ABIL[id].cd=+a.cd;R.applied.push('ability '+id)}
 if(isObj(pack.hud)){deep(HUD,pack.hud);R.applied.push('hud')}if(isObj(pack.ui)){deep(UI_THEME,pack.ui);R.applied.push('ui')}
 if(isObj(pack.identity)){deep(IDENTITY,pack.identity);R.applied.push('identity')}if(isObj(pack.bossIntro)){Object.assign(BOSS_INTRO,pack.bossIntro);R.applied.push('bossIntro')}
 for(const [k,v] of Object.entries(pack.anims||{})){SHEET_ANIMS[k]=v;R.applied.push('anims '+k)}
 bindItemEffects();bindDataTexts();try{applyIdentity()}catch(e){}
 R.loaded=true;return R}

// fetches content/content.json (or ?content=url). Resolves with the report; never throws.
export async function loadContentPack(){let url='content/content.json';try{const q=new URLSearchParams(location.search).get('content');if(q)url=q}catch(e){}
 try{const r=await fetch(url,{cache:'no-cache'});if(!r.ok)return CONTENT_REPORT;const j=await r.json();applyContent(j,url);
  try{console.info('[content] '+url+': '+CONTENT_REPORT.applied.length+' change(s)',CONTENT_REPORT.warnings.length?CONTENT_REPORT.warnings:'')}catch(e){}}catch(e){}
 return CONTENT_REPORT}
