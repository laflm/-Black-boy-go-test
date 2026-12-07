// src/ui/messages.js — say() (bottom message) and fx() (floating text).
import { S, qs, qt, setQs, setQt } from '../core/state.js';

export function say(s){setQs(s);setQt(4)}export function fx(x,y,s,col){S.fx.push({x,y,s,col,t:1})}
