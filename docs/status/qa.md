# QA status (2026-09-26)

**State:** M4 bot logistics pass done. tsc clean; `npm test` 256 passed, 1 todo. Full detail in
`docs/qa/balance.md` ("M4 bot logistics pass") and `docs/qa/CHANGELOG.md`.

**What changed (all in `tools/sim/`, no game rule touched):**
- `wallPlan.ts`'s `prepStep`: the final `not_here` travel to a wall's `startLocation` now only fires
  in the `morning` phase. Root cause (found by tracing a failing run): once the checklist was ready, the
  bot's own remaining steps (unstash, travel) sometimes finished at night, and the travel to the trailhead
  itself crossed into the next day's dawn — wiping `partnerToday` a tick before `whyCantStartWall` was
  even checked, so the bot arrived partner-less and had to travel all the way back to rehire, forever.
- `planner.ts`: `survivalFirst`'s "out of food" trigger no longer pre-empts `wallStep` once the checklist
  (partner + gear) is fully ready — that's a one-tick dash, not the open-ended gear hunt the guard was
  written for. `dangerouslyHungry`/`coldTonight` still override it.
- `climbPlan.ts`/`wallPlan.ts`: crag training and `craggedOut` now share one `marginFor(wallId)` (0
  instead of 2 when the goal's minSkill sits within the margin of the crag ceiling — only Sea, minSkill
  85 = the top crag's own cap). Before, the two disagreed by exactly 2 skill points, so skill plateaued
  at 83 and Sea's checklist could never come together.
- Removed dead `gearBeforeBag` (`Style`) and the now-duplicate `climber` strategy.

**500-run results, `--strategy payer --seed 1`** (targets from TASK.md 9, in balance.md):
column 87.4% start / 56.4% summit (target ≥25% by day 25 — cleared 2×, median day 36 runs late);
nose 71.8% / 38.2% (target ≥10% by day 35 — cleared ~4×, median day 43 runs late); half_dome 51.2%/22.8%
and zodiac 75.4%/31.0% (no explicit target, both healthy now, were 0%); sea 7.6%/0.2% (target >0% and
<10% — hit exactly). One named, untouched gap: Sea's checklist only comes together in 21.6% of runs
(skill reaches 85 too close to season end) — a pacing question for `tuning.ts`, not a bot fix.

**Gotchas (carried over, still true)**
- On a wall, only `climb_pitch`/`bivy`/`bail` are legal; `wallPlan.ts`'s `plan()` guard at the top handles
  this — any new bot logic touching `state.wall` needs the same check first.
- Dawn resets `partnerToday` every calendar morning, and **any day-crossing action (travel, sleep, wait
  into the next day) does this too**, not just literal dawn — this wave's bug was exactly a travel action
  that crossed the boundary mid-action.
- `tests/e2e/m3-walls.spec.ts` still reaches its wall base via a `__dv` teleport, not real travel.
- Don't wipe `docs/qa/screens/`; specs overwrite only their own files.
