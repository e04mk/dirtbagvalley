# Balance report

Written by QA from the balance bot (`npm run sim`). Each run is a seeded, headless playthrough of
the pure sim. Chase results come from a made-up chance based on skill, hunger and hangover
(`tools/sim/chase-model.ts`), because the real chase is played by a person. Numbers are means over
2000 runs (seeds 1–2000) unless stated.

## M1: vertical slice (2026-09-24)

M1 has Camp 4, Swan Slab and Yosemite Village. It has no walls yet, so this report looks at how
skill, money, hunger and warmth develop over the 30-day season, not at summits.

### Strategies
- `hustler`: plans whole days, because the village is a map trip that costs a phase each way.
  - A **village day** (low on food, a bag of cans, or skill capped): travel in the morning, dive
    the dumpster in the afternoon, return cans and buy the cheapest food in the evening, haul
    Degnan's trash for a sandwich, travel back, and at night scrounge sticks for the fire if cold,
    otherwise sleep.
  - A **climbing day**: Swan Slab in the morning, posing for tips in the afternoon ($1, once a day),
    and scrounging sticks for the fire in the evening.
  - It eats whenever hunger reaches 45.
- `dusk_diver`: the same plan, but it dives again at dusk in place of hauling trash. That gives more
  food, and the bear chases.
- `waiter`: only waits and sleeps (smoke test).

### Results

| | hustler | dusk_diver | hustler with a sleeping bag from day 1 |
|---|---|---|---|
| Reach day 30 (season_end) | **0%** | **0%** | **99.7%** |
| Clinic (cold) | 100% | 99.7% | 0% |
| Evicted (heat) | 0.1% | 0.3% | 0.3% |
| Median end day | 19 | 20 | 30 |
| Skill at the end (cap 20) | 19.9 | 19.4 | 20.0 |
| Money, peak mean | $6.86 (day 14) | $6.53 (day 18) | $6.84 (day 18) |
| Median score | 292 | 312 | 362 |
| Hunger collapses per run | 0 | 0 | 0 |
| Bear chases per run (caught) | 0 | 3.4 (1.5) | 0 |

hustler, mean by day:

| Day | Alive | Skill | Money | Hunger | Warmth |
|---|---|---|---|---|---|
| 1 | 100% | 0.0 | $3.50 | 20 | 80 |
| 5 | 100% | 9.5 | $3.90 | 38 | 59 |
| 10 | 100% | 16.4 | $5.63 | 32 | 50 |
| 14 | 99% | 19.1 | $6.86 | 31 | 47 |
| 18 | 94% | 20.0 | $6.79 | 24 | 15 |
| 21 | 14% | 20.0 | $4.61 | 21 | 5 |
| 25 | 0% | 20.0 | $1.52 | 30 | 3 |

### What feels off
1. **Cold decides the whole season, and the fix costs too much.** A night without gear costs 25
   warmth (`nightWarmthLossBase` 30 minus the beanie's 5), and the sun gives back only 10 a day. The
   camp fire (+15) costs the evening, so a day in the village always loses warmth. Without a
   sleeping bag, 0% of runs reach day 30; with one, 99.7% do. The bag costs $39.99 at the Village
   Store (its item `value` is $20), and the best M1 income peaks at about $7. The bag can't be
   bought in M1.
2. **Posing for tips is almost all the income.** Posing pays $1 a day. A daytime dive returns 3 cans
   60% of the time, which is about 9 cents per dive at 5 cents a can. A whole trip to the
   recycling point pays tens of cents, so can returns barely matter.
3. **Hunger isn't a pressure.** Dives give food 80% of the time, and ramen costs 35 cents. Sensible
   play never collapses, and hunger stays between 20 and 45.
4. **The bear is cheap.** Getting caught (about 45% at difficulty 0.5 with the bot's chase model)
   loses the carried food and 10 warmth. The next dive replaces the food, so diving at dusk is simply
   better: +20 median score.
5. **Heat is fine for now, but watch it.** An earlier bot version dived every day and scrounged
   every evening. 49% of its runs were evicted around days 20–25, because a daytime dive averages
   +3.5 heat, scrounging adds +5, and heat drops only 3 a day. The M2 7-day limit and ranger sweeps add
   to this.
6. **Swan Slab takes about 9 sends (days 1–18) to reach its cap of 20**, at 0.25 × the room left
   per send. That seems fine for a beginner crag. Whether it's fine for Washington Column in 12–18
   days depends on the M2 crags.

### Proposals (not yet tested unless stated)
- content, `src/data/stores.ts`: sell the sleeping bag for about **$12** (it's a "Cheap sleeping
  bag"), so it becomes a mid-season goal (day 10–15 at the current income), not an impossible
  one. The bag-from-day-1 run above shows how much it changes.
- systems, `tuning.ts`: `nightWarmthLossBase` **30 → 24**. A gearless night would then cost 19,
  and a climbing day with the evening fire would stay about even (+10 sun, +15 fire, −19 night), so
  the clinic only comes from neglect. Alternatively, let sleep in a site restore a little warmth
  (`sleepRecoversWarmth`).
- content, the dumpster dives: return **6 cans** in place of 3, so the recycling trip is worth a
  phase.
- content or systems: make the bear matter more. For example, the caught effect could cost a phase
  or more warmth, or the bear could take the pack's non-food items too. Or raise its difficulty to
  0.6.
- Later (M2): check heat again once rangers and the 7-day limit exist.

### After the first changes (rerun, same seeds)
Changes: `nightWarmthLossBase` 30 → 20 (systems); the sleeping bag $39.99 → $12.99, 6 cans per dive,
and a harsher bear (difficulty 0.6; caught: warmth −20 and a lost phase) (content). The bot now
also buys the warmest gear it can afford while keeping $1 for food.

| | hustler | dusk_diver |
|---|---|---|
| Reach day 30 | **98.0%** | 72.8% |
| Clinic | 1.7% | 20.6% |
| Evicted | 0.3% | 6.6% |
| Mean money at the end | $7.68 | $7.00 |
| Median score | 362 | 395 |
| Bought the sleeping bag | 0 of 200 runs | (not measured) |

- **Cold is now a threat only for careless or bear-heavy play.** That feels right for the slice. The
  hustler's warmth still drifts from 84 (day 14) to 41 (day 25), once it spends every day in the
  village and misses the evening fire, so neglect still costs something.
- **The bear now matters.** Diving at dusk scores more but ends a quarter of runs early.
  That's a real risk-for-reward choice.
- **Money flattens out around $7.60.** Posing ($1 a day) plus cans (about 18 cents a dive) roughly
  equals what food costs, so even the $12.99 bag is never bought. For M1 this is fine: the bag
  is now an upgrade, not a necessity. M2's jobs need to lift income to about $2–3 a day, or
  gear becomes pointless.
- For M2: with the milder night, recheck survival (base 20 may be a little easy) once the camp fee
  and more ways to buy and borrow gear exist.

Rerun with `npm run sim -- --strategy hustler --runs 2000`. Add `--give sleeping_bag` to repeat
the what-if.

### Early-game targets (TASK.md 9), measured 2026-09-24
The bot now measures each target directly, as part of every `npm run sim` output ("Early-game
targets"). The data and tuning were changing while I measured, so this is a snapshot:
`nightWarmthLossBase` 32, the cheapo bag $17.99 at the Village Store, a $2.50 shelf shift, 75 cents
for posing, and free morning can pickups at Camp 4 (6) and Swan Slab (8).

New bot styles (`--strategy <name>`):
- `hustler`: active, climbs to the cap, then alternates village and slab days.
- `greedy`: the village every day for the shift.
- `lazy`: one job a day, the best one.
- `no_gear` and `no_gear_one_fire`: the same as hustler, but never buy gear.
- `careless`: eats only at hunger 90.
- `dusk_diver`: dives at dusk as well.
- `thief`: pockets beans and raids strangers' bear boxes.

`--set name=value` overrides a `tuning.ts` value for the whole batch.

| Target | Measured | Verdict |
|---|---|---|
| No bag, uses the fire: about 8–10 nights before the clinic | `no_gear` (fire every evening **and** night): median 22 nights, 38% reach day 30. `no_gear_one_fire` (evening only): **median 10 (p10 8, p90 11)** | Miss, because firewood has no daily limit. One fire a day would hit it. |
| Active hustler affords a bag by day 4–6 | `hustler`: day 7–8 (median 8, p10 7) | Slightly late |
| Lazy player can't | `lazy` (one shelf shift a day): buys it on day 8 (100%) | Miss |
| Income about $3–5 a day, no hustle dominating | `hustler`: $2.30 cash + $0.33 food. The shelf shift is 60% of it (`lazy` and `greedy`: 86%) | Low, and the shift dominates |
| A careless player can collapse | `careless`: collapses in 10.6% of runs | OK |
| A bear raid hurts for a day | Caught: −$1.48 of food, −33 warmth, 1 phase lost. `dusk_diver`: 13.7% end in the clinic | OK |

Other findings:
- **A night by the fire beats sleeping.** A night fire costs no money and 5 heat. The night cold
  still applies, but you gain +15, so a player without gear never has a reason to sleep. That's
  why a daily limit on firewood matters.
- **The shift and the trash job are a trap for `greedy`.** Hauling trash in the evening means
  travelling home at night, so there is no fire and no sleep. Greedy dies on day 6 (99%). That's a
  real lesson for the player, but a harsh one.
- **Stealing every day evicts you by day 15** (`thief`: 100% evicted, days 14–16). Pocketed beans
  (+5 heat) plus a stranger's bear box add up faster than heat drops (3 a day). This seems
  intended: the dirtbag has to pace the theft.

Proposals from these runs:
- content: put a `today_` flag on both firewood actions (scrounge and chip in), so there's one
  fire a day. Measured with the bot: 8–10 nights. ✓
- content: make income wider and a little higher. Shelf shift $2.50 → about $1.50, posing 75 cents
  → about $1.25, and maybe a second small paid job at Camp 4 or Swan Slab. The aim is about $3.50
  for an active day, where no hustle is more than about 40% of income. That would put the $17.99 bag
  at about day 5 for the hustler, and keep a one-job-a-day player on $1.50, which means day 10 or
  later.
- lead: does "a lazy one can't" mean "never" or "not by day 4–6"? One job a day at any wage
  eventually pays for a $17.99 bag within 30 days.

### Payer, squatter and mixer (content's 4th pass, firewood once a day), 2026-09-24
Defaults: `nightWarmthLossBase` 32, `hungerPerPhase` 7, `heatDropPerDay` 6 with up to 3 extra from
karma, the $3 fee, the $17.99 cheapo bag, and one fire a day. Each style ran 1000 runs.
- `payer` pays every night.
- `squatter` never pays.
- `mixer` squats until heat reaches 40, then pays, and takes the karma tips.

All three climb Swan Slab to the cap, take the best paid job, pick up cans, talk to tourists and
sell booty.

| | payer | squatter | mixer | target |
|---|---|---|---|---|
| Gross per day | $4.21 | $4.64 | $4.22 | $5–7 |
| Keeps per day (gross − fee − food) | **$0.80** | $4.02 | $3.54 | payer ~$2, squatter ~$5 |
| Bag bought | 13% of runs, day 13 | 100%, day 5 (3–7) | 100%, day 5 | payer 6–7, squatter ~4 |
| Reach day 30 | **13%** (87% clinic) | 100% | 100% | mixer survives |
| Heat on day 10 | 0 | 17 | 15 | |
| Evicted | 0% | **0%** | 0% | squatter late, ~day 18–24 |

Share of gross (squatter): shelf shift 32%, Swan Slab jobs 20%, cart tourists 13%, Columbia
gawkers 11%, fire-ring cans 9%, tourist talks 12%, slab cans 5%. No hustle is over 40%. ✓
The bot never dives. On a village day the afternoon goes to the shift, which pays more, so dives
only happen for `dusk_diver`.

**The payer can't afford the bag.** The fee is $2.78 of a $4.21 day. The payer keeps $0.80, so
it buys the bag around day 13, and most payers reach the clinic before that. It needs about
$1.20 more a day (gross about $5.40) to reach the $2-a-day target.

**Squatting has no risk.** A squat adds +8 heat, but the free karma deeds push the daily drop to
6 + 3 = 9, so heat stays near 17 and nobody is evicted. Tested with `--tune`:

| `--tune` | squatter evicted | on day | mixer |
|---|---|---|---|
| (defaults) | 0% | — | survives |
| `heatDropPerDay=5,maxKarmaHeatDrop=2` | 70% | 28–30 | survives |
| `heatDropPerDay=5,maxKarmaHeatDrop=1` | 100% | median 24 (22–27) | survives |
| `heatDropPerDay=4,maxKarmaHeatDrop=2` | 100% | median 22 (22–25) | survives |
| `heatDropPerDay=4,maxKarmaHeatDrop=1` | 100% | median 19 (18–21) | survives |
| `maxKarmaHeatDrop=0` | 100% | median 24 (22–27) | survives |

Proposal (systems): `heatDropPerDay` 6 → 4 and `maxKarmaHeatDrop` 3 → 2. The squatter is then
evicted around day 22, the mixer survives, and karma still helps.

Proposal (content): about +$1.20 a day for an active player, so the payer keeps about $2. One way
is to let the dive and the shift both fit into a village day, for example by making the shift
morning-only. Then the travel-in phase can't be used for it, so another option is a cheaper
village trip.

### Current M1 state (after heat 5/1 and content's income passes), 2026-09-24
1000 runs each, defaults as they are in the code now (`heatDropPerDay` 5, `maxKarmaHeatDrop` 1).
`lazy` now hangs around camp: it does the free cans and tips and the fire, and goes to the village
only when out of food. `careless` eats at hunger 90 and carries one food item.

| | gross/day | keeps/day | bag day (median) | reach day 30 | evicted | target |
|---|---|---|---|---|---|---|
| payer | $4.87 | **$1.38** | **12** (68% buy it) | 68% (32% clinic) | 0% | keeps ~$2, bag 6–7 |
| squatter | $4.83 | $4.21 | **4** | 0% | 100%, **median day 24 (22–27)** | bag ~4, evicted ~18–24 ✓ |
| mixer | $4.92 | $3.29 | 5 | **100%** | 0% | survives ✓ |
| lazy (pays) | $3.96 | $0.59 | (0.1%) | 0% (clinic, night ~13) | 0% | bag ~day 15 or later |
| careless | $4.50 | $1.52 | 8 | 22% | 0% | collapses sometimes: **22% of runs** ✓ |
| no_gear | $4.53 | $1.15 | — | 0% (clinic, **night 13**, 10–13) | 0% | 8–10 nights |

Still off:
- **The payer keeps $1.38, not ~$2**, so the bag comes around day 12 and 32% of payers end in the clinic.
  Gross is $4.87, below the $5–7 target. It needs about +$0.60 a day in yields. The fee and the bag price
  are fixed by the lead.
- **The lazy player keeps $0.59 a day** and never reaches the bag. The target is "around day 15 or
  later". If lazy should get there, the free camp income (cans and gawkers) needs about +$0.50 a day.
- **One fire a day now lasts 13 nights** (10–13) for a payer without gear, a little over the 8–10 target,
  because the payer is out of camp less now. That's close enough for M1. It could be nudged with
  `nightWarmthLossBase` 32 → 34.
- The shelf shift is 42–51% of income for players who do little else (greedy, careless). The active
  styles stay under 40%.

### Final M1 balance (data and tuning frozen by the lead), 2026-09-24
Data: content pass 5 plus the karma tips at about 75% of their dirtbag twins, the afternoon-only shelf
shift, Degnan's $1.50 evening job, posing $1.25, `today_fire` (one fire a day), and Swan Slab open
mornings and afternoons. Tuning: `nightWarmthLossBase` 32, `hungerPerPhase` 7, `heatDropPerDay` 5,
`maxKarmaHeatDrop` 1. The unpaid-night rule is live, so skipping the sign counts as squatting.
Each style ran 1000 runs, seeds 1–1000.

The reference **payer** is now an *active* karma player (lead's decision). It pays every night,
takes the karma option of every tip, goes to the village every other day (travel, the afternoon
shift, then Degnan's evening job), climbs Swan Slab to the cap in the mornings, works the slab jobs,
picks up the fire-ring cans and uses the fire. `passive_payer` is the old reference: it goes to the
village only when it needs food, and goes home after the shift.

| | gross/day | keeps/day | bag day | reach day 30 | evicted | target (TASK.md 9) | |
|---|---|---|---|---|---|---|---|
| payer (active karma) | $5.96 | $2.58 | **7** (5–9), 98% | 97.7% (2.3% clinic) | 0% | gross $5–7, keeps ~$2, bag 6–8, clinic <15% | ✓ |
| passive_payer | $4.95 | $1.44 | 11 (6–13), 74% | 74% (26% clinic) | 0% | karma path not viable when passive | ✓ |
| squatter (money tips) | $6.23 | $5.84 | **3** | 0% | **100%, median day 24 (21–28)** | bag ~4; evicted in most runs, late (~18–24) | ✓ |
| mixer (squats until heat 40) | $5.97 | $4.54 | 5 (3–5) | **100%** | 0% | survives | ✓ |
| lazy (camp only, pays) | $3.91 | $0.55 | never | 0% (clinic, night ~13) | 0% | bag well behind (~day 15 or later) | ✗ (never) |
| no_gear (active, one fire a day) | $5.30 | $2.18 | — | 0% (clinic, **night 9**, 7–11) | 0% | 8–10 nights | ✓ |
| careless (eats at 90) | $6.11 | $2.94 | 7 | 97% | 0% | collapses sometimes: **22%** | ✓ |

Share of gross, payer: shelf shift 24%, slab jobs (posing and ropes) 17%, Degnan's 15%, gawkers
13%, cart tourists 12%, fire-ring cans 10%, slab cans 4%, tourist talks 6%. The largest is 24%. ✓
The squatter looks much the same, with the largest at 23%.

Left open:
- **The lazy player never affords the bag.** It keeps $0.55 a day and dies of cold around night 13.
  TASK.md says "much later (around day 15 or after)". Whether a lazy player should reach the bag at
  all is a design call. If yes, the free camp income needs about +$0.50 a day.
- The squatter buys the bag on day 3, a day early against "~4". That's fine.
- On village days the night is spent travelling home, so there's no fire and no sleep. That is the
  main cost of a village day, and why active players without gear die on nights 5–11.

### Play-test baseline (frozen data: + Camp 4 site-sitting job, 12 fire-ring cans), 2026-09-24
An informational rerun with no proposals: balance is frozen until the human's play-test. 1000 runs each.
The final M1 run above already had the 12 fire-ring cans, so the only new thing is the
`camp4_site_sitting` job ($0.75, 1 phase, morning or afternoon). `lazy` now stays in camp and takes
paid jobs there when idle.

| | gross/day | keeps/day | bag day | reach day 30 | evicted |
|---|---|---|---|---|---|
| payer (active karma) | $5.96 | $2.58 | 7 (5–9) | 97.7% | 0% |
| squatter | $6.23 | $5.84 | 3 | 0% | 100%, median day 24 (21–28) |
| mixer | $5.97 | $4.54 | 5 | 100% | 0% |
| lazy | $3.62 | $0.34 | never | 0% (clinic, night ~14) | 0% |

- The active styles never take the site-sitting job: their mornings and afternoons are already full
  (climbing, slab jobs, the village shift), so their numbers are unchanged.
- `lazy` takes it about 5 times per run. It still keeps only $0.34 a day and never buys the bag,
  which the lead has accepted: total passivity is allowed to kill you (TASK.md 9).

## After the M1 play-test (revised TASK.md 9), 2026-09-24
Data: content's post-play-test pass (yields about 20% lower, less food, the headlamp at $22.99).
Tuning: `cragGainRate` 0.38, `nightWarmthLossBase` 32, `hungerPerPhase` 7, heat 5/1,
`darkClimbBenightedChance` 0.5, `benightedWarmthLoss` 60. 1000 runs each. New in the bot: skill
measures (sends to 90% of the crag cap, and skill on days 5, 10 and 15).

| | gross/day | keeps/day | bag day | reach day 30 | evicted | sends to 90% cap | skill d5 / d10 / d15 |
|---|---|---|---|---|---|---|---|
| payer (active karma) | $4.16 ✓ | $1.05 | 9, but **1.6%** get it | **1.6%** (98% clinic, night ~8) | 0% | 4 ✓ | 11.5 / 17.9 / 19.8 |
| payer_night_fire | $4.30 | $1.13 | 11, 12.5% | 12% | 0% | 4 | |
| payer_home_evenings | $4.06 | $0.44 | 27, 29% | **100%** | 0% | 4 | |
| passive_payer | $3.58 | $0.24 | (0.1%) | 0% | 0% | 4 | 7.3 / 16.7 / 19.0 |
| squatter | $5.15 ✓ | $4.73 ✓ | **5** ✓ | 0% | 100%, median day 22 (21–28) ✓ | 4 | 11.5 / 16.7 / 19.6 |
| mixer | $4.85 | $3.39 | 5 | **100%** ✓ | 0% | 4 | |
| lazy | $2.96 | $0.11 | never ✓ | 0% | 0% | — | |
| no_gear (active pattern) | $4.15 | $1.04 | — | 0% (clinic, **night 8**, 5–9) ✓ | 0% | 4 | |
| careless | $4.23 | $1.41 | 9 (2.4%) | 2% | 0% | 5 | collapses **4.7%** ✓ |

What meets the revised targets: skill (4 sends to 90% of the cap, with every send showing a gain), the squatter's
bag on day 5 and eviction around day 22, the mixer surviving, lazy never getting the bag, no-gear
survival of 8 nights with the active pattern, careless collapses, and gross $4–5.50. No hustle is above 40%,
except the lazy player's shelf shift (42%, only a few hustles).

**The targets conflict for the paying player.** The target says a paying karma player gets the
bag on day 9–10 and rarely ends in the clinic, while a fire user without a bag lasts 6–8 nights.
The bot shows those can't both hold:
- An *active* payer works village evenings (the $1.20 Degnan's job), so it travels home at night and
  gets a fire only every other night. It lasts about 8 nights, but the bag is affordable only around day
  9–10 (it keeps $1.05 a day), so 98% end in the clinic.
- A payer who comes home for the fire every evening loses only about 2 warmth a day (−27 night,
  +10 sun, +15 fire) and survives the whole season **without any bag**. But it keeps $0.44 a day
  and buys the bag around day 27.
- So "fire-only survival 6–8 nights" is true only for players who skip every other fire. A
  disciplined daily fire makes the bag optional.

Possible directions (the lead's call; no proposal is tuned yet):
1. A cheap warmth bridge for payers, for example a $4–6 used blanket or wool socks (warmth about 6–8),
   so the karma path survives until the bag on day 9–10.
2. Relax the paying player's target to "bag by day 9–10, and clinic under about 50% for active
   payers", accepting that paying is the hard path.
3. Make the daily fire weaker (+10 in place of +15) so the bag matters even for fire users, and give
   payers +$0.50 a day so they reach the bag before night 8. That would take both content and systems.

## M1.1: blanket ladder, warm food, fire evening or night (2026-09-24)
Data: `wool_blanket` (warmth 6, $5 on the Camp 4 board); the cheapo bag at $17.99; warm food (ramen 10, cocoa,
coffee and soup 8); fire in the evening or at night, once a day (`today_fire`). Tuning: `nightWarmthLossBase` 34,
`hungerPerPhase` 8, `cragGainRate` 0.38, heat 5/1. 1000 runs each.

Planner changes:
- It climbs the gear ladder: the cheapest warm gear it doesn't own, bought where it's sold. That
  means the blanket on the Camp 4 board first, then the cheapo bag in the village.
- It eats warm food when warmth is below 50, and keeps two warm items in the pack.
- It lights the fire in the evening or at night.
- `no_gear` buys and eats only **cold** food, so it measures the fire alone.

The reference **payer** follows TASK.md 9: an active karma player who works evenings (the village
every other day: the afternoon shift, then Degnan's evening job).

| | reach day 30 | blanket day | cheapo bag day | gross / keeps | target |
|---|---|---|---|---|---|
| payer (active karma, works evenings) | **100%** (0% clinic) | 4 | **15** (13–17) | $4.86 / $1.75 | clinic <10% ✓, bag ~13 (2 days late) |
| payer_home_fire (skips the evening job for the night fire) | 100% | 9 | 27 (12% buy it) | $4.05 / $0.86 | |
| passive_payer (no slab jobs, village only for food, no warm food) | 100% | 7 | never (0.1%) | $3.27 / $0.11 | struggles ✓ |
| no_gear (fire only, cold food) | 0% (clinic, **night 7**, 5–7) | — | — | $4.07 | 6–10 nights ✓ |
| squatter | 0% (evicted, **day 22**, 21–28) | 2 | **5** | $5.15 / $4.94 | bag 5–6 ✓, evicted ~18–24 ✓, keeps ~$4 ✓ |
| mixer | **100%** | 2 | 6 | $4.86 / $3.66 | survives ✓ |
| lazy | 100% | 15 (87%) | never | $3.15 / $0.57 | lazy: late or never ✓ |
| careless (eats at 90) | 99% | 4 | 15 | $4.72 | collapses sometimes: **49%** of runs |

Skill: 4 sends to 90% of the cap (target about 5) ✓. The payer's skill is 11.0 / 16.1 / 19.3 on days 5 / 10 / 15.

Still off, in priority order:
- (2) **The payer's cheapo bag comes on day 15, not about 13.** It survives (0% clinic), so only the day is off. That's about
  $0.30 a day short in net income. At a colder `nightWarmthLossBase` (37 or 40) the bag slips to day 17, and the payer still survives.
- (3) **Careless collapses in 49% of runs.** The target is "sometimes", and with `hungerPerPhase` 8 that's
  more like half. It's the human's-feel side (food should not be easy), so it's flagged, not proposed.

### M1.1 final (accepted by the lead), 2026-09-25
The only change since the table above: the wool blanket costs $3 (was $5). 1000 runs each. The planner stays
on the M1 places (Camp 4, Swan Slab, the Village), so the new M2 places are not in these numbers.

| | reach day 30 | blanket day | cheapo bag day | gross / keeps | verdict |
|---|---|---|---|---|---|
| payer (active karma) | **100%** | 2 | **14** (11–15) | $4.86 / $1.76 | priority 2 ✓ |
| squatter | 0% (evicted, day 24, 21–28) | 1 | 5 | $5.16 / $4.95 | ✓ |
| mixer | 100% | 1 | 5 | $4.85 / $3.61 | ✓ |
| no_gear (fire only) | 0% (clinic, night 7) | — | — | $4.07 | ✓ |

Accepted as they are: careless collapses in 49% of runs (priority 1, food is not easy), and the lazy player never gets the bag.
The balance is frozen until the next play-test.

## M2 wave 2: one measurement (no tuning), 2026-09-25
Rules: the 7-night limit, then YOSAR or the boulders; dawn ranger sweeps; coyotes; the snack-bag rule; weather;
partners (`hire_partner`, a partner's rack counts for rack lines); loans; limited used gear on the board. 1000 runs each.
Bot: pays nights 1–7, then joins YOSAR (karma 15), or the boulders until then. It works up the crags: the highest
cap still teaching whose needs it can meet today (its own gear, a loan, a partner), respecting `minSkill`. It
buys used gear. `climber` buys climbing gear right after the blanket; the others after the bag.

| | reach day 30 | skill 40 day | skill 55 day | skill d10 / d20 / d30 | bag day | gross / keeps |
|---|---|---|---|---|---|---|
| payer (karma, YOSAR after night 7) | 100% | 17 (13–29) | 21 (17–29) | 17.5 / 52 / 76 | 11 | $3.86 / $2.98 |
| climber (gear before bag) | 100% | 15 | 17 | 19 / 60 / 80 | 14 | $3.78 / $2.90 |
| squatter | 10% (evicted 90%, median day 25) | **11** ✓ | 13 (early) | 35 / 70 / 82 | 5 ✓ | $3.99 / $3.78 |
| mixer | 97% | **11** ✓ | 15 | 31 / 66 / 80 | 6 | $3.76 / $2.88 |
| no_gear (fire only) | 0% (clinic, night 5, 3–8) | — | — | | — | $3.60 |

Findings, for the lead (no proposals made; tuning is frozen):
- **The skill path skips crags.** Outer Limits (5.10c, cap 70) has no `minSkill`, and a partner who "brings a rack"
  also covers its cams. So everyone climbs it at skill about 18, and one send there gives about +20 skill. The
  bot then reaches Astroman (skill 60) and ends at skill 76–82. After Six and Nutcracker are never needed.
- The payer is late for skill 40 (day 17, target 10–12) because it goes to the village every other day. The
  squatter and mixer hit day 11. Skill 55 comes early for squatters (day 13 vs 18–20).
- Gross is $3.8–4.0, slightly under $4: climbing days replace hustle days.
- No gear, fire only: 5 nights (target 6–10), a little short, since the night on a village day has no fire.
- YOSAR works: payers join after night 7 (karma 15) and 100% survive. The squatter is evicted around day 25 (target 18–24).

### With Crag.minSkill (After Six 10, Nutcracker 25, Royal Arches 30, Outer Limits 45), 2026-09-25
One run, 1000 games each, no tuning. The crags are now climbed in order.

| | skill 40 day (target 10–12) | skill 55 day (target 18–20) | skill d10 / d20 / d30 | reach day 30 | bag day |
|---|---|---|---|---|---|
| payer (karma, YOSAR) | 21 (17–25) | 25 (23–29), 90% | 17.5 / 37 / 64 | 100% | 11 |
| squatter | 15 (13–19) | 21 (17–23), 80% | 23 / 50 / 76 | 17% (evicted 83%) | 5 |
| mixer | 15 (13–21) | 21 (17–25), 93% | 22 / 48 / 72 | 97% | 6 |

Skill 40 now comes 3–9 days later than the target for every style. The payer is slowest, because it goes to the village every
other day and so climbs only on even days. Skill 55 is on target for the squatter and mixer (day 21) and late for the payer (25).
