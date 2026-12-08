// Exports the game's current look to PNG sprite sheets, icons and building sprites.
// Usage (from the project root):  node tools/export-sprites.js [project-root] [out-folder]
//   defaults: project root = folder above tools/, out folder = <root>/sprites
// Needs: npm i playwright && npx playwright install chromium
// The game is made of ES modules; this tool rebuilds them into one classic script (tests/lib/bundle.js)
// so it can reach every drawing function by name, and serves the folder on a local port.
let pw;try{pw=require('playwright')}catch(e){pw=require('/home/claude/.npm-global/lib/node_modules/playwright')}
const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..')),OUT=path.resolve(process.argv[3]||path.join(ROOT,'sprites'));
const save=(rel,dataUrl)=>{const f=path.join(OUT,rel);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,Buffer.from(dataUrl.split(',')[1],'base64'))};
const {bundle}=require(path.join(ROOT,'tests/lib/bundle.js'));
const PAGE=fs.readFileSync(path.join(ROOT,'index.html'),'utf8').replace(/<script type="module"[^>]*><\/script>/g,'')
 .replace('</body>','<script>'+bundle(ROOT).code.replace(/<\/script/gi,'<\\/script')+'</script></body>');
const MIME={'.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png'};
const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/__export.html'){r.writeHead(200,{'content-type':'text/html'});r.end(PAGE);return}
 fs.readFile(path.join(ROOT,u),(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':MIME[path.extname(u)]||'application/octet-stream'});r.end(d)})}).listen(0);
(async()=>{
 const b=await pw.chromium.launch(),pg=await b.newPage({viewport:{width:900,height:600}});
 await pg.route('**/*',r=>{const u=r.request().url();(u.startsWith('http://localhost')&&!u.includes('/sprites/'))?r.continue():r.abort()}); // export from the DRAWN art: never load the existing sprite pack
 pg.on('pageerror',e=>console.log('page error:',e.message));
 await pg.goto('http://localhost:'+srv.address().port+'/__export.html',{waitUntil:'domcontentloaded'});await pg.waitForTimeout(800);
 await pg.evaluate(()=>{
  if(!P)P={x:-9999,y:0,gz:385,jh:0};BOIL=0; // fixed wobble so frames are stable
  const mk=(w,h)=>{const q=document.createElement('canvas');q.width=w;q.height=h;return q};
  const ROWS=['idle','walk','attack','hurt'],NF={idle:4,walk:6,attack:4,hurt:2};
  const st=(a,k)=>a=='idle'?{vx:0,t:k*.5236,swing:0,lean:0}:a=='walk'?{vx:100,t:k*.0748,swing:0,lean:0}:a=='attack'?{vx:0,t:0,swing:.25*(1-k/4),lean:0}:{vx:0,t:0,swing:0,lean:-(.1+.08*k)};
  const BASE={hero:()=>({skin:'hero',equip:{}}),citizen:()=>({skin:'citizen',equip:{}}),robot:()=>({skin:'robot',col:'#fff'}),flyer:()=>({skin:'flyer',col:'#fff'}),pinata:()=>({skin:'pinata'}),boss:()=>({skin:'boss',boss:1,col:'#fff'})};
  const sheet=(name,eq)=>{const d=SHEETDIM[name]||SHEETDIM.hero,cv=mk(d.fw*6,d.fh*4),x=cv.getContext('2d');
   ROWS.forEach((a,r)=>{for(let k=0;k<NF[a];k++){const s=st(a,k),e={...BASE[name](),face:1,hit:0,noShadow:1,t:s.t,vx:s.vx,swing:s.swing,blockT:0,jh:0};if(eq)e.equip=eq;
     x.save();x.translate(k*d.fw+d.ax,r*d.fh+d.ay);if(s.lean)x.rotate(s.lean);drawEnt(e,0,0,1,x);x.restore()}});return cv};
  const diff=(A,B)=>{const w=A.width,h=A.height,a=A.getContext('2d').getImageData(0,0,w,h),b=B.getContext('2d').getImageData(0,0,w,h),o=mk(w,h),ox=o.getContext('2d'),od=ox.createImageData(w,h);
   for(let i=0;i<a.data.length;i+=4){if(a.data[i+3]>0&&(b.data[i+3]==0||a.data[i]!=b.data[i]||a.data[i+1]!=b.data[i+1]||a.data[i+2]!=b.data[i+2])){od.data[i]=a.data[i];od.data[i+1]=a.data[i+1];od.data[i+2]=a.data[i+2];od.data[i+3]=a.data[i+3]}}ox.putImageData(od,0,0);return o};
  const bld=(b,w,h)=>{const cv=mk((w+40)*2,(h+70)*2),x=cv.getContext('2d'),o=c;x.scale(2,2);x.translate(0,(h+60)-BY);b.x=(w+40)/2;b.name='';cam=0;c=x;try{b.draw()}finally{c=o}return cv};
  const icoHi=k=>{const src=ico.toString().replace('cv2.width=cv2.height=32','cv2.width=cv2.height=64').replace('c.translate(16,29);c.scale(.55,.55)','c.translate(32,58);c.scale(1.1,1.1)');delete ICO[k];const h=new Function('return '+src)()(k);return h.match(/src="([^"]+)"/)[1]};
  window.__ex={sheet,diff,bld,icoHi,mk,out:{}};
 });
 const names=['hero','citizen','robot','flyer','pinata','boss'],pack={sheets:{},sprites:{}};
 for(const n of names){save(n+'_sheet.png',await pg.evaluate(n=>__ex.sheet(n).toDataURL(),n));pack.sheets[n]=n+'_sheet.png'}
 const gear=await pg.evaluate(()=>Object.keys(ITEMS).filter(k=>ITEMS[k].slot));
 for(const id of gear){const u=await pg.evaluate(id=>{const sl=ITEMS[id].slot;return __ex.diff(__ex.sheet('hero',{[sl]:id}),__ex.sheet('hero',{})).toDataURL()},id);save(`gear/item_${id}.png`,u);pack.sheets['item_'+id]=`gear/item_${id}.png`}
 const ids=await pg.evaluate(()=>Object.keys(ITEMS));
 for(const id of ids){save(`icons/${id}.png`,await pg.evaluate(id=>__ex.icoHi(id),id));pack.sprites['icon_'+id]=`icons/${id}.png`}
 const bl=[['shop','new Shop(0)',100,120],['arcade','new Arcade(0)',100,120],['house','new House(0)',100,120],['gate','new Gate(0)',80,120],['church','new Church(0)',110,90],['forge','new Blacksmith(0)',110,100]];
 for(const [k,ctor,w,h] of bl){save(`buildings/${k}.png`,await pg.evaluate(([c_,w,h])=>__ex.bld(eval(c_),w,h).toDataURL(),[ctor,w,h]));pack.sprites[k]=`buildings/${k}.png`}
 for(const o of [0,1]){const k=o?'chest_open':'chest';save(`buildings/${k}.png`,await pg.evaluate(o=>{const ch=new Chest(0,1);ch.open=o;return __ex.bld(ch,36,0).toDataURL()},o));pack.sprites[k]=`buildings/${k}.png`}
 fs.writeFileSync(path.join(OUT,'pack.json'),JSON.stringify(pack,null,1));
 // overview contact sheet
 save('_overview.png',await pg.evaluate(()=>{
  const cv=__ex.mk(1800,2400),x=cv.getContext('2d'),o=c;x.fillStyle='#e9e0cc';x.fillRect(0,0,1800,1500);x.fillStyle='#000';x.font='bold 26px Arial';x.fillText('BLACK BOY GO! — sprite overview (generated from the game)',20,34);x.font='13px Arial';
  const lab=(t,px,py)=>{x.fillStyle='#000';x.fillText(t,px,py)},cell=(e,px,py,sc,t)=>{e.noShadow=0;x.save();x.translate(px,py);x.scale(sc,sc);drawEnt(e,0,0,1,x);x.restore();lab(t,px-40,py+16)};
  lab('Hero base sheet (rows: idle 4, walk 6, attack 4, hurt 2)',20,60);x.drawImage(__ex.sheet('hero'),20,70,780,400);
  lab('Citizen sheet',830,60);x.drawImage(__ex.sheet('citizen'),830,70,780,400);
  lab('Enemies (real look incl. colour)',20,500);let px=70,py=640;Object.keys(ENEMY).forEach(k=>{const e=new Enemy(k,5);e.face=1;e.t=0;cell(e,px,py,.8,ENEMY[k].name.slice(0,14));px+=110;if(px>1700){px=70;py+=170}});
  lab('Boss sets worn by the hero',20,py+60);px=80;py+=190;Object.keys(SETS).forEach(k=>{const eq={};setPieces(k).forEach(i=>{if(ITEMS[i].slot!='weapon'||!eq.weapon)eq[ITEMS[i].slot]=i});cell({skin:'hero',equip:eq,face:1,t:0,vx:0,swing:0,hit:0},px,py,.95,SETS[k].name);px+=170});
  lab('Buildings',20,py+40);px=20;const yy=py+60;[['shop','new Shop(0)',100,120],['arcade','new Arcade(0)',100,120],['house','new House(0)',100,120],['gate','new Gate(0)',80,120],['church','new Church(0)',110,90],['forge','new Blacksmith(0)',110,100]].forEach(([k,c_,w,h])=>{const q=__ex.bld(eval(c_),w,h);x.drawImage(q,px,yy,q.width,q.height);lab(k,px,yy+q.height+14);px+=q.width+30});
  lab('Item icons',20,yy+440);let ix=20,iy=yy+455;Object.keys(ITEMS).forEach(k=>{const im=new Image();im.src=__ex.icoHi(k);x.drawImage(im,ix,iy,48,48);ix+=54;if(ix>1760){ix=20;iy+=56}});
  const fin=__ex.mk(1800,iy+80);fin.getContext('2d').drawImage(cv,0,0);return fin.toDataURL()}));
 await b.close();srv.close();console.log('exported',Object.keys(pack.sheets).length,'sheets,',Object.keys(pack.sprites).length,'sprites ->',OUT);
})().catch(e=>{console.error(e);process.exit(1)});
