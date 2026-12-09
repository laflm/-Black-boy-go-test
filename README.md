# Black Boy Go!

2D beat'em-up (canvas, vanilla JavaScript ES modules, no build step) — part of the GENESIS ARCADE bundle.

## Controls
Touch (joystick + buttons), keyboard (AZERTY by default) and gamepad (standard mapping). Everything is remappable
in the CONTROLS menu (tab of the in-game menu, or 🎮 Controls on the title screen).

## Languages
English and French (🌐 button). All texts: `src/i18n/lang/en.js`, `src/i18n/lang/fr.js`.

## Run
```bash
python3 -m http.server 8000      # then open http://localhost:8000
```
ES modules need a web server (GitHub Pages works as is); double-clicking `index.html` does not.

## Folder layout
```
index.html               page shell (canvas + menu layers), loads src/main.js
styles/main.css          layout, menus, touch controls (colors/fonts = CSS variables from src/config/identity.js)
src/main.js              entry point
src/i18n/                translation system + language files (lang/en.js, lang/fr.js)
src/config/              ALL settings: identity, controls, gameplay, save, audio, network, hud, screen, asset contract
src/data/                content tables: items, sets, recipes, enemies, levels, hints, skill tree
src/core/                state, canvas, loop, screen fit, utils
src/render/              hand-drawn renderer, skins, effects, title, boss intro
src/entities/  src/enemies/  src/abilities/  src/combat/  src/items/  src/levels/
src/buildings/  src/mechanics/  src/audio/  src/input/  src/ui/  src/save/  src/multiplayer/  src/pwa/
sprites/                 optional sprite pack (pack.json + PNGs), falls back to drawn art
tests/                   bot-test.js (Node), browser-test.js (Playwright), lib/bundle.js
tools/export-sprites.js  regenerates sprites/ from the drawn art
tools/update-sw.js       refreshes the offline file list of service-worker.js
tools/make-genesis.js    regenerates genesis/adapter.json
genesis/                 adapter.json, default-content.json, PATCH_NOTES.md for GENESIS Engine
content/                 optional content pack made with GENESIS (content.json) + example
service-worker.js, manifest.webmanifest, icons/   PWA (offline + install)
GUIDE_MODIFICATIONS.md   how to change anything, with examples
DEPLOY.md                hosting notes
```

## Tests
```bash
node tests/bot-test.js && TOUCH=1 node tests/bot-test.js && node tests/browser-test.js
```
