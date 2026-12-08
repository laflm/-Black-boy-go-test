// src/core/state.js — mutable game state: G (screen), S (scene), P (player), camera, shake, messages, keys. Use the set*() setters to reassign.
export let G='title',S=null,P=null,cam=0,shake=0,qt=0,qs='',fadeT=0,LVUP=0,cur=null,I=null,last=0;export const K={},KP={};

// Setters: other modules cannot reassign an imported binding, so they call these.
export function setShake(v){return shake=v}
export function setLVUP(v){return LVUP=v}
export function setP(v){return P=v}
export function setCur(v){return cur=v}
export function setQs(v){return qs=v}
export function setQt(v){return qt=v}
export function setS(v){return S=v}
export function setCam(v){return cam=v}
export function setG(v){return G=v}
export function setFadeT(v){return fadeT=v}
export function setI(v){return I=v}
export function setLast(v){return last=v}
