// src/ui/inline-handlers.js — menus are built as HTML strings with onclick="..." attributes.
// Those attributes run in the global scope, so every function they call is published on window here.
// If you add onclick="myFn()" in a menu, export myFn from its module and add it below.
import { A } from './actions.js';
import { closeUI, ask, QA } from './dialogs.js';
import { $ } from '../core/utils.js';
import { openShop, SH } from './shop-menu.js';
import { openArcade } from './arcade-menu.js';
import { menu } from './menu.js';
import { cont, newGame } from './title-menu.js';
import { CA } from './controls-menu.js';

Object.assign(window,{A,closeUI,ask,QA,$,openShop,openArcade,menu,cont,newGame,CA});
Object.defineProperty(window,'SH',{get:()=>SH,configurable:true}); // current shop (reassigned at runtime)
