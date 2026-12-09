// src/render/themes.js — theme of a level (src/data/themes.js), missing fields filled from the default theme.
import { THEMES, DEFAULT_THEME } from '../data/themes.js';

export function themeOf(L){const d=THEMES[DEFAULT_THEME],t=(L&&THEMES[L.theme])||d;
 return {sky:{...d.sky,...t.sky},stars:{...d.stars,...t.stars},moon:t.moon||null,buildings:{...d.buildings,...t.buildings},ground:{...d.ground,...t.ground}}}
