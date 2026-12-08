// src/core/apply-identity.js — pushes IDENTITY (colors, fonts, title) from config into the page CSS variables.
import { IDENTITY } from '../config/identity.js';
import { langFonts } from '../i18n/i18n.js';

export function applyIdentity(){
 const s=document.documentElement.style,k=IDENTITY.colors;
 s.setProperty('--bg',k.bg);s.setProperty('--fg',k.fg);s.setProperty('--pn',k.panel);s.setProperty('--ac',k.accent);
 const f=langFonts();s.setProperty('--font-title',f.title);s.setProperty('--font-body',f.body);
 document.title=IDENTITY.title;
}
