// src/multiplayer/peer-room.js — BBGPeerRoom: PeerJS host-relay room (presence, events).
export class BBGPeerRoom{
 constructor(peer,code,isHost){this.peer=peer;this.code=code;this.host=isHost;this.events={};this.peersList=[];this.peerConns=new Map();this.peerData=new Map();this.peersChanged=null;this.local={peer:peer.id,isMe:true,sameTab:isHost,presence:{t0:Date.now()}};this.peersList=[this.local];
  peer.on('connection',conn=>{if(!this.host){conn.close();return}this._attach(conn)});
  peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
 }
 _attach(conn){conn.on('open',()=>{this.peerConns.set(conn.peer,conn);if(!this.peerData.has(conn.peer))this.peerData.set(conn.peer,{peer:conn.peer,isMe:false,sameTab:false,presence:{}});conn.on('data',msg=>this._receive(conn.peer,msg));conn.on('close',()=>{this.peerConns.delete(conn.peer);this.peerData.delete(conn.peer);this._syncPeers()});conn.on('error',()=>{});this._syncPeers();try{conn.send({__bbg:'hello',code:this.code,host:this.peer.id,peers:this._snapshot()})}catch(e){}});}
 _snapshot(){return this.peersList.filter(p=>!p.isMe).map(p=>({peer:p.peer,presence:p.presence||{}}))}
 _syncPeers(){this.peersList=[this.local,...Array.from(this.peerData.values())];if(this.peersChanged)this.peersChanged();if(this.host)this._broadcast({__bbg:'state',peers:this._snapshot(),hostPresence:this.local.presence});}
 _broadcast(msg,except){for(const [id,conn] of this.peerConns){if(id===except)continue;try{if(conn.open)conn.send(msg)}catch(e){}}}
 _receive(from,msg){if(!msg)return;if(msg.__bbg==='hello'){return}
  if(msg.__bbg==='presence'){
   const p=this.peerData.get(from);if(p)p.presence=msg.data||{};
   // Presence changes (position/HP/nickname) are frequent: update data without
   // rebuilding the portal, which would make its buttons flicker and lose clicks.
   if(this.host)this._broadcast({__bbg:'state',peers:this._snapshot(),hostPresence:this.local.presence});
   return
  }
  if(msg.__bbg==='state'&&!this.host){
   const old=new Map(this.peersList.map(p=>[p.peer,p]));
   const before=this.peersList.map(p=>p.peer).join('|');
   const host=old.get(msg.host)||{peer:msg.host||'host',isMe:false,sameTab:false,presence:{}};
   host.presence=msg.hostPresence||host.presence;
   const list=[this.local,host];
   (msg.peers||[]).forEach(q=>{if(q.peer!==this.peer.id&&q.peer!==host.peer)list.push({...old.get(q.peer),...q,isMe:false,sameTab:false})});
   this.peersList=list;
   const after=list.map(p=>p.peer).join('|');
   if(before!==after&&this.peersChanged)this.peersChanged();
   return
  }
  if(msg.__bbg==='event'){const m={isMe:false,data:msg.data};(this.events[msg.name]||[]).forEach(fn=>fn(m));if(this.host)this._broadcast(msg,from);return}
 }
 on(name,fn){(this.events[name]||(this.events[name]=[])).push(fn)}
 onPeers(fn){this.peersChanged=fn}
 peers(){return this.peersList.slice()}
 emit(name,data){const msg={__bbg:'event',name,data};if(this.host){this._broadcast(msg);return Promise.resolve()}const host=this.peersList.find(p=>!p.isMe&&p.peer===('bbg-'+this.code));const conn=this.peerConns.get(host?.peer);if(conn&&conn.open){try{conn.send(msg);return Promise.resolve()}catch(e){}}// Guest connection may be keyed by the host ID but not yet synced.
  for(const c of this.peerConns.values())if(c.open){try{c.send(msg);return Promise.resolve()}catch(e){}}return Promise.reject(new Error('Party connection unavailable'))}
 presence(data){this.local.presence=data;if(this.host)this._syncPeers();else{for(const conn of this.peerConns.values())if(conn.open)try{conn.send({__bbg:'presence',data})}catch(e){}}return Promise.resolve()}
 async leave(){try{for(const c of this.peerConns.values())c.close()}catch(e){}try{this.peer.destroy()}catch(e){}this.peerConns.clear();this.peerData.clear();this.peersList=[]}
}
