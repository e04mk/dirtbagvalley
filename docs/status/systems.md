# Systems status (src/sim)

## State
- M0-M2 rules plus M3 walls are in. API in `src/sim/index.ts`; types in `types.ts`; Effect/Condition
  in `effects.ts`; all data reads via `lookup.ts`; all numbers in `tuning.ts` (`tune(state)`).
- Walls: `walls.ts` (set_goal, start_wall, bail), `wallPitch.ts` (climb_pitch, crux_result, half-phase
  time via `wall.phaseUsed`), `bivy.ts`, `wallRules.ts` (checklist, `whyCantStartWall`,
  `wallChecklist`). Hotspot `wall: id` gives a start_wall option. Tests: `walls.test.ts`,
  `wallPitch.test.ts` on fixtures (`wallFixtures.ts`, vi.mock).
- Backpack snacks: `snackPack.ts` (`state.packed`, pack/unpack at camp, `eat_carried` anywhere).
- Loot: `loot.ts`, data via `lookup.lootEntries()`, one roll per entry per day; `lootChanceFactor`.
- On a wall: no camp raids, dawn sweeps or location dangers; `availableActions` returns []
  (WallScene uses its own keys).
- Clinic cause flags: `setFlag` (`time.ts`) sets one of `clinic_cold` (zero warmth, incl. a
  benighted night bleeding out), `clinic_hunger` (too many collapses), `clinic_fall` (a bad wall
  fall) right before the matching `endRun(draft, 'clinic', ...)`. Matchable by content's `flag`
  condition on the final state. Tests: `index.test.ts`, `climbing.test.ts`, `wallPitch.test.ts`.

- Wall balance pass done (docs/qa/balance.md "M3 balance pass"): bivy wall_food feeds you
  (`bivyFoodHunger`), crux-fall food loss is a chance, a survived big fall bails only half the time.
- `DialogueChoice.sim` can now be `{type:'climb_crag', crag}` (contracts 16), so a dialogue choice
  (Dee's "watch me toprope this thing.") can run a real climb: same `climbed` event, time cost and
  skill gain as that crag's hotspot. The `Action.climb_crag` variant gained an optional `npc?:
  string` (`types.ts`); `runAction` (`actions.ts`) checks it to route to
  `crags.ts: climbCragFromDialogue`, which swallows a `rejected` event instead of surfacing it (all
  of climbCrag's reject branches run before any state mutation, so this is safe) — the engine's
  DialogueScene closes on any `rejected` event, and a failed dialogue climb should instead just fall
  through to the choice's `next` node with no climb. Test: `climbing.test.ts` "climb_crag from a
  dialogue choice". Verified live too: a throwaway Playwright spec (deleted after, not part of the
  qa suite) drove Dee's dialogue and screenshotted the Climb scene opening
  (`docs/qa/screens/dee-climb.png`). One non-obvious bit: `present()` queues scenes behind whatever
  modal is open, so the Climb scene only opens once the dialogue box that triggered it is
  dismissed, not the instant the choice is picked.

## Open items
- Wall targets still short: bot starts only ~19% of ready column runs (bot logistics, qa), Sea never
  starts (bot skill stops at 83 vs minSkill 85).
- `chase_result.quality` is unused.
- `whyCantStartWall`: morning or afternoon both work (reason id still `not_morning`).
- Bot eats `wall_food` as normal food, so column starts stay 0% (planner issue, flagged to qa).

## Gotchas
- A pending chase blocks everything but `chase_result`; a wall blocks everything but wall actions.
- `hungerAfterCollapse + 4 × hungerPerPhase` must stay under 100 (a test guards it).
- Weather is rolled at newRun and each dawn, so it shifts all later RNG draws for a seed.
