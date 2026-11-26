# Dirtbag Valley: working rules

The game brief is in `TASK.md`. The approved look, sound and feel is `docs/reference/style-demo.html`. Interfaces between agents are in `docs/contracts.md`. The look is
in `docs/art-bible.md`. Read all three before starting work.

## Stack
- Phaser 3, TypeScript (strict), Vite, Node 22. Vitest for unit tests, Playwright for e2e (Chromium
  is already installed in ~/.cache/ms-playwright). ffmpeg and espeak-ng are installed; Piper TTS goes in a
  Python venv (`pip install piper-tts`), with voice models downloaded to `art/voices/` (gitignored).
- Commands (engine sets them up in M0):
  - `npm run dev`: dev server
  - `npm run build`: static build into `dist/`
  - `npm test`: Vitest (sim and data validation)
  - `npm run e2e`: Playwright scripted runs and screenshots
  - `npm run art`: rebuild all generated graphics and sound from `art/`
  - `npm run sim -- --wall nose --runs 2000`: headless balance bot

## Layout and ownership
| Path | Owner |
|---|---|
| `src/main.ts`, `src/engine/`, `src/scenes/`, `src/ui/`, `vite.config.ts`, `package.json` | engine |
| `src/sim/` | systems |
| `src/data/`, `docs/design/` | content |
| `art/`, `tools/art/`, `public/assets/` | artist |
| `tests/`, `tools/sim/`, `docs/qa/` | qa |
| `TASK.md`, `CLAUDE.md`, `docs/contracts.md` | lead |

Only edit files you own. If you need something from another area, message its owner (or the
lead) with exactly what you need and why. The only exception is adding a dependency to
`package.json`: ask engine.

## Hard rules
- **`src/sim/` never imports Phaser or touches the DOM.** It must run in Node for tests and for
  the balance bot. All randomness goes through the seeded RNG in `src/sim/rng.ts`. No
  `Math.random()` anywhere in the game.
- **Everything the player sees is 320×240 and palette-indexed.** The screen has three parts: the world
  (320×176), the status bar (320×16) and the camp strip (320×48). Scale up by an integer factor. No
  smoothing, no sub-pixel positions, no colours outside `art/palette.json` (the Mac system palette).
  The style reference is the remake screenshots in `docs/reference/`.
- **Keyboard first, side view.** You walk left and right along one ground line. Every screen must work
  with arrows + E/Enter + Esc (Space is jump), and it must show its key hints in the status bar.
  On phones, on-screen touch controls (`src/ui/touchControls.ts`) press the same game keys; no scene
  reads touch or the mouse directly. Keep new keys in `engine/input.ts` so the touch bar can get them.
- **No saving.** The only thing stored is the high-score table (`localStorage`, wrapped in
  try/catch, and it must also work when storage is unavailable).
- **All player-facing text lives in `src/data/`**, never hard-coded in scenes. The pixel font has
  a fixed width, and content checks that lines fit (see the contract).
- **Generated assets are reproducible.** Every PNG and sound in `public/assets/` is produced by
  `npm run art` from sources in `art/`. Never hand-edit generated files.
- No real living people by name. Real places, stores and routes are fine and encouraged.

## Code a human can learn from
The owner is learning TypeScript through this project, so readability beats cleverness:
- Plain, descriptive names (`hungerPerPhase`, not `hpp`). No one-letter names outside tiny loops.
- Small files with one job each. Prefer about 200 lines at most; split when a file grows past that.
- Short comments that explain **why**, not what the next line does. Every file starts with a one- or
  two-line comment saying what it is for.
- Boring TypeScript: `type`/`interface`, functions, `const`, arrays and plain objects. Avoid clever
  generics, decorators, deep inheritance, and chained one-liners that hide what happens.
- When you introduce a new pattern or TypeScript feature, add a short note about it to
  `docs/learn/typescript-for-this-project.md`.

## Language
- **Interface, hints, menus and signs: English.**
- **All speech is English. Nobody speaks Swedish.** The player and Lasse are Swedes with a heavy
  Swedish accent ("Yesus, it is cold."); everyone else has their own accent. On screen, lines get a
  light accent spelling; the spoken `say` field gets a heavy one (see `TASK.md` 3.13).
- Short lines. It is a 320×240 screen.

## Checking your work
- Engine, artist: take a screenshot with Playwright (`tests/e2e/`) and look at it with the Read
  tool before you say something is done.
- Systems, content: `npm test` must pass. Content changes must pass the data validation tests.
- Everyone: keep the `window.__dv` debug hook working (see the contract), since QA depends on it.

## Working lean (token budget)
Session limits are tight, so:
- Start from `docs/status/<your-name>.md` (your own short status note) and the sections of
  `docs/contracts.md` you need. Don't read whole large files (grep first), and look at screenshots only when
  a visual check is the point of the task.
- Send **one** short final report per task (at most about 8 lines: what's done, test status, blockers).
  No FYI messages to the lead. Message another teammate only when you're blocked on them.
- Before you finish a task, update `docs/status/<your-name>.md` (at most 30 lines: current state, open
  items, gotchas), so a fresh agent can take over without the old conversation.
