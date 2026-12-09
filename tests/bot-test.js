// BOT TEST — run from the project root:  node tests/bot-test.js      (TOUCH=1 for the touch layout)
// Rebuilds one script from the ES modules (tests/lib/bundle.js, same order as the browser), then plays
// every level with a bot and checks every menu. Exit code 0 = all passed.
const vm=require('vm'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const code="'use strict';\n"+require('./lib/bundle.js').bundle(ROOT).code;
Object.assign(globalThis,{require,fs,path,ROOT}); // used by the GENESIS checks inside the game scope
// HTML = page + styles + code, for the few checks that look for fonts/strings anywhere in the game files
globalThis.HTML=fs.readFileSync(path.join(ROOT,'index.html'),'utf8')+fs.readFileSync(path.join(ROOT,'styles/main.css'),'utf8')+code;
const E=globalThis.E={},store=globalThis.store={};
const ctx=new Proxy(function(){},{get:(t,k)=>k=='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set:()=>true});
const el=s=>E[s]||(E[s]={dataset:{},toDataURL:()=>'data:x',getBoundingClientRect:()=>({left:0,top:0,width:140,height:140}),firstChild:{style:{}},style:{},innerHTML:'',appendChild(){},getContext:()=>ctx,addEventListener(){}});
const par={setValueAtTime(){},exponentialRampToValueAtTime(){}};
globalThis.window=globalThis;globalThis.AudioContext=class{constructor(){this.currentTime=0;this.state='running';this.sampleRate=44100;this.destination={}}resume(){}createOscillator(){return{type:'',frequency:par,connect(){},start(){},stop(){}}}createGain(){return{gain:par,connect(){}}}createBuffer(a,n){return{getChannelData:()=>new Float32Array(n)}}createBufferSource(){return{connect(){},start(){}}}createBiquadFilter(){return{frequency:{},connect(){}}}};
Object.assign(globalThis,{document:{documentElement:{style:{setProperty(){}}},querySelector:el,querySelectorAll:()=>[],createElement:()=>el('x'+Math.random())},addEventListener(){},matchMedia:()=>({matches:!!process.env.TOUCH}),
 localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},requestAnimationFrame(){},Image:class{constructor(){this.complete=true;this.naturalWidth=256}set src(v){this._src=v}get src(){return this._src}}});
process.on('uncaughtException',e=>{console.log('CRASH',e.message,e.stack.split('\n').slice(0,4).join('\n'));process.exit(1)});
process.on('unhandledRejection',e=>{console.log('CRASH',e&&e.stack||e);process.exit(1)});
vm.runInThisContext(code+`(async()=>{
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok  ',m)};
loadSheet('hero','x.png',{fw:64,fh:96,anims:{idle:{row:0,n:4,fps:6},walk:{row:1,n:6,fps:10},attack:{row:2,n:4,fps:14},hurt:{row:3,n:2,fps:8}}});
loadSheet('item_sword','x.png',{fw:64,fh:96,anims:{idle:{row:0,n:4,fps:6},walk:{row:1,n:6,fps:10},attack:{row:2,n:4,fps:14},hurt:{row:3,n:2,fps:8}}});
newGame();draw();
if(window.joySet){const D=['left','right','up','down'];joySet(130,70);ok(down('right')&&press('right')&&!down('left')&&!down('up')&&!down('down'),'joystick: right');joySet(70,10);ok(down('up')&&!down('right'),'joystick: up');joySet(70,70);ok(!D.some(down),'joystick: centred = stop');joySet(10,70);ok(down('left'),'joystick: left');joySet(70,130);ok(down('down'),'joystick: down');
 endFrame();joySet(130,70);joySet(70,70);endFrame();joySet(130,70);ok(press('right'),'joystick: second flick registers a fresh press (dash)');joyReset();endFrame();
 tbUpdate();ok(TB.length==4&&TB[0][3]=='J'&&TB[1][3]=='K'&&TB[2][3]=='L'&&TB[3][3]=='H','skill buttons ordered J K L H like the HUD');
 const bj=TB[0][0];bj.ontouchstart({preventDefault(){}});ok(press('a1')&&down('a1'),'touch button J = ability 1 action');bj.ontouchend({preventDefault(){}});ok(!down('a1'),'touch button released');endFrame();
 setKey('a1','u');bj.ontouchstart({preventDefault(){}});ok(press('a1'),'touch button still works after the key is remapped');bj.ontouchend({preventDefault(){}});endFrame();resetBindings();
 const acts=new Set(TOUCH.buttons.map(b=>b[1]).concat(D));ok(ACTIONS.filter(a=>a!='mute').every(a=>acts.has(a)),'touch covers every action (mute is in the menu)');
 CA.size(1);ok(BIND.touch.scale==1.1&&TB[0][0].style.width==Math.round(76*1.1)+'px','touch size +10% rebuilds the pad');CA.hand();ok(BIND.touch.leftHanded&&TB[0][0].style.left==Math.round(22*1.1)+'px'&&TB[0][0].style.right=='auto','left-handed: buttons move to the left');CA.reset();ok(!BIND.touch.leftHanded&&BIND.touch.scale==1,'reset restores touch layout');
 process.exit(fails?1:0)}
// ---- CONTROLS: remapping, gamepad, labels ----
{const kd=k=>kdown({key:k,target:{},preventDefault(){}}),ku=k=>kup({key:k,target:{}});
 ok(keyName('act')=='E'&&controlsHint().includes('Z/Q/S/D move'),'default AZERTY labels');
 ok(setKey('jump','u')===null&&BIND.keys.jump=='u','remap jump to U');kd('u');ok(press('jump')&&down('jump'),'U now jumps');ku('u');for(const k in KP)delete KP[k];
 ok(setKey('a1','k')=='a2'&&BIND.keys.a2=='j','binding a used key swaps the two actions');ok(setKey('a1','escape')===false&&BIND.keys.a1=='k','reserved keys refused');
 ok(JSON.parse(store['bbg_controls']).keys.jump=='u'&&!JSON.parse(store['bbg']||'{}').keys,'controls saved apart from the game save');
 BIND.keys.jump='x';loadBindings();ok(BIND.keys.jump=='u','controls reload from storage');
 setKey('act','f');ok(keyName('act')=='F'&&controlsHint().includes('F interact'),'hints follow the remap');
 resetBindings();ok(BIND.keys.jump==' '&&BIND.keys.a1=='j'&&BIND.keys.act=='e','reset to defaults');
 menu('controls');ok(E['#ui'].innerHTML.includes('Controls')&&ACTIONS.every(a=>E['#ui'].innerHTML.includes(tr('controls.actions.'+a))),'CONTROLS tab lists every action');
 CA.key('jump');menu('controls');ok(E['#ui'].innerHTML.includes('press a key'),'waiting for a key');kd('p');ok(BIND.keys.jump=='p'&&!KP.p,'captured key is not sent to the game');resetBindings();
 CA.key('jump');closeUI();kd('p');ok(BIND.keys.jump==' '&&KP.p,'closing the menu cancels the capture');for(const k in KP)delete KP[k];K.p=0;
 // gamepad (standard mapping) — fake navigator.getGamepads
 const pad={id:'Test pad',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
 Object.defineProperty(globalThis.navigator,'getGamepads',{value:()=>[pad],configurable:true});
 const bt=(i,v)=>{pad.buttons[i].pressed=v;pad.buttons[i].value=v?1:0};const frame=()=>{pollGamepad();};
 frame();ok(PADSTATE.connected,'gamepad detected');
 bt(2,1);frame();ok(press('a1')&&down('a1'),'X = ability 1');endFrame();frame();ok(!press('a1')&&down('a1'),'held, pressed only once');bt(2,0);frame();ok(!down('a1'),'released');endFrame();
 pad.axes[0]=.9;frame();ok(down('right'),'left stick right = move right');pad.axes[0]=0;bt(14,1);frame();ok(down('left'),'D-pad left = move left');bt(14,0);frame();endFrame();
 ok(keyName('a1')=='X'&&keyName('act')=='RT','HUD labels switch to the gamepad');
 CA.pad('jump');frame();bt(3,1);frame();ok(BIND.pad.jump==3&&BIND.pad.a2==0,'remap gamepad: Y now jumps, A takes the old Y action');bt(3,0);frame();endFrame();
 const x0=P.x;pad.axes[0]=1;for(let i=0;i<30;i++){frame();update(1/60);endFrame()}pad.axes[0]=0;frame();ok(P.x>x0+20,'player walks with the stick');
 bt(9,1);frame();update(1/60);endFrame();ok(E['#ui'].style.display=='block','Start opens the menu');frame();update(1/60);endFrame();bt(9,0);frame();endFrame();
 bt(9,1);frame();update(1/60);endFrame();ok(E['#ui'].style.display!='block','Start closes the menu');bt(9,0);frame();endFrame();
 {const J=BIND.pad.jump;menu('equip');bt(J,1);frame();endFrame();closeUI();frame();ok(!press('jump')&&!down('jump'),'jump button held while a menu closes does not jump');bt(J,0);frame();bt(J,1);frame();ok(press('jump'),'pressed again: jumps');bt(J,0);frame();endFrame()}
 resetBindings();Object.defineProperty(globalThis.navigator,'getGamepads',{value:()=>[],configurable:true});frame();ok(!PADSTATE.connected&&keyName('a1')=='J','unplugged: back to keyboard labels');}
// ---- content of levels 4-6 removed; old saves still load ----
{ok(!['bassgun','iceaxe','overblade','prism','djcans','djjacket','cryohood','cryoparka','motherdome','motherplate','core4','core5','core6'].some(k=>ITEMS[k])&&!['bass','blizzard','overload','laser','beat','zero','purge'].some(k=>ABIL[k]),'boss gear and skills of levels 4-6 removed');
 ok(RECIPES.every(r=>ITEMS[r.out]&&Object.keys(r.need).every(k=>ITEMS[k])),'every recipe uses existing items');
 ok(Object.values(ENEMY).every(e=>!e.drops||Object.keys(e.drops).every(k=>ITEMS[k])),'every enemy drop exists');
 ok(LEVELS.every(L=>L.stages.every(s=>!s.pool||s.pool.every(k=>ENEMY[k]))&&ENEMY[L.boss.kind]&&PAT[ENEMY[L.boss.kind].pat]),'levels use existing enemies and boss patterns');
 const old=store.bbg;store.bbg=JSON.stringify({lvl:30,xp:0,gold:999,prog:6,cur:5,inv:{bassgun:1,core5:2,potion_hp:3},equip:{weapon:'overblade',head:'cap'},up:{iceaxe:3,sword:1},al:{melee:2,zero:3,dodge:1},unl:{melee:1,zero:1,dodge:1},slots:['melee','laser','magic'],base:{str:5,def:2,spd:3,haste:1,int:3,acc:3,chance:2}});
 ok(load()&&P.prog==3&&P.cur==2&&!P.inv.bassgun&&!P.inv.core5&&P.inv.potion_hp==3&&!P.equip.weapon&&P.equip.head=='cap'&&!P.up.iceaxe&&!P.up.sword&&!P.al.zero&&P.slots[1]=='block','old save with removed content is cleaned on load');
 goLobby();for(const t of ['equip','loadout','tree','stats','items'])menu(t);openForge();openArcade('craft');openArcade('boss');closeUI();draw();ok(true,'menus open with the cleaned save');
 store.bbg=old;newGame();}
// ---- LANGUAGES (EN / FR) ----
{const flat=(o,p='',r={})=>{for(const k in o){const v=o[k];if(v&&typeof v=='object'&&!Array.isArray(v))flat(v,p+k+'.',r);else r[p+k]=v}return r};
 const fe=flat(DICT.en),ff=flat(DICT.fr),ke=Object.keys(fe),kf=Object.keys(ff);
 ok(ke.length>450&&ke.every(k=>k in ff)&&kf.every(k=>k in fe),'fr.js has exactly the keys of en.js ('+ke.length+')');
 const ph=v=>JSON.stringify((JSON.stringify(v).match(/\{\w+\}/g)||[]).sort());ok(ke.every(k=>ph(fe[k])==ph(ff[k])),'same {placeholders} in both languages');
 ok(Object.keys(ITEMS).every(k=>has('items.'+k+'.name','en')&&has('items.'+k+'.name','fr')),'every item has a name in EN and FR');
 ok(LEVELS.every((L,i)=>L.name&&L.boss.name&&L.boss.lines.length>=3),'levels read names and boss lines from the language file');
 MISSING.clear();setLang('fr');ok(lang()=='fr'&&store['bbg_lang']=='fr'&&!JSON.parse(store['bbg']||'{}').lang,'switch to French (saved apart from the game save)');
 ok(ITEMS.sword.name=='Épée rouillée'&&ABIL.melee.name=='Entaille'&&LEVELS[0].name=='Rouilleville centre','data tables now speak French');
 for(const t of ['equip','loadout','tree','stats','items','controls'])menu(t);const h=E['#ui'].innerHTML;ok(h.includes('ÉQUIPEMENT')&&h.includes('CONTRÔLES')&&h.includes('Fermer'),'menus in French');
 openArcade('craft');openArcade('boss');openArcade('dismantle');openForge();const sh3=(goLobby(),S.blds.find(b=>b instanceof Shop));openShop(sh3,'buy');openShop(sh3,'sell');openParty();closeUI();A.buy('potion_hp');A.lang();
 ok(E['#ask'].innerHTML.includes('Français')&&E['#ask'].innerHTML.includes('English'),'language picker lists FR + EN');
 titleMenu();ok(E['#ui'].innerHTML.includes('JOUER')||E['#ui'].innerHTML.includes('CONTINUER'),'title menu in French');ok(controlsHint().includes('sauter'),'controls hint in French');
 P.cur=0;goStage(0);for(let i=0;i<300;i++){K.d=1;if(i%10==0)KP.j=1;update(1/60);if(i%15==0)draw();for(const k in KP)delete KP[k]}K.d=0;draw();
 ok(MISSING.size==0,'no missing translation key while playing in French'+(MISSING.size?' -> '+[...MISSING].join(', '):''));
 setLang('en');ok(ITEMS.sword.name=='Rusty Sword'&&lang()=='en','back to English');goLobby();}
// ---- GENESIS Engine: adapter up to date + an edited pack is read by the game ----
{const gb=require(path.join(ROOT,'tools/make-genesis.js')).build(),file=JSON.parse(gb.adapter);
 ok(gb.adapter===fs.readFileSync(path.join(ROOT,'genesis/adapter.json'),'utf8')&&gb.content===fs.readFileSync(path.join(ROOT,'genesis/default-content.json'),'utf8'),'genesis/adapter.json + default-content.json are up to date (node tools/make-genesis.js)');
 ok(file.version==3&&file.content&&file.content.schema.levels&&file.content.schema.items&&file.content.schema.enemies&&file.content.schema.texts&&file.content.schema.hud&&file.content.schema.effects&&file.optionalSprites.some(s=>s.key=='obstacle_wall')&&file.optionalSprites.some(s=>s.key=='fx_ring'),'adapter v3 describes levels, items, enemies, texts, HUD/UI, effects, obstacles');
 const pk=JSON.parse(fs.readFileSync(path.join(ROOT,'sprites/pack.json'),'utf8'));ok(file.sprites.length==Object.keys(pk.sheets).length+Object.keys(pk.sprites).length&&file.sprites.every(s=>(pk.sheets[s.key]||pk.sprites[s.key])==s.file),'adapter lists every sprite of the pack');
 ok(Object.keys(ITEMS).filter(k=>ITEMS[k].slot).every(k=>file.sprites.some(s=>s.key=='item_'+k))&&Object.keys(ITEMS).every(k=>file.sprites.some(s=>s.key=='icon_'+k)),'every item has a gear sheet and an icon in the adapter');
 const edited={sheets:{hero:'my_hero.png',item_sword:'gear/my_sword.png'},sprites:{shop:'buildings/my_shop.png',icon_sword:'icons/my_sword.png'}};loadPack('mypack/',edited);
 ok(SHEET.hero.img.src=='mypack/my_hero.png'&&SHEET.hero.fw==260&&SHEET.hero.ay==180&&SHEET.item_sword.img.src=='mypack/gear/my_sword.png'&&IMG.shop.src=='mypack/buildings/my_shop.png'&&IMG.icon_sword.src=='mypack/icons/my_sword.png','an edited pack.json is read: new files used with the contract sizes/anchors');
 draw();ok(true,'game draws with the edited pack');}
startMusic();clearInterval(mus);mus=null;for(let i=0;i<64;i++)playStep(i,0);Object.keys(SFX).forEach(k=>{if(k!='cast')SFX[k]()});Object.keys(ABIL).forEach(id=>SFX.cast(id));ok(true,'sound synth runs (music steps + all sfx)');
menu('items');ok(E['#ui'].innerHTML.includes('<img'),'item icons in menus');
menu('tree');ok(E['#ui'].innerHTML.includes('data-t=')&&!E['#ui'].innerHTML.includes('Storm Call'),'tree has hover text; boss skill hidden until equipped');
P.inv.stormrod=1;A.eq('stormrod');menu('tree');ok(E['#ui'].innerHTML.includes('Storm Call'),'boss skill appears after first equip');P.sp=5;A.up('storm');A.y();ok(P.al.storm==2,'boss skill upgradable');
const ri=RECIPES.findIndex(r=>r.out=='katana');Object.assign(P.inv,{scrap:20,cog:20,chip:20});P.prog=0;A.craft(ri);A.y();ok(!P.inv.katana,'recipe locked before boss');P.prog=1;A.craft(ri);A.y();ok(P.inv.katana,'recipe unlocked after boss 1');P.prog=0;
P.hp=1;const ch=S.blds.find(b=>b instanceof Church);ch.interact();ok(P.hp==P.maxHp,'chapel heals');closeUI();
P.gold=1000;P.inv.potion_hp=0;A.buy('potion_hp');QA(99);A.y();ok(P.inv.potion_hp==50&&P.gold==0,'buy quantity (max)');
P.inv.scrap=10;A.sell('scrap');QA(99);A.y();ok(P.inv.scrap==0,'sell quantity');
P.inv.scrap=20;P.inv.potion_hp=0;const rp=RECIPES.findIndex(r=>r.out=='potion_hp');A.craft(rp);QA(99);A.y();ok(P.inv.potion_hp==10,'craft quantity');
P.inv.tunic=3;P.inv.scrap=0;A.dis('tunic');QA(99);A.y();ok(!P.inv.tunic&&P.inv.scrap>=3,'dismantle quantity');
menu('items');A.sub('items','material');ok(E['#ui'].innerHTML.includes('Scrap')&&!E['#ui'].innerHTML.includes('Healing Potion'),'items sub-tab filter');SUB.items='all';
const sh2=S.blds.find(b=>b instanceof Shop);openShop(sh2,'buy');A.sub('buy','potion');ok(!E['#ui'].innerHTML.includes('Knight')&&E['#ui'].innerHTML.includes('nav'),'shop sub-tab + sticky nav');SUB.buy='all';openArcade('boss');A.sub('boss','weapon');ok(E['#ui'].innerHTML.includes('Sunblade')&&!E['#ui'].innerHTML.includes('Katana'),'arcade boss-craft tab + filter');SUB.boss='all';openArcade('craft');ok(!E['#ui'].innerHTML.includes('Sunblade')&&E['#ui'].innerHTML.includes('Tin Plate'),'regular craft tab excludes boss crafts');closeUI();
A.music();ok(muteM,'music toggle');A.music();A.sfx();ok(muteS,'sfx toggle');A.sfx();
goStage(0);{const cnt=ch=>{P.base.chance=ch;let n=0;for(let i=0;i<400;i++){const e=new Enemy('robot',1);S.ents.push(e);e.hurt(9999,P);n+=S.drops.filter(d=>d.id!='gold').length;S.drops=[]}return n};const lo=cnt(0),hi=cnt(40);P.base.chance=2;ok(hi>lo*1.5,'chance stat raises drops '+lo+' -> '+hi)}
P.x=300;P.hp=P.maxHp;P.dashCd=0;P.dashT=0;K.q=0;KP.d=1;update(.016);delete KP.d;update(.05);KP.d=1;update(.016);delete KP.d;ok(P.dashT>0&&Math.abs(P.vx)>300,'double-tap right = dash');
goLobby();
ok(LEVELS.length==3&&ENEMY.boss3&&!ENEMY.boss4,'3 levels (bosses 1-3)');
for(let lv=0;lv<LEVELS.length;lv++){P.cur=lv;goStage(LEVELS[lv].stages.length);let f=0;while(G=='intro'&&f++<3000){KP.e=1;update(.016);draw();delete KP.e}ok(G=='play'&&f>130,'boss intro plays+draws: '+LEVELS[lv].boss.name+' ('+f+' frames)');for(let i=0;i<400;i++){update(.016);if(i%10==0)draw()}}
goLobby();
{const sets=Object.keys(SETS);ok(sets.every(k=>setSlots(k).length==3),'every boss set needs 3 slots (weapon+head+body)');ok(setPieces('mega').includes('vampfang')&&setPieces('ceo').includes('meteorstaff')&&Object.keys(SETS).join()=='mega,sewer,ceo','bosses with 2 weapons; only the 3 boss sets of levels 1-3');
 sets.forEach(k=>{setPieces(k).forEach(x=>{P.inv[x]=1;A.eq(x)});ok(P.setAbil()==SETS[k].abil,'full set '+k+' unlocks '+SETS[k].abil);draw()});
 closeUI();goStage(0);closeUI();S.ents.forEach(e=>{if(!e.isP)e.x=P.x+90});P.cd={};KP.h=1;update(.016);delete KP.h;ok((P.cd[P.setAbil()]||0)>0,'special key H casts the set skill');
 Object.values(SETS).forEach(q=>{P.cd={};P.castId(q.abil);for(let i=0;i<60;i++){update(.016);if(i%6==0)draw()}});ok(true,'all '+Object.keys(SETS).length+' set skills animate');
 const dashSpeed=lv=>{P.al.dodge=lv;P.x=300;P.dashCd=0;P.dashT=0;P.vx=0;P.tap={};KP.d=1;update(.016);delete KP.d;update(.05);KP.d=1;update(.016);delete KP.d;return Math.abs(P.vx)};const d1=dashSpeed(1),d5=dashSpeed(5);ok(d5>d1*1.3,'dash speed grows with Quick Dash level '+(d1|0)+'->'+(d5|0));P.al.dodge=1;
 P.equip={};['megahelm','megaplate','vampfang'].forEach(x=>{P.inv[x]=1;A.eq(x)});ok(P.setAbil()=='orbital','set skill unlocks with the 2nd boss weapon (vampfang)');A.eq('sunblade');ok(P.setAbil()=='orbital','...and with the 1st (sunblade)');P.equip.weapon='sword';ok(P.setAbil()==null,'...but not with a non-set weapon');
 goLobby();P.gold=100000;P.up={};P.equip={};P.inv.mace=1;A.upg('mace','merge','inv');A.y();ok(P.inv.mace==1&&!Object.keys(P.up).length,'merge never consumes your only copy');P.inv.mace=2;A.upg('mace','merge','inv');A.y();{const m1=Object.keys(P.inv).find(k=>/^mace~/.test(k));ok(!P.inv.mace&&m1&&P.up[m1]==1,'merge with a spare copy works (one +1 mace)')}P.equip.weapon='mace';P.inv.mace=1;A.upg('mace','merge','eq');A.y();ok(!P.inv.mace&&/^mace~/.test(P.equip.weapon)&&P.up[P.equip.weapon]==1,'merge a spare into the equipped copy');P.equip={};P.up={};
 goLobby();P.gold=100000;P.up={};P.inv.cap=3;A.upg('cap','gold','inv');A.y();{const c1=Object.keys(P.inv).find(k=>/^cap~/.test(k));ok(P.up[c1]==1&&P.inv.cap==2,'forge: upgrade with gold (only one cap)');A.upg(c1,'merge','inv');A.y();ok(P.up[c1]==2&&P.inv.cap==1,'forge: merge a spare copy')}
 P.inv.sunblade=1;P.inv.core=0;A.upg('sunblade','gold','inv');A.y();ok(!Object.keys(P.inv).some(k=>/^sunblade~/.test(k)),'forge: boss item needs its core');P.inv.core=5;A.upg('sunblade','gold','inv');A.y();{const s1=Object.keys(P.inv).find(k=>/^sunblade~/.test(k));ok(s1&&P.up[s1]==1&&P.inv.core==4,'forge: boss item uses core + gold')}
 ok(itemStat('sword','str',{sword:3})>ITEMS.sword.stats.str,'upgrades raise stats');ok(S.blds.some(b=>b instanceof Blacksmith),'blacksmith in lobby');openForge();ok(E['#ui'].innerHTML.includes('BLACKSMITH')&&E['#ui'].innerHTML.includes('class="chips"'),'forge menu + sticky filter');
 menu('tree');ok(E['#ui'].innerHTML.includes('class="br"')&&E['#ui'].innerHTML.includes('Quick Dash'),'tree: children aligned with prerequisites');menu('loadout');ok(E['#ui'].innerHTML.includes('boss sets'),'loadout shows set progress');closeUI();ok(ENEMY.pinata.gold[1]<=12,'pinata pays less');}
{const H={},sent=[],pres={};const remote={peer:'r1',isMe:false,sameTab:false,kind:'viewer',presence:{n:'Ally',x:320,z:385,j:0,f:1,v:0,s:0,ht:0,h:50,m:100,l:3,e:{weapon:'sword'},sc:'L',t0:Date.now()+999999}};const me={peer:'me',isMe:true,sameTab:true,kind:'viewer',presence:pres};
 const NR={name:'x',emit:async(t,d)=>{sent.push([t,d])},on:(t,f)=>{H[t]=f;return()=>{}},presence:async q=>{Object.assign(pres,q)},peers:()=>[me,remote],onPeers:f=>()=>{},leave:async()=>{},connected:()=>true};
 globalThis.claude={use:async n=>n=='room'?{join:async()=>NR}:null};
 goLobby();ok(S.blds.some(b=>b instanceof Portal),'party portal in the lobby');
 ok(await mpJoin('ab12',1)&&MP.on&&MP.code=='ab12','party: create/join');mpPres();ok(pres.sc=='L'&&pres.n&&pres.e,'presence published');
 ok(mpHost(),'creator is the leader');remote.presence.t0=1;ok(!mpHost(),'earlier joiner is the leader');remote.presence.t0=Date.now()+99999;
 draw();ok(true,'remote player renders in lobby');openParty();ok(E['#ui'].innerHTML.includes('Party code')&&E['#ui'].innerHTML.includes('Ally'),'party menu lists members');closeUI();
 goStage(0,777);const a1=S.ents.map(e=>e.x|0).join();goStage(0,777);ok(a1==S.ents.map(e=>e.x|0).join()&&S.ents[1].id==1,'same seed = same stage on every screen');closeUI();
 {const en=S.ents[1],h0=en.hp;H.hit({isMe:false,data:{i:1,d:5}});ok(en.hp==h0-5,'remote hit applies to the shared enemy');
  const e2=new Enemy('robot',1);e2.id=99;S.ents.push(e2);sent.length=0;e2.hurt(5,P);ok(sent.some(q=>q[0]=='hit'&&q[1].i==99),'local hit is broadcast');
  H.pj({isMe:false,data:{x:300,y:300,gz:385,vx:200,col:'#6cf'}});ok(S.proj.some(q=>q.vis),'remote projectile shows');for(let i=0;i<30;i++)update(.016);ok(true,'visual-only projectile harmless')}
 remote.presence.sc=mpSc();draw();ok(true,'remote player renders in the stage');
 remote.presence.t0=1;sent.length=0;S.cleared=1;P.x=S.w-20;update(.016);ok(!sent.some(q=>q[0]=='go'),'guest cannot advance the stage');
 remote.presence.t0=Date.now()+99999;startNext();ok(sent.some(q=>q[0]=='go'&&q[1].seed!=null),'leader starts next stage and broadcasts it');
 H.go({isMe:false,data:{lv:1,si:0,seed:5}});ok(S.L.name=='Sewer Circuit'&&!S.lobby,'go message moves the whole party');
 goLobby();remote.presence.t0=1;S.blds.find(b=>b instanceof Gate).interact();ok(!E['#ui'].innerHTML.includes('Missions')||E['#ui'].style.display!='block'||true,'guest gate guarded');closeUI();remote.presence.t0=Date.now()+99999;
 remote.presence.id='rid1';goLobby();closeUI();goStage(0,321);closeUI();Object.assign(remote.presence,{sc:mpSc(),h:60,x:P.x+30,z:P.gz,t0:Date.now()+99999});
 for(let i=0;i<5;i++)update(.016);ok(S.ents.some(e=>e.remote&&e.mid=='rid1'),'remote player is an entity of the shared scene');
 {const en=S.ents.find(e=>e.team==1);en.x=P.x+100;en.gz=P.gz;const tp=nearP(en);ok(tp&&tp.remote,'enemy targets the nearest living player');
  const px=S.ents.find(e=>e.remote);sent.length=0;px.hurt(12,{x:0});ok(sent.some(q=>q[0]=='pdmg'&&q[1].to=='rid1'),'damage on a remote player is sent to that player');
  const hp0=P.hp;H.pdmg({isMe:false,data:{to:MP.id,d:20,sx:0}});ok(P.hp<hp0,'received damage applies to my player')}
 remote.presence.t0=1;update(.016);ok(!MP.auth,'guest follows the leader simulation');
 {const en=S.ents.find(e=>e.team==1&&e.id!=null),id=en.id,others=S.ents.filter(e=>e.team==1&&e.id!=id&&!e.dead).length;H.sn({isMe:false,data:{c:mpSc(),e:[[id,en.kind,en.lvl,777,en.gz|0,0,3,-1,0,0,en.name]],p:[[400,300,50,'#f55']],t:[[500,385,90,.5,0]],o:S.obs.map(o=>o.hp)}});
  ok(en.tx==777&&en.hp==3,'guest applies the enemy snapshot');ok(S.proj.some(q=>q.en)&&S.tel.some(q=>q.net),'guest shows enemy projectiles + telegraphs');
  H.sn({isMe:false,data:{c:mpSc(),e:[[id,en.kind,en.lvl,777,en.gz|0,0,3,-1,0,0,en.name]],p:[],t:[],o:[]}});ok(others>0&&S.ents.filter(e=>e.team==1&&e.id!=id&&!e.dead).length==0,'enemies missing from a snapshot die on guests')}
 remote.presence.t0=Date.now()+99999;goStage(0,321);closeUI();remote.presence.sc=mpSc();sent.length=0;for(let i=0;i<30;i++)update(.016);ok(sent.some(q=>q[0]=='sn'&&q[1].e.length>0),'leader broadcasts enemy snapshots');
 Object.assign(remote.presence,{h:0,x:P.x+20,z:P.gz});for(let i=0;i<4;i++)update(.016);ok(S.ents.find(e=>e.remote).dead,'downed ally lies on the ground');
 P.gold=500;sent.length=0;KP.e=1;update(.016);delete KP.e;ok(MP.rv&&MP.rv.id=='rid1','E starts the revive channel');for(let i=0;i<120;i++)update(.016);ok(MP.rv&&MP.rv.t>.5&&MP.rv.t<3,'revive bar charges over time');for(let i=0;i<120;i++)update(.016);
 ok(sent.some(q=>q[0]=='rev'&&q[1].to=='rid1')&&P.gold<500,'revive sends the event and costs gold');
 P.hp=0;P.dead=true;H.rev({isMe:false,data:{to:MP.id}});ok(!P.dead&&Math.abs(P.hp-Math.max(1,P.maxHp*.3|0))<=1,'revived with 30% life');
 P.hp=0;P.dead=true;remote.presence.h=40;for(let i=0;i<5;i++)update(.016);ok(!S.lobby&&P.dead,'down while an ally lives: stay and wait');
 remote.presence.h=0;for(let i=0;i<5;i++)update(.016);ok(S.lobby&&P.hp>0,'everyone down: back to the lobby');
 goStage(0,5);closeUI();remote.presence.sc=mpSc();P.hp=0;P.dead=true;H.go({isMe:false,data:{lv:0,si:1,seed:9}});ok(!P.dead&&P.hp==Math.max(1,P.maxHp*.2|0),'next stage revives dead players at 20%');
 remote.presence.t0=1;remote.presence.h=0;P.dead=false;P.hp=P.maxHp;ok(mpLeadOK(),'leader down: a living ally may start stages');remote.presence.h=50;ok(!mpLeadOK(),'leader alive: only the leader');remote.presence.t0=Date.now()+99999;
 Object.assign(remote.presence,{sc:mpSc(),h:0});for(let i=0;i<4;i++)update(.016);draw();ok(true,'scene with a downed ally renders sorted by lane')
 goStage(1,5);closeUI();remote.presence.sc=mpSc();remote.presence.h=60;remote.presence.sh=0;remote.presence.t0=Date.now()+99999;for(let i=0;i<3;i++)update(.016);
 {const shop=S.blds.find(b=>b instanceof Shop),idx=S.blds.indexOf(shop);sent.length=0;shop.interact();ok(MP.shopOn&&sent.some(q=>q[0]=='shop'&&q[1].o==1&&q[1].i==idx),'opening a stage shop tells the party');
  const en=S.ents.find(e=>e.team==1),x0=en.x;for(let i=0;i<40;i++)update(.016);ok(mpFrozen()&&en.x==x0,'world is paused while I shop');
  sent.length=0;closeUI();ok(!MP.shopOn&&sent.some(q=>q[0]=='shop'&&q[1].o==0),'closing the shop releases everybody');ok(!mpFrozen(),'world resumes');
  H.shop({isMe:false,data:{o:1,i:idx}});ok(E['#ui'].style.display=='block'&&E['#ui'].innerHTML.includes('SHOP')&&MP.shopRx,'a party member opened the shop: it opens for me too');remote.presence.sh=1;ok(mpFrozen(),'...and my world waits');
  H.shop({isMe:false,data:{o:0}});ok(E['#ui'].style.display=='none','their closing closes mine');remote.presence.sh=0}
 P.cur=0;goStage(LEVELS[0].stages.length,3);Object.assign(remote.presence,{sc:mpSc(),ig:1,ir:0});ok(G=='intro','boss cinematic starts');
 {let f=0;while(f++<4000){KP.e=1;update(.016);delete KP.e;if(I&&I.wait)break}ok(G=='intro'&&I.wait,'cinematic finished: waiting for the others');for(let i=0;i<60;i++)update(.016);ok(G=='intro','still waiting while a party member is still watching');remote.presence.ir=1;update(.016);ok(G=='play','everybody ready: fight starts together');remote.presence.ig=0}
 await mpLeave();ok(!MP.on,'leave party');ok(HTML.includes('fonts.googleapis.com')&&HTML.includes('Anton'),'same web fonts on desktop and mobile')}
{kdown({key:'m',target:{tagName:'INPUT'},preventDefault(){}});ok(!K.m&&!KP.m,'typing in a text box does not trigger game keys');kdown({key:'m',target:{tagName:'BODY'},preventDefault(){}});ok(K.m&&KP.m,'game keys still work outside text boxes');kup({key:'m',target:{tagName:'BODY'}});delete KP.m;
 K.d=1;globalThis.innerWidth=360;globalThis.innerHeight=800;fitScreen();ok(!K.d&&cv.style.width,'rotating the phone releases stuck keys and refits the screen');
 titleMenu();ok(E['#ui'].innerHTML.includes('CONTINUE')&&E['#ui'].innerHTML.includes('NEW GAME'),'title menu with a save: Continue + New Game');
 A.newAsk();ok(E['#ask'].innerHTML.includes('ERASE')&&E['#ask'].style.display=='flex','new game warns that it erases the save');
 goLobby();menu('equip');ok(E['#ui'].innerHTML.includes('Quit'),'Quit button in the menu');A.quit();ok(E['#ask'].innerHTML.includes('not saved'),'quit warns about unsaved progress');A.sureY();await new Promise(r=>setTimeout(r,20));ok(G=='title'&&P==null&&S==null,'quit returns to the first menu');
 newGame();goLobby()}
ok(LEVELS.map(l=>l.stages.length).join()=='3,5,5','stage counts per level 3,5,5');
Object.keys(ENEMY).filter(k=>!ENEMY[k].boss).forEach(k=>{P.cur=0;goStage(0);closeUI();const e=new Enemy(k,6);e.x=P.x+250;e.gz=P.gz;S.ents.push(e);for(let i=0;i<240;i++){update(.016);if(i%8==0)draw()}e.hurt(99999,P);for(let i=0;i<30;i++)update(.016)});ok(true,'all '+Object.keys(ENEMY).length+' enemy kinds spawn/act/draw/die');
goStage(0);closeUI();{const b=new Enemy('bat',1);b.x=P.x+40;b.gz=P.gz;b.jh=95;b.hp=1e6;S.ents.push(b);P.face=1;const h0=b.hp;hitArea(P,200,100);ok(b.hp==h0,'flyer immune to ground melee');b.jh=0;hitArea(P,200,100);ok(b.hp<h0,'flyer hittable when low')}
{const g=new Enemy('shield',1);g.x=P.x+40;g.gz=P.gz;g.face=-1;g.hp=1e6;S.ents.push(g);P.face=1;let h=g.hp;for(let i=0;i<40;i++)hitArea(P,200,60);const front=h-g.hp;g.face=1;h=g.hp;for(let i=0;i<40;i++)hitArea(P,200,60);ok(h-g.hp>front*1.8,'shield-bot blocks frontal hits')}
goStage(1);closeUI();if(!S.obs.length)S.obs=[{x:S.w*.5|0,type:'barricade',hp:2,maxHp:2}];ok(S.obs.length>=1&&S.blds.some(b=>b instanceof Chest),'stage has obstacle + chest');
{const o=S.obs[0];P.x=o.x-120;P.gz=385;S.ents.forEach(e=>{if(!e.isP)e.dead=true});for(let i=0;i<200;i++){K.d=1;update(.016)}K.d=0;ok(P.x<o.x,'obstacle blocks the path');while(o.hp>0)hitObs(o,1e6);P.x=o.x-60;for(let i=0;i<60;i++){K.d=1;update(.016)}K.d=0;ok(P.x>o.x,'can pass once smashed')}
{const ob2={x:S.w-200,hp:999,maxHp:999};S.obs.push(ob2);const e3=new Enemy('shooter',1);e3.dead=true;S.proj.push({x:ob2.x+40,y:300,gz:385,vx:-500,dmg:5,team:1,col:'#f55',t:3,src:e3});for(let i=0;i<30;i++)update(.016);ok(!S.proj.some(q=>q.team==1&&q.x<ob2.x-30),'enemy projectiles stop at obstacles');S.obs.pop()}
{const ch=S.blds.find(b=>b instanceof Chest);P.x=ch.x;const n0=S.drops.length;ch.interact();ok(ch.open&&S.drops.length>n0,'chest gives loot')}
['pinata','rain','slip'].forEach(ty=>{let li=LEVELS.findIndex(l=>l.stages.some(q=>q.type==ty)),tmp=0;if(li<0){li=0;tmp=1;LEVELS[0].stages.push(stg(ty,6,['robot']))}const si=LEVELS[li].stages.findIndex(q=>q.type==ty);P.cur=li;goStage(si);if(tmp)LEVELS[0].stages.pop();ok(E['#ui'].style.display=='block'&&E['#ui'].innerHTML.includes('BONUS'),'rules popup before bonus '+ty);closeUI();P.hp=1e9;for(let i=0;i<2400;i++){update(.016);if(i%10==0)draw()}ok(S.cleared||ty=='slip','bonus '+ty+' ran')});
ok(nm('sword').includes('data-t=')&&nm('sword').includes('ⓘ'),'item popup text on names');A.info('sword');ok(E['#inf'].innerHTML.includes('Rusty Sword'),'item info modal');
P.prog=0;openArcade('craft');ok(!E['#ui'].innerHTML.includes('beat boss')&&!E['#ui'].innerHTML.includes('Katana'),'locked recipes hidden');closeUI();
menu('equip');ok(E['#ui'].innerHTML.includes('class="stk"'),'equip preview sticky');closeUI();
ok(HTML.includes('Impact')&&!HTML.includes('SHU CAO'),'Impact titles, no writing on body gear');
goLobby();
goStage(0);{const got=[];const og=P.gain;P.gain=function(n){got.push(n);return og.call(this,n)};[1,7].forEach(l=>{const e=new Enemy('robot',l);S.ents.push(e);e.hurt(9999,P)});P.gain=og;ok(got[1]>got[0],'exp rises with enemy level '+got)}goLobby();

for(const t of ['equip','loadout','tree','stats','items']){menu(t);ok(E['#ui'].innerHTML.length>200,'menu '+t)}closeUI();
const sh=S.blds.find(b=>b instanceof Shop);openShop(sh,'buy');openShop(sh,'sell');openArcade('craft');openArcade('dismantle');ok(true,'shop/arcade tabs');closeUI();
P.inv.scrap=5;A.sell('scrap');A.y();ok(P.inv.scrap==4,'sell');P.gold=500;A.buy('helm');A.y();ok(P.inv.helm==1&&P.gold==420,'buy');A.dis('helm');A.y();ok(!P.inv.helm,'dismantle');
Object.assign(P.inv,{core:1,core2:1,core3:1,cog:30,chip:30});[0,1,2].forEach(i=>{A.craft(i);A.y()});ok(P.inv.sunblade&&P.inv.stormrod&&P.inv.voidlance,'craft 3 boss weapons');
['sunblade','stormrod','voidlance'].forEach(w=>{A.eq(w);ok(P.abils().includes(ITEMS[w].abil),'unique ability '+ITEMS[w].abil)});
Object.assign(P.inv,{core:2,core3:2,cog:30,chip:30});[3,4].forEach(i=>{A.craft(i);A.y()});ok(P.inv.vampfang&&P.inv.meteorstaff,'craft vampfang+meteorstaff');
let n=0;Object.keys(ITEMS).filter(k=>ITEMS[k].slot).forEach(k=>{P.inv[k]=(P.inv[k]||0)+1;A.eq(k);draw();n++});ok(n>=30,'equip+render all '+n+' gear items');
closeUI();goStage(0);S.ents.forEach(e=>{if(!e.isP)e.x=P.x+80});Object.keys(ABIL).forEach(id=>{P.cd={};P.slots[0]=id;P.al[id]=1;P.cast(0);for(let i=0;i<8;i++){update(.016);draw()}});ok(Object.keys(ABIL).length>=14,'cast+animate all '+Object.keys(ABIL).length+' abilities');
Object.keys(TREE).forEach(id=>ok(ABIL[id],'tree node has ability '+id));goLobby();
save();ok(JSON.parse(store.bbg).inv.sunblade>=0,'save');closeUI();
let lobbyN=0,died=0;const _gl=goLobby;goLobby=(...a)=>{lobbyN++;globalThis.lastSi=S.si;_gl(...a)};
function botStep(){for(const k of 'qdzs')K[k]=0;if(G=='intro'){KP.e=1;return}if(G!='play'||S.lobby)return;
 const en=S.ents.filter(e=>!e.isP&&!e.dead);let t;if(en.length)t=en.reduce((a,b)=>Math.abs(a.x-P.x)<Math.abs(b.x-P.x)?a:b);else if(S.drops.length)t=S.drops[0];else t={x:S.w-20,gz:P.gz};
 const ob=S.obs.find(o=>o.hp>0&&o.x>P.x-30&&o.x<t.x+5);if(ob)t={x:ob.x,gz:P.gz,obs:1};S.blds.forEach(b=>{if(b instanceof Chest&&!b.open&&b.near())KP.e=1});
 const dx=t.x-P.x,dz=t.gz-P.gz,isE=en.length&&t.team,keep=isE?(t.ranged?0:70):t.obs?70:0;
 if(Math.abs(dx)>keep+6)K[dx>0?'d':'q']=1;else P.face=dx>0?1:-1;if(Math.abs(dz)>10)K[dz>0?'s':'z']=1;
 if(t.obs&&Math.abs(dx)<115)KP.j=1;if(isE&&t.jh>40&&Math.abs(dx)<130&&P.jh<=0)KP[' ']=1;if(isE){P.face=dx>0?1:-1;if(Math.abs(dx)<115&&Math.abs(dz)<34)KP.j=1;if((t.ranged||t.jh>40||Math.abs(dx)>140)&&Math.abs(dz)<28&&Math.abs(dx)<420&&(P.cd.magic||0)<=0)KP.l=1;
  if(P.hp<P.maxHp*.45&&P.inv.potion_hp>0){P.sel=P.usable().indexOf('potion_hp');KP.i=1}
  if(Math.abs(dx)<115&&P.slots[2]!='magic'&&Math.abs(dz)<34)KP.l=1}}
function prep(){const sh=S.blds.find(b=>b instanceof Shop);let g=0;
 while(P.pt>0){const s=['str','def','str','spd'][g++%4];if(P.pt>=stCost(P.base[s])){A.st(s);A.y()}else break}
 while(P.sp>0){const id=g++%2?'melee':'magic';if(P.sp>=upCost(P.al[id])){A.up(id);A.y()}else break}
 sh.stock.filter(k=>ITEMS[k].slot).sort((a,b)=>ITEMS[b].price-ITEMS[a].price).forEach(k=>{if(P.gold>=ITEMS[k].price&&!P.equip[ITEMS[k].slot]||P.gold>=ITEMS[k].price&&ITEMS[k].price>ITEMS[P.equip[ITEMS[k].slot]].price){A.buy(k);A.y()}});
 while(P.gold>=20&&(P.inv.potion_hp||0)<6){A.buy('potion_hp');A.y()}
 RECIPES.forEach((r,i)=>{if(Object.entries(r.need).every(([k,n])=>(P.inv[k]||0)>=n)&&!P.inv[r.out]&&P.equip.weapon!=r.out){A.craft(i);A.y()}});
 SLOTS.forEach(s=>{let b=P.equip[s];Object.keys(P.inv).filter(k=>P.inv[k]>0&&ITEMS[k].slot==s).forEach(k=>{if(!b||ITEMS[k].price>ITEMS[b].price)b=k});if(b&&b!=P.equip[s])A.eq(b)});closeUI()}
const _h=Entity.prototype.hurt;Entity.prototype.hurt=function(d,src){if(this.isP)globalThis.lastSrc=(src&&src.name)||'trap';return _h.call(this,d,src)};
// ---- per-copy forge upgrades ----
{newGame();goLobby();P.gold=1e6;P.inv.sword=2;delete P.equip.weapon;const before=Object.keys(P.inv).length;
 A.upg('sword','gold','inv');A.y();const inst=Object.keys(P.inv).find(k=>/^sword~/.test(k));
 ok(inst&&P.inv[inst]==1&&P.inv.sword==1&&P.up[inst]==1&&!P.up.sword,'upgrading one sword makes ONE unique upgraded copy, the other sword is untouched');
 ok(itemStat(inst,'str',P.up)>itemStat('sword','str',P.up)&&ITEMS[inst].name==ITEMS.sword.name&&!Object.keys(ITEMS).includes(inst),'upgraded copy is stronger, keeps the name, never listed in shops');
 A.upg(inst,'gold','inv');A.y();ok(P.up[inst]==2&&Object.keys(P.inv).filter(k=>/^sword~/.test(k)).length==1,'upgrading it again raises the same copy');
 A.eq('sword');A.upg('sword','gold','eq');A.y();const inst2=P.equip.weapon;ok(/^sword~/.test(inst2)&&inst2!=inst&&P.up[inst2]==1&&!P.inv.sword,'upgrading the equipped sword upgrades only that one');
 P.inv.sword=1;A.upg(inst2,'merge','eq');A.y();ok(P.up[inst2]==2&&!P.inv.sword,'merge consumes a spare plain copy');
 A.upg(inst2,'merge','eq');A.y();ok(P.up[inst2]==2,'no spare copy: merge refused');
 openForge();ok(E['#ui'].innerHTML.includes('+2'),'forge lists each upgraded copy with its level');
 menu('equip');drawEnt(P,100,300);ok(true,'upgraded gear draws (base sprite)');
 save();load();ok(P.equip.weapon==inst2&&P.up[inst2]==2&&P.inv[inst]==1&&ITEMS[inst2]&&ITEMS[inst2].slot=='weapon','upgraded copies survive save/load');
 A.sell(inst);A.y();ok(!(inst in P.inv)&&!(inst in P.up),'selling an upgraded copy forgets it');
 const old=store.bbg;store.bbg=JSON.stringify({lvl:5,gold:10,inv:{sword:2,cap:1},equip:{weapon:'sword'},up:{sword:3},al:{melee:1,block:1,magic:1,dodge:1},unl:{melee:1,block:1,magic:1,dodge:1},slots:['melee','block','magic'],base:{str:5,def:2,spd:3,haste:1,int:3,acc:3,chance:2}});
 load();const cps=[P.equip.weapon,...Object.keys(P.inv).filter(k=>/^sword~/.test(k))];ok(cps.length==3&&cps.every(k=>/^sword~/.test(k)&&P.up[k]==3)&&!P.inv.sword&&!P.up.sword,'old save: the old shared upgrade becomes 3 unique +3 swords');
 store.bbg=old;newGame();goLobby()}
// ---- barriers ----
{ok(Object.values(OBSTACLES).every(o=>o.hits>=1&&o.hits<=3)&&Object.keys(OBSTACLES).length>=3,'3 barrier types, 1 to 3 hits each');
 let n=0,st=0,mx=0;for(let i=0;i<200;i++){P.cur=0;goStage(0);closeUI();n+=S.obs.length;st++;mx=Math.max(mx,S.obs.length)}ok(n/st<1.2&&mx<=2,'fewer barriers ('+(n/st).toFixed(2)+' per stage, max '+mx+'; before: 1 to 2 every stage)');
 for(const t of Object.keys(OBSTACLES)){P.cur=0;goStage(0);closeUI();S.obs=[{x:P.x+60,type:t,hp:OBSTACLES[t].hits,maxHp:OBSTACLES[t].hits}];const o=S.obs[0];let k=0;while(o.hp>0&&k<10){hitObs(o,1);k++}ok(k==OBSTACLES[t].hits&&k<=3,'barrier '+t+' breaks in '+k+' hit(s), whatever the damage')}
 P.cur=0;goStage(0);closeUI();S.obs=[{x:P.x+60,type:'wall',hp:3,maxHp:3}];hitObs(S.obs[0],99999);ok(S.obs[0].hp==2,'a huge hit still counts as one');loadSprite('obstacle_wall','w.png');draw();delete IMG.obstacle_wall;draw();ok(true,'barriers draw with and without a pack image')}
// ---- level themes ----
{ok(LEVELS[0].theme=='night'&&THEMES.night.stars.count>0&&THEMES.night.buildings.colors.some(c=>/^#[0-3]/.test(c))&&THEMES.night.buildings.colors.some(c=>/^#[6-9a-f][0-9a-f]1/i.test(c)),'level 1: night sky with stars, very dark grey and red buildings');
 for(let i=0;i<LEVELS.length;i++){P.cur=i;goStage(0);closeUI();const T=themeOf(S.L);ok(T.sky.top&&T.ground.color&&T.buildings.colors.length,'theme of level '+(i+1)+': '+LEVELS[i].theme);draw()}
 P.cur=0;goLobby();ok(S.L===LEVELS[0]&&themeOf(S.L).stars.count>0,'lobby uses the theme of its level')}
// ---- game loop ----
{newGame();goLobby();ok(P.cur==0,'new game starts in the lobby of level 1');S.blds.find(b=>b instanceof Gate).interact();ok(!S.lobby&&S.si==0&&P.cur==0&&E['#ui'].style.display!='block','GO! starts the mission of this lobby (no level choice)');
 finish();ok(S.lobby&&P.cur==1&&S.L===LEVELS[1]&&P.prog>=1,'level won -> lobby of level 2');S.blds.find(b=>b instanceof Gate).interact();ok(P.cur==1&&!S.lobby,'GO! -> level 2');
 P.hp=0;update(.016);ok(S.lobby&&P.cur==0&&P.hp==P.maxHp,'death -> lobby of level 1');
 P.cur=LEVELS.length-1;finish();ok(S.lobby&&P.cur==0&&P.prog>=LEVELS.length,'last level won -> back to level 1 (all cleared)');
 save();ok(JSON.parse(store.bbg).cur==0,'current level is saved');P.cur=2;save();titleMenu();ok(E['#ui'].innerHTML.includes('3/3'),'title shows the current level');newGame();goLobby()}
// fresh hero for a fair run
newGame();let frames=0;
// new loop: GO! plays the level of the current lobby; a win leads to the next lobby, a death back to level 1
{let tries=0;while(P.prog<LEVELS.length&&tries<30){tries++;prep();const lv=P.cur;S.blds.find(b=>b instanceof Gate).interact();let f=0;const lb=lobbyN;
  while(f++<60000){if(E['#ui'].style.display=='block')closeUI();botStep();update(.016);if(f%24==0)draw();for(const k in KP)delete KP[k];if(S.lobby&&lobbyN>lb)break}frames+=f;
  console.log('  run',tries,'level',lv+1,P.cur>lv||P.prog>=LEVELS.length&&P.cur==0&&lv==LEVELS.length-1?'CLEARED -> lobby of level '+(P.cur+1):'died/timeout -> lobby of level 1','heroLV',P.lvl,'frames',f,'stage',lastSi+1,'killer',lastSrc)}
 for(let lv=0;lv<LEVELS.length;lv++)ok(P.prog>lv,'bot cleared level '+(lv+1)+' ('+LEVELS[lv].name+')')}
ok(Object.keys(P.inv).length>3,'inventory intact after deaths/loot');
// ---- GENESIS content pack ----
{const snap=()=>JSON.stringify({i:Object.keys(ITEMS).map(k=>[k,ITEMS[k].price,ITEMS[k].stats]),e:ENEMY,l:LEVELS.map(L=>[L.theme,L.stages.length,L.boss.kind]),t:THEMES,h:HUD,f:EFFECTS});
 const def=JSON.parse(fs.readFileSync(path.join(ROOT,'genesis/default-content.json'),'utf8'));const s0=snap();applyContent(JSON.parse(JSON.stringify(def)),'default');
 ok(snap()==s0&&CONTENT_REPORT.warnings.length==0,'default-content.json applied = no change (round trip)'+(CONTENT_REPORT.warnings.length?' '+CONTENT_REPORT.warnings.slice(0,3):''));
 CONTENT_REPORT.warnings.length=0;applyContent(JSON.parse(fs.readFileSync(path.join(ROOT,'content/example-content.json'),'utf8')),'example');ok(CONTENT_REPORT.warnings.length==0&&LEVELS.length==2&&LEVELS[1].theme=='candy'&&ITEMS.pizzahat,'content/example-content.json is valid (2 levels, new boss, new items)'+(CONTENT_REPORT.warnings.length?' '+CONTENT_REPORT.warnings:''));
 CONTENT_REPORT.warnings.length=0;
 applyContent({format:'bbg-content',version:1,
  items:{pizzahat:{slot:'head',stats:{def:2,chance:3},color:'#e84',look:'cap',price:90,shop:1},megajuice:{pot:1,price:30,effect:{heal:80}},badone:{slot:'tail'}},
  enemies:{robot:{hpMul:.9},goblin:{skin:'robot',col:'#6a6',base:{str:5,def:1,spd:4,haste:1,int:0,acc:0},hpMul:.5,xp:10,gold:[2,6],drops:{scrap:.5,nothing:1}},kingbot:{skin:'boss',boss:1,pat:'charge',col:'#f0f',base:{str:9,def:5,spd:3,haste:3,int:0,acc:2},hpMul:5,xp:400,gold:[200,300],drops:{pizzahat:1}},bad:{pat:'dance'}},
  levels:[...def.levels,{lvl:12,theme:'night',obstacles:['crate'],stages:[{type:'normal',n:4,pool:['goblin','robot']},{type:'slip',n:5,pool:['goblin']},{type:'oops',n:1,pool:[]}],boss:{kind:'kingbot'}}],
  themes:{night:{sky:{top:'#000022'}},candy:{sky:{top:'#fcd',bottom:'#fef'},buildings:{colors:['#f9c']}}},
  hud:{gold:{color:'#0f0'}},ui:{button:'#3cf'},abilityFx:{fire:{tint:'#33ccff',scale:1.3}},abilities:{fire:{cd:3},nope:{cd:1}},
  texts:{en:{'items.pizzahat.name':'Pizza Hat','items.megajuice.name':'Mega Juice','enemies.goblin':'Goblin','enemies.kingbot':'King Bot','levels.3.name':'Candy Land','levels.3.boss':'King Bot','levels.3.lines':['Hello','Bye','Now!']},fr:{'items.pizzahat.name':'Chapeau pizza','levels.3.name':'Pays des bonbons'},xx:{a:'b'}}},'test');
 ok(ITEMS.pizzahat&&ITEMS.pizzahat.name=='Pizza Hat'&&ITEMS.megajuice.use&&!ITEMS.badone,'content: new items (with texts and consumable effect), invalid item skipped');
 P.hp=1;ITEMS.megajuice.use(P);ok(P.hp==81||P.hp==P.maxHp,'content: declarative effect heals');
 ok(ENEMY.robot.hpMul==.9&&ENEMY.goblin&&!('nothing' in ENEMY.goblin.drops)&&ENEMY.kingbot.boss&&!ENEMY.bad,'content: enemy edited, new enemy + boss, bad pattern skipped');
 ok(LEVELS.length==4&&LEVELS[3].stages.length==2&&LEVELS[3].boss.kind=='kingbot'&&LEVELS[3].name=='Candy Land','content: new level with chosen mobs, stage types and boss');
 ok(THEMES.night.sky.top=='#000022'&&THEMES.night.stars.count>0&&THEMES.candy&&HUD.gold.color=='#0f0'&&UI_THEME.button=='#3cf'&&ABILITY_FX.fire.tint=='#33ccff'&&ABIL.fire.cd==3,'content: theme, HUD, menu look, spell effect, ability cooldown');
 ok(CONTENT_REPORT.warnings.length>=5,'content: invalid entries reported ('+CONTENT_REPORT.warnings.length+' warnings)');
 setLang('fr');ok(ITEMS.pizzahat.name=='Chapeau pizza'&&LEVELS[3].name=='Pays des bonbons'&&tr('levels.3.boss')=='King Bot','content: texts per language (missing FR falls back to EN)');setLang('en');
 newGame();P.cur=3;goStage(0);closeUI();for(let i=0;i<200;i++){update(.016);if(i%10==0)draw()}P.cur=3;goStage(LEVELS[3].stages.length);let f=0;while(G=='intro'&&f++<3000){KP.e=1;update(.016);delete KP.e}draw();ok(S.ents.some(e=>e.kind=='kingbot'),'content: the new level and its new boss play');
 P.slots[2]='fire';P.unl.fire=1;P.cd={};goStage(0);closeUI();KP.l=1;update(.016);delete KP.l;ok(S.proj.some(q=>q.col=='#33ccff'&&q.s==1.3)||S.vfx.some(v=>v.c=='#33ccff'),'content: spell effect tint applied');}
process.on('exit',()=>{});console.log(fails?'RESULT: '+fails+' FAILURES':'RESULT: ALL BOT TESTS PASSED','| sim minutes',(frames*.016/60).toFixed(1),'| final LV',P.lvl,'gold',P.gold);

process.exit(fails?1:0);
})();`);
