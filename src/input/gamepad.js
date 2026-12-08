// src/input/gamepad.js — gamepad support (Gamepad API, standard mapping), polled once per frame by core/loop.js.
// In game: buttons/stick -> actions (bindings in input/bindings.js). When a menu or popup is open: D-pad/stick move a
// highlight over its buttons, PAD_MENU.confirm clicks, PAD_MENU.back closes. Start (menu action) still opens/closes the menu.
import { $ } from '../core/utils.js';
import { ACTIONS, PAD_STICK, PAD_MENU } from '../config/controls.js';
import { G } from '../core/state.js';
import { BIND, LAST } from './bindings.js';
import { setAction, clearSource } from './action-state.js';
import { closeUI } from '../ui/dialogs.js';

export const PADCAP={fn:null};   // CONTROLS menu: next fresh button press is given to PADCAP.fn(index)
export const PADSTATE={connected:false,id:''};
let prev=[],prevDir={},suppress=new Set();

const shown=el=>el&&el.style.display&&el.style.display!='none';
// top-most open DOM window (popup > info > menu), or null when playing
const openPanel=()=>[$('#ask'),$('#inf'),$('#ui')].find(shown)||null;
const focusables=p=>[...p.querySelectorAll('button,input,select')].filter(b=>!b.disabled&&(b.offsetParent!==null||b.getClientRects().length));

function moveFocus(p,dir){const list=focusables(p);if(!list.length)return;let cur=list.find(b=>b.classList.contains('padfocus'));
 if(!cur){setFocus(list[0]);return}
 const r=cur.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let best=null,bd=1e9;
 for(const b of list){if(b===cur)continue;const q=b.getBoundingClientRect(),dx=q.left+q.width/2-cx,dy=q.top+q.height/2-cy;
  const along=dir=='left'?-dx:dir=='right'?dx:dir=='up'?-dy:dy,across=dir=='left'||dir=='right'?Math.abs(dy):Math.abs(dx);
  if(along<=2)continue;const d=along+across*2.5;if(d<bd){bd=d;best=b}}
 if(best)setFocus(best)}
function setFocus(b){document.querySelectorAll('.padfocus').forEach(x=>x.classList.remove('padfocus'));b.classList.add('padfocus');try{b.focus({preventScroll:true});b.scrollIntoView({block:'nearest'})}catch(e){}}
export function clearPadFocus(){document.querySelectorAll('.padfocus').forEach(x=>x.classList.remove('padfocus'))}

export function pollGamepad(){
 const list=navigator.getGamepads?[...navigator.getGamepads()]:[],gp=list.find(g=>g&&g.connected!==false&&g.buttons);
 if(!gp){if(PADSTATE.connected){PADSTATE.connected=false;clearSource('pad');if(LAST.dev=='pad')LAST.dev='key'}prev=[];return}
 PADSTATE.connected=true;PADSTATE.id=gp.id||'gamepad';
 const cur=gp.buttons.map(b=>!!(b&&(b.pressed||b.value>.5))),fresh=i=>cur[i]&&!prev[i];
 const ax=gp.axes[0]||0,ay=gp.axes[1]||0,dz=PAD_STICK.deadzone,stick={left:ax<-dz,right:ax>dz,up:ay<-dz,down:ay>dz};
 if(cur.some(Boolean)||Object.values(stick).some(Boolean))LAST.dev='pad';
 const dirFresh=d=>(fresh(BIND.pad[d])||(stick[d]&&!prevDir[d]));
 try{
  if(PADCAP.fn){const i=cur.findIndex((v,k)=>v&&!prev[k]);clearSource('pad');if(i>=0){const f=PADCAP.fn;PADCAP.fn=null;f(i);suppress=new Set(cur.map((v,k)=>v?k:-1).filter(k=>k>=0))}return}
  const p=openPanel();
  if(p){clearSource('pad');suppress=new Set(cur.map((v,k)=>v?k:-1).filter(k=>k>=0));
   for(const d of ['up','down','left','right'])if(dirFresh(d))moveFocus(p,d);
   if(fresh(PAD_MENU.confirm)){const f=focusables(p),b=f.find(x=>x.classList.contains('padfocus'));if(b)b.click();else if(f[0])setFocus(f[0])}
   else if(fresh(PAD_MENU.back)){if(p.id=='ask'||p.id=='inf')p.style.display='none';else if(G!='title')closeUI()}
   else if(fresh(BIND.pad.menu)){setAction('pad','menu',1);setAction('pad','menu',0)} // let update() close the menu
   return}
  // playing: a button held while a menu closed is ignored until released (no accidental jump)
  for(const k of [...suppress])if(!cur[k])suppress.delete(k);
  const btn=i=>cur[i]&&!suppress.has(i);
  for(const a of ACTIONS)setAction('pad',a,btn(BIND.pad[a])||!!stick[a]);
 }finally{prev=cur;prevDir=stick}
}
