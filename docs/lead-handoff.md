# Lead handoff

The short state of the project for a fresh lead session. Read this, `CLAUDE.md` (especially "Working
lean") and `docs/status/*.md`. Read `TASK.md` and `docs/contracts.md` only in the sections you need.

## Where we are (26 September 2026, morning)
- **M0–M2 done and approved.** M3 (walls) is built; M4 (polish) is well under way.
- **Last commit:** 244ca95 (all green: tsc, npm test 255, e2e 34). Includes M3, audio, the human's night
  backlog, clinic_* end flags + tips, slackline, coffee refill, night bouldering, bot wall fixes.
- **Wall balance (qa run 5, bot fixed):** Column 5.4% summit (day 53–60), Nose 0% (hunger on the wall),
  Half Dome/Zodiac start but 0% summit, Sea never (minSkill 92 > crag cap 85). Cheapo bag day 11.

## Open, in order
1. **systems-wallbalance is running** one balance pass (targets in its brief: Column bot summit ≥25% by
   ~day 25, Nose ≥10%, Half Dome/Zodiac >0, Sea >0 and <10%, early game unchanged; max 3 rounds; data
   edits go through content-tips). Then commit.
2. Show the human the M3/M4 screenshots (docs/qa/screens/m3-*, m4-*) and ask them to listen to the voices.
3. Smaller: tests/e2e/m3-walls.spec.ts should reach a wall base by real travel; M4 intro sequence and the
   full Playwright run-through (TASK.md 8); `gearBeforeBag` in the bot is dead code.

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
