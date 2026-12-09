# Black Boy Go! — how the folder must look

```
your-site/                      <- upload THIS folder to any static host (GitHub Pages, Netlify, itch.io, your server...)
├─ index.html                   REQUIRED  page shell, loads ./src/main.js (ES modules)
├─ styles/main.css              REQUIRED  page + menu styles
├─ src/                         REQUIRED  the game code, one feature per file (see README.md)
├─ manifest.webmanifest         PWA: name, colours, fullscreen landscape, icon list
├─ service-worker.js            PWA: offline play + update prompt. node tools/update-sw.js bbg-vN on every release (file list + version)
├─ .nojekyll                    only for GitHub Pages
├─ icons/                       install icons (manifest) + apple-touch-icon.png
├─ sprites/                     OPTIONAL  your art; anything missing falls back to the drawn version
│  ├─ pack.json                 lists every file below (the game reads it at start)
│  ├─ hero_sheet.png  citizen_sheet.png  robot_sheet.png  flyer_sheet.png  pinata_sheet.png  boss_sheet.png
│  ├─ gear/item_<id>.png  icons/<id>.png  buildings/*.png
│  └─ README.md  _overview.png  (not loaded by the game)
├─ content/                     OPTIONAL  content.json made with GENESIS Engine (levels, items, enemies, texts...)
├─ tests/                       NOT needed online: bot-test.js, browser-test.js, lib/bundle.js
├─ tools/export-sprites.js      NOT needed online: regenerates sprites/ from the drawn art
├─ README.md  GUIDE_MODIFICATIONS.md  DEPLOY.md
```

## What the browser needs
| thing | where | if missing |
|---|---|---|
| Google Fonts (Anton, Comic Neue) | CDN `fonts.googleapis.com` | falls back to Impact / Comic Sans; the service worker caches them after the first visit |
| PeerJS script | CDN `unpkg.com/peerjs@1.5.4` (in `<head>`) | online parties disabled, solo play unaffected. To self-host: save it as `vendor/peerjs.min.js` and change the `<script src>` |
| PeerJS cloud server | free public signalling server | needed only to create/join a party |
| HTTPS (or localhost) | your host | service worker/PWA install won't work over plain http (the game itself still does) |

## Run it locally
`cd your-site && python3 -m http.server 8000` then open http://localhost:8000 (do not double-click index.html: browsers block `fetch` and service workers on file://, so sprites/pack.json would not load).

## Releasing a new version
1. Replace the changed files (src/, styles/, sprites/). 2. Run `node tools/update-sw.js bbg-v7` (next number). 3. Upload. Players get "A new version is ready. Reload now?" and keep their saves (localStorage).
