# QA status (2026-09-26)

**State:** M3 wave C, run 5 done. tsc clean; `npm test` 255 passed, 1 todo. Full detail in
`docs/qa/balance.md` ("M3 wave C, run 5") and `docs/qa/CHANGELOG.md`.

**The big one this wave**: `planner.ts`'s `plan()` ran `freeErrands` before checking `state.wall` —
every ground action is rejected `on_wall` once on a wall, so freeErrands kept offering one, getting
rejected 3 times, and `run.ts`'s stuck-fallback force-bailed almost every real attempt after ~1 day.
Fixed with one line (`if (state.wall !== null) return wallStep(...)` first in `plan()`). Column alone
went from 0 summits in 500 runs to 27 (5.4%, 60% of real attempts). Also fixed: `onWallChoice` tried to
bivy without checking `canBivyHere` first (bails immediately now instead of a wasted 3-rejection detour).

**New diagnostic tooling**: `tools/sim/wallMetrics.ts` (read-only, no game code touched) — checklist-
ready day and the item that held it up longest (`wallPlan.ts`'s new `checklistStatus` export), how real
attempts end (summit / bail on a fall / forced-or-voluntary bail / which clinic / season end on the
wall), and pitch/crux success rates. Wired into `run.ts` and printed by `wallTargets.ts`.

**500-run results, `--strategy payer`, after all fixes + content's sleeping-bag/portaledge changes**
- Column: 9.0% start, **5.4% summit** (day 53–60), 60% of real attempts summit.
- half_dome/zodiac: 9–21% start (up from 0%), still 0% summit — half_dome loses mostly to falls +
  hunger; zodiac to falls (pitch/crux success both far below the other walls').
- Nose: 20.2% start, 0% summit — 72.3% of real attempts end `clinic_hunger` on the 4-day route.
- Sea: still 0% start — skill never reaches its 92 minimum, so its checklist is never even shopped for.

**2–3 knobs named (not tuned)**: wall-day hunger vs. `wall_food`'s replenishment (biggest lever — hits
nose hardest, half_dome second); zodiac's pitch/crux difficulty margin (success rates well below every
other wall's); Sea's 92 minSkill vs. the crag ceiling. Details and exact numbers in balance.md.

**Gotchas (carried over, still true)**
- On a wall, only `climb_pitch`/`bivy`/`bail` are legal — anything else is rejected `on_wall`
  (`src/sim/actions.ts`). Any new bot logic that might run while `state.wall !== null` needs to check
  that first; this wave's big bug was exactly this.
- Dawn resets `partnerToday` every calendar morning — a partner snapshot taken right after dawn will
  always read `null` even when hiring succeeds fine later that same morning; don't mistake that for a bug.
- When tuning a bot-priority threshold, check for overcorrection with a quick small-N run (300) before
  committing to the real batch size.
- Content and systems edit data/sim while tests run: rerun before calling a failure a bug.
- Don't wipe `docs/qa/screens/`; specs overwrite only their own files.
- `tests/e2e/m3-walls.spec.ts` still reaches its wall base via a `__dv` teleport, not real travel — still
  on the list, not done yet.
