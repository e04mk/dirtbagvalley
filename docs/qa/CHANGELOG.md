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

## M1.1: after the play-test

**Tests added or changed**
- `tests/sim-dark.test.ts` (contracts 14) checks:
  - the headlamp exists and the Village Store sells it
  - with a headlamp, an evening climb is a normal send and never benighted
  - without one, a plain climb outside hours is refused
  - the risky `inDark` climb always sends
  - benighted: stuck until morning, −`benightedWarmthLoss`, the `benighted` event, both tallies
  - benighted with low warmth ends in the clinic
  - the benighted roll is seeded at about 50%
  - `availableActions` marks the dark option `risky` without a headlamp, and not with one
- `tests/e2e/m1-map-discovery.spec.ts` finds the Village by keyboard, without `__dv`:
  - `[M] MAP` is in `view().hint` on both Camp 4 screens
  - walking into the left edge flashes "THE VALLEY GOES ON. [M] MAP"
  - M opens the map and travels to the Village

  It also screenshots the dark-climb menu at Swan Slab in the evening.
- `m1-slice`: the climber goes to bed fed, and the test checks that `collapses` doesn't change. The
  "double sleep" was a hunger collapse overnight, not an engine bug.
- `strings-used` now also expands `verb_` (every hotspot verb plus `menu`).
- Bot:
  - skill measures (sends to 90% of the cap, and skill on days 5, 10 and 15)
  - the gear ladder
  - warm food when cold
  - the fire in the evening or at night
  - `no_gear` eats cold food only
  - separate blanket and bag days
  - the active karma payer works evenings
  - new variants: `payer_home_fire` and a truly `passive_payer`

**Results (2026-09-24)**
- `npx tsc --noEmit`: clean. `npm test`: 137 passed, 2 skipped, 1 todo. `npm run e2e`: 14 of 14.
- New screens, all looked at: `m1-edge-hint.png`, `m1-found-village.png`, `m1-dark-climb-menu.png`
  (the risky options are red, "(DARK, NO LAMP!)").
- Balance, final (`docs/qa/balance.md`, "M1.1 final"), accepted by the lead:
  - Payer: 0% clinic, blanket on day 2 ($3), cheapo bag on day 14.
  - Squatter: bag on day 5, evicted around day 24. Mixer: survives.
  - No gear, fire only: clinic around night 7.
  - Careless: collapses in 49% of runs (accepted).

## M2 wave 1: new places, crags, chatter, climbing animation

**Tests added**
- `tests/data-m2.test.ts` checks (contracts 15):
  - Yosemite Lodge, Curry Village and El Cap Meadow (2 screens each), plus the Manure Pile and Cookie
    Cliff crag spots (1 screen each), all on the map.
  - The meadow's ▲ `up` exits lead to both crag spots, and each spot's ▼ `down` exit leads back.
  - After Six, Nutcracker and Outer Limits: at their spots, caps 35, 55 and 70 (TASK.md 3.8), daylight hours,
    gear that stacks from one crag to the next, an animation route above the ground, and a hotspot that sends each one.
  - The Mountain Shop sells rope, harness, belay device, small rack, cams, a real sleeping bag and a headlamp, and
    every crag need can be bought.
  - Chatter pools name real dialogues and hold at least two.
  - Conversations: unique ids, two different NPCs who both stand at the location, lines of 30
    characters or fewer, spoken, and both sides talk.
- `tests/data.test.ts`: `down` is a valid exit side, and ▲/▼ markers need an x inside the location.
- `tests/sim-talk.test.ts` checks:
  - the tree dialogue runs while `dialogueWhen` holds, then seeded chats that never repeat twice in a row
  - talking costs no time
  - `not_here` when the NPC is elsewhere or outside their hours
  - `walk` to a non-neighbour is `not_neighbour`, and a walk to a neighbour is free
  - each new crag is refused without its gear and sends with it
- `tests/strings-used.test.ts` also reads keys from `t(condition ? 'a' : 'b')`. That's how
  `hint_go_down` was used, and it was briefly missing.
- `tests/e2e/m2-wave1.spec.ts`:
  - every new location screen
  - the climbing animation (`view().climbAnim` goes 'up', then 'top', and E skips it)
  - an ambient conversation at Swan Slab (`view().conversation` and `bubbles`)
  - up to the Manure Pile at a ▲ and back down at a ▼, by keyboard, at no time cost

**Results (2026-09-25)**
- `npx tsc --noEmit` and `npm run build`: clean. `npm test`: 174 passed, 2 skipped, 1 todo.
  `npm run e2e`: 18 of 18.
- Screens, all looked at:
  - `m2-yosemite_lodge-0/1`, `m2-curry_village-0/1`, `m2-el_cap_meadow-0/1`, `m2-manure_pile-0`,
    `m2-cookie_cliff-0`: 0 off-palette pixels
  - `m2-climb-up`, `m2-climb-top` (the rope, and the [E] SKIP hint)
  - `m2-conversation` ("Seen any bears?")
  - `m2-down-marker` (▼ with [DOWN] GO DOWN)

**Bugs filed during wave 1**
- engine: the "Outer Limits (5.10c)" label covered the Cookie Cliff sign. Fixed; the label is now
  lower (`m2-cookie_cliff-0.png` checked).
- The crag spots went back to the meadow through a ▲ `up` exit ("press up to go down"). The lead added `down`
  exits, and it's tested.
- content: `hint_go_down` was shown raw at a ▼ marker. Fixed. The strings test now catches this pattern.

**Known, minor**
- A hotspot's name label is drawn over the climber when they stand under it (for example "El Cap Meadow"
  at the Manure Pile's ▼, `m2-down-marker.png`).
- The M1.1 balance numbers use the M1 places only. The new M2 money sources aren't in the bot's
  plans yet (that's for the M2 balance round).

## M2 wave 2

**Tests added or changed**
- `tests/data-wave2.test.ts` (13 tests) checks:
  - the 7-night limit and boulder camping
  - weather chances (at most 2 storms) and the Visitor Center forecast
  - ranger and coyote threats
  - partners (Nigel, Skye, Lasse: unlock, demand, quirk), and After Six's `anyOf` choice of a rack or a partner
  - lenders
  - limited board stock and its restock
  - the backpack
  - the Ahwahnee and Washington Column, Royal Arches and Astroman
- `tests/sim-wave2.test.ts` (15 tests) checks:
  - 7 paid nights, then `not_renewed`
  - an unsettled night costs heat
  - boulders are colder than a paid night
  - a dawn sweep starts a ranger chase, and getting caught means a fine and heat
  - coyotes only at night
  - the snack-bag rule, with and without a backpack
  - `hire_partner` unlock, demand and dawn reset, and After Six with a partner's rack
  - borrow and return, and an overdue loan: karma loss, you keep the gear, the lender won't lend again
  - `out_of_stock`, then the restock
  - weather is seeded, at most 2 storms, a storm closes crags and makes a colder night
- Fixes for wave 2: the smoke test answers dawn chases; data-m2 and sim-talk understand `anyOf`;
  strings-used knows `weather_`, `forecast_` and `flash_camp_`.
- Bot: `tools/sim/climbPlan.ts` (partners, loans, used gear, the crag ladder with `minSkill`). Payers go to YOSAR
  after night 7. New `climber` style. The report has skill 40/55 days and skill on days 20 and 30.

**Results (2026-09-25):** tsc clean; `npm test` 216 passed, 2 skipped, 1 todo. Balance: `docs/qa/balance.md`
("M2 wave 2"). The main finding: Outer Limits is reachable at skill about 18 with a partner, so the skill path skips crags.

**Wave 2 e2e added:** `tests/e2e/m2-wave2.spec.ts` (3 specs, all green; full e2e suite 21/21):
- a raid eats food left out at the camp strip overnight (chipmunk, checked by tally and item count)
- a dawn ranger sweep leads to a chase, run with the keyboard, then a sensible (escape) outcome
- borrowing gear from an NPC (Lasse's harness) entirely by keyboard, through the direct NPC menu
  (not the dialogue tree)

All three reseed to seed 3, found by brute-forcing seeds against the pure sim so the raid and the
same-night dawn sweep are deterministic instead of retried probabilistic rolls. Screenshots:
`docs/qa/screens/m2w2-strip-night.png`, `m2w2-chase-ranger.png`, `m2w2-borrow-menu.png`,
`m2w2-borrowed.png`.

**Bugs found, not fixed (outside qa's area, see `docs/status/qa.md` for detail):**
- Skye (`src/data/npcs/skye.ts`) is unreachable by any player: her position sits fully inside the
  Columbia Boulder hotspot's box, which always wins the tie in `nearestTarget`
  (`src/engine/hotspots.ts`). Owner: content (placement) or engine (tie-break).
- `action_hire_partner` has no entry in `src/data/strings.ts`, so a partner-capable NPC's menu
  shows the literal key instead of real text (`m2w2-borrow-menu.png` shows it on Lasse's menu).
  Owner: content.

## M3 wave C: the wall phase, and the 60-day/higher-pay economy

**Bot changes**
- The bot now has a wall phase: `tools/sim/wallPlan.ts` (goal picking, checklist prep, on-wall
  choices) and `tools/sim/crux-model.ts` (a skill-based dice roll for the crux mini-game, a fixed
  quality 0.7 on a clean send, mirroring `chase-model.ts`), wired into `planner.ts`, `strategies.ts`
  and `run.ts` (crux resolution happens centrally there, like a chase; the stuck-run fallback bails
  instead of waiting while on a wall, since `wait` is rejected there). `world.ts` gained
  `offerAnywhere` (cheapest store for an item anywhere, respecting sold-out limited stock).
  `climbPlan.ts` exported a few more of its helpers (`whereIs`, `lenderFor`, `meetingFor`) and
  `partnerAvailable` gained an optional tier filter, for reuse by the wall step.
- `tools/sim/metrics.ts`/`targets.ts`: added `earlyCash` (gross income in the first 15 days only),
  since the whole-run average is now diluted by the wall phase; updated the printed income and bag
  targets to the M3 numbers (they still said M1's).
- `tools/sim/wallTargets.ts` (new): prints summit rate, days-to-summit and attempt/bail/fall counts
  for the run's `--wall` goal, from `state.tally` (now carried on `RunResult`).

**Results (2026-09-25):** tsc clean; `npm test` 241 passed, 1 todo. Balance: `docs/qa/balance.md`
("M3 wave C").

**Blocking bug found, not fixed (outside qa's area — see `docs/qa/balance.md` and `docs/status/qa.md`
for the full reproduction):** no wall can currently be started by anyone, bot or human.
`whyCantStartWall` needs location, the morning phase and a hired partner all true at once, but every
partner's `places` sit only at camp4/swan_slab/yosemite_lodge, never at a wall's `startLocation`;
reaching one costs a phase (past "morning"), and `dawn()` clears `partnerToday` every calendar
morning — so the three requirements can never coincide. `tests/e2e/m3-walls.spec.ts` doesn't catch it
because it teleports there with the `__dv` debug hook instead of a real `travel`. This blocks every
M3 balance target in TASK.md 9 for all 5 walls (confirmed 0% start rate at 2000 bot runs each).
Owner: systems (`wallRules.ts`/`dawn.ts`) and/or content (`src/data/npcs`).

**Bug found and fixed in the bot itself:** before the above was even reached, `wallPlan.ts`'s prep
step checked `whyCantStartWall`'s reason first (whose first check is location), so it never got to
gear/partner shopping while at camp — it just shuttled to the trailhead and back once skill allowed
it, starving the character (100% of `--wall column --strategy payer` runs ended in the clinic).
Fixed by checking partner and gear readiness independently of location first.

## M3 wave C, run 2 (2026-09-26)

Once systems relaxed `whyCantStartWall`'s morning gate (see `docs/status/systems.md`), the bot still
showed 0% wall starts. Found and fixed three more bot-only bugs on top of the assigned one, all in
`tools/sim/`, none touching `tuning.ts` or data (full detail in `docs/qa/balance.md`, "M3 wave C, run
2"): the reserved `wall_food` stash was still getting wiped by ordinary bear raids while it sat around
during multi-day gear/partner hunts (fixed by boxing it, `wallPlan.ts`); `returnLoan`'s "give it back
before it's due" habit was undoing borrowed wall gear mid-checklist (fixed with a keep-list,
`climbPlan.ts`/`planner.ts`); and the partner-choice always landed on Skye, whose gear coverage is
minimal, leaving items like a second pair of ascenders unreachable (fixed with `wallPlan.ts`'s
`bestPartnerFor`, which scores candidates by checklist coverage).

Partway through the resulting 2000×5 balance run, systems landed the snack-pack rule (food only eats
via `use_item` at camp; `pack_snack`/`eat_carried` for the road). Adapted the bot (buys a backpack
early, packs snacks, eats via `eat_carried` away from camp) and fixed two casualties in
`tests/e2e/m1-slice.spec.ts`: the ramen-eating step now travels to camp first (Top Ramen has warmth,
so it can never be a packable snack), and the Swan Slab climb step now dismisses the send's own
`'climb'` result modal, which `readDialogue` doesn't know about and which was silently blocking the
bear-chase step after it. `npm test` (254 passed, 1 todo) and the full Playwright suite (34 passed)
are green.

Re-ran all 5 walls at 2000 runs, `--strategy payer`. Column and the Nose now start (12.9%, 20.6%) and
Column even summits sometimes (1.6%, day 43–59) — both still far short of TASK.md 9's day targets, and
the other three walls never start at all with this strategy. The bigger finding: clinic (starvation)
rates of 55–99% across every wall, up sharply from the ~0.8% background rate before the snack-pack
rule — a likely balance regression from the new mandatory ~$12 backpack plus the 3-slot, cold-food-only
snack cap, flagged to systems/content rather than tuned here.

## M3 wave C, run 3 (2026-09-26)

Systems reverted `food_at_camp` (commit `2486b2f`; packing is now optional raid insurance, not required
to eat away from camp). Adapted `planner.ts` back to "eat whenever hungry/cold, anywhere" with a packed
snack only as a fallback, and demoted the backpack purchase to low-priority spare-cash spending. `npm
test` (255 passed, 1 todo) and the full Playwright suite (34 passed) stay green.

Scanned 5 styles at 300 runs/wall to find the strongest per wall (`payer` won or tied everywhere;
`climber` is identical to it — `gearBeforeBag` is dead code). Re-ran all 5 walls at 1000 runs with
`payer` (full table in `docs/qa/balance.md`, "M3 wave C, run 3"). Column starts 22.6%/summits 0.5%
(day 52, target 12–18); the Nose starts 32.8% but never summits (clinic 99.1%, collapses maxed every
run); half_dome/zodiac/sea never start at all, but survive fine otherwise (clinic 0.3–23.7%) — traced to
one expensive, un-lendable checklist item each (`sleeping_bag` $89.95 for half_dome, `portaledge`
$379.95 for zodiac and Sea of Dreams, the latter compounded by Sea's top-partner-only requirement, since
the only free source for a portaledge isn't a top-tier partner). Named as the single most likely knob
per wall, not tuned here.

## M3 wave C, run 4 (2026-09-26)

Fixed the priority bug from run 3: `wallStep` ran before the food-restocking trip and the evening/night
fire in `planner.ts`'s `plan()`, so it could pre-empt survival indefinitely once a wall goal was active —
this, not the wall itself, was nose's 99.1% clinic rate. First fix attempt used the same "food's getting
low" trigger the ordinary village-trip logic already uses, which overcorrected (starved wall-prep instead
of hunger: column starts fell to 1%). Replaced with a genuinely urgent bar (out of food, hunger 85+, or
cold at night). `npm test` (255 passed, 1 todo) stays green; bot-only, no data/tuning changed.

500 runs each, `--strategy payer`: column's clinic rate goes from 86.4% to 0.2%, nose's from 99.1% to 0%
— at the honest cost of fewer wall attempts (column starts 22.6%→9.0%, nose 32.8%→20.2%; column's rare
summit didn't survive the trade). Full before/after table in `docs/qa/balance.md`, "M3 wave C, run 4".
A fresh 5-wall pass is queued once content's sleeping-bag/portaledge changes land.

## M3 wave C, run 5 (2026-09-26)

Diagnosing why summits were 0 found a much bigger bot bug: `planner.ts`'s `plan()` ran `freeErrands`
(selling, tips, eating, gear-buying) before checking whether the character was on a wall — but the sim
rejects everything except `climb_pitch`/`bivy`/`bail` there (`on_wall`, `src/sim/actions.ts`). Every real
attempt hit this after a day or two: freeErrands offers a ground action, it gets rejected 3 times, and
`run.ts`'s generic "stuck" fallback force-bails the attempt. Fixed with one line (check `state.wall` first).
Effect on column alone: 0 summits in 500 runs → 27 (5.4%, 60% of real attempts). Also fixed a smaller
issue in the same area: `onWallChoice` tried to bivy without checking `canBivyHere` first.

Added new diagnostics (`tools/sim/wallMetrics.ts`, read-only, no game code changed): when a wall's
checklist first comes together and which item held it up longest, how each real attempt ends (summit,
bail on a fall, a forced/voluntary bail, or which kind of clinic, or the season running out mid-climb),
and pitch/crux success rates. `npm test` (255 passed, 1 todo) stays green.

500 runs/wall, `--strategy payer`, after both fixes and content's sleeping-bag/portaledge changes: column
now summits (5.4%, 60% of real attempts, still 5× too late vs. TASK.md 9); half_dome and zodiac now start
regularly (9–21%, thanks to the used $30 sleeping bag and Big Walt now covering the portaledge) but never
summit; the Nose starts often (20.2%) but 72.3% of real attempts end `clinic_hunger` — running out of food
on a 4-day route; Sea never even gets its checklist started (skill never reaches its 92 minimum). Full
table and the 2–3 named knobs (wall-day hunger vs. wall_food, zodiac's pitch/crux difficulty margin, and
Sea's skill-vs-crag-cap gap) in `docs/qa/balance.md`, "M3 wave C, run 5". Not tuned here.

## M4 bot logistics pass (qa), 2026-09-26

Fixed the start-rate bug named in the M3 balance pass above: traced a failing run and found the bot's
`prepStep` (hire partner, travel to the wall's trailhead, `start_wall`) was landing that final travel from
the night phase, so the travel itself crossed into tomorrow's dawn and wiped the just-hired partner before
the wall could actually start — the bot then had to travel back to rehire, forever. Fixed by only starting
that travel from the morning phase (`wallPlan.ts`), and by no longer letting `planner.ts`'s "out of food"
survival guard pre-empt a checklist that's fully ready (partner + gear) — that state is a one-tick dash,
not the open-ended gear hunt the guard was written for. Also fixed Sea of Dreams: the crag ladder and the
wall's own "craggedOut" check disagreed by exactly the 2-point margin that was blocking skill from ever
reaching Sea's minSkill (85, the same as the top crag's cap) — both now share one `marginFor` in
`climbPlan.ts`. Removed the dead `gearBeforeBag` field and its now-duplicate `climber` style.

500 runs × 5 walls, `--strategy payer`: column 56.4% summit (was 5.4%), nose 38.2% (was 0%), half_dome
22.8% and zodiac 31.0% (both were 0%), sea 0.2% summit / 7.6% start (was 0%/0%, target >0% and <10%).
Full table in `docs/qa/balance.md`, "M4 bot logistics pass". `npx tsc --noEmit` and `npm test` (256
passed, 1 todo) both clean.

## M4 full Playwright run-through (qa), 2026-09-26

Added `tests/e2e/m4-runthrough.spec.ts`: one scripted run played with real keyboard input where
practical — the raven/granola intro, walking and E on hotspots, the Camp 4 goal board (set Column
as the goal), hiring Lasse for real (walk up, E, "Climb today", not `dv.act`), real map travel to
Washington Column, starting the South Face with a partner, climbing pitch 1, bailing, ending the
run and reading the score breakdown, entering high-score initials, and the table. `__dv` is used
only to set up gear/skill/karma and, at the very end, to fast-forward time (zero warmth, one
`wait`) to reach the end screen without waiting out a whole wall. 6 screenshots to
`docs/qa/screens/m4-run-*.png`; `m4-run-wall.png` and `m4-run-end.png` were read and look correct
(topo, partner name, status-bar hints; score breakdown with dirtbag/karma/climbing/total).

**Bug found (content, not fixed here):** the end screen's story line for hiring any partner shows
literally as `story_partner_lasse` (see `docs/qa/screens/m4-run-end.png`) instead of readable text.
`src/sim/score.ts` builds the story from `state.tally` keys (`partner_<npcId>`, set by
`hirePartner` in `src/sim/partners.ts`) and `EndScene.ts:147` looks up `story_${id}` via `t()`;
`src/data/strings.ts`/`yosemiteText.ts` define `story_bails` and `story_wall_attempt_<wallId>` but
no `story_partner_<npcId>` for any of the five partners (Lasse, Dee, Big Walt, Skye, Nigel) — `t()`
falls back to the raw key. Repro: hire any partner, end the run, read the score breakdown. Owner:
content.

`npm run e2e` (all 35 specs): 35 passed. `npx tsc --noEmit` clean.

## Coffee refill balance check + full DoD pass (qa), 2026-09-26

Checked the `old_cup` free-coffee-refill mechanic against the balance bot (see `docs/qa/balance.md`
for numbers): it's mechanically inert for the payer/karma profile (the paid option costs/gives exactly
what a plain coffee already does, and the bot never fishes the cup out of the dumpster since that pickup
isn't `today_`-flag-gated so `freeDeeds` never sees it) and mildly negative, not positive, for a
`steals: true` dirtbag profile that is forced via `--give old_cup` (extra heat from the free version
slightly hastens eviction; warmth numbers are flat). No tuning change suggested.

Full Definition of Done pass (TASK.md 10): `npm run build` succeeds (`tsc --noEmit && vite build`,
1.4 MB bundle, no errors). `npm run e2e` on `DV_PORT=5195` (own port, `pkill -f "[v]ite --port 5195"`
after): all 35 specs pass. Also served `dist/` with `npx vite preview --port 5196` and drove it with a
throwaway Playwright Chromium script (since `window.__dv` is dev-only per `src/main.ts` — correctly
absent from the production build): intro→gameplay confirmed by screenshot diffs (intro dialogue clears
on E, walking changes the frame) with zero console/page errors. Playwright's Firefox browser binary is
not installed on this machine (`~/.cache/ms-playwright/firefox-1543/firefox/firefox` missing) — did not
install it per instructions; Chromium-only dist check stands in for it.

`npx tsc --noEmit` and `npm test` clean (see `docs/status/qa.md` for the current pass count).
