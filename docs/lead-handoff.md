# Lead handoff

The short state of the project for a fresh lead session. Read this, `CLAUDE.md` (especially "Working
lean") and `docs/status/*.md`. Read `TASK.md` and `docs/contracts.md` only in the sections you need.

## Where we are (25 September 2026)
- **M0 and M1 are done and approved** by the human. After the M1 play-test the human asked for: harder
  warmth, food and money; faster skill; a headlamp; risky dark climbing (benighted → cold → clinic); random
  conversations; a climbing animation. All of that is built.
- **M2 wave 1 is done and green:** Yosemite Lodge, Curry Village, El Cap Meadow, the Manure Pile and Cookie
  Cliff; the crags After Six, Nutcracker and Outer Limits; the Mountain Shop; chatter and ambient
  conversations; the climbing animation; ▲/▼ path exits.
- **M2 wave 2 is almost done** (contracts section 16): the 7-night limit, the boulders and YOSAR, dawn ranger
  sweeps and chases, coyotes, the snack-bag rule, partners (Lasse, Nigel, Skye), loans and trades, limited
  used gear, weather and the forecast, the Ahwahnee with Royal Arches, and Washington Column with Astroman.
  - **Systems:** done, with 81 sim tests.
  - **Content:** done.
  - **Engine, artist and QA:** done and green (tsc, 216 tests, e2e 18/18). Status notes are in docs/status/.
- **First task, next session: the skill path is too slow.** Crag minSkill (After Six 10, Nutcracker 25,
  Royal Arches 30, Outer Limits 45) closed an exploit, and now skill 40 comes on day 21 for the karma payer
  and day 15 for the squatter and mixer, against a target of day 10–12 (55: day 21–25, target 18–20). The
  human already said skill is too slow. Have systems and qa (one fresh agent each) find the bottleneck
  (the After Six gain from 20→35? access to partners and gear?) and fix it with at most 2 bot runs. Levers:
  cragGainRate, minSkill values, partner unlocks. Then write the wave 2 e2e (ranger chase, strip raid,
  borrowing).
- **Next:** close wave 2 (all green, a changelog entry, screenshots to the human), then **M3, the walls**:
  goal selection, requirement checklists, the topo screen, auto pitches, the crux mini-game, bivies,
  storms, bailing, and all 5 walls.

## Decisions to remember
- **Balance priority** (TASK.md section 9):
  1. The human's feel (warmth, food and money are not easy).
  2. An active karma player survives and gets the cheapo bag by about day 13–15. After night 7 they join
     YOSAR.
  3. The other numbers.
- **Economy:** no more money. Gear comes from partners, loans, used gear and booty; the shop stays at full
  price.
- **Hard rule:** everything area-specific lives in `src/data` (TASK.md 11.1, other areas later).
- **Git:** one starting commit only. The human hasn't said yes to further commits; ask before committing.

## How to run the team now
- At most 2–3 teammates at a time, one focused task each. Prefer fresh agents that start from
  `docs/status/<name>.md` over long-lived ones. Sonnet is enough for content, artist and qa.
- Teammates send one short report each. The lead replies only when a decision is needed.
- After a usage limit: one one-shot check-in at the reset time, never an hourly poll.
