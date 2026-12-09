// src/ui/item-format.js — item display helpers: categories, filter chips, icons, rarity, tooltips, sound buttons.
import { c, setC } from '../core/canvas.js';
import { IMG } from '../sprites/sprite-loader.js';
import { box, crc, poly } from '../render/ink.js';
import { ITEMS } from '../data/items.js';
import { SETS } from '../data/sets.js';
import { setSlots } from '../items/sets.js';
import { itemStat } from '../items/item-stats.js';
import { ABIL } from '../abilities/abilities.js';
import { muteM, muteS } from '../audio/synth.js';
import { P } from '../core/state.js';
import { ABILDESC } from './skill-menus.js';
import { keyName } from '../input/bindings.js';
import { tr } from '../i18n/i18n.js';
import { baseId } from '../items/instances.js';

export const CATS=['all','weapon','armor','charm','potion','material'],SUB={}; // utility tabs: add a category = new entry here + a rule in cat()
export const cat=k=>{const t=ITEMS[k];return t.slot=='weapon'?'weapon':t.slot=='talisman'?'charm':t.slot?'armor':t.use?'potion':'material'};
export const byUtil=(a,b)=>CATS.indexOf(cat(a))-CATS.indexOf(cat(b))||ITEMS[a].price-ITEMS[b].price;
export const chips=key=>`<div class="chips">${CATS.map(q=>`<button ${(SUB[key]||'all')==q?'disabled':''} onclick="A.sub('${key}','${q}')">${tr('cats.'+q)}</button>`).join('')}</div>`,inSub=(key,k)=>(SUB[key]||'all')=='all'||cat(k)==SUB[key];
export const ICO={},ICOC={potion_hp:'#e44',potion_big:'#e4a',potion_str:'#f93',potion_spd:'#4cf',potion_haste:'#fd3',potion_def:'#aaa',potion_int:'#a6f'};
export function itip(k){const t=ITEMS[k];return t.name+' - '+tr('rarity.'+rar(k))+' '+(t.slot?tr('slots.'+t.slot):t.use?tr('cats.potion'):tr('cats.material'))+'\n'+(st(k)||t.desc||tr('items.material'))+(t.abil?'\n✨ '+ABIL[t.abil].name+': '+ABILDESC[t.abil]:'')+(t.set?'\n'+tr('items.setLine',{set:SETS[t.set].name,slots:setSlots(t.set).map(q=>tr('slots.'+q)).join(' + '),abil:ABIL[SETS[t.set].abil].name,key:keyName('sp')}):'')+'\n'+tr('items.value',{n:t.price})}
export function ico(k){k=baseId(k);const it=ITEMS[k],im='style="vertical-align:middle;margin-right:5px;width:24px;height:24px"';if(IMG['icon_'+k]&&IMG['icon_'+k].naturalWidth)return `<img ${im} src="${IMG['icon_'+k].src}">`; // loadSprite('icon_sword','sword_icon.png') overrides
 if(!ICO[k]){const cv2=document.createElement('canvas');cv2.width=cv2.height=32;const o=c;setC(cv2.getContext('2d'));c.translate(16,29);c.scale(.55,.55);const col=it.color||'#9cf',sl=it.slot;
  if(sl=='weapon'){c.rotate(.6);poly(col,[[-6,0],[6,0],[8,-30],[0,-48],[-8,-30]]);poly('#9cd',[[-14,-2],[0,-10],[14,-2],[0,4]])}else if(sl=='shield')poly(col,[[-14,-40],[14,-40],[16,-12],[0,4],[-16,-12]]);
  else if(sl=='head')box(-16,-40,32,26,col,12);else if(sl=='body')box(-15,-42,30,38,col,8);else if(sl=='foot')box(-17,-18,34,18,col,8);else if(sl=='talisman')crc(0,-20,13,col);
  else if(it.pot){box(-11,-32,22,30,ICOC[k]||'#e44',8);box(-5,-44,10,12,'#ddd',2)}else poly('#8cf',[[0,-44],[15,-24],[0,-2],[-15,-24]]);
  setC(o);ICO[k]=cv2.toDataURL()}return `<img ${im} src="${ICO[k]}">`}
export const rar=k=>ITEMS[k].price>=400?4:ITEMS[k].price>=150?3:ITEMS[k].price>=60?2:1; // rarity colour by value
export const RN=[1,2,3,4].map(r=>()=>tr('rarity.'+r)); // rarity names: rarity.<1-4> in src/i18n/lang/*.js
export const nm=k=>ico(k)+'<span class="tip r'+rar(k)+'" data-t="'+itip(k).replace(/"/g,'&quot;')+'">'+ITEMS[k].name+(P&&P.up&&P.up[k]?' +'+P.up[k]:'')+'</span><span class="info" onclick="A.info(\''+k+'\')">ⓘ</span>',st=i=>Object.entries(ITEMS[i].stats||{}).map(([k,v])=>{v=itemStat(i,k,P&&P.up);return tr('stats.'+k).toLowerCase()+(v>0?'+':'')+v}).join(' ');
export const sndBtns=()=>`<button onclick="A.music()">🎵 ${muteM?tr('menu.off'):tr('menu.on')}</button><button onclick="A.sfx()">🔊 ${muteS?tr('menu.off'):tr('menu.on')}</button>`;
