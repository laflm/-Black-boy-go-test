// src/ui/party-menu.js — party (online) menu.
import { $ } from '../core/utils.js';
import { MP, mpHost, mpName, mpPeers } from '../multiplayer/multiplayer.js';
import { P, cur, setCur } from '../core/state.js';
import { closeUI, ui } from './dialogs.js';
import { A } from './actions.js';

export let partyPeerSignature='';export function refreshPartyIfChanged(){const sig=mpPeers().map(p=>p.id||p.peerId||p.name||'').sort().join('|');if(sig!==partyPeerSignature){partyPeerSignature=sig;openParty()}}
export function openParty(){MP.menu=1;setCur(openParty);partyPeerSignature=mpPeers().map(p=>p.id||p.peerId||p.name||'').sort().join('|');const ps=mpPeers();
 const html=`<div class="p nav"><h3>PARTY PORTAL</h3><button class="x" id="party-close" type="button">Close</button></div>`+(MP.on?`<div class="p"><h3>Party code: <span style="color:#fd3">${MP.code}</span></h3><small>Share this code. Friends press "Join party" and type it. ${mpHost()?'You are the leader: you pick missions and start stages.':'The leader picks missions.'}</small><div class="row"><span><b>${mpName()}</b> (you) Lv${P.lvl}</span><span>${mpHost()?'👑 leader':''}</span></div>`+ps.map(p=>{const q=p.presence||{};return `<div class="row"><span>${String(q.n||'Player').slice(0,12)} Lv${q.l||'?'} · HP ${q.h||'?'}/${q.m||'?'}</span><span>${q.t0!=null&&q.t0<MP.t0?'👑':''}</span></div>`}).join('')+`<button class="x" id="party-leave" type="button">${MP.busy?'Leaving…':'Leave party'}</button></div>`:`<div class="p"><h3>Play online</h3>${MP.na?'<p>Online play needs an internet connection. Create a party and share its code.</p>':''}<div>Nickname: <input id="pn" maxlength="12" value="${mpName()}"></div><div style="margin-top:8px"><button id="party-create" type="button" ${MP.busy?'disabled':''}>${MP.busy?'Connecting…':'Create party'}</button></div><div style="margin-top:8px">Code: <input id="pc" maxlength="8" placeholder="e.g. k7m2"> <button id="party-join" type="button" ${MP.busy?'disabled':''}>Join party</button></div></div>`);
 ui(html);
 $('#party-close')?.addEventListener('click',closeUI);
 $('#party-create')?.addEventListener('click',()=>A.pcreate());
 $('#party-join')?.addEventListener('click',()=>A.pjoin());
 $('#party-leave')?.addEventListener('click',()=>A.pleave());
}
