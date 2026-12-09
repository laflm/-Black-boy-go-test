// src/core/apply-identity.js — pushes IDENTITY (colors, fonts, title) and UI_THEME (menu look) from config into the page CSS variables.
// Called again after a content pack changes them (src/content/content-pack.js).
import { IDENTITY } from '../config/identity.js';
import { UI_THEME } from '../config/ui-theme.js';
import { langFonts } from '../i18n/i18n.js';

export function applyIdentity(){
 const s=document.documentElement.style,k=IDENTITY.colors;
 s.setProperty('--bg',k.bg);s.setProperty('--fg',k.fg);s.setProperty('--pn',k.panel);s.setProperty('--ac',k.accent);
 const f=langFonts();s.setProperty('--font-title',f.title);s.setProperty('--font-body',f.body);
 const u=UI_THEME;[['--btn',u.button],['--btn-fg',u.buttonText],['--btn-x',u.buttonDanger],['--line',u.outline],['--btn-radius',u.buttonRadius+'px'],['--panel-radius',u.panelRadius+'px'],['--panel-border',u.panelBorder+'px'],['--title-line',u.titleLine],['--focus',u.focus]].forEach(([k,v])=>s.setProperty(k,v));
 (u.rarity||[]).forEach((v,i)=>s.setProperty('--r'+(i+1),v));
 document.title=IDENTITY.title;
}
