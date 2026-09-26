# Content status (src/data, docs/design)

## State (npm test green: 254 passed)
- M3 walls: `src/data/walls.ts` has the 5 TASK 3.9 walls with real simplified pitch lists
  (Zodiac/Sea of Dreams pitch *names* are moderate-confidence, see `docs/design/research.md`).
  Wall gear at the Mountain Shop; partners Dee and Big Walt (top tier) added; all 5 partners have
  `tier`/`wallBonus`. Wall-start hotspots at washington_column, curry_village, el_cap_meadow and
  camp4_board (`opens: 'goals'`).
- End tips (new): `src/data/endTips.ts` + type `EndTip` in `types/story.ts` -
  `{ cause?, when?, textId, priority? }`. Engine should sort by priority desc (undefined = 0,
  ties keep list order) and show the first entry whose `cause` matches the run's EndCause and
  whose `when` (a normal Condition) matches the *final* GameState: minSkill/minDirtbag/minKarma/
  minMoney against the final stat, hasItem against the final pack, flag/notFlag against any flag
  ever set. 17 tips; text in the new `tipsText.ts` (merged into `strings.ts`). Clinic tips can't
  tell cold from hunger (the sim doesn't record it), so they read `hasItem` on the final pack as
  a proxy - see `docs/design/log.md`.
- 15 new chatter lines and 6 new ambient conversations (1994 Valley flavour: Camp 4 fee, Sierra
  cement, a Stonemasters rumour, ranger sweeps, Degnan's, Nose-in-a-day, haul bag horror, booty).

## Earlier: 10 locations, 6 crags, 9 base NPCs, economy frozen by the lead ($4-5.50/day gross,
karma ~75% of dirtbag). Types split by topic in `src/data/types/`.

## Open items
- systems: wire `HotspotAction.wall` in `sim/hotspots.ts` (sends `{type:'start_wall', wall}`).
- engine: EndScene doesn't read `endTips` yet - needs the pick logic above.
- qa: confirm wall reachability/timing with `npm run sim -- --wall <id>`.

## Gotchas
- Plain-string `option.label`s in `src/sim/*.ts` aren't caught by `tests/strings-used.test.ts`;
  grep `src/sim` for new `action_*`/label literals by hand.
- Every effect lists both `dirtbag` and `karma`; money paid in `cost.money`, received in
  `effect.money`, all cents. Text limits: 52 chars x 4 lines (barks/convo lines: 30). Nobody
  speaks Swedish. English Piper voices (Dee, Big Walt, Nigel, bartender, ranger, etc.) don't need
  the espeak-ng accent check; sv/de/fr voices do. Decisions in `docs/design/log.md`, facts in
  `docs/design/research.md`.
