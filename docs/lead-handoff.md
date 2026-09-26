# Lead handoff

The short state of the project for a fresh lead session. Read this, `CLAUDE.md` (especially "Working
lean") and `docs/status/*.md`. Read `TASK.md` and `docs/contracts.md` only in the sections you need.

## Where we are (26 September 2026, morning)
- **M0–M2 done and approved.** M3 (walls) is built; M4 (polish) is well under way.
- **Last commit:** 2486b2f (M3 walls, M4 audio, the human's night backlog). Uncommitted since then, all green
  (tsc clean, npm test 255): clinic_cold/hunger/fall flags + matching end tips, Camp 4 slackline (art too),
  Degnan's coffee refill with a found `old_cup`, night bouldering at Columbia Boulder.
- **Built in M3/M4:** wall data and rules (start a wall in the morning or afternoon), goal board, topo and crux
  scenes, drawn topos; audio (Piper voices incl. conversation openers, 20 SFX, 4 tunes, positional playback,
  live animal calls and ambience, N = mute); camp gear list via "Go through gear"; NPCs walk in/out; backpack
  and rope drawn on the climber when owned; raven fly-off; optional snack packing (packed food is raid-safe);
  random loot (`src/data/loot.ts`, ~33c/day) and the Mountain Shop buys booty; end screen shows the end
  cause + one tip (`src/data/endTips.ts`); more chatter and conversations.

## Open, in order
1. **qa-walls is running "run 3"** (all 5 walls, strongest strategy each, 1000 runs). Run 2 (under a since
   reverted food rule) had Column summits 1.6%, the Nose 0%, Half Dome/Zodiac/Sea never started. Expect a
   balance job for systems (tuning.ts wall numbers) and/or content (partners' wallCovers, gear prices) against
   TASK.md 9: Column in 12–18 days, Nose 22–28, Sea < 10%, every wall reachable. Set targets up front, max
   2–3 tuning rounds, accept close.
2. Then commit (the human approved committing green states during this push).
3. Show the human the M3/M4 screenshots (docs/qa/screens/m3-*, m4-*) and ask them to listen to the voices.
4. Smaller: tests/e2e/m3-walls.spec.ts should reach a wall base by real travel (not a __dv teleport); m1-slice's
   bear-chase step was flaky once; engine's intro raven and coyote chase screenshots; M4 intro sequence and the
   full Playwright run-through (TASK.md 8).

## Decisions to remember
- **Balance priority** (TASK.md 9): (1) the human's feel (warmth, food and money not easy); (2) an active karma
  player survives and gets the cheapo bag by about day 13–15, joins YOSAR after night 7; (3) the other numbers.
- **Season and pay (human, 25 Sep, keeping Gemini's edits):** 60 days from 1 Aug 1994; pay ~75% higher,
  measured $5.50–6.50/day gross; bag days still on target. A summit ends the run (one wall per run).
- **Food:** you may eat your own food anywhere. An "only packed snacks away from camp" rule was tried and
  reverted (clinic went to 55–99%). Packing is optional; its benefit is raid safety.
- **Yosemite Falls** plays as a faint trickle (dry in Aug–Sep). The human may want a roar; ask.
- **Voice ids** are the manifest ids (`npc:bark`, `dialogue:node` + `:m/:f`, `conversation:0`), per contracts.
- **Hard rule:** everything area-specific lives in `src/data` (TASK.md 11.1).

## How to run the team
- At most 2–3 teammates at a time, one focused task each. Prefer fresh agents that start from
  `docs/status/<name>.md`. Sonnet is enough for content, artist, qa and small systems jobs.
- Teammates send one short report. Idle notifications need no reply. Check claims yourself when cheap
  (e.g. an id mismatch between two teammates' files slipped past both of their tests once).
- After a usage limit: one one-shot check-in at the reset time, never an hourly poll.
