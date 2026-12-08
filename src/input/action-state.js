// src/input/action-state.js — action state fed by touch and gamepad (the keyboard keeps raw keys in K/KP of core/state.js).
// held[source][action] = 1 while held; pressed[action] = 1 only on the frame it went down (cleared by endFrame()).
export const held={touch:{},pad:{}};
export const pressed={};

export function setAction(src,a,on){const h=held[src];if(on&&!h[a])pressed[a]=1;h[a]=on?1:0}
export const actionHeld=a=>!!(held.touch[a]||held.pad[a]);
export function clearSource(src){for(const k in held[src])held[src][k]=0}
export function endFrame(){for(const k in pressed)delete pressed[k]}
