// src/i18n/i18n.js — translation system. t('key',{name:value}) returns the text in the current language
// ({name} placeholders are filled), falling back to English, then to the key itself.
// tl('key') returns a list (jokes, boss lines). setLang('fr') switches language, fonts and refreshes the screen.
import { LANGUAGES, DEFAULT_LANG, LANG_SAVE_KEY } from '../config/languages.js';
import { IDENTITY } from '../config/identity.js';
import { LANG_EN } from './lang/en.js';
import { LANG_FR } from './lang/fr.js';

export const DICT={en:LANG_EN,fr:LANG_FR}; // add new languages here (see config/languages.js)
const en=LANG_EN;
export const MISSING=new Set(); // keys asked for but absent from English (shown in the console once)
let LANG=DEFAULT_LANG;
const listeners=[];

const get=(d,key)=>{let o=d;for(const p of key.split('.')){if(o==null)return undefined;o=o[p]}return o};
export function has(key,lang=LANG){return get(DICT[lang]||{},key)!==undefined}
export function raw(key,fallback){let v=get(DICT[LANG]||{},key);if(v===undefined)v=get(en,key);if(v===undefined){if(fallback!==undefined)return fallback;if(!MISSING.has(key)){MISSING.add(key);try{console.warn('[i18n] missing key',key)}catch(e){}}return key}return v}
export function t(key,params,fallback){let v=raw(key,fallback);if(typeof v!=='string')v=String(v);return params?v.replace(/\{(\w+)\}/g,(m,k)=>params[k]!==undefined?params[k]:m):v}
export function tl(key){const v=raw(key,[]);if(Array.isArray(v))return v;if(v&&typeof v=='object')return Object.keys(v).sort((a,b)=>a-b).map(k=>v[k]); // {"0":..,"1":..} works too
return [String(v)]}
export const lang=()=>LANG;

// fonts of the current language (CJK languages use their own fonts, see config/languages.js)
export function langFonts(){const f=LANGUAGES[LANG]&&LANGUAGES[LANG].fonts;return f?{title:f.title,body:f.body}:IDENTITY.fonts}
const loadedFonts=new Set();
function loadFonts(code){const f=LANGUAGES[code]&&LANGUAGES[code].fonts;if(!f||!f.url||loadedFonts.has(code)||typeof document==='undefined'||!document.head)return;loadedFonts.add(code);
 try{const l=document.createElement('link');l.rel='stylesheet';l.href=f.url;document.head.appendChild(l)}catch(e){}}

export function onLangChange(fn){listeners.push(fn)}
export function setLang(code,silent){if(!DICT[code]||!LANGUAGES[code])code=DEFAULT_LANG;LANG=code;
 try{localStorage.setItem(LANG_SAVE_KEY,code)}catch(e){}
 try{document.documentElement.lang=code;const s=document.documentElement.style,f=langFonts();s.setProperty('--font-title',f.title);s.setProperty('--font-body',f.body)}catch(e){}
 loadFonts(code);if(!silent)listeners.forEach(fn=>{try{fn(code)}catch(e){}})}

// first choice: saved language, else the browser language, else DEFAULT_LANG
export function initLang(){let c=null;try{c=localStorage.getItem(LANG_SAVE_KEY)}catch(e){}
 if(!c||!DICT[c]){const nav=(typeof navigator!=='undefined'&&(navigator.languages||[navigator.language]))||[];c=(nav.map(x=>String(x||'').slice(0,2).toLowerCase()).find(x=>DICT[x]&&LANGUAGES[x]))||DEFAULT_LANG}
 setLang(c,true)}

// Makes obj[prop] read its text from the translation files (key), so data tables hold no text.
// If the key is missing everywhere, the value written in the data table (if any) is used.
export function bindText(obj,prop,key){const fb=obj[prop];Object.defineProperty(obj,prop,{get:()=>Array.isArray(fb)||key.endsWith('.lines')?tl(key):t(key,null,fb===undefined?undefined:fb),set(v){Object.defineProperty(obj,prop,{value:v,writable:true,configurable:true,enumerable:true})},configurable:true,enumerable:true})}

initLang();
export const tr=t; // short alias used by the game modules
