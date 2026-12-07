// src/core/canvas.js — the game canvas and its 2D context (c). c is swapped temporarily to draw into other canvases.
import { $ } from './utils.js';

export const cv=$('#g');export let c=cv.getContext('2d');

// Setters: other modules cannot reassign an imported binding, so they call these.
export function setC(v){return c=v}
