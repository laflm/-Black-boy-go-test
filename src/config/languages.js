// src/config/languages.js — CONFIG — languages offered, default choice, and per-language fonts.
// Add a language (example: Spanish, Korean, Japanese planned later):
//  1. copy src/i18n/lang/en.js to src/i18n/lang/<code>.js, rename the export LANG_EN -> LANG_<CODE>, translate the values;
//  2. import it in src/i18n/i18n.js and add it to DICT;
//  3. add an entry below. Languages with their own script also give `fonts` (loaded only when chosen), e.g.
//     ko:{name:'한국어',fonts:{title:"'Black Han Sans','Noto Sans KR',sans-serif",body:"'Jua','Noto Sans KR',sans-serif",
//         url:'https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Jua&display=swap'}},
//     ja:{name:'日本語',fonts:{title:"'Dela Gothic One','Noto Sans JP',sans-serif",body:"'Kosugi Maru','Noto Sans JP',sans-serif",
//         url:'https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=Kosugi+Maru&display=swap'}},
// Missing keys in a language fall back to English.
export const LANGUAGES={
 en:{name:'English'},
 fr:{name:'Français'},
};
export const DEFAULT_LANG='en';        // used when the browser language is not offered
export const LANG_SAVE_KEY='bbg_lang'; // localStorage key of the player's choice (separate from the save)
