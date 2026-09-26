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
- **M2 wave 2 is done and green** (contracts section 16): the 7-night limit, boulders and YOSAR, dawn ranger
  sweeps and chases, coyotes, the snack-bag rule, partners (Lasse, Nigel, Skye), loans and trades, used gear,
  weather, the Ahwahnee with Royal Arches, Washington Column with Astroman. tsc clean, 216 tests, e2e 21/21
  (wave 2 specs in tests/e2e/m2-wave2.spec.ts, screenshots docs/qa/screens/m2w2-*.png).
  - Skill path: the slowness was a bot planner bug (fixed in tools/sim). Squatter and mixer reach skill 40 on
    day 13–15 and 55 on day 19. The karma payer is slower (40 on day 19.5), since it goes to the village every
    other day: accepted by design. If the human still finds skill slow, raise cragGainRate (systems).
  - Fixed: Skye was unreachable (moved to x=455), and the partner menu label was missing.
- **M3, the walls: in progress.**
  - **Wave A is done and green:** content (`src/data/walls.ts`, new big-wall gear, partners Dee & Big Walt,
    wall strings and hotspots) and systems (`src/sim/walls.ts`, `src/sim/wallPitch.ts`, `src/sim/bivy.ts`,
    `src/sim/wallRules.ts`). 241 unit tests pass.
  - **Wave B is done and green:** engine (`GoalsScene` for Camp 4 goal board, `WallScene` for big wall
    topo view, `CruxScene` for arrow move mini-game, `StatusBarScene` goal indicator, `window.__dv`
    `skipCrux` and `view().wall`). E2E specs in `tests/e2e/m3-walls.spec.ts` (all 23/23 e2e specs green,
    screenshots in `docs/qa/screens/m3-*.png`).
  - **Next (started 25 Sep):** artist: wall topos, big-wall item icons, Visitor Center. qa: Wave C wall bot
    against TASK.md 9 with the 60-day season and new pay.

## Decisions to remember
- **Balance priority** (TASK.md section 9):
  1. The human's feel (warmth, food and money are not easy).
  2. An active karma player survives and gets the cheapo bag by about day 13–15. After night 7 they join
     YOSAR.
  3. The other numbers.
- **Season and pay (human, 25 Sep, keeping Gemini's edits):** 60 days from 1 Aug 1994; hustle/job pay
  about 75% higher. TASK.md updated. A summit still ends the run (one wall per run).
- **Economy:** no further raises. Gear comes from partners, loans, used gear and booty; the shop stays at full
  price.
- **Hard rule:** everything area-specific lives in `src/data` (TASK.md 11.1, other areas later).
- **Git:** M0–M2 wave 2 is committed (2aeb2e4); the wave 2 close-out fixes are not committed yet. Commit only when the human asks.

## How to run the team now
- At most 2–3 teammates at a time, one focused task each. Prefer fresh agents that start from
  `docs/status/<name>.md` over long-lived ones. Sonnet is enough for content, artist and qa.
- Teammates send one short report each. The lead replies only when a decision is needed.
- After a usage limit: one one-shot check-in at the reset time, never an hourly poll.

## Night backlog (human, 25 Sep evening; work through it autonomously)
Order: when qa-walls reports and wall balance looks OK → **commit** (human approved). Then, 2–3 teammates at a time:
1. **Camp item list bug:** the owned-items list in camp shows only the start items (engine, check sim too).
2. **End screen:** why the run failed + one tip for the next game (content: text per end cause and state;
   engine: EndScene shows it; systems only if a new state read is needed).
3. **Snack from the pack:** eat a snack you carry when away from camp, only with a backpack and the snack in it
   (systems action + content label + engine menu).
4. **Player sprite shows gear:** a backpack on the back if owned, a rope if owned (artist overlays, engine layers).
5. **Raven flies** (artist frames, engine anim). **NPCs walk away** off-screen when they leave for the night
   (engine, peopleView despawn).
6. **Random loot drops** (booty: a found cam, a stuck nut, a dropped Clif bar...) — systems event, content table,
   engine pickup flash. Fits TASK 3.6 "booty".
7. **More random dialogue/chatter** (content).
8. Own ideas that fit the 1994 dirtbag narrative (e.g. the booty stuck-nut hunt, the Camp 4 slackline, ranger
   Kerouac-style quirks, a Degnan's coffee refill trick, bouldering on Columbia Boulder at dusk).
Also pending: M3 screenshots for the human; audio (artist-audio, engine-audio running).
**Night progress (26 Sep):** done: audio (voices/SFX/tunes + playback, N = mute), camp gear list, bubble over tag,
NPC walk-away, gear layers on climber, raven fly-off, snack packing (away from camp only packed snacks can be
eaten), loot table + Mountain Shop buys booty, 17 end tips, 15 chatter + 6 conversations. In progress: qa wall
run 2 + bot snack rule + m1-slice ramen e2e fix → then COMMIT; engine: end tips on EndScene, snack UI, found
pop-up; artist: make pack/rope readable, voice the new conversations.
