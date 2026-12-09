# Black Boy Go! — Modification guide (step by step, with examples)

The game is split into **ES modules** under `src/` (one feature per file). Every file starts with a one-line
comment saying what it holds. Values you are expected to tune live in `src/config/` (settings) and `src/data/`
(content tables).

**After every change, run the tests from the project root:**

```bash
node tests/bot-test.js            # bot plays every level + checks every menu → "ALL BOT TESTS PASSED"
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
| **Every text** (menus, items, enemies, dialogues, jokes, hints) | `src/i18n/lang/en.js` and `src/i18n/lang/fr.js` |
| Languages offered | `src/config/languages.js` |
| Sprites for GENESIS Engine | `genesis/adapter.json` (generated), `genesis/PATCH_NOTES.md` |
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

## 3. Add an item — `src/data/items.js` + texts
```js
pizza:{slot:'head',stats:{def:2,chance:3},color:'#e84',look:'cap',price:90,shop:1},
```
Then its name in **each language file** (`src/i18n/lang/en.js`, `src/i18n/lang/fr.js`), inside `items`:
```js
pizza:{name:'Pizza Hat'},        // en.js
pizza:{name:'Chapeau pizza'},    // fr.js
```
- `slot`: one of `SLOTS` (weapon, shield, head, body, foot, talisman). `shop:1` = sold in shops.
- Potion: `potion_x:{effect:{heal:80},price:30,pot:1}` + texts `potion_x:{name:'Mega Juice',desc:'+80 HP'}`.
  Effects are data (`src/items/effects.js` builds them): `{heal:50}`, `{heal:'full'}`, `{buff:{str:5},time:20}`, `{buff:{all:3},time:30}`.
- Material: `gem:{mat:1,price:50}` + text `gem:{name:'Gem'}`.
- Item that grants an ability: `abil:'dash'`.
- Craft it: in `src/data/recipes.js` add `{out:'pizza',lv:2,need:{scrap:5,cog:2}}` (`lv` = bosses beaten).
- Drop it: in `src/data/enemies.js`, `drops:{pizza:.1}` on an enemy.
- Custom sprite: put `sprites/gear/item_pizza.png` + `sprites/icons/pizza.png` and list them in `sprites/pack.json`.
- New look drawn by code: in `src/render/skins.js` (head branch) add `else if(k=='pizza'){...}` and use `look:'pizza'`.

**Boss set:** give items `set:'myset'`, add `myset:{abil:'myult'}` to `SETS` and `myset:'core6'` to
`SETCORE` (`src/data/sets.js`), its name `sets.myset` in the language files, and write `ABIL.myult` (section 6).

Also run `node tools/export-sprites.js` (new gear picture + icon) and `node tools/make-genesis.js`.

## 4. Add an enemy — `src/data/enemies.js`
```js
goblin:{skin:'robot',col:'#6a6',base:{str:5,def:1,spd:4,haste:1,int:0,acc:0},hpMul:.5,xp:10,gold:[2,6],drops:{scrap:.5}},
```
Name in the language files, inside `enemies`: `goblin:'Goblin'` (en.js), `goblin:'Gobelin'` (fr.js).
Then put `'goblin'` in a stage pool (section 5). Behaviour: `pat:'wander'` uses `PAT.wander` from
`src/enemies/patterns.js`; write your own:
```js
// src/enemies/patterns.js, inside PAT
hopper(e,dt){e.pt=(e.pt??1)-dt;if(e.pt<=0){e.pt=1.5;e.jv=500}return false}, // return true = you control movement
```
Other flags: `guard:1` (blocks from the front), `split:1` (splits on death), `boss:1`.
A one-time hint when it first appears: add `goblin:''` to `HINTS` (`src/data/hints.js`) and the text `hints.goblin` in the language files.

## 5. Add a level — `src/data/levels.js`
```js
{lvl:20,theme:'candy',obstacles:['crate'],
 stages:[stg('normal',10,['goblin','robot']),stg('pinata',0,null,{len:1800}),stg('normal',12,['goblin'],{shop:1})],
 boss:{kind:'boss'}},
```
Texts in the language files, inside `levels` (key = position in the list: levels 1-3 are `"0"`-`"2"`, a 4th level is `"3"`):
```js
"3":{name:'Candy Land',boss:'Sugar Bot',lines:['Sweet dreams, hero.','Your teeth are mine!']},       // en.js
"3":{name:'Pays des bonbons',boss:'Sucre-Bot',lines:['Fais de beaux rêves, héros.','Tes dents sont à moi !']}, // fr.js
```
`stg(type, enemyCount, enemyPool, extras)`. Stage types live in `src/levels/stage-types.js`:
```js
wind:{bonus:1,init(S){},update(S,dt){P.x-=40*dt},draw(){}},
```
with `stages.wind:{name:'Gale',rules:'Wind pushes you!'}` in the language files,
then `stg('wind',8,['robot'])` (a rules popup appears automatically for `bonus:1`). Chests are placed in
`goStage0()` in `src/game/scenes.js`; barriers in `src/game/obstacles.js` (see section 5b).

**Order of play (game loop):** levels are played in the order of `LEVELS`. Each level has its lobby (with that level's
background); the **GO!** gate starts that level (no level choice). Win the boss → lobby of the next level. Die → lobby of
level 1 (you keep loot, gold and XP). After the last level → back to level 1. Code: `finish()` in `src/game/scenes.js`,
death in `src/game/update.js`, the gate in `src/buildings/gate.js`. The current level is saved (`P.cur`).

## 5b. Barriers and backgrounds
**Barriers** — `src/data/obstacles.js`:
```js
crate:{hits:1,width:56,gold:[1,4],colors:{body:'#b98a52',dark:'#7a5530',edge:'#000'}},
```
`hits` 1 to 3 (each hit counts as 1, whatever the damage). Add a type = add an entry (+ its drawing in `LOOKS` of
`src/render/obstacles.js`, or just a pack image `obstacle_<type>`). How many: `OBSTACLE_RULES.chance` (one barrier per
normal stage, default 60 %), `secondChance` for long stages. A level can limit the types: `obstacles:['crate','wall']`.

**Backgrounds** — `src/data/themes.js`: every colour of a level's background (sky gradient, stars, moon, the far
buildings, windows, red roof trim, ground). Level 1 uses `night`:
```js
night:{sky:{top:'#03040b',bottom:'#1a1d3a'},stars:{count:110,color:'#ffffff',minSize:.8,maxSize:2.4,twinkle:2.2,area:.78},
 moon:{x:540,y:60,r:22,color:'#f4f0d6',glow:'#f4f0d622'},
 buildings:{colors:['#1b1b21','#26262e','#7a141c'],windows:'#ff2a3d',trim:'#c4161f',...},ground:{color:'#d8c6a4',...}},
```
Example — darker ground at night: `ground:{color:'#3a3440'}`. New theme = new entry, then `theme:'name'` on a level.
Pictures instead of drawings: `sky.image` / `buildings.image` = a sprite key of `sprites/pack.json`.

## 6. Add an ability — `src/abilities/abilities.js` + `src/data/skill-tree.js`
```js
ABIL.zap={icon:'⚡',cd:4,run(e,l){proj(e,e.stat('int')*2*(1+.2*(l-1)),'#ff6')}};
```
Skill tree node in `src/data/skill-tree.js`: `zap:{req:'magic',cost:3}`. Texts in the language files:
`abilities.zap:{name:'Zap',desc:'Electric shot (INT x2).'}` and `tree.zap:'Zap!'`. New effect: `VFX.myfx=(v,p)=>{...}` in `src/render/vfx.js`, then `vfx(x,y,'myfx',{c:'#fff'})`.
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

## 8. Texts and languages (English, French)
**Every text the player sees is in `src/i18n/lang/en.js` and `src/i18n/lang/fr.js`** (same keys in both files):
menus, buttons, messages, item / enemy / ability / level names, boss lines, jokes, hints, stage rules.
The game picks the saved language, else the browser language, else English. Players change it with the 🌐 button
(title screen and menu bar); the choice is stored in localStorage `bbg_lang` (the save `bbg` is not touched).

**Change a text:** search the sentence in `en.js` / `fr.js` and edit it. Example — the chapel joke in French:
in `fr.js`, `"chapel": {"0": "La chapelle te soigne. Dîme : une (1) bonne blague.", ...}` → edit the string.
Numbered entries (`"0"`, `"1"`…) are variants picked at random: add `"3": "..."` to get one more.

**Add a text in the code:** use `tr('key')` and add `key` to BOTH files:
```js
import { tr } from '../i18n/i18n.js';
say(tr('game.taunt',{name:P.nick}));          // en.js: game:{taunt:'Come at me, {name}!'}
                                              // fr.js: game:{taunt:'Viens te battre, {name} !'}
```
`{name}` placeholders must be the same in every language (the bot test checks it). Lists (several jokes):
`pick(tl('jokes.robotDown'))` with an array in the files. A missing key shows its name and a console warning;
missing in French falls back to English.

**Add a language** (Spanish, Korean, Japanese are planned): copy `en.js` to `es.js`, rename the export
`LANG_EN` → `LANG_ES`, translate the values, import it in `src/i18n/i18n.js` (`DICT`), add `es:{name:'Español'}`
to `src/config/languages.js`. Korean / Japanese also need `fonts` (ready-made lines are in the comments of
`src/config/languages.js`): the game loads those fonts only when the language is chosen.

**Fonts:** canvas and menus use `langFonts()` (identity fonts, or the language's own fonts). Long sentences in
the message box shrink and wrap on 2 lines automatically (`sayBox` in `src/ui/hud.js`).

## 8b. GENESIS Engine: graphics AND content
Two kinds of files come out of GENESIS Engine, and the game reads both without code changes:
1. **Sprite pack** → `sprites/` (`pack.json` + PNG): characters, gear, icons, buildings, and optional images for
   barriers (`obstacle_<type>`), effects (`fx_<kind>`), backgrounds (theme images). Per-sheet animations
   (`pack.json` → `"anims"`, e.g. a boss with more frames or `intro` / `cast` rows) and sizes (`"dims"`).
2. **Content pack** → `content/content.json`: levels (order, theme, barriers, stages with mobs / stage types, boss),
   items (stats, slot, set, ability given, consumable effect, price, shop), enemies and bosses (stats, skin, colour,
   behaviour pattern, drops, XP, gold), sets, recipes, backgrounds, barriers, spell effects, ability icons / cooldowns,
   HUD layout, menu look, identity, boss intro, and **every text** in every language. Try one with `?content=<url>`.
   See `content/README.md` and `content/example-content.json`.

Files for GENESIS: `genesis/adapter.json` (what is editable: sprites + `content.schema` / `content.enums`),
`genesis/default-content.json` (the game's current content, to open in GENESIS), `genesis/PATCH_NOTES.md`.
Regenerate them with `node tools/make-genesis.js` after any change to data, config or the pack (the bot test fails if
they are out of date, applies `default-content.json` to check it changes nothing, and tests an edited content pack).

What GENESIS can NOT create (code needed): new ability behaviours, new boss attack patterns, new stage mechanics,
new procedural drawings. It picks among the existing ones (`content.enums`).

**Look settings used by GENESIS (also editable by hand):**
| What | File |
|---|---|
| HUD layout (position, size, colour of HP bar, XP, skills, item line, message box, boss bar, cards) | `HUD` in `src/config/hud.js` (negative x/y = from the right/bottom) |
| Menu look (buttons, outlines, radius, rarity colours) | `src/config/ui-theme.js` |
| Effects (slash, ring, burst, plus, bolt, projectiles) | `EFFECTS` in `src/data/effects.js` |
| One spell's effects (tint, size, speed, pack image) | `ABILITY_FX` in `src/data/effects.js`, e.g. `fire:{tint:'#33ccff',scale:1.3}` |
| Boss intro (timings, size, sheet animation) | `src/config/boss-intro.js` |
| Per-sheet animations | `SHEET_ANIMS` in `src/config/asset-contract.js` (or `pack.json` → `anims`) |

## 8d. Forge: upgrades are per item
Upgrading at the forge improves ONE copy only. A plain copy becomes its own item `<id>~<n>` (e.g. `sword~3`) with its
level in `P.up` (`src/items/instances.js`); it reads name, stats, look, set... from its base item, is drawn with the
base sprite, and is never listed in shops. Merging consumes one spare plain copy. Old saves (one upgrade shared by every
copy) are converted on load: each copy becomes its own upgraded item (`src/save/sanitize.js`). Rules / costs:
`A.upg` in `src/ui/actions.js`, `forgeCost` in `src/items/forge.js`, `itemStat` (+15 % per level) in `src/items/item-stats.js`.

## 8c. Current content and old saves
The game currently has **3 levels** (Downtown Rustville, Sewer Circuit, Overlord Tower) and the 3 boss sets that go
with them (M.E.G.A., Sewer, CEO). Kept for later use but not placed in a level: enemy kinds `splitter`, `medic`,
`drone`, `frostbot`, `sentinel` and the bonus stage type `slip` — put them in a stage pool / `stg('slip',...)` to use them.
Recipes with `lv:4` (riot, neonjacket, elixir) unlock only after a 4th boss.

When content is removed, old saves are cleaned when loaded (`src/save/sanitize.js`): unknown items leave the bag,
equipment and forge levels, unknown abilities leave the skills, progress / current level are capped to the existing levels.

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
1. Run the three tests. 2. Run `node tools/make-genesis.js` then `node tools/update-sw.js bbg-vN` (N = next number; current: `bbg-v6`).
3. (nothing else to bump) 4. Upload the folder (file names are lowercase, no spaces).
