# Lead handoff

The short state of the project for a fresh lead session. Read this, `CLAUDE.md` (especially "Working
lean") and `docs/status/*.md`. Read `TASK.md` and `docs/contracts.md` only in the sections you need.

## Where we are (26 September 2026, evening)
- **M0–M2 done and approved.** M3 (walls) built and balanced; M4 (polish) nearly done.
- **Last commit:** see `git log -1` (Dee climb change is 15df034). Tree clean; tsc clean, npm test 259,
  e2e 35 (last full run before the Dee change; re-run once). No teammate running; start fresh ones.
- **Built in M3/M4:** walls, audio (voices, SFX incl. footstep/rain/land, tunes, ambience, N = mute), intro
  (raven steals granola), score breakdown + season story, end tips, camp gear list, loot, snack packing.
- **This session:** bot wall logistics (same-day hire+start, Sea trains to cap, buys partner demand items);
  Lasse covers small_rack + cams (karma twin of Big Walt); full run-through e2e (m4-runthrough.spec.ts,
  real map travel); missing story_partner_*/raided_by_raven strings + tests/story-lines.test.ts guard;
  human play feedback: Dee's "Watch me toprope" choice now runs a real Swan Slab climb (dialogue
  `sim: {type:'climb_crag'}`, animation + normal skill gain; Climb opens after the box closes) and Dee
  stands at x 200 at Swan Slab (was overlapping the tourist dad).
- **Bot (payer, 500 runs, seed 1):** Column 96.8% start / 76% summit, median summit day 36 (p25 31);
  Nose 72.6% / 35.8%, day 43; Half Dome 23% (day 39); Zodiac 31% (day 45); Sea 0.2% (day 60).
  Details: docs/qa/balance.md "M4 bot logistics pass" and after.

## Open, in order
1. **Waiting on the human** (they are play-testing and will answer): (a) screenshots docs/qa/screens/m3-*,
   m4-*, m4-run-*; (b) listen to voices; (c) Yosemite Falls trickle or roar; (d) **wall timing**: Column
   bot summit ~day 36 vs TASK 9's 12–18 (skill 40 by day 16, used-gear money by ~25–30); Nose day 43 vs
   22–28 (double_rack gate); Sea checklist only in 22% of runs. Options: accept (a human plays faster than
   the payer bot), cheaper used cams/rack, or faster early skill/money; (e) GitHub Pages: the build already
   works on Pages (base "./", ~12 MB, localStorage). Offered to write .github/workflows/deploy.yml; no git
   remote exists yet, the human creates the repo and pushes.
2. **Voices:** the human finds intonation and accents poor. Handed to Gemini (can listen) via
   docs/voice-brief.md; its work-in-progress is in scratch/ (not ours, don't commit or delete).
3. Definition of done: build OK, e2e 35/35, dist runs in Chromium with no console errors (857815f).
   Firefox not checked (Playwright Firefox not installed); ask the human to try the build in Firefox.
Done 26 Sep late: coffee refill is balance-neutral; old_cup icon + icon-exists test; SFX noise seeded.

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
