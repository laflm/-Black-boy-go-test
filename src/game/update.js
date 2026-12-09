// src/game/update.js — update(dt): one simulation step of the whole game.
import { $, R, cl, rnd } from '../core/utils.js';
import { W } from '../config/screen.js';
import { NET } from '../config/network.js';
import { SYM } from '../config/hud.js';
import { ITEMS } from '../data/items.js';
import { foes, hitObs } from '../combat/hits.js';
import { vfx } from '../render/vfx.js';
import { STAGE_TYPES } from '../levels/stage-types.js';
import { MECH } from '../mechanics/mechanics.js';
import { tone } from '../audio/synth.js';
import { SFX } from '../audio/sfx.js';
import { MP, PR, mpAllDown, mpFrozen, mpHost, mpIntroAll, mpPres, mpSnap, mpSync, setPR } from '../multiplayer/multiplayer.js';
import { mpRevive } from '../multiplayer/revive.js';
import { startNext } from './stage-flow.js';
import { G, I, KP, LVUP, P, S, cam, fadeT, qt, setCam, setFadeT, setG, setLVUP, setP, setQt, setShake, shake } from '../core/state.js';
import { press } from '../input/keyboard.js';
import { fx, say } from '../ui/messages.js';
import { finish, goLobby } from './scenes.js';
import { closeUI } from '../ui/dialogs.js';
import { menu } from '../ui/menu.js';
import { A } from '../ui/actions.js';
import { keyName } from '../input/bindings.js';
import { tr } from '../i18n/i18n.js';
import { BOSS_INTRO } from '../config/boss-intro.js';

export function update(dt){
 setFadeT(Math.max(0,fadeT-dt*2.2));setLVUP(LVUP-(dt));if(MP.on&&(MP.fr=(MP.fr+1)%NET.presenceEvery)==0)mpPres();if(press('mute'))A.music();if(press('menu')&&G!='title'){if($('#ui').style.display=='block')closeUI();else if(G=='play')menu('equip')}
 if(KP.escape)closeUI();if(($('#ui').style.display=='block'&&!(MP.on&&S&&!S.lobby))||G=='title'||mpFrozen()){KP.__=0;return} // menus don't pause the world in an online stage
 if(G=='intro'){I.t+=dt;setShake(shake*(.9));if(I.t>BOSS_INTRO.slamAt&&!I.hit){I.hit=1;setShake(BOSS_INTRO.shake);I.fl=BOSS_INTRO.flash;SFX.boom()}if(I.fl>0)I.fl-=dt;const ln=I.L.boss.lines[I.l];if(I.t>BOSS_INTRO.textAt&&ln){const pc=I.ch|0;I.ch=Math.min(ln.length,I.ch+dt*BOSS_INTRO.typeSpeed);if((I.ch|0)>pc&&ln[pc]!=' ')tone(180+rnd(0,90),.05,'square',.06);if(press('act')||press('jump')||KP.enter){if(I.ch<ln.length)I.ch=ln.length;else{I.l++;I.ch=0}}}if(I.l>=I.L.boss.lines.length){if(MP.on){MP.ir=1;I.wait=1;I.wt=(I.wt||0)+dt;if(!mpIntroAll()&&I.wt<NET.introWaitMax)return}setG('play');setFadeT(.6);MP.ir=0;I.wait=0}return}
 if(G!='play')return;if(MP.on){MP.auth=mpHost();mpSync();mpRevive(dt)}MECH.forEach(m=>m(dt));
 S.ents.forEach(e=>{if(!e.dead)e.update(dt)});S.ents=S.ents.filter(e=>e.isP||e.remote||!e.dead);if(MP.on&&MP.auth&&(MP.sf=(MP.sf+1)%NET.snapshotEvery)==0)mpSnap();
 S.proj.forEach(p=>{p.x+=p.vx*dt;p.t-=dt;if(R()<.7)vfx(p.x,p.y,'burst',{c:p.col,d:.2});(p.vis?[]:foes(p)).forEach(f=>{if(p.t>0&&Math.abs(f.x-p.x)<28&&Math.abs(f.gz-p.gz)<32&&Math.abs((f.y-45)-p.y)<115){f.hurt(p.dmg,p.src);vfx(p.x,p.y,'burst',{c:p.col});p.t=0}})});S.proj.forEach(p=>{if(p.team==1&&p.t>0&&S.obs.some(o=>o.hp>0&&Math.abs(p.x-o.x)<30)){p.t=0;vfx(p.x,p.y,'burst',{c:'#a86',d:.25})}});S.proj.forEach(p=>{if(p.t>0&&p.src&&p.src.isP)S.obs.forEach(o=>{if(o.hp>0&&Math.abs(p.x-o.x)<30){hitObs(o,p.dmg);p.t=0}})});S.proj=S.proj.filter(p=>p.t>0);
 S.drops.forEach(d=>{d.vy+=900*dt;d.y=Math.min(d.gz-10,d.y+d.vy*dt);const dx=P.x-d.x,dl=P.gz-d.gz;if(Math.abs(dx)<120&&Math.abs(dl)<80){d.x+=Math.sign(dx)*Math.min(Math.abs(dx),280*dt);d.gz+=Math.sign(dl)*Math.min(Math.abs(dl),220*dt)}if(Math.abs(dx)<30&&Math.abs(dl)<45){d.got=1;if(d.id=='gold'){P.gold+=d.n;fx(d.x,d.y-20,'+'+d.n+SYM.gold,'#fd3');SFX.coin()}else{P.inv[d.id]=(P.inv[d.id]||0)+d.n;fx(d.x,d.y-20,'+'+ITEMS[d.id].name,'#9f9');SFX.pick()}}});S.drops=S.drops.filter(d=>!d.got);
 {const rp=P;S.tel.forEach(t=>{t.t-=dt;if(t.t<=0&&!t.d){t.d=1;if(t.cb){if(MP.on&&!t.loc){setPR(rp);S.ents.filter(x=>(x.isP||x.remote)&&!x.dead).forEach(pl=>{setP(pl);t.cb()});setP(rp);setPR(null)}else t.cb()}}})}S.tel=S.tel.filter(t=>t.t>0);S.obs.forEach(o=>{if(o.hit>0)o.hit-=dt});S.vfx.forEach(v=>v.t+=dt);S.vfx=S.vfx.filter(v=>v.t<v.d);S.fx.forEach(f=>{f.t-=dt;f.y-=30*dt});S.fx=S.fx.filter(f=>f.t>0);if(S.stage)STAGE_TYPES[S.stage.type]?.update(S,dt);
 if(P.hp<=0){if(MP.on&&!mpAllDown()){if(!MP.dn){MP.dn=1;say(tr('mp.youAreDown',{key:keyName('act')}))}}else{MP.dn=0;P.hp=P.maxHp;P.cur=0;goLobby();say(tr("game.rebooted"));return /* death: back to the lobby of level 1 */}}
 if(S.winT>0){S.winT-=dt;if(S.winT<=0)finish()}
 if(S.stage&&S.cleared&&P.x>S.w-60&&S.stage.type!='boss')startNext();
 for(const b of S.blds)if(b.near()&&press('act'))b.interact();
 setCam(cl(P.x-W/2,0,S.w-W));setQt(qt-(dt));if(S.card)S.card.t-=dt;setShake(shake*(.9))}
