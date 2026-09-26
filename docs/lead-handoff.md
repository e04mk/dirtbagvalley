# Lead handoff

The short state of the project for a fresh lead session. Read this, `CLAUDE.md` (especially "Working
lean") and `docs/status/*.md`. Read `TASK.md` and `docs/contracts.md` only in the sections you need.

## Where we are (26 September 2026, afternoon)
- **M0–M2 done and approved.** M3 (walls) built and balanced; M4 (polish) well under way.
- **Last commit:** bbcd3fe. Tree clean; tsc clean, npm test 256. No teammate running (start fresh ones).
- **Built in M3/M4:** walls, audio (voices, SFX incl. footstep/rain/land, tunes, ambience, N = mute), intro
  (raven steals granola), score breakdown + story tally, end tips, camp gear list, loot, snack packing, etc.
- **Bot (payer, 500 runs, seed 1):** Column 96.8% start / 76% summit, median summit day 36 (p25 31);
  Nose 72.6% / 35.8%, day 43; Half Dome 23% (day 39); Zodiac 31% (day 45); Sea 0.2% (day 60).
  Column gate was cams ($75 used): Lasse now covers small_rack + cams (karma twin of Big Walt); bot buys
  partner demand items. Details: docs/qa/balance.md "M4 bot logistics pass" and after.

## Open, in order
1. **Ask the human (back later today):** (a) look at docs/qa/screens/m3-*, m4-*; (b) listen to voices;
   (c) Yosemite Falls trickle or roar; (d) **wall timing**: bot summits Column ~day 36 vs TASK 9's 12–18
   (skill 40 by day 16, gear money by ~25–30). Options: accept (a human plays faster than the payer bot),
   cheaper used cams/rack, or faster early skill/money. Nose day 43 vs 22–28 (double_rack gate).
   Sea: checklist only in 22% of runs (skill 85 reached ~day 58).
2. M4 rest: the full Playwright run-through; a tests/e2e spec that reaches a wall base by real travel
   (m3-walls.spec uses dv.goto); coffee refill as free daily warm drink (watch warmth balance).
3. Small: engine open items in docs/status/engine.md (threat backgrounds for ranger/coyote are content).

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
