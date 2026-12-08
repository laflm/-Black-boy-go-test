// src/ui/party-menu.js — party (online) menu.
import { $ } from '../core/utils.js';
import { MP, mpHost, mpName, mpPeers } from '../multiplayer/multiplayer.js';
import { P, cur, setCur } from '../core/state.js';
import { closeUI, ui } from './dialogs.js';
import { A } from './actions.js';
import { tr } from '../i18n/i18n.js';

export let partyPeerSignature='';export function refreshPartyIfChanged(){const sig=mpPeers().map(p=>p.id||p.peerId||p.name||'').sort().join('|');if(sig!==partyPeerSignature){partyPeerSignature=sig;openParty()}}
export function openParty(){MP.menu=1;setCur(openParty);partyPeerSignature=mpPeers().map(p=>p.id||p.peerId||p.name||'').sort().join('|');const ps=mpPeers();
 const html=`<div class="p nav"><h3>${tr('party.title')}</h3><button class="x" id="party-close" type="button">${tr('menu.close')}</button></div>`+(MP.on?`<div class="p"><h3>${tr('party.code')} <span style="color:#fd3">${MP.code}</span></h3><small>${tr('party.share')} ${mpHost()?tr('party.youLead'):tr('party.leaderPicks')}</small><div class="row"><span><b>${mpName()}</b> (${tr('party.you')}) ${tr('hud.lv')}${P.lvl}</span><span>${mpHost()?tr('party.leaderTag'):''}</span></div>`+ps.map(p=>{const q=p.presence||{};return `<div class="row"><span>${String(q.n||tr('mp.player')).slice(0,12)} ${tr('hud.lv')}${q.l||'?'} · ${tr('stats.hp')} ${q.h||'?'}/${q.m||'?'}</span><span>${q.t0!=null&&q.t0<MP.t0?'👑':''}</span></div>`}).join('')+`<button class="x" id="party-leave" type="button">${MP.busy?tr('party.leaving'):tr('party.leave')}</button></div>`:`<div class="p"><h3>${tr('party.playOnline')}</h3>${MP.na?'<p>'+tr('party.needNet')+'</p>':''}<div>${tr('party.nickname')} <input id="pn" maxlength="12" value="${mpName()}"></div><div style="margin-top:8px"><button id="party-create" type="button" ${MP.busy?'disabled':''}>${MP.busy?tr('party.connecting'):tr('party.create')}</button></div><div style="margin-top:8px">${tr('party.codeLabel')} <input id="pc" maxlength="8" placeholder="${tr('party.codeHint')}"> <button id="party-join" type="button" ${MP.busy?'disabled':''}>${tr('party.join')}</button></div></div>`);
 ui(html);
 $('#party-close')?.addEventListener('click',closeUI);
 $('#party-create')?.addEventListener('click',()=>A.pcreate());
 $('#party-join')?.addEventListener('click',()=>A.pjoin());
 $('#party-leave')?.addEventListener('click',()=>A.pleave());
}
