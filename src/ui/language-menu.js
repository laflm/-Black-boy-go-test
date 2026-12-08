// src/ui/language-menu.js — language picker popup (🌐 button on the title screen and in the menu bar).
// Lists every language of config/languages.js; the choice is saved and the open screen is redrawn at once.
import { $ } from '../core/utils.js';
import { LANGUAGES } from '../config/languages.js';
import { G, cur } from '../core/state.js';
import { tr, lang, setLang, onLangChange } from '../i18n/i18n.js';
import { titleMenu } from './title-menu.js';
import { layoutTouch } from '../input/touch.js';

export function openLanguages(){const a=$('#ask');
 a.innerHTML=`<div class="p" style="text-align:center"><h3>🌐 ${tr('lang.title')}</h3>`+Object.entries(LANGUAGES).map(([code,L])=>
  `<button ${code==lang()?'disabled':''} lang="${code}" onclick="A.setLang('${code}')">${L.name}</button>`).join('')+
  `<br><button class="x" onclick="$('#ask').style.display='none'">${tr('dialog.cancel')}</button></div>`;
 a.style.display='flex'}

export function chooseLanguage(code){$('#ask').style.display='none';setLang(code)}

// redraw whatever is open in the new language
onLangChange(()=>{try{layoutTouch()}catch(e){}try{if(G=='title')titleMenu();else if($('#ui').style.display=='block'&&cur)cur()}catch(e){}});
