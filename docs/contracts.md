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
  press(key), screenshotReady(): Promise<void>, skipChase(success: boolean) }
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
