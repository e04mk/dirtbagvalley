# QA status (2026-09-26)

**State:** M3 wave C, run 2 done. tsc clean; `npm test` 254 passed, 1 todo; full Playwright suite 34
passed. The wall-start deadlock (systems' morning-gate fix, plus four bot bugs found here) is resolved:
Column and the Nose now really start and Column can summit. The current blocker is a balance one, not
a correctness one — see below. Full detail in `docs/qa/balance.md` ("M3 wave C, run 2") and
`docs/qa/CHANGELOG.md`.

**Bot fixes this run, all in `tools/sim/` (no `tuning.ts`/data changes)**
1. `wall_food` excluded from ordinary hunger eating once a wall goal is active (the assigned bug).
2. The reserved `wall_food` stash is now boxed (`stash`/`unstash`) while other checklist items are
   still being gathered, or a routine bear raid at camp wipes it (raids take every carried food item
   at once) — `wallPlan.ts`'s `prepStep`.
3. `returnLoan` (`climbPlan.ts`) takes a keep-list (`wallPlan.ts`'s `wallChecklistItemIds`) so it stops
   proactively handing back borrowed wall gear mid-checklist.
4. Partner choice for a wall (`wallPlan.ts`'s `bestPartnerFor`) now scores candidates by how many open
   checklist lines their `wallCovers` would close, instead of always landing on the first eligible NPC
   (Skye, whose coverage is minimal) — this is what unblocked Column's ascenders requirement.

**Mid-run: systems landed the snack-pack rule** (`food_at_camp`/`pack_snack`/`eat_carried`). Adapted
the bot (buys a backpack early, packs up to 3 cold/light snacks at camp, eats via `eat_carried` away
from camp, `use_item` only at camp) and fixed two casualties in `tests/e2e/m1-slice.spec.ts`: the
ramen-eating step travels to camp first now (ramen has warmth, can't be a snack), and the Swan Slab
climb step dismisses the send's own `'climb'` result modal (unrelated to the snack rule — `readDialogue`
doesn't know about it, and it was silently blocking the next modal).

**Open finding, not qa's to tune**: clinic (starvation) rates of 55–99% across all 5 walls with
`--strategy payer`, up sharply from the ~0.8% background rate — a likely regression from the new
mandatory ~$12 backpack plus the 3-slot cold-food-only snack cap. Flagged to systems/content with
specific tuning knobs named in `docs/qa/balance.md`. Only `payer` was run (time budget); half_dome/
zodiac/sea show 0% starts with it and are unconfirmed with other strategies.

**Gotchas (carried over, still true)**
- Dawn ranger sweeps and a pending crux block all actions until answered.
- Content and systems edit data/sim while tests run: rerun before calling a failure a bug.
- Don't wipe `docs/qa/screens/`; specs overwrite only their own files.
- `travel` costs a phase; `walk` (neighbours only) is free.
- `tests/e2e/m3-walls.spec.ts` still reaches its wall base via a `__dv` teleport, not real travel —
  still on the list, not done this wave (time went to the wall-start bugs and the snack rule instead).
