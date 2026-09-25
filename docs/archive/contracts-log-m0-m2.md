# Contracts between agents

The lead owns this file. It is a starting point: agents can propose changes to the lead, and a
change must be written here before code depends on it. Keep the types in `src/sim/types.ts`
(systems) and `src/data/schema.ts` (content) in sync with this file.

## 1. Sim API (systems → engine, qa)

```ts
// src/sim/index.ts
export function newRun(seed: number): GameState;          // random gender, name, start kit
export function availableActions(s: GameState, ctx: ActionContext): ActionOption[];
export function apply(s: GameState, a: Action): { state: GameState; events: SimEvent[] };
export function score(s: GameState): ScoreBreakdown;
export function isOver(s: GameState): EndCause | null;
```
- `GameState` is plain, serialisable data (no classes), so QA can snapshot and compare it.
- `apply` is pure: it returns a new state and a list of `SimEvent`s (`'chase_start'`,
  `'item_gained'`, `'stat_changed'`, `'dialogue'`, `'phase_advanced'`, `'run_over'`, …). The
  engine turns events into presentation; it never mutates state itself.
- Chases and cruxes: the sim emits `chase_start` / `crux_start` with parameters (difficulty,
  length). The engine runs the mini-game and reports back with an `Action` of type
  `'chase_result'` / `'crux_result'` containing `{ success, quality }`. The balance bot uses
  `tools/sim/` to simulate those results statistically.

## 2. Data schema (content → systems, engine)

All game data are typed TS modules in `src/data/`, validated by `tests/data.test.ts`.
```ts
Location  { id, name, screens: number /* each screen is 320 wide; no scrolling */, bg: GfxId[] /* one per screen */, bgNight: GfxId[] /* one per screen */, groundY: number, exits: Exit[], hotspots: Hotspot[] }
Exit      { side: 'left'|'right'|'up', to: LocationId, toScreen?: number, x?: number /* 'up' exits only: location x of the ▲ marker */ }
Hotspot   { id, name, x, y, w, h, actions: HotspotAction[], when?: Condition }
HotspotAction { verb: 'look'|'take'|'use'|'talk'|'give'|'buy'|'climb'|'dive'|'sleep'|string, label, effect?: Effect, dialogue?: DialogueId, cost?: {phase?: number, money?: number}, when?: Condition }
Item      { id, name, kind: 'food'|'water'|'gear'|'booze'|'junk'|'container', value, icon: GfxId, weight, calories?, warmth?, gallons? }
Npc       { id, name, sprite: GfxId, origin: string, voice: VoiceId, barks: Bark[], dialogue: DialogueId, partner?: PartnerDef }
Bark      { id, text /* displayed, ≤ 30 chars */, say /* spoken, spelled for the accent */, when?: Condition }
Voice     { id, piper: string /* model, e.g. 'de_DE-thorsten-medium' */, lengthScale: number, pitch: number }   // src/data/voices.ts
Animal    { id, sprite: GfxId, call: SfxId, hearRange: number, cooldown: [min, max] }
Dialogue  { id, nodes: Record<string, { speaker, text, choices?: {text, next, when?, effect?}[] }> }
Crag      { id, name, grade, needs: Requirement[], skillCap, bootyChance, phaseCost }
Wall      { id, name, grade, days, minSkill, needs: Requirement[], multiplier, pitches: Pitch[] }
Pitch     { n, grade, crux: boolean, difficulty, ledge: 'none'|'small'|'bivy', note? }
Store     { id, locationId, stock: {itemId, price}[], hours: Phase[] }
Strings   Record<string, string>   // all UI text
```
- Text limits: the font is 6 px wide, which gives **52 characters per line** in the status bar and
  dialogue boxes, and **4 lines** per dialogue box. The data test enforces this.
- Every action that should move the dual score declares it in its effect (`{ dirtbag: +5 }`,
  `{ karma: +3 }`), so the balance of the two sides stays visible in the data.
- Condition and effect are small declarative objects interpreted by the sim (systems defines
  the vocabulary in `src/sim/effects.ts` and documents it here).

## 3. Graphics (artist → engine)
- `art/palette.json`: the 256-entry Mac 8-bit system palette, in its original order. Plus named
  night remaps (`night: {from: to}`) and cycling ranges (`cycle: [{indices, speedMs}]`).
- Output: `public/assets/gfx/<id>.png` (indexed PNG) plus `public/assets/gfx/manifest.json`
  (`{ id, file, w, h, frames?, frameW?, anims?: {name: [frames], fps} }`).
- World backgrounds are drawn per screen: 320×168 each, one per screen of a location. The camp strip is built from layered
  320×56 pieces (the ground, the tent, the bear box, the gear pile states, the raid animations). The
  engine draws the 320×16 status bar with the font and icons.
- The location name sign (script lettering in a white box) is its own sprite for each location.
- Sprites have a foot anchor at the bottom centre. The climber has walk, idle, run, climb,
  and jump frames, in both a `m` and an `f` variant.
- Font: `public/assets/gfx/font.png` and `font.json` (a fixed 6×8 grid, including åäö and ÅÄÖ).

## 4. Audio (artist → engine)
- Voice lines: `tools/audio/` reads every `Bark` and voiced dialogue line from `src/data`, runs
  Piper with the speaker's `Voice`, then ffmpeg (pitch, loudness) to 16-bit 22 kHz mono, and writes
  `public/assets/voice/<npc>_<bark>.wav` plus a manifest. `docs/reference/style-demo-voices.py` is
  the working prototype of this step, including the voice choices for each accent.
- Positional playback (engine): gain `1 − |dx|/230`, stereo pan `dx/150`, clamped; the demo's
  `out()` function is the reference.
- `public/assets/sfx/<id>.wav` (generated), plus `manifest.json` with ids. Short tunes are sequences
  of notes in `art/music/*.json` that the engine plays through a small WebAudio square/FM synth.

## 5. Debug hook (engine → qa)
`window.__dv` exists in dev builds and in e2e builds:
```ts
{ seed(n), state(): GameState, act(a: Action), goto(locationId), give(itemId, n?), setStat(k, v),
  press(key, holdMs?): Promise<void>, screenshotReady(): Promise<void>, skipChase(success: boolean),
  paletteReport() /* off-palette pixel count */, view() /* what is on screen, incl. climber x */,
  keys /* the game's key map */ }
```

## 6. High score
`localStorage['dv.highscores']` stores up to 10 entries: `{ initials, score, dirtbag, karma, climbing,
wall, endCause, days, seed, gender, date }`. Owned by engine; the score is computed by the sim.

## 7. M0 decisions (lead)

These settle open points so the five agents can work in parallel. Propose changes to the lead.

**Scaffold order.** Engine creates `package.json`, `tsconfig.json`, `vite.config.ts` and runs
`npm install` first, before anything else. Nobody else runs `npm install` or edits `package.json`;
ask engine for dependencies (artist: `pngjs`; qa: `vitest`, `@playwright/test`; engine installs
both up front anyway).

**Tests.** Vitest picks up `tests/**/*.test.ts` (qa) **and** `src/sim/**/*.test.ts` (systems' own unit
tests, which live next to the code they test). Playwright specs are `tests/e2e/*.spec.ts`.

**Coordinates.** Hotspot and exit `x` are in location-wide pixels (`0 … screens×320`); the screen
index is `Math.floor(x / 320)`. `y` and `groundY` are world-view pixels (`0 … 168`, top is 0).
Camp 4's ground line in M0 is `groundY: 150` (artist draws to it, content uses it).

**Ids.** All ids are `snake_case` strings.
| Thing | Id pattern | Example |
|---|---|---|
| Location | `<place>` | `camp4`, `swan_slab` |
| Background, one per screen | `bg_<location>_<screen>` and `bg_<location>_<screen>_night` | `bg_camp4_0`, `bg_camp4_0_night` |
| Location sign | `sign_<location>` | `sign_camp4` |
| Climber sprite | `climber_m`, `climber_f`, anims `idle`, `walk`, `run`, `jump`, `climb` | |
| NPC / animal sprite | `npc_<id>`, `animal_<id>` | `npc_lasse`, `animal_raven` |
| Camp strip layer | `strip_<part>` | `strip_ground`, `strip_tent`, `strip_bearbox`, `strip_fire` |
| Item icon | `icon_<itemId>` | `icon_top_ramen` |

If the artist has not drawn an id yet, the engine draws a labelled placeholder rectangle instead
of crashing, so content can reference ids before the art exists. The night background may be
generated by the pipeline from the palette remap; the engine may also remap at runtime.

**Condition and Effect (starting vocabulary).** Declared in `src/sim/effects.ts` by systems;
`src/data/schema.ts` imports these types with `import type` (the sim imports data values, data only
imports sim types, so there is no runtime cycle). Every field is optional; all present fields must hold.
```ts
type Phase = 'morning' | 'afternoon' | 'evening' | 'night';
type Condition = { minSkill?: number; minDirtbag?: number; minKarma?: number; minMoney?: number;
  hasItem?: string; phase?: Phase[]; flag?: string; notFlag?: string; gender?: 'm' | 'f' };
type Effect = { money?: number; hunger?: number; warmth?: number; hangover?: number; heat?: number;
  skill?: number; dirtbag?: number; karma?: number;       // all deltas
  give?: { item: string; n: number }[]; take?: { item: string; n: number }[];
  phases?: number;                                          // time passes
  setFlag?: string; clearFlag?: string; event?: string };   // event: a named sim event (e.g. 'chase_bear')
```
Money is stored in **cents** (`350` = $3.50) to avoid rounding errors.

## 8. Sim API as built in M0 (accepted from systems)

`src/sim/types.ts` is the source of truth; this is the summary.

**GameState:** `{ seed, rng, player: {name, gender}, day, phase, stats /* money in cents */, items:
Record<itemId, count>, flags, location, tally /* counters for the end-screen story */, collapses,
fines, climb: {wallId, multiplier, pitchesClimbed, summited}, over }`.

**Action** (M0 set): `wait`, `sleep`, `travel {to}`, `effect {effect, cost?}` (runs a data `Effect` from a
hotspot; `cost` is the `HotspotAction.cost`: money is charged first and the action is rejected with
`'no_money'` if you can't afford it, and `cost.phase` passes after the effect), `chase_result`, `crux_result`, and `debug_set_stat`, `debug_give`, `debug_goto` (used only by
`window.__dv`, so debug changes also go through `apply`).

**SimEvent** (tagged on `type`): `phase_advanced`, `day_started`, `stat_changed`, `item_gained`,
`item_lost`, `flag_set`, `flag_cleared`, `named` (from `Effect.event`), `moved`, `night_cold`,
`collapsed`, `chase_start`, `crux_start`, `dialogue`, `rejected`, `run_over`.

**EndCause:** `'summit' | 'snow' | 'evicted' | 'clinic'`.

**Effect order:** stat and item changes apply first, then `phases` passes time, so the night sees the
new stats. Taking more of an item than you have takes all of it; money stops at 0.

**Item ids the sim relies on:** `climbing_shoes`, `chalk_bag`, `beanie` (the start kit), plus
`sleeping_bag` and `tent` (shelter). Content must use these exact ids.

**Swedish name lists** are player-facing text and move to `src/data/names.ts` (content) in M1; they
sit in `src/sim/names.ts` for M0 only.

## 9. Data conventions from M0 (accepted from content)

`src/data/schema.ts` is the source of truth; these are now part of the contract.
- **`Npc.places?: {location, x, when?}[]`** says where an NPC stands (Lasse: `camp4`, x 470).
- **`DialogueNode.say?: string`** is the one voiced exclamation that opens a conversation (TASK 3.13).
- **Look text** is a one-node dialogue with id `look_<hotspotId>` and speaker `'player'`. The engine
  shows looks with the same dialogue runner as conversations.
- **`PartnerDef { unlock: Condition, demand, quirk }`** and **`Requirement { label, item?, count?, partner? }`**.
- **Daily flags:** any flag whose name starts with `today_` is cleared by the sim at dawn, which makes a
  deed once-per-day without extra fields. Other flags last the whole run.
- **`Location.props?: { gfx: GfxId, x, y, anim?: string }[]`** is animated scenery drawn from data (so no
  scene has a location-specific `if`). `x` is location-wide and `x, y` is the sprite's top-left corner.
  First use: Camp 4's fire, `{ gfx: 'fx_campfire', x: 183, y: 137, anim: 'burn' }`.
- **Hotspot `x, y`** is the top-left corner (sprites still anchor at the foot, see section 3).
- **Money:** money paid goes in `cost.money`, money received in `effect.money`.
- **Score visibility:** every effect lists both `dirtbag` and `karma`, even when one is 0.
- **Dialogue:** it always starts at node `'start'`; `next: 'end'` closes it. Speaker `'player'` uses
  voice `player_m` or `player_f` by gender (`playerVoiceId(gender)` in `src/data/voices.ts`).

**Font glyph set (from qa).** The 6×8 font covers printable ASCII, `åäöÅÄÖ` and the arrows
`←→↑↓▲▼`. Nothing else (no `¢`, no curly quotes): the data test rejects text with missing glyphs.

**String keys (from qa).** Keys in `src/data/strings.ts` are `snake_case` (`money_format`,
`hint_walk`, `loc_camp4`). `tests/strings-used.test.ts` checks that every key the engine looks up exists.

## 10. Additions from engine and systems (M0)

**File formats (artist → engine), as built:**
- `art/palette.json`: `colors[256]` (hex, Mac system order); `night` and optional `nightByLocation` map a
  palette index to a palette index; `cycle` is a list of `{name, indices, speedMs}`.
- `font.json`: `{cellW, cellH, columns, chars}`.
- Manifest `anims`: `{ <name>: { frames: number[], fps } }`.

**Debug hook extras:** `paletteReport()`, `view()`, `keys` and `press(key, holdMs?)` are now listed in
section 5. QA's tests depend on them, so don't change them without a contract update.

**Sim additions** (added to section 8):
- Action `walk {to}`: walking off a screen edge into a neighbouring location. It costs no time and
  emits only `moved`. `travel` (the map) costs time.
- `GameState.camp` (starts `'camp4'`) and `campLocation(state)`, so the camp strip follows the player
  when they are evicted.

**E2E runs** start the dev server with HMR off; `DV_PORT` picks the port, so parallel runs don't
fight over 5173.

**Decided for M1 (multi-area rule, TASK.md 11.1):** EndCause `'snow'` is renamed `'season_end'`; the
area data supplies the ending text (in Yosemite: the first snow). Systems, engine, content and qa change
it together in M1. The start location, season length, start money and currency, and the start kit move
to area data in M1; the campsite limit, nightly fee and threat list in M2; `climb.wallId` becomes
`goalRouteId` in M3. Balance numbers stay in `src/sim/tuning.ts`.

## 11. M1 decisions (lead)

M1 is the vertical slice (TASK.md section 8): **Camp 4, Swan Slab and Yosemite Village** (the Village
Store with its recycling point, and Degnan's with the dumpster behind it). These settle the interfaces
so the five agents can work in parallel. Propose changes to the lead.

**Area data (TASK.md 11.1).** `src/data/area.ts` exports one `Area` (Yosemite), and the sim reads its
start and season from it instead of `tuning.ts`:
```ts
Area { id: 'yosemite', name, startLocation: 'camp4', campLocation: 'camp4', startDate: '1994-09-01',
       seasonDays: 30, seasonEnd: { cause: 'season_end', textId /* a strings key, e.g. 'end_snow' */ },
       startMoney: 350, currency: { symbol: '$', format: 'money_format' }, startKit: string[] }
```
`EndCause 'snow'` becomes `'season_end'` in this milestone (everyone updates together). The Swedish
name lists move to `src/data/names.ts`.

**New Effect fields.**
- `chance?: { p: number; effect: Effect }[]`: each entry is rolled on its own with the seeded RNG
  (`p` is 0–1), and on success its `effect` runs. It is how dives, booty and random raids are written.
- `event: 'chase_<threat>'` (for example `'chase_bear'`) makes the sim emit
  `chase_start { threat, difficulty, length }`. The difficulty and length come from `src/data/threats.ts`.

**New Actions.**
- `use_item { item }`: eat, drink or use something from the pack (food: `-hunger` by its calories;
  items with `warmth` give warmth).
- `buy { store, item }`: charges the price from `Store.stock` and gives the item. It is rejected with
  `'no_money'` or `'closed'` (store hours).
- `sell { store, item, n }`: for can returns. `Store.buys?: {itemId, price}[]` lists what a store takes
  back (the Village Store: `empty_can` at 5¢).
- `climb_crag { crag }`: costs `Crag.phaseCost` and is rejected if `Crag.needs` are not met. Skill
  gain = `(skillCap − skill) × cragGainRate` (a `tuning.ts` value); the gain is 0 once skill ≥ cap. Booty
  is a roll against `bootyChance`. Hunger and hangover lower the gain.

**Chases.** `ChaseParams { threat: 'bear'|'ranger'|'coyote', difficulty: 0–1, length /* px of running */ }`.
The engine runs the chase scene and answers with `chase_result { success, quality }`. The sim decides
the outcome from `src/data/threats.ts` (for the bear, failure means all carried food is lost). M1 has
only the bear, set off by dumpster diving at dusk and night.

**Crags.** `Crag.needs` uses `Requirement` (section 9). M1 has only Swan Slab (cap 20).

**Map.** The `M` key opens a simple map listing the locations you can reach (M1: `camp4`,
`swan_slab`, `yosemite_village`). Picking one sends `travel`, which costs one phase.
`Location.mapName` and `Location.mapX, mapY` place it on the map drawing.

**End of run and high score.** When `run_over` is emitted, the engine shows the end screen: a
newspaper clipping or a postcard, with its text from `src/data/endings.ts` (one per `EndCause`), then
`score(state)` with its `story` lines, then initials entry into the high-score table (section 6).

**Barks.** In M1 they are text only (speech bubbles, with the cooldowns from TASK.md 3.13). Voice files
come in M4, but `say` must still be filled in.

**Night sprites.** The engine builds night copies of sprite textures at load, using `palette.json`
`night`. The artist doesn't draw separate night sprites.

**Crags have a location.** `Crag.locationId` is required. `climb_crag` is rejected with `'not_here'`
unless the player is at that location, so the sim, not the engine, enforces where you can climb (the
balance bot doesn't go through the engine).

## 12. Sim API additions in M1 (accepted from systems)

`src/sim/types.ts` is the source of truth. All data reads in the sim go through `src/sim/lookup.ts`.

**Actions** and their rejection reasons:
| Action | Rejected with |
|---|---|
| `use_item {item}` (food and booze only) | `'cant_use'` |
| `buy {store, item}` | `'no_money'`, `'closed'`, `'not_here'`, `'not_sold'` |
| `sell {store, item, n}` (at most what you carry) | `'not_wanted'` |
| `climb_crag {crag, effect?}` (`effect` is a hotspot bonus after the send) | `'missing_gear'`, `'not_here'` |
| `stash {item?}` / `unstash {item?}` (the bear box, at camp only) | |
| any action while a chase is pending | `'in_chase'` |

**GameState** gains `chase` (the pending chase) and `bearBox`. Food you carry in camp counts as
left out, and night raids hit it; food in the bear box is safe.

**Events** gain `chase_over`, `climbed`, `stashed`, `unstashed`, `raid {by, item, n}`.

**availableActions(state, {location, hotspotId})** returns ready-to-send Actions:
- An effect with its cost, for plain hotspot actions.
- `climb_crag`, for `HotspotAction.crag`.
- One `buy` per stock line, for `HotspotAction.store` with verb `'buy'`. With any other verb, a `sell`
  option for each item the store buys back that you carry.
- A dialogue-only option, sent as `{type:'effect', effect:{}}` with `ActionOption.dialogue` set.

`ActionOption` also carries `verb`. A test checks that every option offered as enabled is accepted by
`apply`.

**Data shapes the sim relies on:** `HotspotAction.store` and `HotspotAction.crag`, `Crag.booty`,
`Store.buys`, and `Threat { escapeEffect, caughtEffect, caughtLosesFood }`. For a crag action, the time
comes from `Crag.phaseCost`, not `cost.phase`. Score story ids are tally ids; their text is in
`strings.ts` under `story_<id>`.

**Rules as built (first pass; qa tunes):**
- A night costs `30 − the warmth of the gear you own`, at least 3.
- Crag gain is `(cap − skill) × 0.25`, and at least 1 while you're below the cap. Above hunger 50 it is
  reduced, down to half at hunger 100, and each hangover level takes off another 25%.
- **Night raids:** a night in camp that ends with food left out can be raided: chipmunks eat one item
  (50%), and a bear takes all of it (15%). Both chances are in `tuning.ts`. Each raid emits
  `raid {by, item, n}`, so the engine can animate it in the camp strip.

## 13. Data additions in M1 (accepted from content)

`src/data/schema.ts` is the source of truth.
- **`HotspotAction.store?: StoreId`** opens a buy/sell menu. **`HotspotAction.crag?: CragId`** sends
  `climb_crag`, and then `effect` adds a bonus after the send.
- **`Crag.booty?: ItemId[]`** is what a booty roll can find.
- **`Prop.when?: Condition`** shows a prop only when the condition holds (the intro raven moves this way).
- **`Area.introDialogue?: DialogueId`** runs when a new run starts (Yosemite: `'intro_wake'`). `newRun`
  copies it to `state.introDialogue` (or `null`), and the engine opens that dialogue at the start.
- **`Effect.tally?: string`** adds 1 to a story counter for the end screen. Its label is `story_<id>` in the
  strings.
- **`Item.leftover?: ItemId`**: using the item gives you this one (a beer leaves an `empty_can`).
- **`Threat { texts, escapeEffect, caughtEffect, caughtLosesFood }`** and
  **`Ending { style: 'clipping'|'postcard', paper, headlineId, textId, captionId?, addressId? }`**, one
  ending per EndCause. `captionId` is the clipping's photo caption and `addressId` the postcard's address.
  `Store` has a `name`.
- **Area text** lives in `src/data/yosemiteText.ts` (location names, map title, help goal, causes, endings,
  story labels). `strings.ts` holds only generic UI text and merges the area text in, so the engine
  still looks everything up in one place.
- **Camp strip hotspots** are in `src/data/campStrip.ts` (tent, fire, bear box, snack bag, gear pile).
  A hotspot action can name a plain sim action with **`simAction?: 'stash' | 'unstash' | 'sleep'`**,
  or a screen the engine opens with **`opens?: 'pack'`**. These are kept apart so data never asks the sim
  to open a screen.
- `availableActions` accepts `location: 'camp_strip'` for the strip hotspots. A `simAction` becomes its
  Action, disabled with a reason when it isn't possible. An `opens: 'pack'` comes back as a no-op option
  with **`ActionOption.opens: 'pack'`**, which the engine acts on.
- `Crag.booty`: a booty roll picks one of the listed items at random. Selling at a store sells everything
  of that item you carry.
- **Automatic tally ids:** `eaten_<item>`, `drunk_<item>`, `sold_<item>`, `sends_<crag>`, `booty_found`,
  `escaped_<threat>`, `caught_by_<threat>`, `raided_by_<raider>`, `cents_spent`. Data tallies
  (`Effect.tally`) add their own ids. Every id needs a `story_<id>` string.

**Dropping food in a chase.** No separate action: the engine reports it in the result,
`chase_result { success, quality, droppedFood?: number /* food items dropped with F, default 0 */ }`. The
sim removes that many food items (cheapest by `Item.value` first). If the engine reports "caught", each
dropped item rolls `droppedFoodDistractChance` (0.35); one hit and the threat stops for the food, so it
counts as an escape (`chase_over.distracted: true`). The engine's success always stands; food can only
improve it. Tally id: `food_dropped`.

**Tuning overrides (for the balance bot).** `newRun(seed, overrides?: Partial<Tuning>)`. The overrides are
stored in `GameState.tuning`, so a run stays pure, serialisable and replayable, and every rule reads its
numbers through `tune(state)`. `statRanges`, `phasesPerDay` and `dailyFlagPrefix` can't be overridden.
The game itself never passes overrides.

**Karma cools ranger heat.** Each morning heat drops by `heatDropPerDay` (5), plus 1 for every
`karmaPerExtraHeatDrop` (17) karma, with at most `maxKarmaHeatDrop` (1) extra. All three are in `tuning.ts`.
This is how "karma makes the rangers go easier" (TASK.md 3.2) works in the sim.

**Unpaid nights count as squatting.** `Area.campsite?: { settledFlag: string; unsettledNight: Effect }`. A night
spent at the area's camp without `settledFlag` set applies `unsettledNight` (Yosemite: `settledFlag
'today_camp4_settled'`, `unsettledNight { heat: 8, dirtbag: 3, tally: 'nights_squatted' }`). The sim checks the
flag when the night ends, **before** the dawn reset clears `today_` flags. Both paying and the deliberate squat action set the
flag (the squat applies its own cost), so a night is never charged twice.

**Text limits per box.** The 52 × 4 rule is for dialogue boxes and the status bar. End-screen texts
(`endings.ts` headlines and bodies) are checked against their own boxes instead. The artist's
`end-screens.json` gives each box's width in characters and height in lines (postcard and clipping); the
engine reflows the text into them, a blank line forces a break, and the data test checks the reflowed text
against those limits.

**Crags are daylight-only.** `Crag.hours?: Phase[]` (Swan Slab: morning and afternoon). `climb_crag`
outside those hours is rejected with `'closed'`. Crags that need a headlamp (Royal Arches in M2) may add
evening once you own one.

## 14. After the M1 play-test (lead, from the human's feedback)

**Headlamp.** A new item `headlamp` (gear, sold at the Village Store; the Mountain Shop joins in M2). Owning
one lets you climb any crag in the dark phases too (evening and night), so `Crag.hours` only limits players
without a headlamp.

**Climbing in the dark without a headlamp.** Outside a crag's hours, the climb isn't just refused: the menu
offers it as a risky option (`climb_crag { crag, inDark: true }`, label from content, shown with a warning).
It succeeds as a normal send, but with `darkClimbBenightedChance` (tuning, start at 0.5) you are
**benighted**: stuck on the rock until morning, which costs `benightedWarmthLoss` (start at 60) warmth and
all phases until morning. If that takes warmth to 0, the run ends in the clinic (hypothermia). Emits
`benighted` so the engine can show it. Tally ids `dark_sends` and `benighted`. The rejection `'closed'`
only applies to NPC stores now; for crags it becomes this option.

**Discoverability.** In the world view the status bar always includes `[M] MAP` among its hints (it may
drop the least important hint to make room), and walking into a screen edge with no exit flashes a hint
to use the map.

## 15. M2 wave 1 (lead)

M2 (TASK.md section 8) is split in two waves so a usage-limit stop loses less work.
- **Wave 1 (now):** the new locations and stores, the new crags, random conversations, the climbing
  animation, and the first new NPCs.
- **Wave 2 (next):** rangers, the 7-day limit and dawn sweeps, ranger and coyote chases, live raids by
  ravens and chipmunks with the snack-bag rule, partners, borrowing and trading, weather and the
  forecast, the Ahwahnee, Royal Arches and Astroman.

**New locations.**
- `yosemite_lodge` (2 screens): the Mountain Room Bar, the cafeteria (a dishwashing job) and dumpsters.
- `curry_village` (2 screens): the Mountain Shop, the Mountaineering School (a rope-hauling job), the
  Pizza Deck (leftovers at closing time, in the evening) and the showers.
- `el_cap_meadow` (2 screens): tourists with binoculars, and El Cap. Its `up` exits (▲) lead to two
  one-screen crag locations, `manure_pile` and `cookie_cliff`.

All of these are on the map. Walking between them uses edge exits where they are neighbours;
otherwise the map.

**New crags** (`Crag.locationId` as above, `hours` daylight):
- `after_six` at the Manure Pile: needs shoes, harness, rope and belay device, plus a small rack
  (a partner for the day is an alternative from wave 2).
- `nutcracker` at the Manure Pile: adds a small rack.
- `outer_limits` at Cookie Cliff: adds cams.

The caps are from TASK.md 3.8. The **Mountain Shop** sells real 1994 gear: rope, harness, belay device,
a small rack, cams, a real sleeping bag and a headlamp.

**Random conversations.**
- **`Npc.chatter?: DialogueId[]`:** a pool of short conversations. Talking to an NPC runs
  `talk { npc }`, and the sim picks one with the seeded RNG, never the same one twice in a row
  (`state.lastChatter`). It emits a `dialogue` event with the chosen id. A tree dialogue
  (`Npc.dialogue`) still wins while its `when` holds.
- **Ambient exchanges:** `Conversation { id, locationId, a: NpcId, b: NpcId, lines: { by: 'a'|'b', text,
  say }[], when? }` in `src/data/conversations.ts`. When the player stands near two NPCs that have one,
  the engine plays it as alternating speech bubbles. It uses the same cooldowns as barks, and each
  exchange is played once a day at most.
- **Engine randomness:** the engine's own presentation randomness (which bark, which exchange) uses a
  seeded RNG from `src/sim/rng.ts`, seeded from the run seed. Never `Math.random`.

**Climbing animation.** On `climbed` (and on a dark send) the engine plays a short animation on the
crag's screen: the climber climbs the face with the `climb` animation, trailing a rope, from
`Crag.route.x` (location-wide) up to `Crag.route.topY`, pauses, then lowers off. It takes about 3–4
seconds, and E skips it. Chalk puffs are optional. `Crag.route?: { x, topY }` is new data from content;
the artist adds whatever the animation needs (a rope segment, chalk puff, anchor).

**From systems (wave 1).** `talk { npc }` costs no time and is rejected with `'not_here'` if the NPC isn't
at the player's location. `Npc.dialogueWhen?: Condition` decides when the tree dialogue wins over chatter.
`walk { to }` is only allowed between neighbours (an edge or `up` exit in either direction); otherwise it's
rejected with `'not_neighbour'`, and the player has to use the map (`travel`, which costs time).
`ActionContext.npcId` names the NPC the player is facing; `GameState.lastChatter: Record<npcId,
dialogueId>` tracks the last chat per NPC. For wave 2, `Requirement` gains `anyOf?: Requirement[]`, so a
crag can say "a small rack **or** a partner for the day".
**Planned for wave 2 (accepted from content):** used gear on the Camp 4 board has limited stock:
`Store.stock[].limit?: number` and `Store.restockDays?: number`, so used gear is a race against the
other dirtbags. The sim tracks what's left in `GameState`.

**Down exits (wave 1 fix).** `Exit.side` gains `'down'`: shown as a ▼ marker at `Exit.x`, taken with ↓
(on a ▼ marker ↓ means "go down", elsewhere it keeps its old meaning). The crag spots (`manure_pile`,
`cookie_cliff`) go back to the meadow through a `down` exit. `walk` treats `down` like the other exits.

## 16. M2 wave 2 (lead)

**Camp 4's 7-night limit.**
- `Area.campsite` gains `nightLimit: 7`, and `GameState.paidNights` counts paid nights. After the limit,
  paying is rejected with `'not_renewed'` and the player has to hide.
- **Boulder camping:** a Camp 4 hotspot. It settles the night, but costs extra cold and heat, and sets
  `state.camp` to `'camp4_boulders'` (the strip shows the boulders; the engine reads `campLocation`).
- **The YOSAR site:** a legal spot, earned through a karma deed. It sets `state.camp` to `'yosar_site'`,
  and a night there can be interrupted by a rescue call-out (`chance` → `event: 'yosar_callout'`: a job that
  pays food and karma, and costs the night's sleep).

**Rangers.** Each morning at the area's camp, a dawn sweep can happen. Its chance grows with heat and
with an unsettled or over-limit night (tuning values). A sweep emits `chase_start { threat: 'ranger' }`.
If you're caught: a fine from `Threat.caughtEffect` and more heat. At maximum heat you're evicted from
the park (the run ends, as before). Rangers also patrol as NPCs, and bark when a bear shows up.

**Coyotes.** At night in El Cap Meadow, and walking home late: `chase_coyote`. A coyote mostly steals
food, and you can shoo it off.

**Live raids and the snack-bag rule.**
- In the camp strip, a night raid (the existing `raid` events) is animated live: chipmunks at the snack
  bag, a raven unzipping the pack, a bear at the tent. Walking up to a chipmunk in the strip scares it off.
- **The snack-bag rule** (TASK 3.4): climbing a crag without a `backpack` leaves the food you carry at
  the base. During the climb, chipmunks eat some of it and ravens can take more (a `raid` with
  `at: 'crag'`). A `backpack` item is sold new and used.

**Partners** (the start of TASK 3.7; walls come in M3).
- `hire_partner { npc }` makes an NPC your partner for today (`state.partnerToday`, cleared at dawn)
  if `PartnerDef.unlock` holds, and applies their `demand` (for example Nigel: a pint).
- `Requirement.anyOf` lets After Six accept a small rack **or** a partner for the day. A partner with their
  own rack (`PartnerDef.bringsRack`) satisfies rack requirements for that day.
- M2 partners: Nigel, Skye and Lasse. Dee and Big Walt come in M3.

**Borrowing and trading.**
- `borrow { npc, item }` (requires `minKarma`) adds a loan to `state.loans` with a due day.
  `return_item { npc, item }` returns it (karma +).
- An overdue loan: a big karma loss, and that NPC won't lend again.
- Trading is written as dialogue choices with give/take effects (content only).

**Used gear on the board:** limited stock (`Store.stock[].limit`, `Store.restockDays`), as planned in
section 15.

**Weather.**
- `GameState.weather { today, tomorrow }`, each `'clear' | 'cold_snap' | 'storm'`, rolled from
  `Area.weather` (the chances, and at most 2 storms a season).
- A cold snap adds night cost. A storm closes the crags for the day and adds a big night cost.
- The Visitor Center (Yosemite Village) has a hotspot that shows the forecast for tomorrow.
- The engine shows the weather subtly (a darker sky, rain dither in a storm).

**New places.**
- `ahwahnee` (1 screen): the Great Lounge (warmth and free coffee until security throws you out: heat),
  and the fancy tourists.
- `royal_arches` crag at the Ahwahnee: it needs a headlamp and a small rack, and costs 2 phases.
- `washington_column` (1 screen): the Astroman crag (skill 60+, a full rack).
**From engine (wave 2):** `HotspotAction.opens` also takes `'forecast'` (it flashes `forecast_<tomorrow>`);
`Npc.roam?: { from, to }` (location-wide x) gives patrolling NPCs such as rangers a wider walk; the palette
gets a `weather.cold_snap` remap from the artist; crag raids use the strings `flash_raid_crag_<by>`.
**From content (wave 2):** `Crag.minSkill?` (Astroman 60); `Requirement.rack?` (satisfied by owning the
rack item or by a partner with `bringsRack`); `Threat.sprite`, `Threat.obstacles`, `Threat.background`
(what the chase scene draws); `DialogueChoice.sim?: Action` (a dialogue choice that sends a sim action, used
for hiring, borrowing and trading); `Location.danger?: { threat, phases, chance }` (for example coyotes in
El Cap Meadow at dusk and at night). `Area.weather = { clearChance, coldSnapChance, stormChance, maxStorms }`.
Tests that only `wait` must answer any `chase_start` with a `chase_result`, since a pending chase blocks
every other action.
`Threat.caughtStealsFood?: number` (the coyote takes that many snack items when it catches you).
