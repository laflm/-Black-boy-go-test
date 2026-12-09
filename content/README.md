# content/ — GENESIS Engine content pack

Put the `content.json` exported by GENESIS Engine here (`content/content.json`): the game merges it over its own data
at start-up (levels, items, enemies and bosses, sets, recipes, backgrounds, barriers, effects, HUD, menus, boss intro,
texts). Every section is optional; invalid entries are skipped (see the browser console: `[content] ...`).

- Format and every field: `genesis/adapter.json` → `content.schema` and `content.enums`.
- The game's current content in that format: `genesis/default-content.json` (open it in GENESIS to start editing).
- Try a pack without copying it: add `?content=<url of the json>` to the game address.
- `example-content.json` shows a small pack (a new item, a new enemy, a 4th level, colours, texts). It is NOT loaded:
  rename it `content.json` to try it.
