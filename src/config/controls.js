// src/config/controls.js — CONFIG — keyboard keys (AZERTY) and the touch layout (joystick + buttons).
// Phone controls. buttons: [label, key it presses, right px, bottom px, size px, ability slot (0-2) or nothing].
export const TOUCH={padHeight:'260px',joyThreshold:.3,buttons:[
 ['J','j',22,26,76,0],['K','k',108,20,60,1],['L','l',22,114,60,2],['JMP',' ',104,96,58],['H','h',22,190,54],
 ['E','e',190,26,50],['USE','i',190,82,46],['⇄','o',190,132,46],['☰','m',104,170,44]]};
export const KEYS={left:'q',right:'d',up:'z',down:'s',jump:' ',a1:'j',a2:'k',a3:'l',use:'i',next:'o',act:'e',menu:'m',mute:'n',sp:'h'}; // AZERTY: ZQSD move on both axes, SPACE jumps
