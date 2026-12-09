# GENESIS Engine: support for Black Boy Go! (adapter v3)

GENESIS Engine edits two things in this game: **graphics** (sprite pack) and **content** (content pack).
Generated files, never edit by hand: `genesis/adapter.json` and `genesis/default-content.json`
(run `node tools/make-genesis.js` after any change in `src/data/`, `src/config/` or `sprites/pack.json`;
`node tools/make-genesis.js --check` tells if they are out of date; the bot test checks it too).

## 1. Read the adapter (`format: "genesis-adapter"`, `version: 3`, `game: "black-boy-go"`)
- `sprites[]`: one entry per editable picture: `key`, `file`, `category` (`character`, `gear`, `icon`, `building`),
  `frameWidth`, `frameHeight`, `columns`, `rows`, `layout` (`grid` or `single`), `animations`
  (`row` + frame indexes + `fps`), `anchor` (0..1) and `anchorPx` (feet in a frame), `notes`.
- `optionalSprites[]`: pictures that replace a drawing only when present:
  - `obstacle_<type>` (barriers: crate, barricade, wall),
  - `fx_<kind>` (effects: slash, ring, burst, plus, bolt, projectile) as a **horizontal strip** of frames,
  - theme images (`sky.image`, `buildings.image` of a background).
- `character`: grid shared by the hero, citizens and every gear overlay (260 × 200 per frame, 6 × 4).
- `layers`: gear drawn over the hero, from the LOWEST to the HIGHEST; the sprite of an equipped item is `item_<itemId>`.
- `content.schema`: every editable content section with its fields and types. `content.enums`: the allowed values
  (slots, stats, abilities, enemy patterns, skins, looks, stage types, themes, obstacle types, effect kinds, languages).

## 2. Edit graphics
- Sheets are grids: one row per animation (idle, walk, attack, hurt, and optionally `intro` / `cast`), frame 0 on the
  left, frames face **right** (the game mirrors them). Feet on `anchorPx`.
- A sheet may have its own size and animations (bosses with more frames): put them in `pack.json`.

## 3. Export
```
sprites/pack.json  hero_sheet.png  gear/item_<id>.png  icons/<id>.png  buildings/<name>.png  fx/<kind>.png ...
content/content.json
```
```json
{ "sheets": { "hero": "hero_sheet.png", "enemy_kingbot": "enemies/kingbot.png" },
  "sprites": { "obstacle_crate": "obstacles/crate.png", "fx_ring": "fx/ring.png" },
  "dims":  { "enemy_kingbot": { "w": 320, "h": 260, "cols": 8, "rows": 6 } },
  "anims": { "enemy_kingbot": { "intro": { "row": 4, "frames": [0,1,2,3,4,5,6,7], "fps": 10 } } } }
```
`content.json` = only the sections you change (start from `default-content.json`):
`texts`, `items`, `removeItems`, `sets`, `itemCores`, `recipes`, `enemies`, `removeEnemies`, `levels`, `themes`,
`obstacles`, `obstacleRules`, `effects`, `abilityFx`, `abilities`, `hud`, `ui`, `identity`, `bossIntro`, `anims`.
Bad values are skipped with a warning (`CONTENT_REPORT` in the console); missing pictures fall back to the drawing.

## 4. Install / test
Copy `sprites/` and `content/content.json` into the game, run `node tools/make-genesis.js`,
`node tools/update-sw.js bbg-vN`, `node tests/bot-test.js`. Quick try without copying: `index.html?content=<url>`.

## Changes needed in GENESIS Engine
- Read `layout: "grid"` sprites (one animation per row) and horizontal strips (fx).
- Per-sheet `dims` / `anims` editor (boss animations, `intro` / `cast` rows).
- Form editors generated from `content.schema` + `content.enums`: levels (order, theme, barriers, stages with mobs and
  stage type, boss), items (slot, stats, set, ability, consumable effect `{heal, buff, time}`, price, shop),
  enemies / bosses, backgrounds (every colour), effects, HUD layout (live preview), menu look, texts table (EN / FR).
- Not possible from GENESIS (code needed): new ability behaviours, boss attack patterns, stage mechanics.
