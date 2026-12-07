// src/config/identity.js — CONFIG — game identity: title, title colors, UI colors, fonts. Change the look of the brand here.
// Brand identity of THIS game (a test identity: change freely).
export const IDENTITY={
 title:'Black Boy Go!',                 // browser tab, update prompt
 titleLines:['BLACK BOY','GO!'],        // big title on the title screen (line 1, line 2)
 titleColors:['#fff','#fd3'],           // color of each title line
 colors:{bg:'#1d1b2e',fg:'#fff',panel:'#2c2846',accent:'#e33', // page / menu colors (CSS variables)
  titleSkyTop:'#2d2a55',titleSkyBottom:'#7a5a8a',titleGround:'#b89c78'}, // title screen backdrop
 fonts:{title:"Anton,Impact,'Arial Black',sans-serif",  // titles, buttons, big canvas text (size >= 20)
  body:"'Comic Neue','Comic Sans MS',cursive"}};        // body text, small canvas text
