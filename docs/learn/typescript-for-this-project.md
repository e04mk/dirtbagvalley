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

This section gets filled in with the real files during M0. The plan:

- `src/sim/`: **the rules of the game.** Pure TypeScript with no graphics, so it can be tested on its
  own. If you want to change how fast you get hungry, the price of a rope or how scoring works, this
  is where to look (most numbers are in `src/sim/tuning.ts`).
- `src/data/`: **the content.** Locations, people, dialogue, items, walls. Mostly lists of plain
  objects, and the easiest place to start changing things.
- `src/scenes/`, `src/ui/`, `src/engine/`: **what you see and hear.** Phaser scenes that draw the
  world, read the keyboard and play sound. They ask `src/sim` what happened, then show it.
- `tests/`: tests that check the rules and play the game automatically.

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

**`import type`.** Imports only a type, which disappears when the game runs. `src/data` uses it
to borrow `Condition` and `Effect` from the sim without loading any sim code.

## When something breaks

- **Red squiggles in the editor** are type errors. Hover over them; the message is usually precise.
- **The browser console** (F12, then Console) shows runtime errors, with the file and line.
- `npm test` tells you which rule broke and what it expected.
- Ask Claude: "explain this file to me" or "why does this line need the question mark?" works well.

## Recommended editor

VS Code (or VSCodium). TypeScript support is built in: hover to see types, F12 to jump to where
something is defined, and rename a variable everywhere with F2.
