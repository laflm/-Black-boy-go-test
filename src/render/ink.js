// src/render/ink.js — hand-drawn rendering primitives: ink() outlines with wobble ("boil"), box, circle, limbs, text.
import { langFonts } from '../i18n/i18n.js';
import { c } from '../core/canvas.js';
import { tr } from '../i18n/i18n.js';

export function box(x,y,w,h,col,r=6){ink(rr(x,y,w,h,r),col,1)} // hand-inked
export const crc=(x,y,r,col)=>ink(Array.from({length:14},(_,i)=>[x+Math.cos(i*.4488)*r,y+Math.sin(i*.4488)*r]),col,0);
export const lim=(x1,y1,x2,y2,col)=>{c.lineCap='round';const mx=(x1+x2)/2+jr(x1+y2,2),my=(y1+y2)/2+jr(y1+x2,2);[['#000',12],[col,5]].forEach(([k,w])=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(mx,my,x2,y2);c.stroke()})};
export const cross=(x,y,r,col,d)=>{c.lineCap='round';[['#000',10],[col,5]].forEach(([k,w])=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();if(d){c.moveTo(x-r,y-r);c.lineTo(x+r,y+r);c.moveTo(x+r,y-r);c.lineTo(x-r,y+r)}else{c.moveTo(x-r,y);c.lineTo(x+r,y);c.moveTo(x,y-r);c.lineTo(x,y+r)}c.stroke()})};
export let BOIL=0;export const jr=(i,a)=>(Math.sin(i*12.9898+BOIL*4.1)*43758.5453%1)*a; // 'boil': outlines wobble ~8fps like hand-drawn animation
export function rr(x,y,w,h,r){r=Math.min(r,w/2,h/2);const o=[];[[x+w-r,y+r,-1.5708],[x+w-r,y+h-r,0],[x+r,y+h-r,1.5708],[x+r,y+r,3.1416]].forEach(([cx,cy,a0])=>{for(let k=0;k<=4;k++){const a=a0+k*.3927;o.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}});return o}
export function wob(pts){const o=[];for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];o.push([p[0]+jr(i+p[0]*.7,1.4),p[1]+jr(i+p[1]*.7+9,1.4)]);if(Math.hypot(q[0]-p[0],q[1]-p[1])>14)o.push([(p[0]+q[0])/2+jr(i*5+p[1],1.8),(p[1]+q[1])/2+jr(i*5+p[0]+4,1.8)])}return o}
export function ink(pts,fill,hatch){const w=wob(pts),tr=()=>{c.beginPath();w.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath()};tr();c.fillStyle=fill;c.fill();
 if(hatch){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;w.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});const bw=x1-x0,bh=y1-y0;
  tr();c.save();c.clip();c.fillStyle='#0002';c.fillRect(x0,y0+bh*.64,bw,bh);c.fillStyle='#fff5';c.beginPath();c.ellipse(x0+bw*.28,y0+bh*.2,bw*.14,bh*.07,-.5,0,7);c.fill();
  if(bw*bh>500){c.strokeStyle='#0003';c.lineWidth=1.3;c.beginPath();for(let k=0;k<Math.min(9,bw/5);k++){const hx=x0+bw*.1+k*5;c.moveTo(hx,y1);c.lineTo(hx+bh*.22,y0+bh*.66)}c.stroke()}c.restore()}
 tr();c.lineJoin='round';c.strokeStyle='#000';c.lineWidth=5.5;c.stroke();c.save();c.translate(.9,.7);c.globalAlpha=.5;c.lineWidth=1.6;c.stroke();c.restore()} // marker outline + pencil echo + hatching
export function poly(col,pts){ink(pts,col,1)}
export function txt(s,x,y,sz=16,col='#fff',al='left'){const F=langFonts();c.font=sz>=20?`${sz}px ${F.title}`:`bold ${sz}px ${F.body}`;c.textAlign=al;c.lineWidth=4;c.strokeStyle='#000';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)}
export function eyes(a,b,col){c.strokeStyle=col;c.lineWidth=4;[[a,-62,1],[b,-62,0]].forEach(([x,y,t])=>{c.beginPath();if(t){c.moveTo(x-5,y-5);c.lineTo(x+5,y+5);c.moveTo(x+5,y-5);c.lineTo(x-5,y+5)}else c.arc(x,y,5,0,7);c.stroke()})}

// Setters: other modules cannot reassign an imported binding, so they call these.
export function setBOIL(v){return BOIL=v}
