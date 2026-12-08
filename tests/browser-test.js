// BROWSER TEST — run from the project root:  node tests/browser-test.js   (needs: npm i playwright && npx playwright install chromium)
// Real-browser smoke test of the ES modules: serves out/, loads index.html in Chromium (desktop + phone),
// checks console errors, starts a new game, moves/attacks with the keyboard, opens menus, saves.
let pw;try{pw=require('playwright')}catch(e){pw=require('/home/claude/.npm-global/lib/node_modules/playwright')}const {chromium}=pw;
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(8765);
(async()=>{let fails=0;const ok=(c,m)=>{console.log(c?'ok  ':'FAIL',m);if(!c)fails++};
 const b=await chromium.launch();
 for(const mode of ['desktop','phone']){
  const ctx=await b.newContext(mode=='phone'?{viewport:{width:844,height:390},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:720}});
  const pg=await ctx.newPage();const errs=[];
  pg.on('pageerror',e=>errs.push('pageerror '+e.message));pg.on('console',m=>{if(m.type()=='error'&&!/fonts\.g|unpkg|ERR_|Failed to load resource/.test(m.text()+m.location().url))errs.push('console '+m.text())});
  await pg.route(/fonts\.googleapis|fonts\.gstatic|unpkg\.com/,r=>r.abort());
  await ctx.addInitScript(()=>{window.__pad={id:'Fake pad',on:false,connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};Object.defineProperty(navigator,'getGamepads',{value:()=>window.__pad.on?[window.__pad]:[],configurable:true})});
  await pg.goto('http://localhost:8765/index.html');await pg.waitForTimeout(800);
  const st=()=>pg.evaluate(async()=>{const s=await import('./src/core/state.js');return {G:s.G,x:s.P&&s.P.x,lvl:s.P&&s.P.lvl,stage:!!(s.S&&s.S.stage),ui:document.querySelector('#ui').style.display,title:document.title,font:getComputedStyle(document.body).fontFamily,tfont:getComputedStyle(document.querySelector('button')||document.body).fontFamily}});
  let s=await st();ok(s.G=='title'&&s.title=='Black Boy Go!',mode+': title screen up, page title from config');
  // ---- language: pick French on the title screen, it must stay after a reload
  await pg.evaluate(()=>window.A.lang());await pg.click('#ask button[lang="fr"]');await pg.waitForTimeout(150);
  let fr=await pg.evaluate(()=>({btn:document.querySelector('#ui button.big').textContent,lang:document.documentElement.lang,saved:localStorage.getItem('bbg_lang')}));
  ok(/JOUER|CONTINUER/.test(fr.btn)&&fr.lang=='fr'&&fr.saved=='fr',mode+': title menu switches to French ('+fr.btn.trim()+')');
  await pg.reload();await pg.waitForTimeout(700);fr=await pg.evaluate(()=>document.querySelector('#ui button.big').textContent);ok(/JOUER|CONTINUER/.test(fr),mode+': French kept after reload');
  await pg.evaluate(()=>window.A.lang());await pg.click('#ask button[lang="en"]');await pg.waitForTimeout(150);

  ok(/Comic Neue/.test(s.font)&&/Anton/.test(s.tfont),mode+': body + title fonts from identity config');
  const btn=await pg.$$eval('#ui button',bs=>bs.map(b=>b.textContent));ok(btn.length>0,mode+': title menu buttons: '+btn.join(' | ').slice(0,80));
  await pg.evaluate(()=>{const b=[...document.querySelectorAll('#ui button')].find(b=>/new|start|play/i.test(b.textContent));b&&b.click()});await pg.waitForTimeout(300);
  await pg.evaluate(()=>{const b=[...document.querySelectorAll('#ask button')].find(b=>/erase|yes/i.test(b.textContent));b&&b.click()});await pg.waitForTimeout(300);
  s=await st();ok(s.G=='play'&&s.ui!='block',mode+': new game -> lobby');
  const x0=s.x;
  if(mode=='desktop'){await pg.keyboard.down('d');await pg.waitForTimeout(700);await pg.keyboard.up('d');}
  else{const j=await pg.$('#joy');ok(!!j,'phone: joystick present');const bb=await j.boundingBox();await pg.evaluate(({x,y})=>{const j=document.querySelector('#joy');const t=new Touch({identifier:1,target:j,clientX:x,clientY:y});j.dispatchEvent(new TouchEvent('touchstart',{touches:[t],changedTouches:[t],bubbles:true,cancelable:true}))},{x:bb.x+bb.width,y:bb.y+bb.height/2});await pg.waitForTimeout(700);await pg.evaluate(()=>{const j=document.querySelector('#joy');const t=new Touch({identifier:1,target:j,clientX:0,clientY:0});j.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[t],bubbles:true,cancelable:true}))})}
  s=await st();ok(s.x>x0+50,mode+': player walks right ('+(x0|0)+' -> '+(s.x|0)+')');
  await pg.keyboard.press('j');await pg.keyboard.press(' ');await pg.waitForTimeout(200);
  await pg.keyboard.press('m');await pg.waitForTimeout(200);s=await st();ok(s.ui=='block',mode+': M opens menu');
  for(const t of ['tree','stats','items','loadout','equip'])await pg.evaluate(t=>window.menu(t),t);
  await pg.evaluate(()=>{const b=[...document.querySelectorAll('#ui .nav button')];b.forEach(x=>x.click())});
  await pg.evaluate(()=>window.closeUI());s=await st();ok(s.ui!='block',mode+': menus via inline onclick + close');
  await pg.evaluate(async()=>{const sc=await import('./src/game/stage-flow.js');sc.startStage(0,0)});await pg.waitForTimeout(1500);
  s=await st();ok(s.G=='play'&&s.stage,mode+': stage 1 starts');
  const miss=await pg.evaluate(async()=>{const st=await import('./src/core/state.js'),pm=await import('./src/ui/party-menu.js');const found=new Set();const grab=()=>document.querySelectorAll('[onclick]').forEach(e=>found.add(e.getAttribute('onclick')));
   (await import('./src/game/scenes.js')).goLobby();const shop=st.S.blds.find(b=>b.constructor.name=='Shop');
   const steps=[()=>window.menu('equip'),()=>window.menu('loadout'),()=>window.menu('tree'),()=>window.menu('stats'),()=>window.menu('items'),()=>window.openArcade('craft'),()=>window.openArcade('dismantle'),()=>window.openArcade('boss'),()=>window.openShop(shop,'buy'),()=>window.openShop(shop,'sell'),async()=>(await import('./src/ui/forge-menu.js')).openForge(),()=>(window.A.buy('potion_hp')),()=>pm.openParty()];
   for(const f of steps){try{await f()}catch(e){found.add('ERR '+e.message)}grab()}
   window.closeUI();document.querySelector('#ask').style.display='none';
   const bad=[];found.forEach(h=>{if(h.startsWith('ERR')){bad.push(h);return}const id=(h.match(/^[A-Za-z_$][\w$]*/)||[])[0];if(id&&typeof window[id]==='undefined')bad.push(h)});return {n:found.size,bad}});
  ok(miss.bad.length==0,mode+': all '+miss.n+' inline onclick handlers resolve'+(miss.bad.length?' -> '+miss.bad.join(' | '):''));
  // ---- controls: keyboard remap in the real CONTROLS menu
  await pg.evaluate(async()=>{(await import('./src/game/scenes.js')).goLobby();window.menu('controls')});
  await pg.click('button[onclick="CA.key(\'jump\')"]');await pg.keyboard.press('p');
  let bk=await pg.evaluate(async()=>{const b=await import('./src/input/bindings.js');return {j:b.BIND.keys.jump,saved:JSON.parse(localStorage.getItem('bbg_controls')||'{}').keys?.jump,label:document.querySelector('button[onclick="CA.key(\'jump\')"]').textContent}});
  ok(bk.j=='p'&&bk.saved=='p'&&/P/.test(bk.label),mode+': remap jump to P in CONTROLS (saved, label updated)');
  await pg.evaluate(()=>{window.CA.reset();window.closeUI()});
  if(mode=='desktop'){
   const btn=(i,v)=>pg.evaluate(([i,v])=>{const b=window.__pad.buttons[i];b.pressed=v;b.value=v?1:0},[i,v]);
   await pg.evaluate(()=>{window.__pad.on=true});await pg.waitForTimeout(100);
   await btn(9,1);await pg.waitForTimeout(120);await btn(9,0);await pg.waitForTimeout(120);
   s=await st();ok(s.ui=='block',mode+': gamepad Start opens the menu');
   await btn(15,1);await pg.waitForTimeout(80);await btn(15,0);await pg.waitForTimeout(80);await btn(15,1);await pg.waitForTimeout(80);await btn(15,0);await pg.waitForTimeout(80);
   const foc=await pg.evaluate(()=>{const f=document.querySelector('#ui .padfocus');return f&&f.textContent});ok(!!foc,mode+': D-pad moves a highlight over menu buttons ('+foc+')');
   await btn(0,1);await pg.waitForTimeout(80);await btn(0,0);await pg.waitForTimeout(150);
   await btn(1,1);await pg.waitForTimeout(80);await btn(1,0);await pg.waitForTimeout(150);
   s=await st();ok(s.ui!='block',mode+': gamepad B closes the menu');
   const x1=s.x;await pg.evaluate(()=>{window.__pad.axes[0]=1});await pg.waitForTimeout(600);await pg.evaluate(()=>{window.__pad.axes[0]=0});await pg.waitForTimeout(100);
   s=await st();ok(s.x>x1+50,mode+': left stick walks ('+(x1|0)+' -> '+(s.x|0)+')');
   const lab=await pg.evaluate(async()=>(await import('./src/input/bindings.js')).keyName('act'));ok(lab=='RT',mode+': hints show gamepad buttons while the pad is used');
   await pg.evaluate(()=>{window.__pad.on=false});await pg.waitForTimeout(100)}
  else{
   await pg.evaluate(()=>window.CA.hand());const jr=await pg.evaluate(()=>{const j=document.querySelector('#joy').getBoundingClientRect();return j.left>innerWidth/2});
   ok(jr,mode+': left-handed puts the joystick on the right');await pg.evaluate(()=>window.CA.reset());
   const jl=await pg.evaluate(()=>document.querySelector('#joy').getBoundingClientRect().left<innerWidth/2);ok(jl,mode+': reset puts it back on the left')}
  // French screenshots of the main screens (layout check)
  await pg.evaluate(async()=>{(await import('./src/i18n/i18n.js')).setLang('fr');(await import('./src/game/scenes.js')).goLobby();window.closeUI()});await pg.waitForTimeout(400);await pg.screenshot({path:'/tmp/fr-'+mode+'-lobby.png'});
  for(const t of ['equip','tree','controls']){await pg.evaluate(t=>window.menu(t),t);await pg.waitForTimeout(150);await pg.screenshot({path:'/tmp/fr-'+mode+'-'+t+'.png'})}
  await pg.evaluate(async()=>{window.closeUI();(await import('./src/i18n/i18n.js')).setLang('en')});
  await pg.evaluate(async()=>{const m=await import('./src/save/save.js');m.save()});const sv=await pg.evaluate(()=>localStorage.getItem('bbg'));ok(sv&&JSON.parse(sv).lvl>=1,mode+': save written to localStorage "bbg"');
  
  ok(errs.length==0,mode+': no JS errors'+(errs.length?' -> '+errs.slice(0,3).join(' || '):''));
  await ctx.close()}
 await b.close();srv.close();console.log(fails?'BROWSER TEST FAILED':'BROWSER TEST PASSED');process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e);process.exit(1)});
