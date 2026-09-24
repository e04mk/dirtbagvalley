# QA changelog

One entry per milestone: what is tested, results, screenshots and open bugs.

`docs/qa/screens/` is shared. QA's specs overwrite only their own `m0-*.png` and
`reference-style-demo.png` files by name, and other agents' images there (such as the artist's
`m0-art-vs-reference.png`) are never deleted by QA.

## M0: Skeleton

**Test setup**
- `tests/data.test.ts` validates everything in `src/data` against `docs/contracts.md`. It checks
  that ids are unique and snake_case and follow the section 7 patterns (`bg_<loc>_<n>`,
  `icon_<item>`, `npc_<id>`, `animal_<id>`). It also checks that references resolve (exits, dialogues,
  voices, items in effects and conditions, store stock), that coordinates stay inside the world
  view, and that Camp 4 has `groundY` 150. Text must fit: 52 characters per line, 4 lines per box,
  barks of 30 characters or fewer, and only characters the font has. Kinds of data that don't
  exist yet are reported as *skipped*, not passed.
- `tests/rules.test.ts` checks the hard rules: no `Math.random()`, no Phaser or DOM in `src/sim`,
  and a header comment on every source file.
- `tests/sim-smoke.test.ts` checks that `newRun` is deterministic and serialisable, that `apply` is pure,
  that stats stay in range, and that a fed and warm run of waiting ends in snow on day 30 after
  exactly 120 phases.
- `tests/e2e/m0.spec.ts` starts the game, checks the canvas scale is a whole number, walks
  right and left, jumps, and loads with `localStorage` throwing. It also screenshots the style demo.
- `tools/sim/` (`npm run sim -- --wall nose --runs 2000`) is the balance bot skeleton. It has
  one trivial strategy (`waiter`) and prints end causes and the spread of days, score and skill.

- `tests/strings-used.test.ts` checks that every `t('key')` the engine calls exists in
  `src/data/strings.ts`, since a missing key shows on screen as the raw key.
- `Location.props` are checked to stay inside the world view, and their `anim` must exist in the
  gfx manifest once the sprite is drawn.
- When `public/assets/gfx/font.json` exists, the font check uses its real glyph list.

- `tests/e2e/m0-world.spec.ts` (started by engine, now kept by QA) checks the 320×240 canvas and
  the palette report by day, at night, in the camp strip and on the help screen. It also covers
  the screen cut to screen 1, the hop into the strip and back, `goto('swan_slab')`, and the climber
  drawn as a man and as a woman (it tries seeds until each gender turns up).

**Final M0 run (2026-09-24)**
- `npx tsc --noEmit`: clean. `npm run build`: clean (one 1.2 MB JS chunk, which is mostly Phaser).
- `npm test`: 50 passed, 7 skipped (no animals, crags, walls or stores yet), 1 todo (wall
  requirements can be obtained, which needs the M3 Requirement vocabulary).
- `npm run e2e`: 9 of 9 passed. Use `DV_PORT=5191` when another dev server is on 5173.
- `npm run sim -- --wall nose --runs 2000`: 2000 runs in about 0.15 s. `waiter` never eats, so every
  run ends in the clinic on day 7 after three hunger collapses, as the current tuning predicts.
- Screens in `docs/qa/screens/`: `m0-start`, `m0-walked`, `m0-walked-back`, `m0-jump`,
  `m0-camp4-day`, `m0-camp4-night`, `m0-camp4-screen1`, `m0-camp-strip`, `m0-climber-m`,
  `m0-climber-f`, `m0-help`, `m0-swan-slab`, `m0-no-storage`, and `reference-style-demo` from
  the style demo.
- Every screen has 0 off-palette pixels. Swan Slab still uses the labelled placeholder background,
  which is expected, since M0 art covers only Camp 4.

**Bugs filed and fixed during M0**
- content: `¢` in the `camp4_fire` "give" label was not in the font. Fixed.
- engine: the status bar showed raw string keys (`HINT.WALK`, `MONEY.FORMAT`) because of dotted
  and snake_case key names. Fixed, and `tests/strings-used.test.ts` now guards it.
- artist: the font needed `←→↑↓▲` for key hints. Delivered.
- artist: TS errors in `tools/art/px.ts`, `art/bg/camp4.ts` and `tools/art/strip.ts` broke
  `npm run build`. Fixed.

**Visual bugs from the final run, fixed and re-shot**
- artist: a square orange "glow" with no fire under it at night in Camp 4 screen 0. The baked glow
  has been removed. The animated `fx_campfire` prop (from content's proposed `Location.props`) now burns in the
  fire ring by day and at night (`m0-camp4-day.png`, `m0-camp4-night.png`).
- engine: the help box clipped "... Esc pause" at the right border. Fixed: 52 characters now fit (`m0-help.png`).
- engine: with help open, the hint showed only `[H]`. It now shows `[H] [ESC] CLOSE HELP`.
- engine: the night camp strip and status bar. The lead scheduled this for M1, but it already works: the strip is
  night-remapped and the bar is white on black at night.

**Known, minor (for M1)**
- World sprites, the climber included, keep their day colours on the night backgrounds. Engine
  says this is deliberate; night copies of the sprites come in M1.
- At night the clock text "DAY 1 - NIGHT" (dark red on the dark strip) and the grey `[H] HELP`
  hint on the black bar have low contrast.

## M1: Vertical slice

**Tests added**
- `tests/data-world.test.ts` covers:
  - The area: its locations, start kit, season and string keys.
  - Store buy-backs, including that somewhere takes empty cans, and never for more than a store's price.
  - Crags: their numbers and gear, and Swan Slab's cap of 20.
  - Threats: numbers and texts, and every `chase_<threat>` event names a real threat.
  - Endings: one per end cause, with real string keys.
  - Map positions and names.
  - Barks for Lasse and a tourist.
  - The camp strip: hotspots inside 320×56, and a place to sleep.
- `tests/data.test.ts` now also checks effects nested inside `chance`.
- `tests/data-endings.test.ts` (contracts 13) checks each ending's headline, body, caption and
  address against its box in the artist's `public/assets/gfx/end-screens.json`. The text is reflowed
  like the engine does it, with the longest Swedish name and wall name filled in. The 52×4 strings
  test skips these keys.
- `tests/strings-used.test.ts` expands template keys (`phase_`, `flash_raid_`, `chase_start_`,
  `end_cause_`, `reason_`, `story_`) from their value sets. A template with an unknown prefix fails.
- `tests/sim-m1.test.ts` checks:
  - `chance` gives the same result for the same seed and hits the right rate.
  - `buy` works, and is rejected with `no_money` and `closed`.
  - `sell` works, and never pays for items you don't have.
  - `use_item` works.
  - `climb_crag` stops at the cap, gains less when hungry or hungover, and is refused without gear.
  - Bear chase: getting caught takes all your food, and escaping keeps it.
  - The smoke test now uses `season_end` and `area.seasonDays`.
- `tests/e2e/m1-slice.spec.ts` plays the whole slice by keyboard: intro raven → map → dive →
  can returns → buy Top Ramen → eat from the pack → climb Swan Slab → bear chase → sleep in the
  camp strip → end → initials → high-score table. Steps that use `window.__dv` say so: setting the
  phase, topping up cans, raising hunger, starting the chase and ending the run.
- `tests/e2e/m1-highscore.spec.ts`: the table survives a reload, and the end screen and initials
  work with `localStorage` throwing.
- The older specs now close the new intro monologue first (`openGame(page, { skipIntro: true })`).
- The balance bot (`tools/sim/`) has a day planner with player styles:
  - payer, squatter and mixer (the Camp 4 fee choices)
  - greedy, lazy, careless and no_gear
  - dusk_diver and thief

  It finds data actions by what they do, not by position. It measures each early-game target from
  TASK.md 9: nights without gear, the bag day, gross and kept income, each hustle's share, heat on
  day 10, eviction day, collapses and bear costs. `--tune a=1,b=2` / `--set` override tuning per
  batch, and `--give item` adds starting items.

**Results (2026-09-24)**
- `npx tsc --noEmit`: clean. `npm run build`: clean.
- `npm test`: 123 passed, 2 skipped (walls, M3), 1 todo (wall requirements can be obtained, M3).
- `npm run e2e`: 12 of 12 passed (run with `DV_PORT=5191`).
- Balance, final: see `docs/qa/balance.md`, "Final M1 balance". The reference payer is now an
  active karma player (lead's decision), and `passive_payer` is kept for comparison.
  - Payer: bag on day 7, 2.3% clinic, keeps $2.58 a day, gross $5.96.
  - Squatter: evicted around day 24. Mixer: survives.
  - One fire a day lasts about 9 nights. No hustle is above 24%.
  - Open: the lazy player never affords the bag (a design call for the lead).
- Earlier balance snapshot: see "Current M1 state".
  - Met: the squatter buys the bag on day 4 and is evicted around day 24, and the mixer survives.
  - Met: careless players collapse (22% of runs), and bear raids cost about $1.50 of food, 33
    warmth and a phase.
  - Still short: the payer keeps $1.38 a day (target ~$2), so its bag comes around day 12.
  - Still short: gross income is $4.9 a day, below $5–7.
- Screens: `docs/qa/screens/m1-*.png` from 19 of them, all looked at: intro, raven, raven-standoff, map, village,
  menu, store-cans, store, pack, swan-slab, chase, strip-evening, sleep, end-paper, end-score,
  initials, highscores, and highscores-no-storage. Every screen shows its key hints in the status bar.

**Bugs filed during M1**
- content: engine's new map, pack and sleep screens used 8 string keys that were missing. Fixed.
- content: end texts wrapped to 5 lines, measured against the dialogue box. Resolved as a test
  change, because the end screen has a bigger box.
- systems and content: climbing was rejected with `not_here` (`Crag.locationId` was missing) while
  their interface change was in progress. Fixed when it landed.
- systems: skipping the Camp 4 sign had no cost (no fee, no heat). Fixed, and skipping now counts
  as squatting.
- engine: the "+1 GRANOLA BAR" pop-up covered the "Camp 4" label on the map and stayed through
  travel. Fixed: pop-ups are hidden on the map and end screen and wait out the sleep fade
  (`m1-map.png` retaken and checked).
- content: `story_sold_carabiner` and `story_sold_stopper` are missing (selling booty on the board
  would show raw keys on the end screen). Found by the expanded strings test. Fixed.
- Balance proposals sent and adopted: sleeping bag price, cans per dive, a harsher bear,
  `nightWarmthLossBase`, firewood once a day, heat 5/1, and wider income.

**Known, minor**
- Pop-ups ("+1 TOP RAMEN", "COLD NIGHT") stay on screen for a real-time duration, so in the fast
  e2e run they appear over later scenes. A human player probably won't see this.
- The score story line "Cents spent: 35" might read better in dollars (content).
