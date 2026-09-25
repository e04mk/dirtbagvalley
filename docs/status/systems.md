# Systems status (src/sim)

## State
- M0, M1, M1.1 (balance accepted), M2 wave 1 and wave 2 rules are in. All sim tests pass
  (`src/sim/*.test.ts`, 82). `tsc` is clean for `src/sim`.
- API in `src/sim/index.ts`: newRun(seed, tuningOverrides?), apply, availableActions, score, isOver,
  checkCondition, campLocation, campLocationOf. Types in `types.ts`, the Effect/Condition vocabulary
  in `effects.ts`.
- All data reads go through `lookup.ts`. Balance numbers are in `tuning.ts` (read via `tune(state)`,
  overridable per run for the bot). Area facts (season, start kit, campsite, weather) are in `src/data/area.ts`.
- Dawn work (weather, partner reset, overdue loans, restock, ranger sweep) is in `dawn.ts`; campground
  rules in `campsite.ts`; night cost in `time.ts` (gear warmth + weather).

## Open items
- qa's planner needs the wave 2 paths: after night 7 go to YOSAR (karma) or boulders/squat, answer
  ranger/coyote chases, a backpack at crags, skip climbing on storm days. Then re-check the early-game targets.
- Walls (M3): pitches, cruxes (`crux_result` is a no-op today), bivies, bail/retry, summit score,
  `climb.wallId` → `goalRouteId`.
- `chase_result.quality` is unused (could scale rewards).
- `tests/strings-used.test.ts` fails on engine string keys (not sim).

## Gotchas
- A pending chase blocks every action except `chase_result` ('in_chase'). Long test runs must answer
  dawn sweeps: use `playThrough` in `src/sim/testHelpers.ts`.
- Squatting is charged only when `state.camp` is the campground itself; boulders/YOSAR are settled.
- The benighted night replaces the normal night cold (`passUntilMorning(..., nightCold=false)`).
- `hungerAfterCollapse + 4 × hungerPerPhase` must stay under 100 (a test guards it).
- Weather is rolled at newRun and each dawn, so it shifts all later RNG draws for a seed.
- Content's schema lives in `src/data/types/`; its shapes are frozen after wave 2 (changes via the lead).
