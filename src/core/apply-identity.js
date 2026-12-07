// src/core/apply-identity.js — pushes IDENTITY (colors, fonts, title) from config into the page CSS variables.
import { IDENTITY } from '../config/identity.js';

export function applyIdentity(){
 const s=document.documentElement.style,k=IDENTITY.colors;
 s.setProperty('--bg',k.bg);s.setProperty('--fg',k.fg);s.setProperty('--pn',k.panel);s.setProperty('--ac',k.accent);
 s.setProperty('--font-title',IDENTITY.fonts.title);s.setProperty('--font-body',IDENTITY.fonts.body);
 document.title=IDENTITY.title;
}
