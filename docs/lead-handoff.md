# Lead handoff

The short state of the project for a fresh lead session. Read this, `CLAUDE.md` (especially "Working
lean") and `docs/status/*.md`. Read `TASK.md` and `docs/contracts.md` only in the sections you need.

## Where we are (5 October 2026)
- **M0–M3 done, M4 nearly done.** Tree clean apart from Gemini's local voice experiments (see below);
  tsc clean, npm test 260, e2e 35/35. No teammate running; start fresh ones.
- **5 Oct:** voices accepted "good enough for now" and committed (IPA via espeak-ng for foreign Piper voices);
  Yosemite Falls one straight ribbon; `.github/workflows/deploy.yml` (Pages, push to main; human must set
  Settings → Pages → Source: GitHub Actions); **layout change:** world 320×176 (8 rows of sky added on
  top, all world y +8, Camp 4 ground 158), camp strip 320×48 (ground 40); rope climb between world and
  strip (`src/ui/stripRope.ts`, 0.7 s, E/Space skips, places `rope_down`/`rope_up`).
- Human approved: M3/M4 screenshots (for now), Firefox works, Falls stay a trickle.
- Bot numbers (before 5 Oct, unchanged rules): Column summit median day 36, Nose 43, details in
  docs/qa/balance.md.

## Open, in order
1. **Wall timing** (Column ~day 36 vs TASK 9's 12–18; Nose 43 vs 22–28): the human hasn't played long
   enough yet. **Ask them again later**; options: accept, cheaper used cams/rack, faster early skill/money.
2. **Voices:** revisit later with the human. Gemini's unfinished "signature outbursts" files are local
   and untracked (`tools/audio/outbursts.ts`, `public/voice-preview.html`, `public/assets/{edge_samples,
   gibberish_test,retro_test,skye_tests}`): don't commit or delete; note a local `npm run build` copies
   them into dist (CI builds from git, so Pages doesn't get them).
3. Strip headroom is tight (climber ~42 px in a 48 strip; no name tag above the head there).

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
