[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/eager-otter-56/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/eager-otter-56/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

# ASHFALL ARCHIVE

A roguelike deckbuilder in a burning library. You are the last archivist: the
library burns from the top down, and every floor you descend, you choose which
pages (cards) are worth saving before the fire takes them.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No build step, no network requests, no external assets — all art is
inline SVG/CSS drawn by the game's own code.

- **Map:** each act is a branching map of 15 floors. Click a glowing room to
  enter it: combat, elite, rest, shop, event, treasure, and a boss on floor 15.
  Three acts end a run — win or burn.
- **Combat:** 3 Energy per turn, a hand of 5 cards, draw/discard/exhaust piles
  with live counts. Click a card to play it; if it needs a target and several
  enemies stand, click the enemy next. Enemy **intents** show exact incoming
  damage, so every turn is a real decision: block it, kill first, or race.
- **Ashfall meter:** exhausting a card adds 1 Ash, every kill adds 2. At 6 Ash
  the meter ignites: +1 Energy and draw 1, then it resets. The combat HUD also
  previews exact incoming damage against your Block, flags enemies one card
  can kill (LETHAL), and tracks the route to the boss.
- **Statuses:** *Scorched* foes take +50% damage, *Dampened* foes deal −25%,
  *Brittle* foes gain −25% Block. *Might* adds damage, *Ward* adds Block.
- **Growth:** victory offers 1-of-3 cards plus gold (skippable). Elites and
  treasure grant relics; rest sites heal 30% or upgrade a card permanently;
  shops sell cards/relics/potions and burn a card out of your deck; events
  trade HP, gold and deck quality. Three potion slots, clickable in combat.
- **Keys:** `1`–`9` play a card, `E`/`Space` end turn, `D` deck view, `Esc` close.

## Content (honest counts, computed from the data files)

- **38 cards** (3 starter, 15 common, 12 uncommon, 8 rare) across
  Attack/Skill/Power, every one upgradeable
- **18 enemies** (12 regulars, 3 elites, 3 act bosses) with scripted intent
  patterns: attacks, multi-hits, defence, buffs, debuffs
- **3 acts × 15 floors = 45 rooms** per run, procedurally connected
- **12 relics**, **6 potions**, **6 two/three-choice events**
- Run timer, damage/cards/kills tracking, game-over and victory screens with
  a final score

## Code

- `game/src/data.js` — all content: cards, enemies, relics, potions, events
- `game/src/core.js` — pure rules (seeded RNG, map generation, combat engine);
  no DOM, so it is unit-tested directly
- `game/src/main.js` — DOM rendering, input, screens, and `?shot=` states
  (`cover`, `map`, `reward`, `boss`) used for the screenshots, `?seed=` for
  reproducible runs
- `tests/core.test.mjs` — `node --test tests/core.test.mjs` (14 tests: ashfall meter, incoming/lethal math, deck
  draw/discard, energy, damage/block/status math, enemy intents, map
  reachability, full simulated run)
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to
  `MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json` via the
  vendored make.fun library

## License

MIT — see `LICENSE`.
