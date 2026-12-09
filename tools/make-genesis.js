// Generates the files GENESIS Engine reads to edit this game:
//   genesis/adapter.json          what can be edited: sprites (sizes, grids, animations, anchors) + content schema
//   genesis/default-content.json  the game's current content (levels, items, enemies, bosses, themes, effects, HUD, UI,
//                                 texts...) in the content-pack format: GENESIS opens it, edits it, exports content.json
// Usage (from the project root): node tools/make-genesis.js           (writes both files)
//                                node tools/make-genesis.js --check   (exit 1 if they are out of date)
// It runs the game code in Node (tests/lib/bundle.js) to read the real data, so it never drifts from the game.
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'..');
const pngSize=f=>{try{const b=fs.readFileSync(f);return b.toString('ascii',12,16)==='IHDR'?[b.readUInt32BE(16),b.readUInt32BE(20)]:null}catch(e){return null}};
function gameData(){
 const {bundle}=require(path.join(ROOT,'tests/lib/bundle.js'));
 const stub=()=>new Proxy(function(){},{get:(t,k)=>k==='dataset'?{}:k==='getBoundingClientRect'?()=>({left:0,top:0,width:100,height:100}):k===Symbol.toPrimitive?()=>'':stub(),set:()=>true,apply:()=>stub()});
 const sb={console:{log(){},warn(){},info(){}},setTimeout:()=>0,clearTimeout(){},setInterval:()=>0,clearInterval(){},document:stub(),addEventListener(){},matchMedia:()=>({matches:false}),navigator:{},localStorage:{getItem:()=>null,setItem(){}},requestAnimationFrame(){},fetch:()=>Promise.reject(1),Image:class{},location:{search:''}};
 sb.window=sb;vm.createContext(sb);vm.runInContext(bundle(ROOT).code,sb);
 return vm.runInContext(`(()=>{const J=o=>JSON.parse(JSON.stringify(o));const flat=(o,p='',r={})=>{for(const k in o){const v=o[k];if(v&&typeof v=='object'&&!Array.isArray(v))flat(v,p+k+'.',r);else r[p+k]=v}return r};
  const items={};for(const k of Object.keys(ITEMS)){const it=ITEMS[k],o={};for(const f of ['slot','stats','color','look','price','shop','set','abil','pot','mat','effect'])if(it[f]!==undefined)o[f]=J(it[f]);items[k]=o}
  const enemies={};for(const k of Object.keys(ENEMY)){const e=J(ENEMY[k]);delete e.name;enemies[k]=e}
  const sets={};for(const k of Object.keys(SETS))sets[k]={abil:SETS[k].abil,core:SETCORE[k]||null};
  const levels=LEVELS.map(L=>({lvl:L.lvl,theme:L.theme||'day',...(L.obstacles?{obstacles:J(L.obstacles)}:{}),stages:L.stages.map(s=>({type:s.type,n:s.n,pool:s.pool?J(s.pool):null,len:s.len,...(s.shop?{shop:1}:{})})),boss:{kind:L.boss.kind}}));
  const abilities={};for(const k of Object.keys(ABIL))abilities[k]={icon:ABIL[k].icon,cd:ABIL[k].cd,...(ABIL[k].passive?{passive:1}:{})};
  const texts={};for(const l of Object.keys(DICT))texts[l]=flat(DICT[l]);
  return JSON.stringify({content:{format:CONTENT_FORMAT,version:CONTENT_VERSION,items,enemies,sets,itemCores:J(COREOF),recipes:J(RECIPES),levels,themes:J(THEMES),obstacles:J(OBSTACLES),obstacleRules:J(OBSTACLE_RULES),
    effects:J(EFFECTS),abilityFx:J(ABILITY_FX),abilities,hud:J(HUD),ui:J(UI_THEME),identity:J(IDENTITY),bossIntro:J(BOSS_INTRO),anims:J(SHEET_ANIMS),texts},
   enums:{slots:J(SLOTS),stats:J(STATS),stageTypes:Object.keys(STAGE_TYPES),bonusStageTypes:Object.keys(STAGE_TYPES).filter(k=>STAGE_TYPES[k].bonus),patterns:Object.keys(PAT),skins:Object.keys(SKINS),
    abilities:Object.keys(ABIL),effectKinds:Object.keys(VFX),themes:Object.keys(THEMES),obstacles:Object.keys(OBSTACLES),languages:Object.keys(LANGUAGES),animStates:['idle','walk','attack','hurt','intro','cast']},
   contract:{SLOTS:J(SLOTS),LAYER:J(LAYER),ANIMS:J(ANIMS),SHEETDIM:J(SHEETDIM)}})})()`,sb);
}
function looks(){const s=fs.readFileSync(path.join(ROOT,'src/render/skins.js'),'utf8'),blk=q=>{const i=s.indexOf(`if(q=='${q}'`);if(i<0)return [];const j=s.indexOf("if(q=='",i+10);return [...new Set([...s.slice(i,j<0?undefined:j).matchAll(/k=='(\w+)'/g)].map(m=>m[1]))]};
 const deco=[...fs.readFileSync(path.join(ROOT,'src/render/body-deco.js'),'utf8').matchAll(/(\w+)\(\)\{/g)].map(m=>m[1]);
 return {head:['cap',...blk('head')],body:['plain','cape',...deco],shield:['kite','round'],weapon:['sword',...blk('weapon')]}}
function build(){
 const D=JSON.parse(gameData()),C=D.contract,pack=JSON.parse(fs.readFileSync(path.join(ROOT,'sprites/pack.json'),'utf8'));
 const rows=Object.entries(C.ANIMS).sort((a,b)=>a[1].row-b[1].row),cols=Math.max(...rows.map(([,a])=>a.n));
 const anim=A=>Object.fromEntries(Object.entries(A).sort((a,b)=>a[1].row-b[1].row).map(([n,a])=>[n,{row:a.row,frames:Array.from({length:a.n},(_,i)=>i),fps:a.fps}]));
 const NOTES={hero:'Hero BARE body (no gear), facing right.',citizen:'Hypnotised citizen (red eyes, antenna), facing right.',robot:'SYS robot, white: the game tints colour variants.',flyer:'Flying robot (wings), facing right.',pinata:'Pinata-Bot for the bonus stage.',boss:'Boss robot, facing right. Can have extra rows "intro" and "cast" (see content.anims).'};
 const sprites=[];
 for(const [key,file] of Object.entries(pack.sheets||{})){const gear=key.startsWith('item_'),d=C.SHEETDIM[key]||C.SHEETDIM.hero,A=(D.content.anims[key])||C.ANIMS;
  sprites.push({key,file,category:gear?'gear':'character',frameWidth:d.fw,frameHeight:d.fh,columns:cols,rows:Object.keys(A).length,layout:'grid',animations:anim(A),
   anchor:[+(d.ax/d.fw).toFixed(4),+(d.ay/d.fh).toFixed(4)],anchorPx:[d.ax,d.ay],notes:gear?`Overlay of item "${key.slice(5)}" drawn on the hero grid: only the pixels the item adds.`:(NOTES[key]||'Character sheet.')})}
 for(const [key,file] of Object.entries(pack.sprites||{})){const icon=key.startsWith('icon_'),sz=pngSize(path.join(ROOT,'sprites',file))||[64,64];
  sprites.push({key,file,category:icon?'icon':'building',frameWidth:sz[0],frameHeight:sz[1],columns:1,rows:1,layout:'single',animations:{idle:{row:0,frames:[0],fps:1}},
   anchor:icon?[0,0]:[0.5,1],anchorPx:icon?[0,0]:[sz[0]/2,sz[1]],notes:icon?`Menu icon of item "${key.slice(5)}".`:`Building "${key}", centred, bottom edge slightly below the ground line.`})}
 // optional pictures the game uses when the pack provides them (not in the default pack: drawn in code)
 const opt=[];
 for(const k of D.enums.obstacles)opt.push({key:'obstacle_'+k,file:null,category:'obstacle',frameWidth:Math.round((D.content.obstacles[k].width||56)+30),frameHeight:140,columns:1,rows:1,layout:'single',anchor:[0.5,1],notes:`Barrier "${k}" covering the 3 walking lanes (${D.content.obstacles[k].hits} hit(s) to break). Bottom = front lane.`});
 for(const k of D.enums.effectKinds)opt.push({key:'fx_'+k,file:null,category:'effect',frameWidth:128,frameHeight:128,columns:8,rows:1,layout:'strip',anchor:[0.5,0.5],notes:`Effect "${k}": horizontal strip of square frames played over the effect duration, centred on the hit point.`});
 opt.push({key:'<theme sky image>',file:null,category:'background',frameWidth:800,frameHeight:385,columns:1,rows:1,layout:'single',anchor:[0,0],notes:'Any sprite key put in content.themes.<name>.sky.image replaces the sky gradient (stretched to the screen).'});
 opt.push({key:'<theme buildings image>',file:null,category:'background',frameWidth:800,frameHeight:200,columns:1,rows:1,layout:'single',anchor:[0,1],notes:'Any sprite key put in content.themes.<name>.buildings.image is repeated as the far buildings row (parallax).'});
 const schema={
  items:{key:'item id (lowercase, no spaces)',fields:{slot:'enum slots | absent = not equippable',stats:'{stat:number} (enum stats)',color:'#rrggbb (drawn gear)',look:'enum looks.<slot>',price:'number (gold)',shop:'1 = sold in shops',set:'boss set id',abil:'enum abilities (granted while equipped)',pot:'1 = consumable',effect:'{heal:number|"full", buff:{stat|"all":number}, time:seconds}',mat:'1 = crafting material'},texts:'items.<id>.name, items.<id>.desc',sprites:'item_<id> (gear grid, if equippable), icon_<id> (64x64)'},
  removeItems:'[item ids] removed from the game',
  enemies:{key:'enemy id',fields:{skin:'enum skins (or a sheet key of the pack)',col:'#rrggbb tint',base:'{str,def,spd,haste,int,acc}',hpMul:'number (HP multiplier)',xp:'number',gold:'[min,max]',drops:'{itemId:chance 0..1}',pat:'enum patterns (behaviour / boss attacks)',boss:'1 = boss (big HP bar, intro, ends the level)',ranged:'1 = shoots',guard:'1 = blocks frontal hits',split:'1 = splits on death',sc:'size multiplier'},texts:'enemies.<id> (name); boss lines: levels.<index>.lines'},
  removeEnemies:'[enemy ids]',
  sets:{key:'set id',fields:{abil:'enum abilities (set skill on the special key)',core:'item id needed at the forge for the set pieces'},texts:'sets.<id>'},
  itemCores:'{itemId: core item id} (boss weapons that are not in a set)',
  recipes:'[{out:itemId, lv:bosses beaten needed, need:{itemId:count}}] (replaces the list)',
  levels:{type:'list (replaces the built-in levels; order = play order)',fields:{lvl:'enemy level of stage 1',theme:'enum themes',obstacles:'[enum obstacles] allowed barrier types',stages:'[{type: enum stageTypes, n: enemy count, pool: [enemy ids] | null (bonus stages), len: px (optional), shop: 1 (optional)}]',boss:'{kind: enemy id with boss:1}'},texts:'levels.<index>.name, levels.<index>.boss, levels.<index>.lines (list)'},
  themes:{key:'theme id',fields:{sky:'{top,bottom (#colors), image (sprite key, optional)}',stars:'{count,color,minSize,maxSize,twinkle,area 0..1,parallax}',moon:'{x,y,r,color,glow} | null',buildings:'{colors:[...],windows,trim|null,count,spacing,width,minHeight,heightVariation,parallax,image (optional)}',ground:'{color,line,marks,top}'}},
  obstacles:{key:'barrier type',fields:{hits:'1..3',width:'px',gold:'[min,max] per coin (3 coins)',colors:'{body,dark,stripe,post,bolt,edge} (drawing)'},sprites:'obstacle_<type>'},
  obstacleRules:'{chance (one barrier per normal stage), secondChance, longStage (px)}',
  effects:{key:'enum effectKinds + projectile',fields:'numbers / colours of each drawing (see default-content)',sprites:'fx_<kind>'},
  abilityFx:{key:'ability id',fields:{tint:'#color (all effects + projectiles of the spell)',scale:'size multiplier',speed:'animation speed multiplier',sprite:'sprite key drawn instead of each effect',projectileSprite:'sprite key of the spell projectiles'}},
  abilities:{key:'ability id (existing only: behaviours are code)',fields:{icon:'emoji',cd:'cooldown seconds'},texts:'abilities.<id>.name, abilities.<id>.desc, tree.<id>'},
  hud:'canvas HUD layout: every element {show,x,y,w,h,size,colors}; negative x/y = from the right/bottom edge (800x450 screen)',
  ui:'menu look: {button,buttonText,buttonDanger,outline,buttonRadius,panelRadius,panelBorder,titleLine,focus,rarity[4]}',
  identity:'{title,titleLines[2],titleColors[2],colors:{bg,fg,panel,accent,titleSkyTop,titleSkyBottom,titleGround},fonts:{title,body}}',
  bossIntro:'{slamAt,shake,flash,textAt,typeSpeed,bossScale,breathe,anim}',
  anims:'{sheetKey:{animName:{row,n (frames),fps}}} per-sheet animations (animStates: idle walk attack hurt intro cast)',
  texts:'{language:{"flat.key":"text"}} every text of the game (menus, items, enemies, dialogues, jokes, hints); {name} placeholders must stay'};
 const adapter={format:'genesis-adapter',version:3,game:'black-boy-go',
  pack:{format:'bbg-pack',version:1,manifest:'pack.json',installPath:'sprites/',
   manifestShape:{sheets:'key -> PNG (grid sprites: characters and gear)',sprites:'key -> PNG (single images and strips: icons, buildings, obstacles, effects, backgrounds)',anims:'optional {sheetKey:{anim:{row,n,fps}}}',dims:'optional {sheetKey:{fw,fh,ax,ay}}'},
   imageLayout:'grid sheets: one row per animation, frame 0 on the left, frames face RIGHT; strips: square frames left to right; single: one image',
   missing:'any missing key or file falls back to the drawing made in code'},
  character:{frameWidth:C.SHEETDIM.hero.fw,frameHeight:C.SHEETDIM.hero.fh,columns:cols,rows:rows.length,animations:anim(C.ANIMS),anchorPx:[C.SHEETDIM.hero.ax,C.SHEETDIM.hero.ay]},
  layers:C.LAYER.map(slot=>({slot,source:'equipped item',keyPattern:'item_<itemId>',drawnOn:'hero'})),slots:C.SLOTS,
  sprites,optionalSprites:opt,
  content:{format:D.content.format,version:D.content.version,installPath:'content/content.json',tryUrl:'?content=<url of a json>',default:'genesis/default-content.json',
   rule:'every section is optional and merged over the game data; unknown or invalid entries are skipped with a console warning',schema,enums:{...D.enums,looks:looks()}},
  texts:{languages:D.enums.languages,files:'src/i18n/lang/<code>.js',editableIn:'content.texts'}};
 return {adapter:JSON.stringify(adapter,null,1)+'\n',content:JSON.stringify(D.content,null,1)+'\n'};
}
if(require.main===module){const out=build(),fa=path.join(ROOT,'genesis/adapter.json'),fc=path.join(ROOT,'genesis/default-content.json');
 if(process.argv.includes('--check')){const ok=[[fa,out.adapter],[fc,out.content]].every(([f,t])=>fs.existsSync(f)&&fs.readFileSync(f,'utf8')===t);if(!ok){console.log('genesis files are OUT OF DATE: run node tools/make-genesis.js');process.exit(1)}console.log('genesis/adapter.json and default-content.json are up to date')}
 else{fs.mkdirSync(path.dirname(fa),{recursive:true});fs.writeFileSync(fa,out.adapter);fs.writeFileSync(fc,out.content);const a=JSON.parse(out.adapter);console.log('genesis/adapter.json:',a.sprites.length,'sprites +',a.optionalSprites.length,'optional | default-content.json:',(out.content.length/1024|0)+' KB')}}
module.exports={build};
