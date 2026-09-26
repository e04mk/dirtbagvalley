# Lead handoff

The short state of the project for a fresh lead session. Read this, `CLAUDE.md` (especially "Working
lean") and `docs/status/*.md`. Read `TASK.md` and `docs/contracts.md` only in the sections you need.

## Where we are (26 September 2026, midday)
- **M0–M2 done and approved.** M3 (walls) is built and balanced once; M4 (polish) is well under way.
- **Last commit:** edc29c1. Working tree clean; tsc clean, npm test 256, e2e 34 (last run). No teammate is
  running; all old teammates can be ignored (start fresh ones from docs/status/*.md).
- **Built in M3/M4:** walls (goal board, topo and crux scenes, drawn topos, start morning or afternoon);
  audio (Piper voices incl. conversation openers, SFX, tunes, positional playback, live animals and
  ambience, N = mute); camp gear list ("Go through gear"); NPCs walk in/out; backpack and rope drawn on the
  climber; raven fly-off; optional snack packing (raid-safe); random loot (`src/data/loot.ts`) and the
  Mountain Shop buys booty; end screen shows cause + tip (`src/data/endTips.ts`, uses clinic_cold/hunger/fall
  flags); more chatter and conversations; Camp 4 slackline, Degnan's coffee refill (`old_cup`), night
  bouldering at Columbia Boulder; used sleeping bag ($30) on the Camp 4 board; Big Walt brings a portaledge.
- **Wall balance (docs/qa/balance.md "M3 balance pass", bot 500 runs, payer):** summits Column 10.2% (median
  day 42), Half Dome 3.8%, Nose 4.6% (day 41), Zodiac 6.2% (day 45), Sea 0%. Early game unchanged: cheapo bag
  day 11, $6.12/day gross.

## Open, in order
1. **qa: two bot-logistics fixes, then one final 5-wall run** (was interrupted by a usage limit, nothing
   written yet). (a) `tools/sim` prepStep: once the checklist is met, on a morning hire the partner, travel
   straight to the wall's startLocation and start the same day (99.8% have the checklist by ~day 25, only 18.6%
   ever start; the partner is lost at dawn after an errand day). (b) the crag ladder quits at cap − 2 (skill
   83); when the goal is Sea (minSkill 85), train to the cap. Report start %, summit %, median summit day per
   wall. Targets: Column bot summit ≥25% by ~day 25, Nose ≥10% by ~day 35, Sea > 0 and < 10%. If a game-side
   gap remains after this, one small systems round at most; accept close. Then commit.
2. Show the human the M3/M4 screenshots (docs/qa/screens/m3-*, m4-*) and ask them to listen to voices.
3. M4 rest (TASK.md 8): intro sequence, score breakdown check, the full Playwright run-through, a
   tests/e2e/m3-walls.spec.ts spec that reaches a wall base by real travel. Small: `gearBeforeBag` in the bot
   is dead code; coffee refill for free is a daily warm drink (watch warmth balance).

## Decisions to remember
- **Balance priority** (TASK.md 9): (1) the human's feel (warmth, food and money not easy); (2) an active karma
  player survives and gets the cheapo bag by about day 13–15, joins YOSAR after night 7; (3) the other numbers.
- **Season and pay (human, 25 Sep, keeping Gemini's edits):** 60 days from 1 Aug 1994; pay ~75% higher,
  measured $5.50–6.50/day gross; bag days still on target. A summit ends the run (one wall per run).
- **Wall balance changes (26 Sep):** bivy wall food now lowers hunger (was a bug); partners bring their own
  rope/aiders/ascenders; Sea minSkill 85 (= crag cap). The fixes for remaining misses are bot-side, not rules.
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
