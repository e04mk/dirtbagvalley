# QA status (2026-09-26)

**State:** tsc clean; `npm test` 257 passed, 1 todo; `npm run e2e` 35/35 passed. Full detail in
`docs/qa/balance.md` and `docs/qa/CHANGELOG.md` (see "M4 full Playwright run-through", "story lines
coverage test", "M4 bot logistics pass", "Lasse demand-buying fix").

**Latest (story lines coverage test):** added `tests/story-lines.test.ts` per the lead's request —
derives every tally id the sim can record (fixed ids from `addTally` call sites, `partner_<npc>`,
`raided_by_<raider>`, `escaped_`/`caught_by_<threat>`, `sends_<crag>`, `wall_attempt_`/`summit_<wall>`,
`eaten_`/`drunk_<item>`, `sold_<item>`, plus any free-form `tally:` field anywhere in `src/data`,
found by a generic recursive walk) and asserts a `story_<id>` string exists for each, so a future
missing end-screen line (like the `story_partner_lasse` bug below) is caught by `npm test` instead of
a screenshot. Content's fix in commit 4762e4c made it pass.

**Latest (M4 run-through):** `tests/e2e/m4-runthrough.spec.ts` plays a whole run mostly with real
keys: raven intro → goal board → hire Lasse for real (walk up, E, "Climb today") → real map travel to
Washington Column → start the South Face → climb a pitch → bail → end screen/score → initials →
high-score table. `__dv` only sets up gear/skill/karma and fast-forwards time at the very end.

**Gotchas (carried over, still true)**
- On a wall, only `climb_pitch`/`bivy`/`bail` are legal.
- Dawn resets `partnerToday` every calendar morning, and any day-crossing action (travel, sleep,
  wait into the next day) does this too, not just literal dawn.
- `tests/e2e/m3-walls.spec.ts` still reaches its wall base via a `__dv` teleport, not real travel.
- Don't wipe `docs/qa/screens/`; specs overwrite only their own files.

Bot balance history (M3/M4 tuning passes, wallPlan/planner/climbPlan fixes) moved to
`docs/qa/balance.md` and `docs/qa/CHANGELOG.md` — this file only tracks current state.
