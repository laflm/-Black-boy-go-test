// src/config/controls.js — CONFIG — default controls for the 3 input modes: touch (priority), keyboard (AZERTY), gamepad.
// Players can remap keyboard keys, gamepad buttons and the touch layout in the CONTROLS menu.
// Their choices are stored separately from the game save, under localStorage key CONTROLS_SAVE_KEY.

// Every action the game understands. The game code only asks "is action X held / pressed?" (src/input/keyboard.js),
// never "is key Y down?", so any input device can drive any action.
export const ACTIONS=['left','right','up','down','jump','a1','a2','a3','sp','use','next','act','menu','mute'];

// Names shown in the CONTROLS menu.
export const ACTION_NAMES={left:'Move left',right:'Move right',up:'Move up (back lane)',down:'Move down (front lane)',
 jump:'Jump',a1:'Ability 1',a2:'Ability 2',a3:'Ability 3',sp:'Set skill (boss set)',use:'Use item',next:'Switch item',
 act:'Interact / revive',menu:'Menu',mute:'Music on/off'};

// ---- KEYBOARD (AZERTY): ZQSD move on both axes, SPACE jumps. Values are KeyboardEvent.key in lower case.
export const KEYS={left:'q',right:'d',up:'z',down:'s',jump:' ',a1:'j',a2:'k',a3:'l',use:'i',next:'o',act:'e',menu:'m',mute:'n',sp:'h'};
// Second key that always works (not remappable). Escape always closes menus.
export const KEYS_ALT={left:'arrowleft',right:'arrowright',up:'arrowup',down:'arrowdown'};
// Keys a player cannot bind (reserved).
export const KEYS_RESERVED=['escape','tab','arrowleft','arrowright','arrowup','arrowdown','f5','f11','f12','meta','os'];

// ---- GAMEPAD (standard mapping: Xbox / PlayStation / Switch Pro). Value = button index.
// 0 A/Cross  1 B/Circle  2 X/Square  3 Y/Triangle  4 LB  5 RB  6 LT  7 RT  8 Back/Select  9 Start  12-15 D-pad up/down/left/right
export const PAD={jump:0,a3:1,a1:2,a2:3,use:4,sp:5,next:6,act:7,mute:8,menu:9,up:12,down:13,left:14,right:15};
export const PAD_NAMES=['A','B','X','Y','LB','RB','LT','RT','Back','Start','L3','R3','D-pad ↑','D-pad ↓','D-pad ←','D-pad →','Home'];
// Left stick also moves. deadzone = how far it must be pushed (0..1).
export const PAD_STICK={deadzone:.45};
// In menus: D-pad / stick move the highlight, confirm clicks it, back closes the window.
export const PAD_MENU={confirm:0,back:1};

// ---- TOUCH (phones / tablets)
// buttons: [label, action, right px, bottom px, size px, ability slot (0-2) or nothing]. Order matches the HUD: J K L then H.
// scale and leftHanded are defaults; players change them in CONTROLS (leftHanded = joystick on the right, buttons on the left).
export const TOUCH={padHeight:260,joySize:140,joyThreshold:.3,scale:1,scaleMin:.7,scaleMax:1.4,leftHanded:false,buttons:[
 ['J','a1',22,26,76,0],['K','a2',108,20,60,1],['L','a3',22,114,60,2],['JMP','jump',104,96,58],['H','sp',22,190,54],
 ['E','act',190,26,50],['USE','use',190,82,46],['⇄','next',190,132,46],['☰','menu',104,170,44]]};

export const CONTROLS_SAVE_KEY='bbg_controls';
