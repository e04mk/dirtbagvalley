# Systems status (src/sim)

## State
- M0-M2 rules plus M3 walls are in. API in `src/sim/index.ts`; types in `types.ts`; Effect/Condition
  in `effects.ts`; all data reads via `lookup.ts`; all numbers in `tuning.ts` (`tune(state)`).
- Walls: `walls.ts` (set_goal, start_wall, bail), `wallPitch.ts` (climb_pitch, crux_result, half-phase
  time via `wall.phaseUsed`), `bivy.ts`, `wallRules.ts` (checklist, `whyCantStartWall`,
  `wallChecklist`). Hotspot `wall: id` gives a start_wall option. Tests: `walls.test.ts`,
  `wallPitch.test.ts` on fixtures (`wallFixtures.ts`, vi.mock).
- Backpack snacks (`snackPack.ts`): `state.packed`; `pack_snack`/`unpack_snack` at camp (backpack,
  cold food <= packSnackMaxWeight lb, packSnackSlots), `eat_carried` anywhere, no time. Packed food is
  safe from raids; losing the backpack spills it into `items` (inventory.takeItem). `use_item` still
  eats `items` food anywhere (a food_at_camp block starved the bot). Options come from generalOptions.
- Loot (`loot.ts`): `LootEntry` in types.ts, data in `src/data/loot.ts` (content) via
  `lookup.lootEntries()`. Triggers: crag send, map travel, arrival (walk/travel). One roll per entry
  per day (`today_loot_<id>`), `once` via `loot_found_<id>`. `found` event. Tests mock lookup with
  `lootFixtures.ts`. `lootChanceFactor` in tuning scales all chances.
- On a wall: no camp raids, dawn sweeps or location dangers; `availableActions` returns []
  (WallScene uses its own keys).
- Clinic cause flags: `setFlag` (`time.ts`) sets one of `clinic_cold` (zero warmth, incl. a
  benighted night bleeding out), `clinic_hunger` (too many collapses), `clinic_fall` (a bad wall
  fall) right before the matching `endRun(draft, 'clinic', ...)`. Matchable by content's `flag`
  condition on the final state. Tests: `index.test.ts`, `climbing.test.ts`, `wallPitch.test.ts`.

## Open items
- qa: bot wall phase and the TASK.md 9 wall targets; retune tuning.ts wall numbers from that.
- `chase_result.quality` is unused.
- `whyCantStartWall`: morning or afternoon both work (reason id still `not_morning`).
- Bot eats `wall_food` as normal food, so column starts stay 0% (planner issue, flagged to qa).

## Gotchas
- A pending chase blocks everything but `chase_result`; a wall blocks everything but wall actions.
- `hungerAfterCollapse + 4 × hungerPerPhase` must stay under 100 (a test guards it).
- Weather is rolled at newRun and each dawn, so it shifts all later RNG draws for a seed.
