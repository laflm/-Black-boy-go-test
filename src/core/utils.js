// src/core/utils.js — tiny shared helpers: $ (querySelector), R (random, reseeded per stage), rnd, pick, cl (clamp).
export let $=s=>document.querySelector(s),R=Math.random,rnd=(a,b)=>a+R()*(b-a)|0,pick=a=>a[rnd(0,a.length)],cl=(v,a,b)=>Math.max(a,Math.min(b,v));

// Setters: other modules cannot reassign an imported binding, so they call these.
export function setR(v){return R=v}
