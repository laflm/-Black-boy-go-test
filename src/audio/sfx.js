// src/audio/sfx.js — SFX — every sound effect, built from synth tones.
import { noise, tone } from './synth.js';

export const SFX={hit(){tone(150,.16,'sine',.6,45);noise(.05,.15,3000)},hurt(){tone(110,.28,'sawtooth',.3,45)},block(){tone(500,.1,'square',.12,300);noise(.06,.2,4000)},swing(){noise(.12,.18,1800)},magic(){tone(260,.3,'sawtooth',.14,900)},
 boom(){tone(80,.7,'sine',.8,28);noise(.25,.25,300)},pop(){tone(200,.12,'sine',.4,60)},bolt(){noise(.35,.3,1200);tone(60,.4,'sine',.6,30)},heal(){[0,.08,.16].forEach((d,i)=>tone(500+i*150,.2,'triangle',.15,0,d))},
 coin(){tone(1300,.07,'square',.08);tone(1900,.1,'square',.08,0,.06)},pick(){noise(.03,.2,8000);noise(.03,.2,8000,.05);noise(.03,.2,8000,.1)},lvl(){[0,.1,.2,.3].forEach((d,i)=>tone([330,415,494,659][i],.2,'square',.12,0,d))},warn(){tone(220,.2,'sawtooth',.2,180);tone(220,.2,'sawtooth',.2,180,.25)},
 cast(id){SFX[{melee:'swing',dash:'swing',whirl:'swing',drain:'swing',block:'block',magic:'magic',fire:'magic',nova:'magic',heal:'heal',rage:'lvl',adren:'lvl',quake:'boom',voidpull:'boom',freeze:'bolt',storm:'bolt',meteor:'boom',shockwave:'boom',bubble:'block',snipe:'magic',chain:'magic',lifesong:'heal',timewarp:'bolt',bass:'boom',blizzard:'bolt',overload:'boom',laser:'magic'}[id]||'swing']()}}; // add a sound = add a key, call SFX.name()
