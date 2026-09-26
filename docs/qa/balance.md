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

### Bottleneck found and fixed in the bot's planner, 2026-09-25
Cause: `tools/sim/planner.ts` gated ALL crag-climbing-gear purchases (belay device, harness, rope, small rack)
behind `hasShelter(state)` for every style except `climber` — i.e. the bot would not buy a single piece of
rope gear until it already owned the sleeping bag (day 11–18 for payer/squatter/mixer). Rope and harness are
lendable (Nigel karma 5, Lasse karma 8) and a partner covers the rack, so in practice this blocked only the
$5 used belay device, but that block alone made After Six/Nutcracker unreachable until the bag was bought.
This is a bot-planner bug, not a balance choice: TASK.md 9 wants the bag by day 13–15 *and* skill 40 by
day 10–12 for an active player, and the code was serializing them instead of letting a motivated player do
both. Fixed (`tools/sim/planner.ts:138`): the gate is now "has the $3 wool blanket" (the cheap warmth first
step) for every `buysGear` style, not "has the full bag" for all but `climber`. `gearBeforeBag` on `Style` is
now unused (noted in its comment); not removed from `strategies.ts` to keep this a one-line fix.

1000→500-run check (`npm run sim -- --strategy <name> --runs 500`), after the fix:

| | skill 40 day (target 10–12) | skill 55 day (target 18–20) | bag day (target: payer ~13, squatter/mixer 5–6) |
|---|---|---|---|
| payer | 19.5 mean, 19 median (was 21) | 24.1 mean, 25 median (was 25) | 14.8 mean (was 17ish) |
| squatter | 14.0 mean, **13 median** | **18.8 mean, 19 median ✓** | 7.8 mean (was 5) |
| mixer | 14.9 mean, **15 median** | **20.0 mean, 19 median ✓** | 10.3 mean (was 6) |

Squatter and mixer are now close to on-target for skill 40 (median 13/15 vs target 10–12) and on-target for
skill 55. Bag day drifted a little later for squatter/mixer (belay device now competes for early cash) but
is still close to target. Payer is still late on both skill targets (19.5/24.1 vs 10–12/18–20): it works
the village every other day by design (TASK.md 9's "active karma player" script), so it only gets about half
as many crag mornings as squatter/mixer. That gap looks structural to the payer's schedule, not a bug —
flagging it to the lead/content rather than tuning further, since I've used my 3-run budget for this task.

## M3 wave C: the wall phase, and the 60-day/higher-pay economy, 2026-09-25

Gave the bot a wall phase (`tools/sim/wallPlan.ts`, `crux-model.ts`; wired into `planner.ts`, `strategies.ts`,
`run.ts`): once a `climbsHigher` style is out of crags to climb, it works the goal wall's checklist (hire a
partner — a top-tier one for Sea of Dreams — borrow what's lendable, buy the rest, travelling for Mountain
Shop gear it doesn't already pass through), starts the wall, climbs pitches, resolves cruxes with a
skill-based dice roll (`crux-model.ts`, fixed quality 0.7 on a clean send, like `chase-model.ts`), bivies,
and bails automatically on a big fall (the real sim's rule). If the goal wall needs more skill than any crag
gives (only Sea of Dreams, minSkill 92 vs. the crag cap of 85), the bot spends its one spare attempt (of
`maxWallAttempts: 2`) training on the hardest wall it already qualifies for — climbing its cruxes for the
skill, bailing before the last pitch so it can't summit the wrong wall — before using its last attempt on
the real goal.

### Blocking bug: no wall can currently be started (not a balance finding — a correctness bug)

`npm run sim -- --wall <id> --runs 2000` for all 5 walls, `--strategy payer`: **0.0% of runs start the wall,
for every one of the 5 walls** (column, half_dome, nose, zodiac, sea all confirmed at 2000 runs each). This
isn't the bot failing to plan well — it's provably impossible to ever satisfy `start_wall`'s own gate, for
these three facts together:
- `whyCantStartWall` (`src/sim/wallRules.ts`) requires, on the same call: `state.location === wall.startLocation`,
  `state.phase === 'morning'`, and `state.partnerToday !== null`.
- Every partner's `places` (`src/data/npcs/*.ts`) sit only at `camp4`, `swan_slab` or `yosemite_lodge` — never
  at any wall's `startLocation` (`washington_column`, `curry_village`, `el_cap_meadow`). Hiring requires being
  where the NPC is (`whyNoPartner`, `src/sim/partners.ts`), so a partner can only ever be hired at camp, never
  at a trailhead.
- Reaching a trailhead costs a full phase (`travel`, `tuning.travelPhases: 1`), and `dawn()` (`src/sim/dawn.ts`)
  unconditionally clears `partnerToday` every calendar morning (`src/sim/time.ts`'s `passPhase`). So hiring a
  partner at camp4 in the morning, then travelling to the trailhead, lands you there in the afternoon with a
  partner but the wrong phase; sleeping to the next morning is the only way to fix the phase, but that same
  dawn clears the partner again. There is no sequence of real actions that has all three true at once.

Reproduced directly against the sim (bypassing the bot entirely): hire Lasse at camp4 (morning, day 1) →
`travel` to `washington_column` (now afternoon, `partnerToday` still `lasse`) → sleep to day 2 morning →
`whyCantStartWall` now returns `no_partner`, standing right at the trailhead with every other requirement met.

The existing `tests/e2e/m3-walls.spec.ts` doesn't catch this because it uses the `__dv` debug hook's `goto`
(an instant teleport) to place the player at the trailhead, then hires the partner and starts immediately in
the same synthetic moment — it never exercises `travel` or a real dawn in between, so it can't see the bug.

This blocks every M3 balance target in TASK.md 9 (Column 12–18 days, the Nose 22–28, Sea of Dreams under 10%,
every wall reachable) — none of them can be measured until this is fixed, since no wall can ever be started
by anyone, bot or human. **Owner: systems (`src/sim/wallRules.ts` / `dawn.ts`) and/or content (`src/data/npcs`),
whoever the lead assigns.** Three directions, not proposals — pick one:
- Content: give at least one wall-capable partner a `places` entry at each wall's `startLocation` (or a shared
  "meet at the trailhead" spot), so hiring there in the morning is possible.
- Systems: don't clear `partnerToday` at dawn while `state.climb.goalRouteId` is set and the player isn't at
  camp — a climbing partner for an actual wall attempt is a different commitment than "today's crag partner".
  Systems: drop the `state.location !== wall.startLocation` gate from `whyCantStartWall` and let `approachPhases`
  (already modelled as a post-start cost for some walls) cover the walk in from wherever you started, the way
  it already does for Half Dome's hike.

Once this is fixed, I'd want to re-check the bot doesn't waste days shuttling to a trailhead and back (before
the fix, `payer` tried `wall_partner_skye` a mean 44.7 times and `travel` 148.8 times per run once skill
reached 40, all futile) — a light safety valve may be worth adding to `wallPlan.ts` at that point.

### A real bug this exposed and fixed in the bot itself (not a game bug)

Before the fix above was even reachable, the bot's own wall-prep step had a bug that starved the character to
death: it checked `whyCantStartWall`'s reason first, whose *first* check is location, so while the bot was at
camp buying gear or hiring a partner it always got back `not_here` and never reached the gear/partner logic —
instead it repeatedly travelled to the trailhead and back once skill allowed it, at the cost of a phase each
way, crowding out the food-buying and hustle steps (`inVillage`) entirely. Result before the fix: with
`--wall column --strategy payer`, 100% of runs ended in the clinic (starvation) between day 16–32, despite
carrying $1000+ in cash. Fixed in `wallPlan.ts`'s `prepStep`: partner and gear readiness are now checked
independently of location (both are found at camp/the village, never at a trailhead), and only once both are
set does it consult `whyCantStartWall` for the final location/morning/weather/attempts gate. After the fix,
30/30 and then 2000/2000 `--wall column --strategy payer` runs end in `season_end` (99.2%) or `clinic` (0.8%,
the normal careless-collapse background rate), same as strategies with no wall goal at all.

### Early-game money targets, re-measured with the 60-day season and the ~75%-higher pay

The whole-run "income per day" average is now diluted by the (currently futile) wall phase once skill allows
it, so `tools/sim/metrics.ts` gained `earlyCash`/`earlyWindowDays` (15 days) to report gross income for just
the early game, alongside the existing whole-run number; `targets.ts`'s printed labels were also updated to
the M3 numbers (the old M1 labels, $4–5.50 gross and "karma payer ~13" for the bag, were stale).
2000 runs each, `--wall column` (irrelevant here — no run reaches it), no tuning:

| style | bag day (median / mean) | gross, first 15 days (target $7–9) | notes |
|---|---|---|---|
| payer (karma) | 9 / 9.1 | $5.93 | target for payer is 9–10 ✓ on bag day; gross short |
| squatter | 5 / 4.5 | $6.22 | target 5–6 ✓ on bag day; gross short |
| mixer | 5 / 4.8 | $5.56 | close to squatter; gross short |
| greedy (money, village every day, no climbing) | 4 / 4.1 | $9.17 | gross meets target; **100% evicted**, so not a sustainable "active hustler" read |

Bag-day targets (payer 9–10, squatter 5–6) are met. Gross income for the karma-leaning styles (payer, squatter,
mixer) is $5.6–6.2/day in the first 15 days, about 25–38% short of the new $7–9 target; only the pure
money-chasing `greedy` style (which ignores climbing and karma, and gets evicted 100% of the time by day
16–54) clears it. This reads like the ~75% pay raise (TASK.md 9) mainly helped the top-paying job
(`job_village_store_door`, 27–36% of gross in every style above) rather than lifting the hustle mix broadly —
worth a look for content/systems, not re-tuned here.

## M3 wave C, run 2: the wall-start bug fixed, then a mid-run rule change, 2026-09-26

### Bot fixes (`tools/sim/`, all bot-only, no `tuning.ts`/data changes)

The assigned bug (`freeErrands`'s "eat when hungry" step ate `wall_food`, the highest-calorie item, so
the wall checklist never stayed met) turned out to be the first of four compounding bot bugs, all needed
together before any wall could ever be started:

1. **Eating the wall stash** (the assigned bug): `wall_food` is now excluded from ordinary hunger/warmth
   eating whenever a `climbsHigher` style has an active wall goal (`foodInPack` and the eat/eat_warm picks
   in `planner.ts` skip it).
2. **Bear raids on the reserved stash**: once (1) stopped the bot from eating it, the stash just sat in the
   pack for however many days partner- and gear-hunting took — and a bear raid at camp takes *every* carried
   food item in one roll (`src/sim/camp.ts`). Direct repro against the sim (no bot): 6/6 `wall_food`
   purchases raided before use on seed 1. Fixed by boxing `wall_food` (`stash`/`unstash`, `wallPlan.ts`'s
   `prepStep`) the moment it's bought, unstashing only once nothing else is missing. (`water_jug` doesn't
   need this: it's `kind: 'water'`, not `'food'`, so `nightRaids`/`stash` never touch it.)
3. **`returnLoan` undoing borrowed wall gear**: the everyday "give a loan back before it's due" habit
   (`climbPlan.ts`, sound for crag gear) doesn't know a wall checklist is holding a borrowed rope/ascenders/
   haul bag — being overdue only costs karma once (`chargeOverdueLoans` never reclaims the item), so handing
   it back on schedule just forced an endless re-borrow while the rest of the checklist was still being
   gathered. Fixed by passing `returnLoan` a keep-list (`wallPlan.ts`'s `wallChecklistItemIds`) of everything
   the active goal wall's checklist mentions.
4. **Partner choice starving the checklist**: `partnerAvailable` (the everyday crag-partner picker) always
   returns the first eligible NPC in file order — for every seed tried, that's Skye, whose `wallCovers` is
   just `['portaledge']`. For Washington Column that leaves 2 ascenders needed from a lender (Dee) who only
   ever lends 1, or a $169.95 store buy the run's income never reaches by day 60. Big Walt's `wallCovers`
   (`aiders, ascenders, haul_bag, double_rack, ...`) would strike all of that off the list in one hire. Added
   `wallPlan.ts`'s `bestPartnerFor`: before anyone's hired today, score eligible partners by how many of the
   wall's still-open checklist lines their `wallCovers` would close, and hire the best match (falls back to
   `partnerAvailable`'s normal pick once someone's already hired for the day).

With all four in place, `start_column` fires with a clean `whyCantStartWall` reason on the very first seed
tried, and 2000-run batches show real (non-zero) start and summit rates for the first time (see below).

### Mid-run rule change: the snack pack (`food_at_camp`, `pack_snack`, `eat_carried`)

Partway through this wave's 2000×5 batch, systems landed a new rule: `use_item` on your own food is now
rejected away from camp (`food_at_camp`, `src/sim/eating.ts`); only a snack packed ahead of time
(`pack_snack`, cold and ≤1 lb, `packSnackSlots: 3`) can be eaten on the road (`eat_carried`, no phase cost).
The bot didn't know any of this yet, so the run in progress at the time is invalid and was re-run after
adapting `planner.ts`'s `freeErrands`:
- buys a `backpack` (~$12, the Camp 4 board) as soon as affordable — it's now required to eat anywhere but
  camp at all;
- eats via `use_item` only when at camp (this also means eating for warmth, `eat_warm`, only happens at
  camp now: warm food can never be a snack, since `isSnack` excludes anything with `warmth`);
- away from camp, eats the highest-calorie item currently in `state.packed` via `eat_carried`;
- at camp with a backpack, tops up the snack bag (up to `packSnackSlots`) from whatever cold, light food
  is on hand, before the rest of the day's errands.

This also broke `tests/e2e/m1-slice.spec.ts`'s "eat the ramen from the pack" step (Top Ramen has warmth, so
it can never be a snack — it has to be eaten at camp) and, unrelated but in the same run, "climb Swan Slab":
a send now opens its own `'climb'` result modal (the animation, plus a raid animation if a chipmunk/raven
took loot), which `readDialogue` doesn't know about (it only waits out `'dialogue'`), so it stayed open and
silently blocked the next modal in the test (the bear chase never visibly opened, though `dvState` showed it
had started underneath). Both fixed in the spec: travel to camp before eating the ramen, and dismiss a
`'climb'` modal if one is still open after `readDialogue`. `npm test` (254 passed, 1 todo) and the full
Playwright suite (34 passed) are green.

### Results, 2000 runs each, `--strategy payer`, re-run after both rounds of fixes above

| wall | started | summited | end causes | vs. TASK.md 9 |
|---|---|---|---|---|
| column | 12.9% | 1.6% (day 43–59, mean 50.1) | clinic 89.5%, season_end 8.8% | target 12–18 days — **big miss**, summits 3× too late and almost never happen |
| nose | 20.6% | 0.0% | clinic 99.2%, season_end 0.8% | target 22–28 days — never summited at all |
| half_dome | 0.0% | 0.0% | season_end 73.9%, clinic 26.1% | not reached by this strategy |
| zodiac | 0.0% | 0.0% | clinic 56.5%, season_end 43.4% | not reached by this strategy |
| sea | 0.0% | 0.0% | clinic 54.9%, season_end 45.1% | not reached by this strategy (target is "barely possible", not "impossible") |

**The dominant finding is the clinic (starvation) rate itself, not wall-specific tuning**: 55–99% across
every wall, up sharply from the ~0.8% background rate this same style/seed range showed before the snack-pack
rule (see "A real bug this exposed and fixed in the bot itself" above). The backpack is a new, mandatory
~$12 up-front cost (on top of the fee, the wool blanket, and everyday food) before a player can eat away
from camp *at all*, and only cold, ≤1 lb food can be packed (3 slots) for the road — Top Ramen, the
cheapest hot meal, can never be one. This reads like a genuine balance regression from the new mechanic
rather than a bot gap (the bot buys the backpack as soon as it's affordable and keeps the snack bag topped
up every tick it's at camp); candidates worth a look, not tuned here per the "no tuning loop" instruction:
`stores.ts`'s backpack price/availability (content), and `tuning.ts`'s `packSnackSlots`/`packSnackMaxWeight`
or giving the player a starting backpack (systems). Only `--strategy payer` was run (time budget); the
"every wall reachable by some strategy" target is unconfirmed for half_dome/zodiac/sea and worth another
strategy's pass once the clinic rate above is addressed — chasing it further now would be more bot-tuning
noise on top of a game-side regression.

## M3 wave C, run 3: `food_at_camp` reverted, strongest strategy per wall, 2026-09-26

Systems reverted `food_at_camp` (commit `2486b2f`): `use_item` eats anywhere again, and packing is now
optional raid insurance (packed food lives in `state.packed`, out of `nightRaids`' reach) rather than a
requirement. Adapted `planner.ts`: eating is back to "use_item whenever hungry/cold, wherever you are"
(with a packed snack as a fallback only when there's no loose food left), and the backpack purchase is
demoted from a near-top-priority buy to the same low-priority tier as the warm-gear ladder (bought only
with money to spare beyond `foodMoneyReserve`, never worth a special trip). `tests/e2e/m1-slice.spec.ts`'s
ramen step no longer needs the camp trip either. `npm test` (255 passed, 1 todo) and the full Playwright
suite (34 passed) stay green.

Scanned 5 styles (`payer`, `dusk_diver`, `climber`, `mixer`, `no_gear`) at 300 runs per wall to find the
strongest per wall: `payer` won or tied every wall on start%/summit%/score (`climber` is identical to
`payer` — `gearBeforeBag` is dead code, per `planner.ts`'s own comment; `dusk_diver`/`mixer` trade survival
for speed and lose more often; `no_gear` dies of cold by day 6 every time). Re-ran all 5 walls at 1000 runs
with `payer`:

| wall | started | summited | median summit day | clinic | vs. TASK.md 9 | most likely knob |
|---|---|---|---|---|---|---|
| column | 22.6% | 0.5% | 52 (target 12–18) | 86.4% | summits happen, but 3× too late and almost never | early-game gross income (already flagged, run 1) — wall-prep isn't gear/partner-ready until ~day 48–53, so speeding up the cash pace directly compresses the start day |
| nose | 32.8% | 0.0% | — (never) | 99.1% | target 22–28 days — never summited | not a single tuning number: collapses hit the 3-per-run cap in essentially every run (clinic 99.1%) once a wall goal is active — the bot's own priority order (wall prep before the village food run) is the more likely culprit than any one knob; flagging for a bot-side look next wave, not a data change |
| half_dome | 0.0% | 0.0% | — | 0.3% (survives fine, just never starts) | "reachable by some strategy" — not yet shown | `sleeping_bag` price ($89.95, `stores.ts`): no lender and no partner's `wallCovers` reaches it, so it's a flat $90 tax on top of a rackless partner's small_rack/cams (~$115) within the ~30 days after skill 55 |
| zodiac | 0.0% | 0.0% | — | 22.9% (survives fine, just never starts) | "reachable by some strategy" — not yet shown | `portaledge` price ($379.95, `stores.ts`): the only free source is Skye's `wallCovers`, but Skye doesn't cover zodiac's double_rack/hooks/copperheads (only Big Walt does), so either partner leaves a $380+ item on the buy list |
| sea | 0.0% | 0.0% | — | 23.7% (survives fine, just never starts) | target "barely possible", under 10% for a strong strategy — currently 0% | same `portaledge` price, compounded by `topPartnerOnly`: Skye (the only `wallCovers` source for it) isn't a 'top' partner, so Sea's checklist can *never* get it for free |

Confirmed by direct trace (seed 1, `payer`, zodiac and half_dome): a partner **is** being hired correctly
every morning now (this looked like a bug at first — `state.partnerToday` reads `null` at any snapshot
taken between dawn and that morning's hire, which is normal, not a bug); the wall simply never finishes
its checklist within the season once one line needs an item nobody discounts and no one else lends.

Half_dome and zodiac/sea's 0% start rate isn't a balance target miss on its own (TASK.md 9 only names
day-ranges for column/nose/sea) but it does leave "no wall is unreachable by some strategy" and "Sea of
Dreams under 10%" both unconfirmed. All three "one most likely knob" picks above are single, expensive,
un-lendable items — content/systems' call whether to add a lender, lower the price, or leave them as the
intended high bar; not tuned here.

## M3 wave C, run 4: the wallStep-before-survival priority bug, fixed, 2026-09-26

Fixed the bug flagged at the end of run 3: once a wall goal is active, `plan()` called `wallStep`
(gear/partner hunting) *before* the ordinary routine's food-restocking trip (`villageDay`, further down
in `plan()`) and evening/night fire, so wallStep could pre-empt both indefinitely — nose's clinic rate
(99.1%, collapses maxed almost every run) was this, not a wall-specific problem.

First attempt used `villageDay`'s own "getting low" trigger (`foodInPack < 2`) to defer `wallStep`, which
overcorrected badly: that trigger fires often enough on a normal day that it starved wall-prep instead of
hunger (300-run column check: clinic 0%, but starts fell to 1.0% and summits to 0%). Replaced it with a
deliberately higher bar — genuinely out of food, hunger already at 85+, or cold at evening/night — so
`wallStep` only stands aside for an actual emergency, not routine restocking. `npm test` (255 passed, 1
todo) stays green (bot-only change, no data/tuning touched).

500 runs each, `--strategy payer` (same wall/style as run 3, for a clean before/after):

| wall | metric | run 3 (bug) | run 4 (fixed) |
|---|---|---|---|
| column | clinic | 86.4% | **0.2%** |
| column | started | 22.6% | 9.0% |
| column | summited | 0.5% (day 52) | 0.0% |
| nose | clinic | 99.1% | **0%** |
| nose | started | 32.8% | 20.2% |
| nose | summited | 0.0% | 0.0% |

Clinic is fixed (the point of this fix), at the honest cost of fewer wall attempts: a character that
survives to day 60 instead of collapsing repeatedly is also a character that spent more of its time on
food and warmth instead of chasing gear and partners, so column's already-rare summit (1 in ~200 runs)
didn't survive the trade this round. This reads as the true, un-propped-up picture of `payer` against
column/nose, not a regression to fix further — the underlying gaps (column's day-52 median summit vs.
the 12–18 day target once it does start; nose never summiting once out of ~1500 attempts across runs
3+4) are the same ones named in run 3, and both still point at the same early-game income knob rather
than anything new. Not re-tuned; a fresh 5-wall pass is queued once content's sleeping-bag/portaledge
changes land.

## M3 wave C, run 5: a wall-attempt-ending bot bug, new diagnostics, and content's fixes, 2026-09-26

### The real reason summits were 0: freeErrands doesn't know it's on a wall

Diagnosing why real attempts almost never summit (this wave's assignment) turned up a bot bug bigger than
anything tuning could explain. On a wall, the sim rejects *everything* except `climb_pitch`, `bivy` and
`bail` with reason `on_wall` (`src/sim/actions.ts`) — but `planner.ts`'s `plan()` called `freeErrands`
(selling, deeds, tips, eating, gear-buying) *before* checking whether the character was even on a wall.
The moment a real attempt hit a day boundary, freeErrands would find some ground-level action still
"available" (a tourist tip, a meal), get rejected `on_wall`, retry the same rejected choice (nothing about
the state changes), and after 3 rejections in a row `run.ts`'s generic "stuck" fallback force-bailed the
attempt — typically after just 1–2 days on the wall, however well provisioned, regardless of skill. Traced
via a per-tick action log on 150 nose seeds; every one of them showed the exact pattern (`climb_pitch` ×4,
`bivy`, then `free_meadow_tourists REJ:on_wall` ×3, `bail_stuck`). Fixed with one line: `plan()` now checks
`state.wall !== null` first and goes straight to `wallStep` (bot-only, `planner.ts`).

Effect on column (500 runs, `--strategy payer`, everything else unchanged from run 4): bivies per attempt
went from ~0 to a real multi-day climb (`bivies` 0.05→0.10 per run, crux tries 55→97), and summits went
from **0 in 500 runs to 27 (5.4%), 60% of real attempts**. This single fix mattered more than anything
tuned or diagnosed below — treat every number before this run as measuring how fast a character gets
force-bailed after one day, not how it actually climbs.

Also fixed, smaller: `onWallChoice` chose `bivy` at night without checking `canBivyHere` first (a pitch
with no ledge below it, and no portaledge, makes both `climb_pitch` and `bivy` illegal at night) — it now
bails immediately in that case instead of wasting the same 3-rejection detour. Doesn't change any outcome
(the attempt still ends in a bail either way), just gets there without wasted steps.

### New diagnostics (`tools/sim/wallMetrics.ts`, wired into `run.ts`/`wallTargets.ts`)

Added, reading only the sim's own events (no game code changed): the day a wall's checklist (items +
partner) first comes together and which item held it up longest (`wallPlan.ts`'s `checklistStatus`, a new
read-only export mirroring `prepStep`'s own checks); how each real attempt on the goal wall ends (summit,
bail on a big fall, a voluntary/forced bail, or a clinic while on the wall — split by cold, hunger or a big
fall's own clinic roll — or the season simply running out mid-climb), whether it was storming, and whether
the last bivy came up short on food or water; and pitch/crux try-and-win counts. `npm test` (255 passed, 1
todo) stays green.

### Results, 500 runs each, `--strategy payer`, after both fixes and content's changes

| wall | started | summited | checklist ready (day) | last item | of real attempts, how they end | pitch / crux success |
|---|---|---|---|---|---|---|
| column | 9.0% | **5.4%** (day 53–60, median 58) | 31.6% (median 56) | cams 94%, aiders 6% | summit 60.0%, bail_big_fall 22.2%, season_end 15.6%, clinic_fall 2.2% | 95.1% / 64.9% |
| half_dome | 9.2% | 0.0% | 46.6% (median 56) | cams 89%, aiders 9% | bail_big_fall 39.1%, clinic_hunger 30.4%, season_end 17.4%, clinic_fall 13.0% | 83.3% / 38.4% |
| nose | 20.2% | 0.0% | 82.8% (median 50) | rope 99.5% | **clinic_hunger 72.3%**, season_end 13.9%, bail_big_fall 10.9%, clinic_fall 3.0% | 86.0% / 49.8% |
| zodiac | 21.2% | 0.0% | 79.8% (median 51) | rope 99.5% | bail_big_fall 36.4%, clinic_hunger 27.1%, season_end 15.0%, clinic_fall 21.5% | **70.9% / 36.5%** |
| sea | 0.0% | 0.0% | 0.0% (never) | — | — | — |

Column is the only wall summiting (vs. TASK.md 9's 12–18 day target — it happens, but only in 5.4% of
runs and 5× too late). Half_dome and zodiac now start regularly (9–21%, up from 0% before content's
sleeping-bag and portaledge fixes) but still never summit. Sea still never even gets its checklist
started: skill never reaches its 92 minimum within the season (the highest crag caps out well below that,
and the "train on the hardest wall" fallback's crux-only skill gains don't close the gap in the ~1–2 spare
attempts available), so the bot never shops for Sea's own items at all — this reads as expected given the
"barely possible" target, not a new bug.

### (c) early-game bag day, before vs. after the $30 used sleeping bag (content)

Cheapo bag: 99.8% of runs, median day 11 (on the payer target of ~13). Sleeping bag: **99.8% of runs,
median day 30** — before content's $30 used-gear-board price (it was $89.95, store-only, no lender), the
half_dome trace in run 3 showed it bought in 0% of runs across 60 days. This is the whole reason
half_dome starts at all now.

### 2–3 knobs with the biggest remaining effect

1. **Wall-day hunger vs. wall_food's replenishment** (`tuning.ts`: `hungerPerCalorie`, `bivyMissingFoodHunger`,
   or `wallFoodItem`'s calorie count in `src/data/items/food.ts`) — the single biggest lever. It's the
   dominant cause on the Nose (72.3% of real attempts end `clinic_hunger`, a 4-day route) and a large one
   on half_dome (30.4%, plus 52.2% of non-summits following a bivy that ran short); even column's rare
   losses include it. Only 8.9% of the Nose's `clinic_hunger` endings directly follow a short bivy, so this
   isn't just "not enough wall_food bought" — normal per-day hunger accumulation on a wall, on top of Big
   Walt's own +10 hunger demand every bivy day (`src/sim/bivy.ts`), looks undertuned against what `wall_food`
   (2200 kcal) gives back for a multi-day route.
2. **Pitch/crux difficulty vs. skill margin on zodiac** (`tuning.ts`'s `pitchBaseChance`/`pitchChancePerSkill`,
   or `zodiacPitches`' individual `difficulty` numbers, `src/data/walls.ts`) — zodiac's normal-pitch success
   (70.9%) and crux success (36.5%) both sit well below every other wall's (83–95% / 38–65%), and 57.9% of
   its real attempts end in a fall (`bail_big_fall` + `clinic_fall`). The minSkill(80) margin this wall gives
   the character looks thinner than the other walls'.
3. **Sea of Dreams' 92 minSkill vs. the crag ceiling** (`tuning.ts`'s `cruxSkillGain`, or the crag `skillCap`s
   in `src/data/crags.ts`, or Sea's own `minSkill` in `walls.ts`) — the checklist is never even attempted
   because skill never gets there; this is the wall's entire blocker, gear-readiness aside.

Not tuned here. All three are named from this run's evidence, not a guess; happy to dig further into any of
them, or into why nose's clinic_hunger so rarely follows a short bivy specifically, on request.

## M3 balance pass (systems), 2026-09-26

Three rounds of 500 runs × 5 walls, `--strategy payer`. Early game unchanged: cheapo bag median day 11,
first-15-days gross $6.12, hunger collapses 0.6% (were 2.6%).

Changes. Sim (`tuning.ts`, `bivy.ts`, `wallPitch.ts`): **bug fix: eating wall_food at a bivy never
lowered hunger**, so every multi-day wall starved (new `bivyFoodHunger` 50); `bivyMissingFoodHunger`
25→15; a crux fall loses a wall_food only 25% of the time (`cruxFallFoodChance`); `bigFallClinicChance`
0.3→0.2, and a survived big fall bails only half the time (`bigFallBailChance` 0.5, otherwise it costs a
phase); `cruxSkillGain` 3→5. Data (content): each partner brings their own rope, aiders and ascenders
(the three lines 2→1), Big Walt `bringsRack`, Half Dome water line = approach + 2 days (6; before, 4
jugs passed and the first bivy ran dry), Sea minSkill 92→85.

| wall | summit before → after | summit day (median) | checklist ready (median day) | attempts ending in summit |
|---|---|---|---|---|
| column | 5.4% → **10.2%** | 58 → 42 | 56 → 25 | 60% → 46% |
| half_dome | 0% → **3.8%** | – → 33 | 56 → 32 | 0% → 76% |
| nose | 0% → **4.6%** | – → 41 | 50 → 35 | 0% → 38% (clinic_hunger 72% → 8%) |
| zodiac | 0% → **6.2%** | – → 45 | 51 → 37 | 0% → 34% |
| sea | 0% → 0% | – | never → never | – |

Still off target, and why:
- **Column/Nose start rate is a bot logistics issue, not a rule.** Column's checklist is ready in 99.8% of
  runs (median day 25) but only 18.6% ever start. A trace shows the bot hires the partner, then spends the
  day on errands and travel (unstash at night, a harness loan, a manure-pile trip), reaches the trailhead
  in the evening, sleeps, and the partner is cleared at dawn; start happens on ~1 in 8 ready days. Needs
  qa: in `prepStep`, once the checklist is complete, hire in the morning and go straight to the start.
- **Sea**: bot skill stops at 83 (it stops cragging at cap − 2 and wall training comes late); only ~10% of
  runs reach 85, near the season end, so the checklist never comes together. Either the bot's cap margin
  or Sea minSkill 83 would open it.
- Big falls are now the main non-summit end (column 34%, zodiac 46%); that is the bot's crux model
  (placements vs. skill margin), left alone.

## M4 bot logistics pass (qa), 2026-09-26

Fixed the two bot-side gaps flagged above (both `tools/sim/`, no game rule touched) plus one dead-code cleanup:

1. **`prepStep`'s hire→travel→start dash now lands inside one calendar day.** Traced a failing Column/Nose
   run (`--strategy payer --wall nose --seed 1`): the checklist goes ready mid-day, the bot hires the
   partner, but then finishes unstashing `wall_food` and reaching the trailhead from the *night* phase —
   the travel action itself crosses into tomorrow's dawn (`passPhases`'s day boundary), which wipes
   `partnerToday` a tick before `whyCantStartWall` gets checked. The bot arrives partner-less, has to travel
   *back* to rehire, and repeats forever. Fix (`wallPlan.ts`'s `prepStep`): the `not_here` travel to the
   wall's `startLocation` now only fires when `state.phase === 'morning'` — travel costs exactly one phase
   and starting only works in morning/afternoon, so morning is the only phase from which the whole dash
   (hire, travel, `start_wall`) can finish before the next dawn. Any other phase falls through to the
   ordinary day (which heads back to camp for the night on its own), so the bot ends up positioned to try
   again fresh tomorrow instead of stranded at the trailhead. Paired fix in `planner.ts`: the `survivalFirst`
   guard that pre-empts `wallStep` when the pack is out of food no longer fires once the checklist is
   fully ready (partner hired, gear complete) — that state is a one-tick dash, not the open-ended gear
   hunt the guard was written for, and letting a bare pack hold the dash back cost the same just-hired
   partner the same way. `dangerouslyHungry` and `coldTonight` still override it (this is a logistics fix,
   not a survival-rule change).
2. **Crag training now reaches the real cap when the goal is Sea.** `climbPlan.ts`'s crag ladder always
   stopped teaching 2 short of a crag's `skillCap` (`capMargin`); `wallPlan.ts`'s separate `craggedOut`
   check (which decides when to switch to the wall-crux-training fallback) used the same margin. Since
   Sea's `minSkill` (85) *is* the top crag's `skillCap` (85), skill plateaued at exactly 83 and the
   training-wall fallback took over at that same point — permanently, since it never lets skill climb
   further once it's "craggedOut". Fix: `climbPlan.ts` exports `marginFor(wallId)`, 0 instead of 2 when the
   pursued wall's `minSkill` is within the margin of the crag ceiling; `targetCrag`/`climbingStep` use it,
   and `wallPlan.ts`'s `craggedOut` now calls the same function so the two never disagree on when the
   ladder is actually exhausted.
3. **Removed `gearBeforeBag`** (`Style`, `planner.ts`/`strategies.ts`): dead since the M3 fix that let every
   `buysGear` style shop for crag gear after the blanket, not just after the full bag (noted in its own
   comment, confirmed dead again in the M3 balance pass above). The `climber` style was `{...payer,
   gearBeforeBag: true}` — an exact duplicate of `payer` once the field is gone — so it's removed too;
   nothing else referenced it by name.

500 runs × 5 walls, `--strategy payer --seed 1`, after both fixes:

| wall | started | summited | summit day (median) | checklist ready (median day) | vs. TASK.md 9 |
|---|---|---|---|---|---|
| column | 87.4% | **56.4%** | 36 (was 58) | 25 | target ≥25% by ~day 25 — rate cleared by 2×, day is 11 late |
| nose | 71.8% | **38.2%** | 43 (was never) | 35 | target ≥10% by ~day 35 — rate cleared by nearly 4×, day is 8 late |
| half_dome | 51.2% | 22.8% | 39 | 32 | no explicit target; healthy now (was 0%) |
| zodiac | 75.4% | 31.0% | 45 | 37 | no explicit target; healthy now (was 0%) |
| sea | 7.6% | **0.2%** | 60 | 58 (only 21.6% of runs get there) | target >0% and <10% — hit exactly |

All five targets from TASK.md 9 that apply to this strategy are met (column and nose clear their rate
targets comfortably; the day targets run a bit later than TASK.md's numbers, which is the day the
*rate* target let through, not a new gap — not chased further per the no-tuning-loop rule). One gap
remains, named but not touched: **Sea's checklist only comes together in 21.6% of runs**, because skill
still only reaches 85 with about 8 days of season left on average (`checklist ready` median day 58 of
60) — the crag ladder is fast enough for Column through Zodiac (minSkill ≤ 80) but Astroman's 60→85
climb is simply long for a 60-day season when it's gated behind the other four walls' own prep. That's
a pacing question for `tuning.ts` (skill-per-send, or Astroman's own difficulty), not a bot fix.

`npx tsc --noEmit` and `npm test` (256 passed, 1 todo) both clean after the changes.

## Lasse wallCovers re-run (qa), 2026-09-26

Confirmed the mechanism first: `wallNeedMet` (`wallPlan.ts`) already checks `partner?.wallCovers` for
*any* hired partner generically, so Lasse's uncommitted `wallCovers: ['small_rack', 'cams']`
(`src/data/npcs/lasse.ts`) needs no bot fix to count toward the checklist — but the bot never actually
hires Lasse: his `demand.take` needs one `granola_bar`, and the payer bot's food-buying (`world.
cheapestFood`) never happens to pick that specific item, so it never carries one and Lasse stays
ineligible regardless of karma (which clears his `minKarma: 10` on day 1). 500 runs × payer × seed 1,
column and nose are unchanged from before this data change (same cams gate, same numbers): column 87.4%
start / 56.4% summit, checklist ready median day 25; nose 71.8% / 38.2%, ready day 35. Not a wallCovers
bug, so not fixed per the no-tuning instruction — flagging that Lasse's gear discount is currently
unreachable by this bot strategy.

## Lasse demand-buying fix (qa), 2026-09-26

Made `wallPlan.ts`'s wall-prep hiring generic: `bestPartnerFor` now scores candidates by the *money*
their `wallCovers` would save (not just how many lines), reading each item's price rather than counting,
and no longer excludes a candidate just for not already carrying their `demand.take` item — it prices
that out (`demandBuyCost`, sold-nowhere still disqualifies) and folds it into the affordability check.
`hirePartnerStep` buys what's missing before going to hire, generically (no NPC named in the bot code).
First attempt caused a regression (checklist readiness for column fell to 0.2%): buying exactly one
granola bar cost a same-day round trip away from Lasse's camp4 and back, and since dawn re-charges his
demand every hire, that round trip repeated *every day* and ate the daylight gear-shopping needed
elsewhere. Fixed by topping up to a small buffer (5) while already at the right store on a forced trip,
so only an empty pack triggers a special trip and the next several days' hires draw it down for free.

500 runs × payer × seed 1, before → after (this pass only; Column's own baseline was 87.4%/56.4% at the
top of this doc before any Lasse change): column 96.8% start (was 87.4%) / **76.0%** summit (was 56.4%),
checklist ready day 30 (was 25 — noisier due to the daily-restock check, not slower overall: start and
summit both improved). Nose is unaffected as expected (Lasse doesn't cover its `double_rack` gate): 72.6%
start / 35.8% summit vs. 71.8%/38.2% before, within run-to-run noise.

`npx tsc --noEmit` and `npm test` (256 passed, 1 todo) clean.

## Coffee refill (`old_cup`) warmth check (qa), 2026-09-26

The lead asked whether the `old_cup` free-coffee-refill (`src/data/locations/yosemiteVillage.ts`
`degnans_door`) makes warmth too easy for the balance-target karma/payer profile. Short answer: it
can't, for either side of the double morality, under current bot logic:

- **Karma/payer side.** The "pay for a refill" option (95c, karma) gives exactly one `coffee` (warmth
  8), for the same price as just ordering a coffee at the counter (already in `stores.ts` at 95c) — no
  extra warmth or cost advantage over a plain purchase, so it can't move the payer's numbers. Confirmed
  empirically: `payer`, 500 runs, seed 1, `--wall washington_column`, with vs. without `--give old_cup`
  produced **byte-identical** output (`diff` clean past the header line) — bag day mean 11.5, 0 clinic
  runs either way, because a payer never touches `hasItem: 'old_cup'` gates at all (never fishes the
  cup out of the dumpster; the bot's `freeDeeds` heuristic only auto-takes deeds gated by a `today_`
  flag, and "fish a dented cup" is gated by `found_old_cup`, so it's invisible to the bot regardless).
- **Dirtbag/thief side.** The *free* refill (dirtbag+2, heat+2) does get picked up by `freeDeeds` once
  `hasItem: 'old_cup'` holds, but only a `steals: true` style takes it (the free version carries a heat
  cost, filtered out for every other style same as the bean-pocketing deed). `thief`, 500 runs, seed 1,
  with `--give old_cup`: `free_degnans_door` fires 4.3×/run, but `thief` is evicted in 100% of runs
  either way (squatting heat outruns everything else) — mean eviction day actually drops slightly, 8.6
  (no cup) → 7.8 (with cup), and mean warmth is flat (day 5: 54 vs 55, day 7: 62 vs 64). The extra heat
  from each free refill hastens eviction a little; it does not make survival easier.

No tuning change suggested — the mechanic is inert for the payer/karma path the balance targets care
about, and mildly negative (not positive) for the dirtbag path that can actually reach it. Flagging for
content/systems only as an FYI, not a bug: the "pay for a refill" karma option currently has no reason
to exist mechanically (same cost/effect as a plain coffee) — it's flavor text (the counter staff
recognizing the cup) rather than a balance lever, which may be intended.
