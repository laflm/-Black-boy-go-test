// src/multiplayer/multiplayer.js — online party state (MP), join/leave, leader, presence, enemy snapshots.
import { $ } from '../core/utils.js';
import { REVIVE } from '../config/gameplay.js';
import { hitObs } from '../combat/hits.js';
import { vfx } from '../render/vfx.js';
import { Enemy } from '../entities/enemy.js';
import { Shop } from '../buildings/shop.js';
import { SFX } from '../audio/sfx.js';
import { BBGPeerRoom } from './peer-room.js';
import { refreshPartyIfChanged } from '../ui/party-menu.js';
import { G, P, S } from '../core/state.js';
import { fx, say } from '../ui/messages.js';
import { goStage } from '../game/scenes.js';
import { closeUI } from '../ui/dialogs.js';
import { openShop } from '../ui/shop-menu.js';
import { tr } from '../i18n/i18n.js';
import { baseId } from '../items/instances.js';

export const MP={on:0,room:null,code:'',na:0,menu:0,fr:0,sf:0,rt:undefined};
export const mpName=()=>P.nick||'Hero';
export async function mpRoom(create,code){if(!window.Peer){try{const r=window.claude&&await claude.use('room');if(r)return r}catch(e){}MP.na=1;return null}try{const id='bbg-'+code;const peer=create?new Peer(id):new Peer();await new Promise((resolve,reject)=>{peer.once('open',resolve);peer.once('error',reject)});return {peer,join:async()=>{const room=new BBGPeerRoom(peer,code,!!create);if(!create){const conn=peer.connect(id,{reliable:true});await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error(tr('mp.joinTimeout'))),10000);conn.once('open',()=>{clearTimeout(timer);room.peerConns.set(id,conn);conn.on('data',msg=>room._receive(id,msg));conn.on('close',()=>{room.peerConns.delete(id)});conn.on('error',()=>{});resolve()});conn.once('error',e=>{clearTimeout(timer);reject(e)})});}return room}}}catch(e){MP.na=2;return null}}
export async function mpJoin(code,create){const rt=await mpRoom(!!create,code);if(!rt)return false;try{const nr=await rt.join('bbg-'+code);MP.room=nr;MP.code=code;MP.on=1;MP.t0=Date.now();MP.id=Math.random().toString(36).slice(2,10);if(nr.local)nr.local.presence={n:mpName(),t0:MP.t0};
 nr.on('hit',m=>{if(m.isMe||!S)return;const d=m.data||{},e=S.ents.find(x=>x.id==d.i&&!x.dead&&x.team==1);if(e){e.hp-=d.d;e.hit=.2;fx(e.x,e.y-90,''+d.d,'#fff');if(e.hp<=0)e.die({x:e.x})}});
 nr.on('obs',m=>{if(m.isMe||!S)return;const d=m.data||{},o=S.obs[d.i];if(o){MP.ap=1;hitObs(o,d.d);MP.ap=0}});
 nr.on('pj',m=>{if(m.isMe||!S)return;const d=m.data||{};S.proj.push({x:d.x,y:d.y,gz:d.gz,vx:d.vx,dmg:0,team:0,col:d.col||'#fff',t:2,vis:1})});
 nr.on('go',m=>{if(m.isMe)return;const d=m.data||{};if(d.lv==null)return;closeUI();P.cur=d.lv;goStage(d.si,d.seed);say(tr('mp.leaderStarted'))});
 nr.on('shop',m=>{if(m.isMe||!S||S.lobby)return;const d=m.data||{};if(d.o){const b=S.blds[d.i];if(b instanceof Shop&&G=='play'){MP.shopRx=1;openShop(b);say(tr('mp.sharedShop'))}}else if(MP.shopRx&&$('#ui').style.display=='block')closeUI()});
 nr.on('pdmg',m=>{const d=m.data||{};if(m.isMe||d.to!==MP.id||!S||P.dead)return;P.hurt(d.d,{x:d.sx||P.x})});
 nr.on('rev',m=>{const d=m.data||{};if(m.isMe||d.to!==MP.id||!P.dead||!S)return;P.dead=false;P.hp=Math.max(1,P.maxHp*REVIVE.hpPct|0);P.iframes=2;MP.dn=0;vfx(P.x,P.y-60,'plus',{c:'#6f6',d:.9});vfx(P.x,P.y-40,'ring',{c:'#6f6',r:90,d:.7});SFX.heal();say(tr('mp.revivedByAlly'))});
 nr.on('sn',m=>{if(m.isMe||!S||mpAuth())return;mpApplySnap(m.data||{})});
 nr.onPeers(()=>{if(MP.menu&&MP.on)refreshPartyIfChanged()});mpPres();if(create)say(tr('mp.partyCreated',{code}));return true}catch(e){try{await rt.peer?.destroy?.()}catch(_){}MP.na=2;return false}}
export async function mpLeave(){if(MP.room)try{await MP.room.leave()}catch(e){}MP.on=0;MP.room=null;MP.code='';MP.rt=undefined}
export const mpSend=(t,d)=>{if(MP.on&&MP.room)MP.room.emit(t,d).catch(()=>{})};
export const mpPeers=()=>MP.on&&MP.room?MP.room.peers().filter(p=>!p.isMe):[];
export function mpHost(){if(!MP.on)return true;const ps=MP.room.peers().filter(p=>p.presence&&p.presence.t0!=null).sort((a,b)=>a.presence.t0-b.presence.t0||(a.peer<b.peer?-1:1));return !ps.length||ps[0].sameTab}
export const mpSc=()=>S?(S.lobby?'L':P.cur+':'+S.si):'';
export function mpPres(){if(!MP.on||!S)return;MP.room.presence({n:mpName(),x:P.x|0,z:P.gz|0,j:P.jh|0,f:P.face,v:P.vx|0,s:+P.swing.toFixed(2),ht:P.hit>0?1:0,h:P.hp|0,m:P.maxHp,l:P.lvl,e:Object.fromEntries(Object.entries(P.equip).map(([s,id])=>[s,baseId(id)])),sc:mpSc(),t0:MP.t0,id:MP.id,sh:MP.shopOn?1:0,ig:G=='intro'?1:0,ir:MP.ir?1:0,rv:MP.rv?[MP.rv.id,+(MP.rv.t/3).toFixed(2)]:null}).catch(()=>{})}
export let PR=null;export const mpAuth=()=>!MP.on||MP.auth;
export const reviveCost=REVIVE.cost,mpAllDown=()=>mpPeers().filter(q=>q.presence&&q.presence.sc==mpSc()).every(q=>(q.presence.h|0)<=0);
export const mpHostPeer=()=>{if(!MP.on)return null;const ps=MP.room.peers().filter(q=>q.presence&&q.presence.t0!=null).sort((a,b)=>a.presence.t0-b.presence.t0||(a.peer<b.peer?-1:1));return ps[0]||null};
export function mpLeadOK(){if(!MP.on)return true;if(P.dead)return false;const h=mpHostPeer();if(!h||h.sameTab)return true;return (h.presence.h|0)<=0} // leader alive, or any living player when the leader is down
export function nearP(e){let b=null,bd=1e9;for(const x of S.ents){if(!(x.isP||x.remote)||x.dead)continue;const d=Math.abs(x.x-e.x)+Math.abs(x.gz-e.gz)*2;if(d<bd){bd=d;b=x}}return b}
export function mpSync(){const sc=mpSc(),seen={};mpPeers().forEach(q=>{const r=q.presence;if(!r||r.sc!=sc||r.id==null)return;seen[r.id]=1;let g=S.ents.find(e=>e.remote&&e.mid==r.id);
  if(!g){g={remote:1,mid:r.id,team:0,skin:'hero',boss:0,hit:0,t:0,swing:0,blockT:0,cd:{},buffs:[],x:r.x,gz:r.z,jh:r.j,stat:()=>0,update(){},tick(){},hurt(d,src){if(MP.on&&!this.dead)mpSend('pdmg',{to:this.mid,d:Math.round(d),sx:(src&&src.x)||0})}};S.ents.push(g)}
  g.x+=(r.x-g.x)*.45;g.gz+=(r.z-g.gz)*.45;g.jh+=(r.j-g.jh)*.45;g.y=g.gz-g.jh;g.face=r.f||1;g.vx=r.v;g.swing=r.s;g.hit=r.ht;g.equip=r.e||{};g.name=r.n;g.lvl=r.l;g.hp=r.h;g.maxHp=r.m;g.dead=(r.h|0)<=0;g.t=Date.now()/1000});S.ents=S.ents.filter(e=>!e.remote||seen[e.mid])}
export function mpSnap(){if(!S||S.lobby)return;S.ents.forEach(e=>{if(e.team==1&&e.id==null)e.id=S.nid++});
 mpSend('sn',{c:mpSc(),e:S.ents.filter(e=>e.team==1&&!e.dead).map(e=>[e.id,e.kind,e.lvl,e.x|0,e.gz|0,e.jh|0,Math.round(e.hp),e.face,e.vx|0,+(e.swing||0).toFixed(2),e.name]),p:S.proj.filter(q=>q.src&&q.src.team==1).map(q=>[q.x|0,q.y|0,q.vx|0,q.col]),t:S.tel.filter(q=>!q.loc&&!q.q).map(q=>[q.x|0,q.gz|0,q.r|0,+q.t.toFixed(2),q.ry|0]),o:S.obs.map(o=>o.hp|0)})} // authority -> everyone, ~10x/s
export function mpApplySnap(d){if(d.c!=mpSc())return;S.nsn=(S.nsn||0)+1;
 (d.e||[]).forEach(a=>{let e=S.ents.find(x=>x.id==a[0]&&x.team==1);if(!e){e=new Enemy(a[1],a[2],{name:a[10]});e.id=a[0];e.x=a[3];e.gz=a[4];e.jh=a[5];S.ents.push(e)}e.sn=S.nsn;if(e.dead)return;e.tx=a[3];e.tgz=a[4];e.tjh=a[5];e.hp=a[6];e.fc=a[7];e.tvx=a[8];e.tsw=a[9]});
 S.ents.forEach(e=>{if(e.team==1&&e.id!=null&&e.sn!==S.nsn&&!e.dead)e.die({x:e.x})});
 S.proj=S.proj.filter(q=>!q.en);(d.p||[]).forEach(a=>S.proj.push({x:a[0],y:a[1],gz:385,vx:a[2],col:a[3],dmg:0,team:1,t:.4,vis:1,en:1}));
 S.tel=S.tel.filter(q=>!q.net);(d.t||[]).forEach(a=>S.tel.push({x:a[0],gz:a[1],r:a[2],t:a[3],ry:a[4]||undefined,net:1,cb:null}));
 (d.o||[]).forEach((hp,i)=>{const o=S.obs[i];if(o&&o.hp>0){if(hp<=0){MP.ap=1;hitObs(o,o.hp+1);MP.ap=0}else if(hp<o.hp)o.hp=hp}})}
export const mpFrozen=()=>!!(MP.on&&S&&!S.lobby&&G=='play'&&(MP.shopOn||mpPeers().some(q=>q.presence&&q.presence.sc==mpSc()&&q.presence.sh))); // someone is in a stage shop: the world waits for everybody
export const mpIntroAll=()=>mpPeers().filter(q=>q.presence&&q.presence.sc==mpSc()&&q.presence.ig).every(q=>q.presence.ir); // boss cinematic ends for everybody together

// Setters: other modules cannot reassign an imported binding, so they call these.
export function setPR(v){return PR=v}
