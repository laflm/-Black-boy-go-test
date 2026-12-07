// src/audio/synth.js — Web Audio synthesis primitives (tone, noise) and mute flags.
import { MV } from '../config/audio.js';

export let AC=null,muteS=false,muteM=false,inMus=false,mus=null;
export function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state=='suspended')AC.resume();return AC}
export function tone(f,d,ty='sine',v=.3,f2,dl=0){const a=ac();if(!a||(inMus?muteM:muteS))return;const t=a.currentTime+Math.max(0,dl),o=a.createOscillator(),g=a.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v*MV,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d)}
export function noise(d,v=.2,hp=5000,dl=0){const a=ac();if(!a||(inMus?muteM:muteS))return;const t=a.currentTime+Math.max(0,dl),n=a.sampleRate*d|0,b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;const q=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();f.type='highpass';f.frequency.value=hp;g.gain.setValueAtTime(v*MV,t);g.gain.exponentialRampToValueAtTime(.001,t+d);q.buffer=b;q.connect(f);f.connect(g);g.connect(a.destination);q.start(t)}

// Setters: other modules cannot reassign an imported binding, so they call these.
export function setInMus(v){return inMus=v}
export function setMus(v){return mus=v}
export function setMuteM(v){return muteM=v}
export function setMuteS(v){return muteS=v}
