# QA status (2026-09-25)

**State:** M2 wave 2: sim and data tests green. tsc clean; `npm test` 216 passed, 2 skipped, 1 todo.
The last full e2e was 18/18 (wave 1); **the wave 2 e2e is not written yet** (ranger chase, strip raid, borrowing).

**Where things are**
- Data tests: `tests/data*.test.ts` (M0 base, world, endings, m2, wave2). Loader: `tests/helpers/game-data.ts`
  sorts records by shape; text limits are in `tests/helpers/text-fit.ts` (font glyphs from font.json).
- Sim tests: `tests/sim-*.test.ts`. Helpers in `tests/helpers/sim-helpers.ts` (play, atPhase, withStat...).
- E2e: `tests/e2e/*.spec.ts`. Helpers in `tests/e2e/game-page.ts` (openGame skipIntro, walkToFocus,
  chooseFromList via view().list, view().hint). Run with `DV_PORT=5191 npm run e2e` (engine uses 5193/5195).
- Bot: `tools/sim/` — planner.ts (day plan + Style), climbPlan.ts (partners, loans, crag ladder), strategies.ts
  (styles), metrics.ts / targets.ts (TASK.md 9 report), `--tune a=1,b=2`, `--give item`.
- Reports: `docs/qa/balance.md` (latest: "M2 wave 2"), `docs/qa/CHANGELOG.md`.

**Open items**
- Wave 2 e2e: a ranger chase (dawn sweep via `--tune`-like __dv? use act + skipChase), a raid in the strip,
  borrowing from an NPC by keyboard. Screenshots m2w2-*.png.
- Balance: with Crag.minSkill (content), skill 40 comes on day 15 (squatter, mixer) and 21 (payer); target 10–12. Waiting on the lead.
- Bot gaps: on village days the night is spent travelling (no fire); `no_gear` lasts only 5 nights for that reason.

**Gotchas**
- Dawn ranger sweeps block all actions until `chase_result` (answer `state.chase` in any loop).
- Camp ids (camp4, camp4_boulders, yosar_site) all live in the location `camp4`.
- Content and systems edit data while tests run: rerun before calling a failure a bug.
- Don't wipe docs/qa/screens/ (other agents keep images there); specs overwrite their own files.
