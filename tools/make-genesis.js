// Generates genesis/adapter.json: the list of every editable picture of the game for GENESIS Engine.
// Usage (from the project root): node tools/make-genesis.js          (writes genesis/adapter.json)
//                                node tools/make-genesis.js --check  (exit 1 if the file is out of date)
// Sources: src/config/asset-contract.js (sheet sizes, anchors, animations, layers), sprites/pack.json (files),
// PNG headers (sizes of single sprites), src/config/languages.js (text languages).
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'..');
const readModule=(rel,names)=>{const src=fs.readFileSync(path.join(ROOT,rel),'utf8').replace(/^import .*$/gm,'').replace(/\bexport\s+/g,'');const sb={};vm.createContext(sb);vm.runInContext(src+';'+names.map(n=>`this.${n}=${n};`).join(''),sb);return sb};
const pngSize=f=>{try{const b=fs.readFileSync(f);return b.toString('ascii',12,16)==='IHDR'?[b.readUInt32BE(16),b.readUInt32BE(20)]:null}catch(e){return null}};
function build(){
 const C=readModule('src/config/asset-contract.js',['SLOTS','LAYER','ANIMS','SHEETDIM']);
 const L=readModule('src/config/languages.js',['LANGUAGES','DEFAULT_LANG']);
 const pack=JSON.parse(fs.readFileSync(path.join(ROOT,'sprites/pack.json'),'utf8'));
 const rows=Object.entries(C.ANIMS).sort((a,b)=>a[1].row-b[1].row);
 const animations=Object.fromEntries(rows.map(([n,a])=>[n,{row:a.row,frames:Array.from({length:a.n},(_,i)=>i),fps:a.fps}]));
 const cols=Math.max(...rows.map(([,a])=>a.n));
 const NOTES={hero:'Hero BARE body (no gear), facing right.',citizen:'Hypnotised citizen (red eyes, antenna), facing right.',robot:'SYS robot, white: the game tints colour variants.',flyer:'Flying robot (wings), facing right.',pinata:'Pinata-Bot for the bonus stage.',boss:'Boss robot, facing right.'};
 const sprites=[];
 for(const [key,file] of Object.entries(pack.sheets||{})){const gear=key.startsWith('item_'),d=C.SHEETDIM[key]||C.SHEETDIM.hero;
  sprites.push({key,file,category:gear?'gear':'character',frameWidth:d.fw,frameHeight:d.fh,columns:cols,rows:rows.length,layout:'grid',animations,
   anchor:[+(d.ax/d.fw).toFixed(4),+(d.ay/d.fh).toFixed(4)],anchorPx:[d.ax,d.ay],notes:gear?`Overlay of item "${key.slice(5)}" drawn on the hero grid: only the pixels the item adds.`:(NOTES[key]||'Character sheet.')})}
 for(const [key,file] of Object.entries(pack.sprites||{})){const icon=key.startsWith('icon_'),sz=pngSize(path.join(ROOT,'sprites',file))||[64,64];
  sprites.push({key,file,category:icon?'icon':'building',frameWidth:sz[0],frameHeight:sz[1],columns:1,rows:1,layout:'single',animations:{idle:{row:0,frames:[0],fps:1}},
   anchor:icon?[0,0]:[0.5,1],anchorPx:icon?[0,0]:[sz[0]/2,sz[1]],notes:icon?`Menu icon of item "${key.slice(5)}".`:`Building "${key}", centred, bottom edge slightly below the ground line.`})}
 return {format:'genesis-adapter',version:2,game:'black-boy-go',
  pack:{format:'bbg-pack',version:1,manifest:'pack.json',installPath:'sprites/',
   manifestShape:{sheets:'key -> PNG (grid sprites: characters and gear)',sprites:'key -> PNG (single images: icons and buildings)'},
   imageLayout:'sheets: grid, one row per animation (rows in the order of `animations`), frame 0 on the left, frames face RIGHT (the game mirrors them); sprites: one image',
   resolution:'keep frameWidth x frameHeight (sheets are drawn 1:1, feet on the anchor)',missing:'any missing key or file falls back to the drawing made in code'},
  character:{frameWidth:C.SHEETDIM.hero.fw,frameHeight:C.SHEETDIM.hero.fh,columns:cols,rows:rows.length,animations,anchorPx:[C.SHEETDIM.hero.ax,C.SHEETDIM.hero.ay]},
  layers:C.LAYER.map(slot=>({slot,source:'equipped item',keyPattern:'item_<itemId>',drawnOn:'hero'})),slots:C.SLOTS,
  sprites,
  texts:{languages:Object.keys(L.LANGUAGES),default:L.DEFAULT_LANG,files:'src/i18n/lang/<code>.js',note:'all player-facing texts; same keys in every language'},
  notYetInPack:['HUD','menus','backgrounds','projectiles and effects','party portal','palette']};
}
if(require.main===module){
const out=JSON.stringify(build(),null,1)+'\n',file=path.join(ROOT,'genesis/adapter.json');
if(process.argv.includes('--check')){const cur=fs.existsSync(file)?fs.readFileSync(file,'utf8'):'';if(cur!==out){console.log('genesis/adapter.json is OUT OF DATE: run node tools/make-genesis.js');process.exit(1)}console.log('genesis/adapter.json is up to date');}
else{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,out);const j=JSON.parse(out);console.log('genesis/adapter.json:',j.sprites.length,'sprites')}
}
module.exports={build};
