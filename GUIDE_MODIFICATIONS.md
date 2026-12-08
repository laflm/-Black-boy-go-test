# Black Boy Go! — Modification guide (step by step, with examples)

The game is split into **ES modules** under `src/` (one feature per file). Every file starts with a one-line
comment saying what it holds. Values you are expected to tune live in `src/config/` (settings) and `src/data/`
(content tables).

**After every change, run the tests from the project root:**

```bash
node tests/bot-test.js            # bot plays all 6 levels + checks every menu → "ALL BOT TESTS PASSED"
TOUCH=1 node tests/bot-test.js    # same with the phone controls (joystick + buttons)
node tests/browser-test.js        # real Chromium, desktop + phone (needs: npm i playwright && npx playwright install chromium)
```

To play locally: `python3 -m http.server 8000` in the project folder, then open http://localhost:8000.
ES modules do not load from a double-clicked `index.html` (file://).

---

## 0. Where is what

| I want to change… | File |
|---|---|
| Title, colors, fonts (identity) | `src/config/identity.js` |
| Default controls: keys (AZERTY), gamepad buttons, touch layout | `src/config/controls.js` (remap screen: `src/ui/controls-menu.js`) |
| Player start kit, revive rules, stat list, XP curve, upgrade costs | `src/config/gameplay.js` |
| Save key / saved fields | `src/config/save.js` |
| Volume | `src/config/audio.js` |
| Online send rates | `src/config/network.js` |
| HUD symbols | `src/config/hud.js` |
| Screen size, ground lanes | `src/config/screen.js` |
| Sprite contract (`SLOTS`, `LAYER`, `ANIMS`, `SHEETDIM`) | `src/config/asset-contract.js` (**do not rename**) |
| Items / sets / recipes | `src/data/items.js`, `src/data/sets.js`, `src/data/recipes.js` |
| Enemies / boss behaviours | `src/data/enemies.js`, `src/enemies/patterns.js` |
| Levels / stage mechanics / hints | `src/data/levels.js`, `src/levels/stage-types.js`, `src/data/hints.js` |
| Abilities / skill tree | `src/abilities/abilities.js`, `src/data/skill-tree.js` |
| Character drawings (skins, gear looks) | `src/render/skins.js`, `src/render/body-deco.js` |
| Buildings | `src/buildings/*.js` (+ placement in `src/game/scenes.js`) |
| Menus | `src/ui/*.js` (button actions in `src/ui/actions.js`) |
| Sounds / music | `src/audio/sfx.js`, `src/audio/music.js` |
| Online play | `src/multiplayer/*.js` |
| Page layout / menu CSS | `styles/main.css` |

### Rules of the module system (read once)
- A module uses another module's value with an `import { NAME } from './file.js'` line at its top.
  If you use a new name in a file, add it to that file's import line (the browser console says
  `NAME is not defined` if you forget).
- **Shared game state** (`G` screen, `S` scene, `P` player, `cam`, `shake`…) lives in `src/core/state.js`.
  You can change its *properties* anywhere (`P.gold += 10`), but to *replace* it from another file use the
  setter: `setP(new Player({}))`, `setG('play')`, `setShake(10)`. Same for `c` (`setC`), `R` (`setR`), `BOIL` (`setBOIL`),
  the mute flags (`setMuteS`, `setMuteM`).
- **Menu buttons** are HTML strings with `onclick="..."`. Those run in the global scope, so any function they call
  must be listed in `src/ui/inline-handlers.js`. Easiest: add your action to the `A` object in
  `src/ui/actions.js` (already global) and write `onclick="A.myAction()"`. The CONTROLS screen uses `CA` the same way.
- **New file?** Add `import './folder/my-file.js';` to `src/main.js`, then run `node tools/update-sw.js bbg-vN`
  (adds every file to the offline cache list of `service-worker.js` and bumps its version).

---

## 1. Identity (colors, title, fonts) — `src/config/identity.js`
```js
export const IDENTITY={
 title:'Black Boy Go!',              // browser tab + update prompt
 titleLines:['BLACK BOY','GO!'],     // big title, 2 lines
 titleColors:['#fff','#fd3'],
 colors:{bg:'#1d1b2e',fg:'#fff',panel:'#2c2846',accent:'#e33',titleSkyTop:'#2d2a55',titleSkyBottom:'#7a5a8a',titleGround:'#b89c78'},
 fonts:{title:"Anton,Impact,'Arial Black',sans-serif",body:"'Comic Neue','Comic Sans MS',cursive"}};
```
**Example — rename the game and use a green panel:** `title:'Shincao Brawl'`, `titleLines:['SHINCAO','BRAWL']`,
`colors:{...,panel:'#1e3b2a'}`. Colors and fonts are pushed into the CSS variables `--bg --fg --pn --ac --font-title
--font-body` at start-up (`src/core/apply-identity.js`), so menus follow automatically.
To use another web font, also change the Google Fonts `<link>` in `index.html`. The install name/colors of the PWA are
in `manifest.webmanifest` and `<meta name="theme-color">` in `index.html`.

## 2. Controls: touch, keyboard, gamepad — `src/config/controls.js`
The game never reads a key directly: it asks `down('jump')` / `press('jump')` (`src/input/keyboard.js`), and three
devices feed those **actions**: keyboard (`KEYS`), touch (`TOUCH.buttons` + joystick), gamepad (`PAD`).
Actions: `left right up down jump a1 a2 a3 sp use next act menu mute` (`ACTIONS`, names in `ACTION_NAMES`).

**Players remap everything in-game**: menu (M / ☰ / Start) → **CONTROLS** tab, or **🎮 Controls** on the title screen.
Click a ⌨️ or 🎮 button, then press the new key / gamepad button (Esc cancels). If that key is already used, the two
actions swap. Touch: button size (70–140 %) and left-handed mode. Choices are saved in localStorage `bbg_controls`
(separate from the game save `bbg`). "Reset all controls" restores the defaults below.

**Change a default key:** `KEYS={...,sp:'u'}` (values are `KeyboardEvent.key` in lower case: `' '` = space,
`'arrowleft'`, `'enter'`…). Arrow keys always move (`KEYS_ALT`). Keys players may not take: `KEYS_RESERVED`.

**Change a default gamepad button:** `PAD={...,jump:1}` (standard mapping: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT,
8 Back, 9 Start, 12–15 D-pad). Stick dead zone: `PAD_STICK.deadzone`. In menus the D-pad/stick moves a yellow
highlight, `PAD_MENU.confirm` (A) clicks, `PAD_MENU.back` (B) closes, Start opens/closes the menu.

**Change the touch layout:** `TOUCH.buttons` = `[label, action, right px, bottom px, size px, ability slot]`.
Example — bigger jump button: `['JMP','jump',104,96,70]`. Add a mute button: `['🎵','mute',190,182,44]`.
Joystick: `TOUCH.joySize`, `TOUCH.joyThreshold` (0..1). Size limits: `TOUCH.scaleMin/scaleMax`.

**Add a new action** (example: taunt on T / button R3):
1. `ACTIONS` add `'taunt'`, `ACTION_NAMES.taunt='Taunt'`, `KEYS.taunt='t'`, `PAD.taunt=11`, optionally a touch button `['😜','taunt',...]`.
2. Use it in the game: `if(press('taunt'))say('Come at me!')` (e.g. in `Player.update`, `src/entities/player.js`).
It appears in the CONTROLS menu automatically.

**On-screen key hints** (`[E]`, `J K L` under the skills, title help line) come from `keyName(action)` /
`controlsHint()` in `src/input/bindings.js`: they follow the remaps and switch to gamepad names (X, RT…) when a
gamepad is used, or to the touch button labels on phones.

## 3. Add an item — `src/data/items.js`
```js
pizza:{name:'Pizza Hat',slot:'head',stats:{def:2,chance:3},color:'#e84',look:'cap',price:90,shop:1},
```
- `slot`: one of `SLOTS` (weapon, shield, head, body, foot, talisman). `shop:1` = sold in shops.
- Potion: `potion_x:{name:'Mega Juice',use:e=>heal(e,80),price:30,pot:1,desc:'+80 HP'}`.
- Material: `gem:{name:'Gem',mat:1,price:50}`.
- Item that grants an ability: `abil:'dash'`.
- Craft it: in `src/data/recipes.js` add `{out:'pizza',lv:2,need:{scrap:5,cog:2}}` (`lv` = bosses beaten).
- Drop it: in `src/data/enemies.js`, `drops:{pizza:.1}` on an enemy.
- Custom sprite: put `sprites/gear/item_pizza.png` + `sprites/icons/pizza.png` and list them in `sprites/pack.json`.
- New look drawn by code: in `src/render/skins.js` (head branch) add `else if(k=='pizza'){...}` and use `look:'pizza'`.

**Boss set:** give items `set:'myset'`, add `myset:{name:'My Set',abil:'myult'}` to `SETS` and `myset:'core6'` to
`SETCORE` (`src/data/sets.js`), and write `ABIL.myult` (section 6).

## 4. Add an enemy — `src/data/enemies.js`
```js
goblin:{name:'Goblin',skin:'robot',col:'#6a6',base:{str:5,def:1,spd:4,haste:1,int:0,acc:0},hpMul:.5,xp:10,gold:[2,6],drops:{scrap:.5}},
```
Then put `'goblin'` in a stage pool (section 5). Behaviour: `pat:'wander'` uses `PAT.wander` from
`src/enemies/patterns.js`; write your own:
```js
// src/enemies/patterns.js, inside PAT
hopper(e,dt){e.pt=(e.pt??1)-dt;if(e.pt<=0){e.pt=1.5;e.jv=500}return false}, // return true = you control movement
```
Other flags: `guard:1` (blocks from the front), `split:1` (splits on death), `boss:1`.
A one-time hint when it first appears: `goblin:'Goblins hop!'` in `src/data/hints.js` (`HINTS`).

## 5. Add a level — `src/data/levels.js`
```js
{name:'Candy Land',lvl:20,sky:['#fcd','#fef'],
 stages:[stg('normal',10,['goblin','robot']),stg('pinata',0,null,{len:1800}),stg('normal',12,['goblin'],{shop:1})],
 boss:{kind:'boss',name:'Sugar Bot',lines:['Sweet dreams, hero.','Your teeth are mine!']}},
```
`stg(type, enemyCount, enemyPool, extras)`. Stage types live in `src/levels/stage-types.js`:
```js
wind:{name:'Gale',rules:'Wind pushes you!',bonus:1,init(S){},update(S,dt){P.x-=40*dt},draw(){}},
```
then `stg('wind',8,['robot'])` (a rules popup appears automatically for `bonus:1`). Chests and walls are placed in
`goStage0()` in `src/game/scenes.js`.

## 6. Add an ability — `src/abilities/abilities.js` + `src/data/skill-tree.js`
```js
ABIL.zap={name:'Zap',icon:'⚡',cd:4,run(e,l){proj(e,e.stat('int')*2*(1+.2*(l-1)),'#ff6')}};
```
Skill tree node in `src/data/skill-tree.js`: `zap:{req:'magic',cost:3,desc:'Zap!'}`. Tooltip: `ABILDESC.zap` in
`src/ui/skill-menus.js`. New effect: `VFX.myfx=(v,p)=>{...}` in `src/render/vfx.js`, then `vfx(x,y,'myfx',{c:'#fff'})`.
Costs: `upCost` / `stCost` in `src/config/gameplay.js`.

## 7. Add or change a skin (character look)
- **With images (recommended):** edit the PNGs in `sprites/` (sizes in `sprites/README.md`), keep `pack.json`.
  Regenerate the pack from the drawn art: `node tools/export-sprites.js`.
- **By code:** in `src/render/skins.js` add
  ```js
  knight(e){box(-14,-60,28,40,'#99a',8);crc(0,-80,18,'#e8b')},
  ```
  inside `SKINS`, then `skin:'knight'` on an enemy. A sheet for it: add `knight:{fw:160,fh:200,ax:80,ay:180}` to
  `SHEETDIM` and `"knight":"knight_sheet.png"` to `pack.json` → `sheets`.

## 8. Add a language
The 5-language system (FR, EN, ES, KO, JA) is **step 3** of the charter; until then texts are written directly in
the modules (menus in `src/ui/`, item names in `src/data/items.js`, boss lines in `src/data/levels.js`,
jokes in `src/entities/enemy.js` and `src/data/hints.js`). This section will explain how to add a translation file
once step 3 is delivered.

## 9. Other common changes
| Change | Where / example |
|---|---|
| Start with more gold | `PLAYER_START` in `src/config/gameplay.js`: `gold:200` |
| Revive cheaper | `REVIVE.cost:l=>10+5*l` in `src/config/gameplay.js` |
| XP curve | `need` in `src/config/gameplay.js` |
| New building | `class Bank extends Building{...}` in a new `src/buildings/bank.js`, then `new Bank(1100)` in `goLobby()` (`src/game/scenes.js`) |
| Per-frame rule | `MECH.push(dt=>{...})` in `src/mechanics/mechanics.js` |
| Save a new player field | add the name to `SAVE_FIELDS` (`src/config/save.js`) and a default in `PLAYER_START` |
| New sound | `SFX.honk=()=>tone(220,.2,'square',.3,110)` in `src/audio/sfx.js` |
| HUD symbol | `SYM.gold='$'` in `src/config/hud.js` |
| Online send rate | `NET.snapshotEvery` in `src/config/network.js` (lower = smoother, more data) |
| Menu button | action in `A` (`src/ui/actions.js`) + `<button onclick="A.myAction()">` |

## 10. Online play (unchanged behaviour)
`src/multiplayer/multiplayer.js`: party state `MP`, join/leave, leader (`mpHost`), presence (`mpPres`, ~20/s),
enemy snapshots from the leader (`mpSnap`/`mpApplySnap`, ~10/s). Add a shared event: `mpSend('boom',{x:10})` on one
side and `nr.on('boom',m=>{...})` inside `mpJoin()`. Revive: `src/multiplayer/revive.js` + `REVIVE` config.
Transport: `src/multiplayer/peer-room.js` (PeerJS, script tag in `index.html`).

## 11. Release checklist
1. Run the three tests. 2. Run `node tools/update-sw.js bbg-vN` (N = next number; current: `bbg-v3`).
3. (nothing else to bump) 4. Upload the folder (file names are lowercase, no spaces).
