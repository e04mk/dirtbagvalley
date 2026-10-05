# Contracts between agents

Current-state spec. History: docs/archive/contracts-log-m0-m2.md.

The lead owns this file. Propose changes to the lead; a change must be written here before code
depends on it. `src/sim/types.ts` and `src/sim/effects.ts` (systems) and `src/data/types/*.ts`
(content, re-exported from `src/data/schema.ts`) are the source of truth for shapes — this file is
the summary, and where they disagree the code wins.

## Ownership and scaffold

| Path | Owner |
|---|---|
| `src/main.ts`, `src/engine/`, `src/scenes/`, `src/ui/`, `vite.config.ts`, `package.json` | engine |
| `src/sim/` | systems |
| `src/data/`, `docs/design/` | content |
| `art/`, `tools/art/`, `public/assets/` | artist |
| `tests/`, `tools/sim/`, `docs/qa/` | qa |
| `TASK.md`, `CLAUDE.md`, `docs/contracts.md` | lead |

Only edit files you own; ask the owner (or the lead) for anything else. Adding a dependency to
`package.json`: ask engine. Tests: Vitest picks up `tests/**/*.test.ts` (qa) and
`src/sim/**/*.test.ts` (systems' own unit tests). Playwright specs are `tests/e2e/*.spec.ts`.
E2E starts the dev server with HMR off; `DV_PORT` picks the port.

## Sim API

```ts
// src/sim/index.ts
export function newRun(seed: number, tuningOverrides?: Partial<Tuning>): GameState;
export function availableActions(s: GameState, ctx: ActionContext): ActionOption[];
export function apply(s: GameState, a: Action): { state: GameState; events: SimEvent[] };
export function score(s: GameState): ScoreBreakdown;
export function isOver(s: GameState): EndCause | null;
export function campLocationOf(campId: string): string; // resolves a camp spot to its map location
```
`GameState` is plain, serialisable data (no classes). `apply` is pure: copies the state, runs the
action, checks stat limits, returns the copy and its events; it never mutates its input. All data
reads in the sim go through `src/sim/lookup.ts`. `newRun`'s overrides land in `GameState.tuning`
so a run stays replayable; the game itself never passes overrides (only the balance bot does).

**Actions and their rejection reasons** (`SimEvent { type: 'rejected', reason }`):
| Action | Rejected with |
|---|---|
| `wait` | — |
| `sleep` (evening or night only) | `not_tired` |
| `travel {to}` (the map, costs a phase) | `already_here` |
| `walk {to}` (a screen edge, free; neighbours only) | `not_neighbour` |
| `effect {effect, cost?}` (a hotspot's `Effect`; cost charged first) | `no_money`, `not_renewed` (past the night limit) |
| `use_item {item}` (food/booze only) | `cant_use`, `no_item` |
| `buy {store, item}` | `no_money`, `closed`, `not_here`, `not_sold`, `out_of_stock` |
| `sell {store, item, n}` | `not_here`, `closed`, `not_wanted`, `no_item` |
| `climb_crag {crag, effect?, inDark?, npc?}` | `no_crag`, `not_here`, `too_hard` (below `minSkill`), `storm`, `closed`, `missing_gear` (with `npc` set, these fail quietly instead: see `DialogueChoice.sim` below) |
| `talk {npc}` | `not_here` |
| `hire_partner {npc}` | `not_here`, `not_a_partner`, `already_partner`, `not_unlocked`, `no_money`, `demand_unmet` |
| `borrow {npc, item}` | `not_here`, `wont_lend`, `already_borrowed`, `not_unlocked` |
| `return_item {npc, item}` | `no_loan`, `not_here` |
| `stash {item?}` / `unstash {item?}` (bear box, camp only) | `not_at_camp`, `no_food` / `not_in_box` |
| `pack_snack {item}` / `unpack_snack {item}` (camp; cold food ≤1 lb, 3 slots) | `no_backpack`, `not_a_snack`, `pack_full` / `not_packed` |
| `eat_carried {item}` (no phase; packed food is also safe from camp raids) | `not_packed` |
| `chase_result {success, quality, droppedFood?}` | `no_chase` |
| `crux_result {success, quality}` | — (accepted; cruxes arrive in M3, currently a no-op) |
| any action while `state.chase !== null` | `in_chase` (only `chase_result` and `debug_*` pass) |
| `debug_set_stat`, `debug_give`, `debug_goto` | — (used only by `window.__dv`, go through `apply` too) |

**SimEvent** (tagged on `type`): `phase_advanced`, `day_started`, `stat_changed`, `item_gained`,
`item_lost`, `flag_set`, `flag_cleared`, `named` (from `Effect.event`), `moved`, `night_cold`,
`collapsed`, `stashed`, `unstashed`, `raid {by, item, n, at}`, `weather {today, tomorrow}` (at dawn),
`partner_hired`, `loan_started`, `loan_returned`, `loan_overdue`, `camp_changed`, `chase_start`
(spreads `ChaseParams`), `chase_over {threat, success, distracted}`, `climbed {crag, skillGained}`,
`benighted {crag, warmthLost}`, `packed`/`unpacked {item, n}`, `found {item?, money?, textId}`, `crux_start`, `dialogue`, `rejected {reason}`, `run_over {cause}`.

`EndCause`: `'summit' | 'season_end' | 'evicted' | 'clinic'`. `ThreatId`: `'bear' | 'ranger' |
'coyote'`. `RaiderId`: `'chipmunk' | 'raven' | 'bear'`. `Weather`: `'clear' | 'cold_snap' | 'storm'`.

**GameState fields:** `seed`, `rng`, `player {name, gender}`, `day`, `phase`, `stats` (money in
cents; see Stats below), `items` (carried; food here counts as "left out" in camp),
`bearBox` (food safe from raids), `flags`, `location`, `introDialogue`, `camp` (where you sleep —
may differ from `location`; `campLocationOf` maps it to a real place), `tally`, `lastChatter`,
`collapses`, `fines` (cents, counted against score), `climb {wallId, multiplier, pitchesClimbed,
summited}`, `chase` (pending `ChaseParams` or null), `paidNights`, `partnerToday`, `loans`
(`{npc, item, dueDay}[]`), `lendersBurned`, `storeSold` (store → item → sold since restock),
`weather {today, tomorrow}`, `stormsSoFar`, `over` (`EndCause | null`), `tuning`.

`Stats`: `money` (cents, 0+), `skill` (0-100), `hunger` (0-100, 100 collapses you), `warmth`
(0-100, 0 sends you to the clinic), `hangover` (0-3), `heat` (ranger heat, 0-100, 100 evicts you),
`dirtbag` (0+), `karma` (0+).

## Condition and Effect

Declared in `src/sim/effects.ts` (systems); `src/data/types/ids.ts` re-exports the types for
content. Every field is optional; all present fields must hold / all present deltas apply.
```ts
type Phase = 'morning' | 'afternoon' | 'evening' | 'night';
type Condition = { minSkill?: number; minDirtbag?: number; minKarma?: number; minMoney?: number;
  hasItem?: string; phase?: Phase[]; flag?: string; notFlag?: string; gender?: 'm' | 'f' };
type Effect = { money?: number; hunger?: number; warmth?: number; hangover?: number; heat?: number;
  skill?: number; dirtbag?: number; karma?: number;          // all deltas, money in cents
  give?: { item: string; n: number }[]; take?: { item: string; n: number }[];
  phases?: number;                                            // time passes, applied last
  setFlag?: string; clearFlag?: string;
  event?: string;              // a named sim event; 'chase_<threat>' starts that chase
  chance?: { p: number; effect: Effect }[];  // each entry rolled on its own (seeded RNG)
  tally?: string;               // +1 to an end-screen story counter
  fine?: number;                 // cents taken as a fine, also added to state.fines
  paysNight?: boolean;           // pays a night at the area's campsite (rejected past the limit)
  setCamp?: string;              // moves where you sleep, e.g. 'camp4_boulders', 'yosar_site'
};
```
Apply order: stats (in the order `money, hunger, warmth, hangover, heat, skill, dirtbag, karma`),
then `give`/`take`, `setFlag`/`clearFlag`, `tally`, `fine`, `paysNight`, `setCamp`, `chance`
(rolled and applied recursively), `event`, and `phases` last (so a night that follows sees the new
stats). Taking more of an item than you have takes all of it; money stops at 0.

## Data schema

All game data are typed TS modules in `src/data/`, validated by `tests/data.test.ts`. Types live
in `src/data/types/*.ts` (`world.ts`, `things.ts`, `people.ts`, `climbing.ts`, `story.ts`, `ids.ts`),
re-exported as a group from `src/data/schema.ts`. Field-by-field detail: read those files. Summary:

- **`Location`**: `screens` (each 320 px, no scrolling), `bg`/`bgNight` (one per screen), `groundY`, `ambience?` (`{sound: falls|cars|river, x?}[]`, engine plays it live),
  `exits`, `hotspots`, `props?` (animated scenery), `mapName`/`mapX`/`mapY`, `danger?` (a chance of
  trouble in certain phases while here, e.g. coyotes).
- **`Exit`**: `side: 'left'|'right'|'up'|'down'`, `to`, `toScreen?`, `x?` (marker position for `up`/`down`).
- **`Hotspot`** / **`HotspotAction`**: a box you can act on; each action has a `verb`, `label`,
  optional `effect`, `dialogue`, `cost` (money/phase), `when`, and one of `store` (opens buy/sell),
  `crag` (sends `climb_crag`), `simAction` (`'stash'|'unstash'|'sleep'`), or `opens`
  (`'pack'|'forecast'`, an engine screen).
- **`Item`**: `kind: 'food'|'water'|'gear'|'booze'|'junk'|'container'`, `value` (cents), `weight`,
  `calories?`, `warmth?`, `gallons?`, `leftover?` (what using it leaves behind).
- **`Store`**: `stock` (`{itemId, price, limit?}[]`), `buys?`, `hours`, `restockDays?`.
- **`Npc`**: `sprite`, `voice`, `barks`, `dialogue`, `dialogueWhen?`, `chatter?` (random chat pool),
  `places?` (`{location, x, when?}[]`), `partner?` (`PartnerDef`), `lends?` (`Loan[]`),
  `roam?` (number, px paced from their place; rangers patrol, default 20).
- **`Bark`**: `text` (≤30 chars, light accent), `say` (heavy accent, spoken), `when?`.
- **`Voice`**: `piper` (model id), `lengthScale`, `pitch`.
- **`Dialogue`**/`DialogueNode`/`DialogueChoice`: starts at node `'start'`; `next: 'end'` closes it.
  `DialogueNode.say?` is the one voiced line that opens a conversation. `DialogueChoice.sim?` sends
  a sim action against the speaking NPC: `{type:'hire_partner'} | {type:'borrow', item} |
  {type:'return_item', item} | {type:'climb_crag', crag}`. The last runs the real climb_crag (same
  event, time cost and skill gain as that crag's own hotspot); if it can't happen right now (gear,
  hours, storm, chase...) it fails quietly and the dialogue still moves on to `next`.
- **`Conversation`**: two NPCs talking near each other (`a`, `b`, `lines: {by, text, say}[]`),
  played once a day.
- **`Requirement`**: `{label, item?, count?, partner?, anyOf?, rack?}` — `anyOf` needs any one
  alternative; `rack: true` is satisfied by the item or by a partner with `bringsRack`.
- **`Crag`**: `locationId`, `needs`, `minSkill?`, `skillCap`, `bootyChance`, `booty?` (item pool),
  `phaseCost`, `hours?` (daylight only unless you own a headlamp), `route?` (`{x, topY}` for the
  climb animation).
- **`Wall`** / **`Pitch`**: `{id, name, grade, days, minSkill, needs, multiplier, pitches}` /
  `{n, grade, crux, difficulty, ledge, note?}`. Not yet wired into the sim (M3).
- **`Threat`**: `{id, animal?, difficulty, length, startText, escapeText, caughtText,
  escapeEffect?, caughtEffect?, caughtLosesFood?, caughtStealsFood?, sprite?, obstacles?,
  background?}`.
- **`PartnerDef`**: `{unlock, demand: Effect, demandText, quirk, bringsRack?}`.
- **`Loan`** (lend offer on an `Npc`): `{item, minKarma, days}`.
- **`Area`**: `{id, name, startLocation, campLocation, startDate, seasonDays, seasonEnd
  {cause, textId}, startMoney, currency {symbol, format}, startKit, introDialogue?, campsite?
  {settledFlag, unsettledNight, nightLimit?}, campNights? (extra night effect by camp spot),
  weather? {clearChance, coldSnapChance, stormChance, maxStorms}}`.
- **`CampStrip`**: `{id: 'camp_strip', hotspots}` — not a `Location`, but works the same way;
  `availableActions` accepts `location: 'camp_strip'`.
- **`Ending`**: `{cause, style: 'clipping'|'postcard', paper?, headlineId, textId, captionId?,
  addressId?}`, one per `EndCause`.
- **`Strings`**: `Record<string, string>`, all UI text.

- **`LootEntry`** (`src/sim/types.ts`, data in `src/data/loot.ts`): `{id, where: {crag?, onTravel?, location?},
  chance, item?, money?, textId, once?}`. crag = after a send; onTravel = map travel (to `location` if set);
  location alone = arriving. One roll per entry per day; keep expected value under ~$0.40/day.

## Conventions

- **Ids** are `snake_case` strings. `Location: <place>` (`camp4`, `swan_slab`); background
  `bg_<location>_<screen>` / `_night`; location sign `sign_<location>`; climber `climber_m`/`climber_f`
  (anims `idle`, `walk`, `run`, `jump`, `climb`); NPC/animal `npc_<id>`/`animal_<id>`; camp strip
  layer `strip_<part>`; item icon `icon_<itemId>`. Missing art draws a labelled placeholder instead
  of crashing.
- **Coordinates.** Hotspot/exit/prop `x` is location-wide (`0 … screens×320`); screen index is
  `Math.floor(x / 320)`. `y` and `groundY` are world-view pixels (`0 … 176`, top is 0). Sprites
  anchor at the bottom centre (foot); hotspot/prop `x, y` is the box's top-left corner.
- **Money** is always cents (`350` = $3.50). Paid goes in `HotspotAction.cost.money`, received in
  `Effect.money`.
- **`today_` flags** (any flag starting with `today_`) are cleared by the sim at dawn, for
  once-per-day deeds. Checked (e.g. campsite settled) before the dawn reset clears them, so paying
  in the day covers the night that follows. Other flags last the whole run.
- **Text limits.** Dialogue boxes and the status bar: 52 characters/line, 4 lines/box. Barks: ≤30
  characters. End-screen texts (`endings.ts`) use their own box sizes from the artist's
  `end-screens.json`; the data test reflows and checks both.
- **Font glyphs.** The 6×8 font covers printable ASCII, `åäöÅÄÖ` and `←→↑↓▲▼`. Nothing else — the
  data test rejects text with missing glyphs.
- **String keys** in `src/data/strings.ts` are `snake_case` (`money_format`, `hint_walk`,
  `loc_camp4`). Area-specific text lives in `src/data/yosemiteText.ts` and merges in.
  `tests/strings-used.test.ts` checks every key the engine looks up exists.
- **Score visibility.** Every effect that should move the dual score lists both `dirtbag` and
  `karma`, even at 0.
- Content values referenced by the sim by exact id: start-kit items `climbing_shoes`,
  `chalk_bag`, `beanie`; shelter `sleeping_bag`, `tent`; `headlampItem = 'headlamp'`;
  `backpackItem = 'backpack'` (both named in `src/sim/tuning.ts`).

## Graphics and audio

- `art/palette.json`: `colors[256]` (hex, Mac system order), `night`/`nightByLocation` (index →
  index remap), `cycle: [{name, indices, speedMs}]`.
- `public/assets/gfx/<id>.png` (indexed) + `manifest.json` (`{id, file, w, h, frames?, frameW?,
  anims?: {name: {frames: number[], fps}}}`). `font.png` + `font.json`
  (`{cellW, cellH, columns, chars}`), a fixed 6×8 grid.
- World backgrounds: 320×176 per screen (5 Oct: 8 rows of sky/scenery added at the top, so every world
  y and ground line moved down 8; Camp 4 ground is 158). Camp strip: layered 320×48 pieces, strip ground at y 40 (ground, tent, bear
  box, gear pile, raid animations). Status bar: 320×16, drawn by the engine with the font/icons.
  Night sprites are built by the engine at load time from the palette's `night` remap — the artist
  doesn't draw separate night art.
- Voice: `tools/audio/` runs Piper per `Bark`/voiced dialogue line with the speaker's `Voice`, then
  ffmpeg to 16-bit 22kHz mono → `public/assets/voice/<npc>_<bark>.wav` + manifest. Positional
  playback: gain `1 − |dx|/230`, pan `dx/150`, clamped. Speaker `'player'` uses `player_m`/`player_f`
  (`playerVoiceId(gender)` in `src/data/voices.ts`).
- `public/assets/sfx/<id>.wav` + `manifest.json`. Tunes: `art/music/*.json` note sequences played
  through a small WebAudio square/FM synth.
- Manifests: voice `{id, file, hash, durationMs, kind: bark|dialogue|conversation, npc?, dialogue?, node?, gender?}`,
  id `<npc>:<bark>`, `<dialogue>:<node>` or `<conversation>:0`, player lines + `:m`/`:f`. SFX `{id, file, durationMs, loop?}`.
  Tunes `{id, bpm, voices: [{wave: square|fm, gain, notes: [{note|null, beats}]}]}`.
- All generated assets are reproducible from `art/` via `npm run art`; never hand-edit them.

## Debug hook

`window.__dv` (dev and e2e builds), from `src/engine/debugHook.ts`:
(also `showEvents(events)`: shows and plays SimEvents without changing state, for e2e.)
```ts
{ seed(n), state(): GameState, act(a: Action): SimEvent[], goto(locationId), give(itemId, n?),
  setStat(stat, value), press(key, holdMs?): Promise<void>, screenshotReady(): Promise<void>,
  skipChase(success), playConversation(id): boolean, previewWeather(weather | null),
  paletteReport(), view(), keys }
```
`view()` reports what's on screen: climber state, open modal, whether the fallback font is
showing, world focus, current flash hint, list view, end-screen step, status-bar hint text, climb
animation stage, active speech bubbles, any running ambient conversation, and `audio {unlocked, muted, last{voice,sfx,call,tune}, recent[]}` (voice ids as in the manifest). Don't change any of
this without a contract update — QA's tests depend on it.

## High score

`localStorage['dv.highscores']`, up to 10 entries, wrapped in try/catch (falls back to an in-memory
table so the session still works without storage): `{ initials, score, dirtbag, karma, climbing,
wall, endCause, days, seed, gender, date }`. Owned by engine; `score` comes from `sim.score()`.

## Rules as built

- **Nights/warmth.** A night costs `nightWarmthLossBase (34) − warmth of owned gear`, floored at
  `nightWarmthLossMin (3)`, plus weather (`+8` cold snap, `+20` storm). 0 warmth ends the run
  (`clinic`).
- **Hunger.** +8/phase; 100 collapses you (lose a day, reset to 60 hunger); the 3rd collapse ends
  the run (`clinic`).
- **Night raids** (food carried at camp, i.e. not in the bear box): chipmunks eat one item (50%
  chance), a bear takes everything left out (15% chance). Both checked at end of night.
- **Heat/karma.** Ranger heat drops `heatDropPerDay (5)` each morning, plus 1 more per 17 karma, up
  to `maxKarmaHeatDrop (1)` extra. Heat 100 evicts you (run ends).
- **Camp limit.** `Area.campsite.nightLimit` (Camp 4: 7 paid nights); past it, paying is rejected
  (`not_renewed`). Unsettled nights (`today_camp4_settled` not set) apply `unsettledNight`
  (heat +8, dirtbag +3) and make the next dawn sweep likelier. Alternatives: boulder camping
  (`setCamp: 'camp4_boulders'`, extra cold) and the YOSAR site (earned by karma, occasional
  rescue call-out instead of a full night's sleep).
- **Dawn sweep.** Chance = `dawnSweepBase (0.02) + heat × dawnSweepPerHeat (0.004)`, `+0.2` if the
  night was squatted; on a hit, a ranger chase starts.
- **Crag gain.** `(skillCap − skill) × cragGainRate (0.38)`, at least 1 while below the cap, reduced
  by hunger above 50 (down to half at 100) and by 25% per hangover level.
- **Dark climbing.** Crags with `hours` are closed outside them unless you own a headlamp; without
  one the menu still offers the climb as risky (`inDark: true`). It sends as normal, but
  `darkClimbBenightedChance (0.5)` benights you: stuck till morning, `benightedWarmthLoss (60)`
  warmth instead of the normal night cost (0 warmth still ends the run).
- **Snack-bag rule.** Climbing without a `backpack` leaves carried food at the base: chipmunks
  (40%) eat one, a raven (15%) takes up to 2.
- **Chases.** Dropping food (F key, up to what you carry) during a chase: each dropped item gives
  `droppedFoodDistractChance (0.35)` to turn a loss into an escape. A bear that catches you takes
  all carried food; a coyote takes `caughtStealsFood` items.
- **Partners.** `hire_partner` applies the NPC's `demand` and sets `partnerToday` (cleared at
  dawn). A partner with `bringsRack` satisfies rack requirements for the day.
- **Loans.** `borrow` needs `minKarma`; `return_item` gives `loanReturnKarma (3)`. Overdue at dawn:
  `loanOverdueKarma (15)` lost and the lender is burned (won't lend again).
- **Weather.** Rolled a day ahead (`rollWeather`) from `Area.weather`'s chances, capped at
  `maxStorms` per season; a storm closes crags for the day (`climb_crag` rejected `storm`) and adds
  a big night cost, a cold snap adds a smaller one. The Visitor Center hotspot (`opens: 'forecast'`)
  shows tomorrow's weather.
- **Score** (`sim/score.ts`): `dirtbag + karma + climbing`, where `climbing = max(0, skill×10 +
  pitches×25 + (summit ? 1000×wallMultiplier : 0) + (summit ? daysLeft×50 : 0) −
  floor(fines/100)×5)`. All tuning numbers live in `src/sim/tuning.ts` (`defaultTuning`,
  overridable per run via `newRun`'s second argument for the balance bot only).

## M3: walls

**Data (content, `src/data/walls.ts` exports `walls: Wall[]`, the 5 walls of TASK.md 3.9).** Type changes
in `src/data/types/climbing.ts`:
- `Wall` adds `startLocation: LocationId` (Washington Column: `washington_column`; El Cap walls:
  `el_cap_meadow`; Half Dome: `curry_village`), `approachPhases` (0 for Column/El Cap, 1 for Half Dome,
  which also costs `approachWater` water jugs), `topPartnerOnly?: true` (Sea of Dreams), and
  `summitText`/`bailText` string keys.
- `Pitch` adds `cruxParams?: { moves: number; pumpRate: number; gearSpacing: number }` (present only when
  `crux: true`; 2–5 per wall). `ledge: 'bivy'` marks where a day on the wall may end.
- `Partner` (NPC) adds `tier: 'normal' | 'top'`, `wallBonus: number` (added to pitch chance),
  `wallCovers?: ItemId[]` (their gear counts for those requirement lines on a wall) and `wallDaysSaved?:
  number` (fewer days, so fewer supplies needed). New partners: **Dee** (top tier, `minSkill`-style unlock
  on high skill, `wallDaysSaved: 1`) and **Big Walt** (top tier, covers all aid gear; his demand: you haul,
  +10 hunger per wall day). Skye covers `portaledge`. The hired partner stays for the whole wall.
- New items (content, `climbingGear.ts`): `aiders`, `ascenders`, `haul_bag`, `double_rack`, `portaledge`,
  `hooks`, `copperheads`, `beaks`, `rivet_hangers`, `storm_fly`, `wall_food` (one person-day), and the
  existing `water_jug` counts as one person-day of water. Used copies go on the Camp 4 board.
- Supplies lines are `Requirement { item, count }` with count = days × 2 (you and the partner).

**State (systems).** `climb` becomes `{ goalRouteId, multiplier, pitchesClimbed, summited,
attemptsUsed }`. New `wall: WallClimb | null` = `{ wallId, pitch (next index), wallDay, partner,
pendingCrux: CruxParams | null, placementsLastCrux }`. Supplies stay in `items`.

**Actions.**
| Action | Effect | Rejected with |
|---|---|---|
| `set_goal {wall}` | sets `goalRouteId` + multiplier (changeable until a wall is started) | `no_wall` |
| `start_wall {wall}` (morning, at `startLocation`, partner hired) | approach phases, `wall` set, `attemptsUsed++` | `not_here`, `not_morning`, `too_hard`, `missing_gear`, `no_partner`, `need_top_partner`, `storm`, `no_attempts` (max `maxWallAttempts` 2) |
| `climb_pitch` | normal pitch: rolls; crux: emits `crux_start` and waits | `not_on_wall`, `crux_pending`, `must_bivy` |
| `crux_result {success, quality, placements}` | resolves the pending crux | `no_crux` |
| `bivy` (evening/night on the wall) | night on the wall, eats supplies, `wallDay++` | `not_on_wall`, `no_ledge` (only on `ledge !== 'none'`; portaledge makes any pitch a ledge) |
| `bail` | rappel: back to `startLocation`, `wall = null`, pitches kept | `not_on_wall` |
While `state.wall !== null`, every other action is rejected `on_wall` (like `in_chase`; `debug_*` pass).

**Rules (numbers in `tuning.ts`, systems tunes, qa checks).**
- Time: each pitch costs `pitchPhaseCost` (0.5: two pitches per phase); after the evening phase you
  must `bivy` (`must_bivy`). A normal pitch chance = `clamp(0.55 + (skill − difficulty) × 0.03 +
  partner.wallBonus − hunger/400 − hangover × 0.08 − (warmth < 30 ? 0.1 : 0) − storm 0.2, 0.05, 0.97)`.
  Failure: 50% lose a phase, 50% drop a piece of gear (`item_lost`, the pitch is retried).
- Crux: `crux_start {wall, pitch, moves, pumpRate, gearSpacing}` → engine mini-game → `crux_result`.
  A fall (`success: false`) costs a phase and 1 `wall_food`; a fall with `placements` below
  `moves / gearSpacing / 2` is a big fall: `bigFallClinicChance` (0.3) ends the run (`clinic`),
  otherwise a forced bail. `quality` (0–1) scales skill gain (`cruxSkillGain` × quality).
- Bivy: warmth loss = `nightWarmthLossBase − gear warmth − ledgeBonus` (bivy ledge 6, portaledge 12) +
  weather (storm +20, halved with `storm_fly`). Eats 2 `wall_food` + 2 `water_jug`; each missing one:
  hunger +25 (food) or warmth −10 (water). Weather keeps rolling; a storm on the wall day gives the
  storm pitch penalty.
- Summit: last pitch done → `summited`, `run_over {cause: 'summit'}`. Score as built (`pitchesClimbed`
  counts every pitch on every attempt).

**Events.** `wall_started {wall}`, `pitch_done {wall, pitch, success, lost?}`, `crux_start`,
`crux_over {success, bigFall}`, `bivy {warmthLost, ate, missing}`, `bailed {wall, pitch}`.

**Engine.** Goal board: the Camp 4 bulletin board hotspot gets `opens: 'goals'`: the 5 walls with
their checklists ticked live (✓/✗ per `Requirement`), E sets the goal; the status bar shows the goal's
short name. At the start location a hotspot `start_wall` (content adds it). `WallScene` (topo): the
world area shows the wall's topo (`topo_<wallId>`, artist), pitch numbers, crux marks, bivy ledges,
the climber and haul bag at the current pitch; E = climb pitch, B = bivy (when allowed), Esc → bail
confirm. `CruxScene`: arrow-key sequence prompts against a pump meter, Space = place gear,
Shift = rest (pump down, time up); sends `crux_result`. `__dv` adds `view().wall {wallId, pitch,
wallDay, pendingCrux}` and `skipCrux(success, placements)`.

**Artist.** `topo_<wallId>` (120×156, day only; WallScene draws pitch ticks, climber and night itself), on-wall climber and haul bag sprites, portaledge,
bivy ledge, crux mini-game pieces (holds, pump meter, gear icon), icons for the new items, Dee and Big Walt.

**QA.** The bot gets a wall phase: `npm run sim -- --wall column|half_dome|nose|zodiac|sea` and reports
the TASK.md 9 wall targets (Column in 12–18 days, Nose 22–28, Sea < 10%, every wall reachable).
