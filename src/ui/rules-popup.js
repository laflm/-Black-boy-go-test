// src/ui/rules-popup.js — showRules(): popup explaining a bonus stage.
import { ui } from './dialogs.js';
import { tr } from '../i18n/i18n.js';

export function showRules(T){ui(`<div class="p" style="margin-top:70px;text-align:center"><h3>${T.bonus?tr('rules.bonus'):tr('rules.stage')}: ${T.name}</h3><p>${T.rules}</p><button onclick="closeUI()">${tr('rules.go')}</button></div>`)}
