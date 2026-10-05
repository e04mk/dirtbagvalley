# TypeScript for this project

A short guide to reading and changing the Dirtbag Valley code. It only covers what this project
actually uses. The engine agent keeps it matching the real code, and anyone who adds a new pattern
writes a note here.

## What TypeScript is

TypeScript is JavaScript with types. You write `.ts` files, and a build step (Vite) checks the types
and turns them into plain JavaScript for the browser. The types disappear when the game runs; they
exist so your editor can tell you what a function wants and catch mistakes before you press play.

If you know Python, it feels like Python with type hints that are actually enforced. If you know
C# or Java, it feels like a looser, lighter version of those.

## Running things

| Command | What it does |
|---|---|
| `npm install` | Downloads the libraries (Phaser, Vite, the test tools). Run it once, and again if `package.json` changes. |
| `npm run dev` | Starts the game at a local address with live reload: save a file and the browser updates. |
| `npm test` | Runs the game-rule tests (Vitest). |
| `npm run e2e` | Plays the game automatically in a hidden browser and takes screenshots (Playwright). |
| `npm run build` | Makes the finished game in `dist/`, a folder of static files you can put on any web host. |

## Where things live

```
index.html              the web page: a black background and the game canvas
src/main.ts             starts Phaser, scales the canvas, hooks up keyboard and palette effects
src/sim/                THE RULES. No graphics, runs in Node too.
  index.ts                the public API: newRun, apply, availableActions, score, isOver
  types.ts                GameState, Action, SimEvent: the shapes everything else agrees on
  actions.ts              what each Action does
  effects.ts              the Condition/Effect vocabulary that src/data uses
  time.ts, stats.ts, inventory.ts, score.ts   one topic each
  tuning.ts               the numbers to change for balance (start money, hunger per phase...)
  rng.ts                  the seeded random numbers (never Math.random)
  *.test.ts               unit tests next to the code they test
src/data/               THE CONTENT. Plain objects, the easiest place to start changing things.
  index.ts                import everything from here: `import { locations } from '../data'`
  schema.ts               the types that the data must match
  locations/, npcs/, dialogues/, items.ts, voices.ts
  strings.ts              every piece of interface text, by key (hint_walk, stat_food...)
src/engine/             PLUMBING: things that aren't drawn themselves
  layout.ts               screen sizes: world 320x176, status bar 320x16, camp strip 320x48
  session.ts              holds the current GameState; the only file that calls apply()
  eventRouter.ts          turns sim events into messages, dialogues, chases, the end screen
  presentQueue.ts         overlays waiting their turn (a dialogue, then a chase...)
  modal.ts                which overlay has the keyboard now, and its key hint
  input.ts, listInput.ts  keyboard map (arrows and WASD both work); list up/down/E/Esc
  hotspots.ts             finds the thing in front of you and what you can do with it
  interact.ts             runs a menu option: sim action, then dialogue or store
  people.ts               NPCs: where they stand, idle shuffling, walk-by barks
  exchanges.ts            two NPCs chatting in alternating speech bubbles
  worldWalking.ts         the climber's moves in the world: walk, jump, edges, ▲/▼ paths
  pathExits.ts            ▲/▼ paths off the ground line: which one you stand at, where it leads
  climber.ts, jump.ts     where the climber is and how walking and the jump arc move it
  chaseRun.ts             the rules of the chase mini-game (no drawing, easy to test)
  campSite.ts             the camp strip's hotspots (from src/data/campStrip.ts)
  endLayout.ts            where text goes on the artist's end-screen drawings
  listView.ts, endStep.ts, statusLine.ts, climbStage.ts   what the screen shows (for tests)
  palette.ts, macPalette.ts   loads art/palette.json (or a stand-in Mac palette)
  screenPalette.ts        night remap, colour cycling, and the "only palette colours" check
  nightTextures.ts        night copies of sprites, made at load
  dither.ts               the black dithered fade for going to sleep
  gfx.ts                  the artist's manifest, and pink placeholder boxes for missing art
  font.ts                 the 6x8 pixel font, recoloured once per text colour
  highScores.ts           the top-10 table in localStorage (works when storage is blocked)
  flash.ts                short pop-up messages ("+1 TOP RAMEN")
  viewRandom.ts           seeded random numbers for looks only, on the sim's own generator
  world.ts, worldFocus.ts, globalKeys.ts, chaseControl.ts, newRun.ts   small helpers
  pixelScale.ts           whole-number scaling with black letterbox
  debugHook.ts, ready.ts  window.__dv, for automated tests
  audio/                  all sound: audioCore (context, mute, pan by distance), samples (WAV
                          manifests), voiceLines, sfx, animalCalls (synthesised), ambience,
                          tunes (square/FM synth), soundEvents (SimEvents to sounds), index
src/scenes/             PHASER SCENES, one per screen area or overlay
  BootScene.ts            loads the art, then starts the others
  LocationScene.ts        the world view (walked through below)
  StatusBarScene.ts       money, stat bars, dual score, and the key-hint line
  CampStripScene.ts       your campsite at the bottom, and the rope down into it
  MenuScene.ts            the context menu (Look, Take, Use...)
  DialogueScene.ts        text box with speaker, 4 lines and numbered choices
  PackScene.ts, StoreScene.ts, MapScene.ts   the pack, a store counter, the Valley map
  ChaseScene.ts           the side-scrolling bear chase
  ClimbScene.ts           the climber climbing the crag after a send, and lowering off
  BenightedScene.ts       stuck on the rock all night after climbing in the dark
  SleepScene.ts           the dithered fade to black and back
  EndScene.ts             clipping/postcard, score, initials, high-score table
  FlashScene.ts, HelpScene.ts   pop-up messages, and the H screen
src/ui/                 SMALL DRAWING HELPERS used by scenes
  strings.ts              t('hint_walk') looks up text; formatMoney(350) gives "$3.50"
  walkerSprite.ts         picks a walker's frame (walk, run, jump pose) and places its feet
  box.ts, bubble.ts, listPanel.ts, wrap.ts   Mac boxes, speech bubbles, menus, word wrap
  hotspotHighlight.ts     the blinking outline and name tag
  peopleView.ts, propsView.ts, exitMarkers.ts, locationSign.ts   parts of the world view
  headlamp.ts             the headlamp worn on the climber after dark
  statusIcons.ts          stat bars and the devil and halo score icons
  campStripLayout.ts      the strip's layers and when each shows (tent, snack bag, gear pile)
  stripRope.ts, ropeColors.ts   the fixed rope to the camp strip, and the rope's look (shared with the climb)
  initialsEntry.ts        three arcade letters for the high-score table
art/                    the artist's sources; `npm run art` turns them into public/assets/
public/assets/gfx/      generated PNGs + manifest.json + font. Never edit by hand.
tests/                  Vitest tests (rules, data) and tests/e2e/ Playwright runs with screenshots
tools/art/, tools/sim/  the art pipeline and the headless balance bot
```

**How a frame happens.** Phaser calls every running scene's `update()` about 60 times a second,
then draws them in order: Location (the world), StatusBar, CampStrip, then Help on top. After
drawing, `main.ts` runs the palette pass (night and colour cycling) on the finished picture.

**How an overlay opens.** Nothing starts a scene directly. Code calls
`present({ scene: 'Dialogue', modal: 'dialogue', data: { id } })` (`engine/presentQueue.ts`), and the
next frame, if no other overlay is open, that scene starts. The scene sets its key hint with
`setModalHint`, and when it's done it calls `closeModal(...)` and `this.scene.stop()`. So a look, a
chase and the end screen can all be triggered at once and still show up one after another.

**How the game changes.** A scene calls `act({ type: 'travel', to: 'swan_slab' })` from
`engine/session.ts`. That calls the sim's `apply()`, keeps the new state, and hands the list of
events to every scene that asked with `onSimEvents(...)`. Scenes read `currentState()` to draw.
The climber's x position is *not* game state: the sim only knows which location you're in.

## The ten things you'll see most

**1. Variables.** `const` for things that don't change (most things), `let` for things that do.
Never `var`.
```ts
const ropePrice = 140;   // dollars, 1994
let money = 3.5;
money = money - 0.5;     // bought Top Ramen
```

**2. Types on values.** After a colon. Usually TypeScript works them out itself, so you mostly see
them on function parameters.
```ts
let day: number = 1;
let name: string = 'Lasse';
let hasTent: boolean = false;
```

**3. Functions.** Two ways to write the same thing. Parameters have types, and the return type comes
after the parentheses.
```ts
function warmthAfterNight(warmth: number, hasTent: boolean): number {
  return hasTent ? warmth : warmth - 15;
}
const warmthAfterNight2 = (warmth: number, hasTent: boolean): number =>
  hasTent ? warmth : warmth - 15;
```
`a ? b : c` means "if a then b, else c".

**4. Objects and types for them.** A `type` describes the shape of an object. This is how most
game data looks.
```ts
type Item = {
  id: string;
  name: string;
  price: number;
  warmth?: number;   // the ? means "optional": not every item has it
};
const sleepingBag: Item = { id: 'bag', name: 'Sleeping bag', price: 35, warmth: 30 };
```
`interface` is almost the same as `type`; the project uses `type` unless there's a reason not to.

**5. Arrays and looping.**
```ts
const pack: Item[] = [sleepingBag];
pack.push(pizzaSlice);
for (const item of pack) {
  console.log(item.name);
}
const food = pack.filter(item => item.kind === 'food');     // keep matching items
const total = pack.reduce((sum, item) => sum + item.price, 0); // add them up
```

**6. Union types**, a value that is one of a few exact options. It's used a lot here instead of
magic strings.
```ts
type Phase = 'morning' | 'afternoon' | 'evening' | 'night';
let phase: Phase = 'morning';
phase = 'lunch';   // error: not one of the allowed values
```

**7. Imports and exports.** Every file is its own module. `export` makes something usable elsewhere,
and `import` pulls it in.
```ts
// src/sim/tuning.ts
export const HUNGER_PER_PHASE = 8;

// src/sim/time.ts
import { HUNGER_PER_PHASE } from './tuning';
```

**8. `null` and `undefined`.** "Nothing here." TypeScript makes you check before using something
that might be missing, which prevents a whole class of crashes.
```ts
const partner = findPartner(state);   // might be null
if (partner) {
  console.log(partner.name);
}
console.log(partner?.name);           // short form: undefined if partner is null
```

**9. Template strings.** Backticks with `${}` inside.
```ts
const hint = `[E] Buy Top Ramen ($${price.toFixed(2)})`;
```

**10. Classes.** Phaser scenes are classes. You mostly fill in three methods: `preload` (load
images and sounds), `create` (set the scene up once) and `update` (runs every frame).
```ts
export class CampScene extends Phaser.Scene {
  create() {
    this.add.image(160, 84, 'camp4-day');
  }
  update(time: number, delta: number) {
    // move the player a little each frame, based on the keys held down
  }
}
```

## One idea that explains the whole codebase

The game is split in two halves that never mix:

1. **The rules** (`src/sim`) take the current state plus an action and return the new state plus a
   list of what happened: `apply(state, { type: 'dumpster_dive' })` returns a state with a pizza
   slice in it, plus events like "item gained: pizza" and "dirtbag +5".
2. **The presentation** (Phaser scenes) turns those events into animation, speech bubbles and
   sounds.

So when something *behaves* wrong, look in `src/sim`. When something *looks or sounds* wrong, look
in the scenes. And the rules can be tested thousands of times a second without drawing anything,
which is how the balance bot checks that every wall is winnable.

## Patterns in `src/sim`

**Tagged unions and `switch`.** An `Action` is one of several object shapes, each with its own
`type` string. Inside `case 'travel':` TypeScript knows the action has a `to` field.
```ts
type Action = { type: 'wait' } | { type: 'travel'; to: string };
switch (action.type) {
  case 'travel': draft.location = action.to; return;
  case 'wait': ...
}
```

**Copy once, then change the copy.** `apply` is pure: it never changes the state you give it.
It makes one deep copy with `structuredClone(state)` (called the *draft*) and every helper after
that changes the draft in place. That is why helpers take `(draft, ..., events)` and return nothing.

**`keyof`.** `type StatName = keyof Stats` means "one of the field names of `Stats`"
(`'money' | 'hunger' | ...`), so `changeStat(draft, 'hungr', 5)` is a type error.

**`typeof`, `Partial` and spreading.** `src/sim/tuning.ts` writes the numbers once as an object
and lets TypeScript work out the type: `type Tuning = typeof defaultTuning`. `Partial<Tuning>` is the
same type with every field optional, which is what a run's overrides are. `{ ...defaultTuning,
...state.tuning }` copies the defaults and then the overrides on top, so later fields win.

**`import type`.** Imports only a type, which disappears when the game runs. `src/data` uses it
to borrow `Condition` and `Effect` from the sim without loading any sim code.

**Test fixtures with `vi.mock`.** The wall tests (`src/sim/walls.test.ts`) swap the real game
data for small made-up walls, so tuning the real walls never breaks them. `vi.mock('../data/walls',
factory)` tells Vitest: whenever any file imports that module, give it what the factory returns.
Vitest moves `vi.mock` calls to the top of the file, so the factory loads its fixtures with
`await import(...)` instead of using variables from the test file. `importOriginal` gives the real
module, so a mock can change one function and keep the rest (`{ ...original, findNpc }`).

## A walk through one real scene: `src/scenes/LocationScene.ts`

This is the world view. Open it next to this text.

1. **The imports** pull in the helpers it needs. `import type { Location } from '../data'` only
   borrows a type (see `import type` above).
2. **`let pendingArrival`** is outside the class, so it survives when the scene restarts. When you
   walk off the right edge of Camp 4, the scene writes "arrive at x = 4, facing right" here, tells
   the sim you traveled, and restarts itself in the new location, which reads it back in `create()`.
3. **`private location!: Location;`** declares a field. `private` means only this class uses it. The
   `!` promises TypeScript "this gets set in `create()`, before anything reads it" (Phaser calls
   `create()` for us, so TypeScript can't see that itself).
4. **`create()`** runs once each time the scene starts. It looks up the location in `src/data`,
   adds the background image, the sign and the climber sprite, and subscribes to sim events.
   `onSimEvents` returns an "unsubscribe" function, and we call it when the scene shuts down so
   an old scene never reacts to events.
5. **`update(_time, deltaMs)`** runs every frame. `deltaMs` is the time since the last frame, so the
   climber walks at the same speed on a slow or fast computer. The `_` in `_time` says "we get
   this parameter but don't use it".
6. **`updateWalking(dt)`** reads the game keys (`wasPressed('jump')`, `horizontalDirection()`), moves
   the climber with `moveClimber(...)` from `engine/climber.ts`, and checks the edges. Notice there
   is no `if (location.id === 'swan_slab')` anywhere: the exits come from the data, so a new
   location needs no scene changes.
7. **`showScreen(screen, night)`** swaps the background only when you cross into another screen or
   the phase turns to night. `textureFor(this, id, 320, 176)` returns the artist's image, or a pink
   placeholder box with the id written in it when that art doesn't exist yet.

8. **`currentTarget()`** turns the location's hotspots and the people standing there into one list
   of `Target`s and asks `nearestTarget(...)` (`engine/hotspots.ts`) which one is in front of you.
   `update()` then highlights it, and when you press E it calls
   `interactWith(target.name, optionsFor(state, target))`. One option runs straight away, and
   several open the context menu.

## Patterns in the engine

**Module-level state.** Some files keep one shared value at the top, like `let state` in
`engine/session.ts` or `export const climber` in `engine/climber.ts`, and export functions to read
and change it. Every file that imports them sees the same value. It is the simplest way for
several scenes to share something.

**`Record<string, GameKey>`** is an object used as a lookup table: any string key, values of
type `GameKey`. `KEY_MAP['arrowleft']` gives `'left'`. `?? null` then means "or null if the key
isn't in the table".

**`as const`** (in `engine/colors.ts`) freezes an object's values to exactly what is written, so
`COLORS.red` has the type `0xcc0000`, not just `number`, and can't be reassigned.

**`async` / `await`.** Some things take time, like downloading a file. An `async` function can
`await` them and read on as if they were instant; the game keeps running meanwhile.
`BootScene.create` awaits the manifest download, and `window.__dv.screenshotReady()` returns a
`Promise` that tests `await` before taking a screenshot.

**`import.meta.glob`** (in `engine/palette.ts`) is a Vite feature that imports every file matching a
pattern. If nothing matches, you get an empty object instead of a build error. We use it so the
game still runs before `art/palette.json` exists.

**`declare global`** (in `engine/debugHook.ts`) tells TypeScript that `window` has an extra
property, `__dv`, so tests can call `window.__dv.goto('swan_slab')` with type checking.

**Factory functions instead of classes.** Small drawn things like a speech bubble are made by a
function that returns an object of functions: `const bubble = createBubble(scene)`, then
`bubble.show('Hey! Fika?', x, y)` and `bubble.hide()`. The variables inside `createBubble` (the
box and the text) stay alive for as long as the object does. This is called a *closure*, and it
does what a small class would, with less ceremony.

**`switch` on an event's `type`.** `engine/eventRouter.ts` has one `case` per kind of `SimEvent`.
Inside `case 'item_gained':` TypeScript knows the event has `item` and `n`, because the `type`
field tells the event shapes apart (a *tagged union*, see the sim patterns above).

**`?.` and `??` together.** `items.find(item => item.id === id)?.name ?? id` means "the item's
name, or the id if there is no such item". `?.` stops early at a missing thing, and `??`
supplies a fallback.

**WebAudio as a little patch cable graph** (in `engine/audio/`). A sound is built from nodes
wired together with `connect()`: an `OscillatorNode` (a tone) or a buffer of noise, into a
`GainNode` (volume), into a `StereoPannerNode` (left/right), into the master volume. Timing uses
`context.currentTime` in seconds, so `osc.start(now + 0.1)` schedules the future. Every sound
checks `audio()` first and quietly does nothing before the first key press.

**Optional features fail quietly.** A missing sound manifest, a WAV that won't decode or a tune
in an odd shape must never stop the game, so `samples.ts` returns early on a failed `fetch`, and
`soundEvents.ts` wraps each sound in `try { ... } catch { ... }` and only logs a warning.

**Classes, but only for Phaser scenes.** A scene `extends Phaser.Scene` and fills in `create()` and
`update()`. Everything else in the engine is plain functions and objects.

## Patterns in the art pipeline (`tools/art/`)

**One small class: `Layer`** (in `tools/art/layer.ts`). A layer is a grid of palette indices, with
methods such as `rect`, `line`, `poly` and `outline`. A class fits here because the pixels and the
drawing functions always go together. `readonly width` means the width can't change after the
layer is made. There is no inheritance.

**`Int16Array`** is a fixed-length array of whole numbers, much faster than a normal array for
50 000 pixels. We store `-1` for "empty" and 0–255 for a palette colour.

**`type Ink = string | number`** is a *union*: a colour can be written as `'#FFCC99'` or as a
palette index. `typeof ink === 'number'` tells the two apart at run time.

**`Partial<Pose>`** (in `people/poses.ts`) is a `Pose` in which every field is optional.
`{ ...STAND, ...changes }` copies the standing pose and then overwrites only the fields you gave.

**`'header' as 'header' | 'legend' | 'frame'`** (in `px.ts`). TypeScript narrows `let section = 'header'`
to exactly `'header'`, and it can't see that code inside a `forEach` callback changes it. The `as`
tells it the variable may hold any of the three.

**Dynamic `await import(path)`** (in `backgrounds.ts`) loads a module whose name is only known at
run time. The build uses it to load every `art/bg/*.ts` script it finds.

## Patterns in the game data (`src/data/`)

**`export type * from './types/world'`** (in `schema.ts`) re-exports every type from another file.
The data types are split by topic under `src/data/types/` (places, people, things, climbing,
story), and `schema.ts` gathers them, so everyone keeps writing `import type { Npc } from
'../data/schema'`. The `type` keyword means only types pass through: nothing is left at run time.

**Small helper functions for repeated shapes**, such as `look(id, text)` in `dialogues/looks.ts` or
`gear(id, name, value, weight)` in `items/gear.ts`. They build the same object shape every time, so
each line of data reads as one line of facts.

## When something breaks

- **Red squiggles in the editor** are type errors. Hover over them; the message is usually precise.
- **The browser console** (F12, then Console) shows runtime errors, with the file and line.
- `npm test` tells you which rule broke and what it expected.
- Ask Claude: "explain this file to me" or "why does this line need the question mark?" works well.

## Recommended editor

VS Code (or VSCodium). TypeScript support is built in: hover to see types, F12 to jump to where
something is defined, and rename a variable everywhere with F2.
