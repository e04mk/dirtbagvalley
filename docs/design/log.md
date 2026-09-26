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

## After the M1 play-test
- The human found money and food too easy. Yields are down about 20%, with the spread and the
  75% karma rule kept: posing $1, rope job $1.60, shelf $2, Degnan's $1.20, site-sitting 60
  cents, gawkers 60/80 cents, cart tourists 90 cents/$1.20, the Ohio dad 45/60, the German 30/40.
  Cans: Swan 8, fire ring 10, dives 11. Dive change 40 cents.
- Food is scarcer: day dives give a bagel at p 0.4 and pizza at p 0.2; night dives a bagel at
  p 0.6 and pizza at p 0.35. The board's free-food ad gives 1 Top Ramen.
- A `headlamp` ($22.99 at the Village Store) lets you climb crags after dark. Without one the
  dark climb is a risky menu option (the crag action label plus `dark_climb_warning`), and getting
  benighted shows `benighted_title` and `benighted_text`.
- Warm food carries the payer through cold nights (lead): Top Ramen warmth 10, a hot cocoa packet
  (new, 45 cents, warmth 8), coffee 6, canned beans 4. Cold food gives no warmth. No money changes.
  Village hot drinks: coffee, cocoa and a new Degnan's soup of the day ($2.25) all give warmth 8
  (lead: at most 8; the fix for village days is structural, a fire in the evening or at night).
- The warmth ladder (lead): beanie (5), then an army wool blanket ($5 on the Camp 4 board,
  warmth 6), then the cheapo bag ($17.99, warmth 18), then the real bag (M2). The board now
  sells used gear as well as buying booty.
- Payer target relaxed by the lead: survives (clinic under about 10%) with the blanket and warm
  food, and gets the cheapo bag by about day 13. No money changes.

## M2 wave 1
- New places: Yosemite Lodge (bar, dish pit $1.80 in the evening, dumpsters), Curry Village
  (Mountain Shop, school ropes $1.60 sharing the daily school flag with Swan Slab, Pizza Deck
  leftovers at closing, showers $2 or stolen), El Cap Meadow (binocular tourists, river cans,
  trails up to the Manure Pile and Cookie Cliff). Swan Slab and the Lodge are walking neighbours.
- New jobs mostly compete for the same four phases, so they add choice more than income.
- Mountain Shop 1994 prices: harness $49.95, figure-eight $14.95, 50 m rope $139.95, small rack
  $119.95, Friends $219.95, sleeping bag $89.95, headlamp $24.95. Open issue for the lead: the
  After Six kit costs about $325 new, far above what hustling earns; wave 2's borrowing, used
  gear and partners must carry most of it.
- Random chatter pools (Lasse, Nigel, Skye, bartender, clerk) and 8 ambient conversations.
- schema.ts is now a short index; the types live by topic in src/data/types/.

## Plan for wave 2: the dirtbag gear economy (lead: the shop stays at full price)
Used gear on the Camp 4 board at about 30-40% of new, with a flaw in the name so it reads as used:
| Item | New (Mountain Shop) | Used on the board | Note |
|---|---|---|---|
| harness | $49.95 | $15 | "faded, one buckle sticky" |
| belay_device | $14.95 | $5 | a figure-eight with a groove |
| rope | $139.95 | $45 | "a few core shots, cut to 45 m" |
| small_rack | $119.95 | $40 | stoppers with frayed wires, two hexes |
| cams | $219.95 | $75 | "two Friends, one sticky trigger" |
Stock is limited (one of each, restocked every few days), so the board is a race, not a store.
Borrowing (karma gated, must be returned), partners who bring a rack, and booty fill the rest.
- Money frozen until wave 2's used gear (lead). The blanket stays at $3; the payer's cheapo bag
  on about day 15 is accepted (TASK 9: day 13-15).

## M2 wave 2
- Night limit 7; boulder camping (Columbia Boulder, cold and suspicious) and the YOSAR site (karma
  15 to join, a 20% nightly call-out that pays karma and a sandwich) move `state.camp`.
- Rangers: a $25 citation plus heat when caught; coyotes in the meadow at dusk steal one snack.
- Skill path to 40 by day 10-12 without buying new: Swan Slab to about 20, then After Six with a
  partner (Nigel, Skye or Lasse bring the rack), a harness from Skye (granola) or Lasse's loan,
  Nigel's spare figure-eight (a beer) and his rope (3-day loan), then Nutcracker to 40.
- Used gear on the Camp 4 board at a third of new, one of each, restocked every 4 days.

## End tips, more chatter, M4 lead-in
- `src/data/endTips.ts` (new, type `EndTip` in `types/story.ts`): `{ cause?, when?, textId,
  priority? }`. The sim never records *why* a clinic run ended (cold vs. hunger vs. a fall use
  the same EndCause), so the clinic tips read `hasItem` on the final pack as a proxy: dying with
  a sleeping bag or cheapo bag already on your back is read as a hunger death, not a cold one,
  and the two `hasItem` tips outrank the plain cold-gear-ladder fallback by `priority`. Evicted,
  season_end and summit tips use the same trick with minMoney/minDirtbag/minSkill/minKarma/
  hasItem - the only Condition fields the sim has, so there is no way to ask "you never owned a
  bag" directly. 17 tips total; strings live in the new `tipsText.ts` (merged into `strings.ts`
  the same way `yosemiteText.ts` is).
- 15 new chatter lines (Lasse x2, Nigel x2, Dee x2, Big Walt x2, Skye x2, bartender x2, shop
  clerk x1, ranger x2) covering the Camp 4 fee, Sierra cement, a Stonemasters rumour (no real
  names), ranger sweeps, Degnan's dumpster, Nose-in-a-day talk, a haul bag horror story and a
  booty story. 6 new ambient `Conversation`s pair NPCs who already share a place: Big Walt with
  Dee and with the ranger at Camp 4, Dee with a tourist at Swan Slab, Nigel with the bartender at
  the Lodge, and the YOSAR captain and the ranger each with Skye at Camp 4.
- Mountain Shop's `stuck_nut`/`lost_cam` buys and their `story_sold_*` strings were already in
  the tree from an earlier session; checked and left as is.
