# Content status (src/data, docs/design)

## State (npm test green: 256 passed)
- End-screen story text was missing keys for tally ids the sim can actually record: added
  `story_partner_dee/lasse/skye/nigel/big_walt` (one per the 5 partners in `src/data/npcs/`,
  counted in `src/sim/partners.ts`) and `story_raided_by_raven` (raven raids at a crag, see
  `src/sim/crags.ts`). Checked every `addTally`/`` `raided_by_${by}` `` /`escaped_`/`caught_by_`/
  `sends_`/`wall_attempt_`/`summit_`/`sold_`/`eaten_`/`drunk_` call against the full crag, wall,
  item and threat/raider lists - everything else was already covered. No unresolved dynamic id
  patterns.
- Lasse's partner def gained `wallCovers: ['small_rack', 'cams']` (karma-side rack, mirrors Big
  Walt's aid coverage) - fixes Column being cam-gated on the karma route. No dialogue changes
  needed. Detail in the log.
- M3 walls in `src/data/walls.ts` (5 TASK 3.9 walls); wall-start hotspots at washington_column,
  curry_village, el_cap_meadow and camp4_board (`opens: 'goals'`).
- End tips: `src/data/endTips.ts` + type `EndTip` in `types/story.ts` - `{ cause?, when?, textId,
  priority? }`, sorted by engine (priority desc, undefined = 0), matched against the *final*
  GameState. Clinic tips match systems' `clinic_cold`/`clinic_hunger`/`clinic_fall` flags. 16
  tips in the new `tipsText.ts` (merged into `strings.ts`). Detail in `docs/design/log.md`.
- 15 new chatter lines, 6 new ambient conversations; 3 economy-neutral Camp 4 beats
  (`camp4_slackline`, Degnan's coffee-refill trick with the new `old_cup` item, night bouldering
  at Columbia Boulder needing a headlamp). Detail in the log.
- Wall reachability fix (QA's "M3 wave C, run 3" 0%-start findings): Big Walt's `wallCovers`
  gained `portaledge` (fixes zodiac/sea), and the Camp 4 board now sells a used `sleeping_bag`
  for $30, limit 1 (fixes half_dome). No tuning numbers touched. Detail in the log.

## Earlier: 10 locations, 6 crags, 9 base NPCs, economy frozen ($4-5.50/day gross, karma ~75% of
dirtbag). Types split by topic in `src/data/types/`.

## Screen layout shift (5 Oct, world view 168->176, strip 56->48)
- Moved every world-view y in `src/data/locations/*.ts` (incl. `intro.ts`) down 8: all hotspot/
  prop/exit-marker `y`, every `groundY` 150->158, and `route.topY` in `src/data/crags.ts` (+8,
  used for the climbing animation top). `src/data/types/world.ts` comments updated (0..168 ->
  0..176; strip 0..56 -> 0..48).
- Camp strip (`src/data/campStrip.ts`): all 5 hotspot `y` moved -6 (ground 46->40); checked none
  go below 0 or past the new strip height 48 (max bottom is 44).
- Left `mapX`/`mapY` (the Valley map screen) untouched: `MapScene.ts` (engine, no diff) draws its
  own hardcoded backdrop, not resized with WORLD_HEIGHT, so those points aren't world-view pixels
  despite the old comment; reworded that comment instead of shifting the values. Flag this to
  engine/lead if the map backdrop ever gets taller.
- `npm test`: 259 passed, 1 todo, 1 failed - `tests/data.test.ts` hard-codes
  `camp4.groundY` to 150 (contracts section 7 wording); that's qa's file, needs updating to 158.

## Open items
- systems: wire `HotspotAction.wall` in `sim/hotspots.ts` (sends `{type:'start_wall', wall}`).
- engine: EndScene doesn't read `endTips` yet - needs the pick logic above.
- qa: re-run `npm run sim -- --wall <id>` for half_dome/zodiac/sea after the reachability fix.
- artist (not blocking): `camp4_slackline` has no prop yet, it's an invisible hotspot on the
  existing Camp 4 background between the board and the fire ring.

## Gotchas
- Plain-string `option.label`s in `src/sim/*.ts` aren't caught by `tests/strings-used.test.ts`;
  grep `src/sim` for new `action_*`/label literals by hand.
- Every effect lists both `dirtbag` and `karma`; money paid in `cost.money`, received in
  `effect.money`, all cents. Text limits: 52 chars x 4 lines (barks/convo lines: 30). Nobody
  speaks Swedish. English Piper voices don't need the espeak-ng accent check; sv/de/fr do.
  Decisions in `docs/design/log.md`, facts in `docs/design/research.md`.
