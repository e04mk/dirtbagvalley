# Design log (content)

Short notes on decisions the lead should know about.

## M0
- **Look text is a one-node dialogue** (`look_<hotspot>`) spoken by `'player'`, because
  `HotspotAction` has no text field. Keeps all looks voiceable later.
- **Every effect lists both `dirtbag` and `karma`**, even when one is 0, so the double morality is
  visible in the data. Most hotspots have a dirtbag way and a karma way side by side.
- **Money paid uses `cost.money`**, money received uses `effect.money` (both in cents).
- **Repeatable deeds use `today_*` flags** (`today_swan_posed`). Proposal: the sim clears every
  flag that starts with `today_` at dawn, so deeds are once per day without new fields. Other
  flags are once per run.
- **Location names live in `strings.ts`** (`loc_<id>`) and `Location.name` reads from there.
- **Proposed schema additions** (optional, marked PROPOSED in `schema.ts`): `Npc.places`
  (where an NPC stands), `DialogueNode.say` (the voiced opening line), and shapes for
  `PartnerDef` and `Requirement`, which the contract names but does not define.
- Swan Slab climbing is a flat `skill: 2` effect for now; it becomes a `Crag` in M1.
- Hotspot `x, y` is the top-left corner of the box.

## Toward other areas (TASK 11.1, planned for M1)
- `src/data` is the one place that says "this is Yosemite". In M1, gather the Yosemite-specific
  data (locations, stores, prices, NPCs, animals, camp rules, the season end) under one area
  module, and keep `strings.ts` for generic UI text only.
- Known leak in M0: `help_goal` mentions the bulletin board and snow on Day 30. Move it to the
  area data in M1.

## M1
- **Area text** lives in `src/data/yosemiteText.ts` (place names, help_goal, endings, story
  labels, end-cause labels). `strings` = generic `uiStrings` + `yosemiteText`. A new area swaps
  that file, `area.ts` and its location/NPC data.
- **The fee stays on the Sunnyside sign** (the human's call). No kiosk.
- **The raven intro** is two hotspots (`intro_raven_table`, `intro_raven_bearbox`), two
  conditional raven props, and flags `intro_raven_fled`, then `intro_done`. The second step has
  a dirtbag choice (grab the granola back) and a karma choice (let the raven keep it).
- **The dumpster** has a day dive (more heat, no bears) and a dusk/night dive (more food, a 35%
  bear chase), plus a karma job hauling Degnan's trash for an unsold sandwich.
- **Tourists** are NPCs with daytime `places`; their hustles are dialogue choices (honest answer
  for a small tip and karma, a tall tale or a charge for directions for more money and dirtbag).
- **Gear warmth** is passive protection at night (the sim's rule), not something you "use".
- Proposed to the lead: `HotspotAction.store`, `HotspotAction.crag`, `Crag.booty`, `Prop.when`,
  `Effect.tally`, `Item.leftover`, `Area.introDialogue`.
- **M1 economy (lead's targets: $3-5 a day over several hustles, a bag by day 4-6):**
  - The Village Store sells a `cheapo_bag` ($17.99, warmth 18). The real `sleeping_bag`
    (warmth 30) goes to the Mountain Shop in M2.
  - Tips are small and once a day: posing $0.75, the Ohio dad $0.25 or $0.75, the German $0.50.
  - Cans: 8 at Swan Slab, 6 by the Camp 4 fire ring each morning, 10 at p 0.7 per dive.
  - Job: stocking shelves at the Village Store, $2.50 for a phase, once a day.
  - Bear: difficulty 0.6; being caught costs 20 warmth and a phase.
  - The $3 Camp 4 fee is the biggest sink. Squatting instead saves money but builds heat.
  - Lead's decision: the fee stays at $3 and the bag at $17.99. A payer reaching the bag by day
    6-7 and a squatter by about day 4 is the double morality working (squatting costs heat).
  - Second pass (systems' hustler earned $2.25 a day): posing $1.00, cans 10 at Swan Slab and 8
    at the fire ring, a 30% chance of 50 cents per dive, and a Columbia Boulder gawker tip once a
    day (50 cents honest and karma, $1 for "the legend" and dirtbag).
  - Third pass (lead's target: $5-7 a day gross, no hustle above 40%): a second job at Swan
    Slab (pulling ropes for the climbing school, $2), 14 cans per dive, Swan Slab booty 12%, and
    the Camp 4 bulletin board buys booty (carabiner $3, stopper $4). Estimate about $5 a day for an
    alternating hustler, the two jobs about 22% each. Waiting on qa's payer/squatter runs.
  - Fourth pass (systems' probe: $4.74 a day gross, payer bag on day 12): the village day was the
    weak one, so it got a free tourist hustle (carry groceries $1 karma, or sell a "real climber"
    photo $1.50 dirtbag) and Degnan's trash job now pays $1 plus the sandwich.
  - qa's pass: one fire a day (shared flag `today_fire` on both fire-ring actions and the strip
    fire), so a player without gear survives about 10 nights. Shelf job and posing stay at $2.50 and $1.00 (lead: the income target is $5-7).
  - Accepted by the lead: pass 4 plus the fire limit. A payer grosses $5.04 a day and buys the
    bag on day 8; a non-payer grosses $5.49 a day. Frozen until the play-test.
  - Fifth pass (lead, after qa's 1000-run payer bot: payer kept $0.80 a day, 87% clinic): the
    shelf shift is mornings only so a village day fits the shift and a dive, Degnan's trash job
    pays $1.50, posing $1.25. The fee and the bag price stay.
    Fix: the shift is afternoons only (you can't be in the Village in the morning, since travel
    costs a phase and there is no camp there). The evening is for a dive or Degnan's.
  - Karma pays about 75% of dirtbag (lead): gawkers honest 75 cents (vs $1), groceries $1.25
    (vs $1.50), the Ohio dad's honest answer 50 cents (vs 75), helping the German 40 cents (vs
    50), and packing out the Swan Slab trash no longer costs a phase (same cans as grabbing them).
  - Camp income for payer and lazy players: a site-sitting job on the orange tent in Camp 4
    (75 cents and karma, or 75 cents plus their Pringles and dirtbag), fire-ring cans 12.
  - Frozen for the play-test (lead), including the site-sitting job and 12 fire-ring cans.
    Known issue: a karma payer buys the bag around day 12 (target 6-7); tune after the play-test.
