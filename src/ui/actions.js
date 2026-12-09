// src/ui/actions.js — A — every button action of the menus (equip, buy, sell, craft, upgrade, quit...).
import { $ } from '../core/utils.js';
import { stCost, upCost } from '../config/gameplay.js';
import { SYM } from '../config/hud.js';
import { ITEMS } from '../data/items.js';
import { coreOf, owned } from '../items/sets.js';
import { forgeCost } from '../items/forge.js';
import { RECIPES } from '../data/recipes.js';
import { ABIL } from '../abilities/abilities.js';
import { TREE } from '../data/skill-tree.js';
import { mus, muteM, muteS, setMus, setMuteM, setMuteS } from '../audio/synth.js';
import { SFX } from '../audio/sfx.js';
import { startMusic } from '../audio/music.js';
import { MP, mpJoin, mpLeave } from '../multiplayer/multiplayer.js';
import { openParty } from './party-menu.js';
import { G, P, cur } from '../core/state.js';
import { say } from './messages.js';
import { save } from '../save/save.js';
import { ask, askQ, closeUI, sure } from './dialogs.js';
import { SUB, itip, nm } from './item-format.js';
import { menu } from './menu.js';
import { newGame, quitToTitle, titleMenu } from './title-menu.js';
import { tr } from '../i18n/i18n.js';
import { openLanguages, chooseLanguage } from './language-menu.js';
import { baseId, isInstance, newInstance, dropIfEmpty } from '../items/instances.js';

export const A={y(){},
 eq(k){const s=ITEMS[k].slot;if(ITEMS[k].abil){P.seen[ITEMS[k].abil]=1;P.al[ITEMS[k].abil]=P.al[ITEMS[k].abil]||1}if(P.equip[s])P.inv[P.equip[s]]=(P.inv[P.equip[s]]||0)+1;P.equip[s]=k;P.inv[k]--;{const sa=P.setAbil();if(sa){P.seen[sa]=1;P.al[sa]=P.al[sa]||1}}P.slots=P.slots.map(i=>P.abils().includes(i)?i:'melee');save();menu('equip')},
 un(s){P.inv[P.equip[s]]=(P.inv[P.equip[s]]||0)+1;delete P.equip[s];P.slots=P.slots.map(i=>P.abils().includes(i)?i:'melee');save();menu('equip')},
 sl(i,id){P.slots[i]=id;P.al[id]=P.al[id]||1;save();menu('loadout')},
 up(id){ask(tr('ask.upgradeSkill',{name:ABIL[id].name,n:upCost(P.al[id])}),()=>{P.sp-=upCost(P.al[id]);P.al[id]++})},
 ul(id){ask(tr('ask.unlockSkill',{name:ABIL[id].name}),()=>{P.sp-=TREE[id].cost;P.unl[id]=1;P.al[id]=1})},
 st(s){ask(tr('ask.raiseStat',{stat:tr('stats.'+s),n:stCost(P.base[s])}),()=>{P.pt-=stCost(P.base[s]);P.base[s]++;P.hp=Math.min(P.hp,P.maxHp)})},
 us(k){ITEMS[k].use(P);P.inv[k]--;save();menu('items')},
 info(k){const q=$('#inf');q.innerHTML='<div class="p"><h3>'+ITEMS[k].name+'</h3><div style="white-space:pre-line">'+itip(k)+'</div><button class="x" onclick="$(\'#inf\').style.display=\'none\'">'+tr('menu.close')+'</button></div>';q.style.display='flex'},
 // forge: upgrades ONE copy. src=='eq' = the equipped copy. A plain copy becomes its own item (items/instances.js).
 upg(k,mode,src){const fromEq=src=='eq',b=baseId(k),l=P.up[k]||0;if(l>=10)return;const co=coreOf(b),cost=forgeCost(b,l);
  ask(tr('ask.forgeUpgrade',{item:nm(k),lvl:l+1,cost:mode=='merge'?tr('forge.spareCopy'):cost.gold+SYM.gold+(co?' + '+nm(co)+' x'+cost.n:'')}),()=>{
   const spare=(P.inv[b]||0)-(!fromEq&&k===b?1:0);
   if(mode=='merge'){if(co||spare<1){say(tr('forge.needCopy'));return}P.inv[b]--}
   else{if(!(P.gold>=cost.gold&&(!co||(P.inv[co]||0)>=cost.n))){say(tr('forge.notEnough'));return}P.gold-=cost.gold;if(co)P.inv[co]-=cost.n}
   let key=k;if(!isInstance(k)){key=newInstance(P,b);if(fromEq)P.equip[ITEMS[b].slot]=key;else{P.inv[k]--;P.inv[key]=1}}
   P.up[key]=l+1;SFX.lvl();say(tr('forge.upgraded',{lvl:l+1}));save()})},
 pcreate:async function(){if(MP.busy)return;P.nick=(($('#pn')?.value)||'Hero').slice(0,12);MP.busy=1;const b=$('#party-create');if(b)b.disabled=true;try{const code=Math.random().toString(36).slice(2,8);const ok=await mpJoin(code,1);if(!ok)say(tr('mp.createFailNet'))}catch(e){say(tr('mp.createFail'))}finally{MP.busy=0;openParty()}},
 pjoin:async function(){if(MP.busy)return;P.nick=(($('#pn')?.value)||'Hero').slice(0,12);const code=(($('#pc')?.value)||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,8);if(!code){say(tr('mp.typeCode'));return}MP.busy=1;const b=$('#party-join');if(b)b.disabled=true;try{const ok=await mpJoin(code);if(!ok)say(tr('mp.joinFailNet'))}catch(e){say(tr('mp.joinFail'))}finally{MP.busy=0;openParty()}},
 pleave:async function(){if(MP.busy)return;MP.busy=1;const b=$('#party-leave');if(b)b.disabled=true;try{await mpLeave()}catch(e){say(tr('mp.leaveFail'))}finally{MP.busy=0;openParty()}},
 music(){setMuteM(!muteM);if(muteM){clearInterval(mus);setMus(null)}else startMusic();A.rf()},
 sfx(){setMuteS(!muteS);A.rf()},rf(){if($('#ui').style.display=='block')G=='title'?titleMenu():cur&&cur()},
 sub(k,v){SUB[k]=v;cur&&cur()},
 lang(){openLanguages()},setLang(code){chooseLanguage(code)},
 buy(k){const pr=ITEMS[k].price;askQ(tr('shop.buyTitle',{item:nm(k)}),P.gold/pr|0,n=>tr('shop.buyTotal',{total:n*pr+SYM.gold,have:P.gold}),n=>{if(P.gold>=n*pr){P.gold-=n*pr;P.inv[k]=(P.inv[k]||0)+n}else say(tr('shop.noGold'))})},
 sell(k){const pr=ITEMS[k].price>>1;askQ(tr('shop.sellTitle',{item:nm(k)}),P.inv[k],n=>tr('shop.youGet',{what:n*pr+SYM.gold}),n=>{n=Math.min(n,P.inv[k]);P.inv[k]-=n;P.gold+=n*pr;dropIfEmpty(P,k)})},
 craft(i){const r=RECIPES[i],mx=Math.min(...Object.entries(r.need).map(([k,q])=>(P.inv[k]||0)/q|0));askQ(tr('arcade.craftTitle',{item:nm(r.out)}),mx,n=>tr('arcade.uses')+' '+Object.entries(r.need).map(([k,q])=>ITEMS[k].name+' x'+q*n).join(', '),n=>{if((r.lv||0)<=P.prog&&Object.entries(r.need).every(([k,q])=>(P.inv[k]||0)>=q*n)){for(const k in r.need)P.inv[k]-=r.need[k]*n;P.inv[r.out]=(P.inv[r.out]||0)+n}})},
 dis(k){const it=ITEMS[k],sc=Math.max(1,it.price/30|0),cg=it.price>90?1:0;askQ(tr('arcade.dismantleTitle',{item:nm(k)}),P.inv[k],n=>tr('shop.youGet',{what:ITEMS.scrap.name+' x'+sc*n+(cg?', '+ITEMS.cog.name+' x'+cg*n:'')}),n=>{n=Math.min(n,P.inv[k]);P.inv[k]-=n;P.inv.scrap=(P.inv.scrap||0)+sc*n;if(cg)P.inv.cog=(P.inv.cog||0)+cg*n;dropIfEmpty(P,k)})}};
A.newAsk=()=>sure(tr('title.newAsk'),()=>newGame(),tr('title.eraseRestart'));
A.quit=()=>sure(tr('title.quitAsk'),()=>quitToTitle(),tr('title.leaveGame'));
A.fs=()=>{try{const d=document.documentElement;(d.requestFullscreen||d.webkitRequestFullscreen).call(d);screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(e){}};
