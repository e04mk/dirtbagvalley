# QA status (2026-09-26)

**State:** tsc clean; `npm test` 260 passed, 1 todo; `npm run e2e` 35/35 passed; `npm run build`
succeeds. Full detail in `docs/qa/balance.md` and `docs/qa/CHANGELOG.md` (see "Coffee refill balance
check + full DoD pass", "M4 full Playwright run-through", "story lines coverage test", "M4 bot
logistics pass", "Lasse demand-buying fix").

**Latest (icon guard):** added `tests/data.test.ts` > items > "has an icon PNG generated for every
item" per the lead's request — fails if any `item.icon` has no matching
`public/assets/gfx/<icon>.png`. `old_cup` was missing when asked; the artist's `npm run art` landed
`icon_old_cup.png` before this run finished, so it's green now, not red.

**Latest (coffee refill + DoD pass):** checked `old_cup`'s free coffee refill against the bot — it's
inert for the payer/karma path (never reachable: the dumpster pickup isn't `today_`-flag-gated so the
bot's `freeDeeds` never finds it, and the paid option is cost/effect-identical to a plain coffee
anyway) and mildly *negative*, not positive, for a `steals: true` dirtbag profile forced via `--give
old_cup` (extra heat hastens eviction slightly; warmth flat). No tuning change suggested. Also ran the
full DoD: build clean, e2e 35/35 on `DV_PORT=5195`, and a throwaway Chromium check against `npx vite
preview`-served `dist/` (no `__dv` there — dev-only per `src/main.ts` — so checked via screenshot
diffs instead) with zero console errors. Playwright's Firefox binary isn't installed on this machine;
did not install it, Chromium stood in.

**Earlier:** `tests/story-lines.test.ts` asserts a `story_<id>` end-screen string exists for every
tally id the sim can record, so a missing line (like the `story_partner_lasse` bug) fails `npm test`
instead of needing a screenshot. `tests/e2e/m4-runthrough.spec.ts` plays a whole run mostly with real
keys, raven intro to high-score table; `__dv` only sets gear/skill/karma and fast-forwards time at
the very end.

**Gotchas (carried over, still true)**
- On a wall, only `climb_pitch`/`bivy`/`bail` are legal.
- Dawn resets `partnerToday` every calendar morning, and any day-crossing action (travel, sleep,
  wait into the next day) does this too, not just literal dawn.
- `tests/e2e/m3-walls.spec.ts` still reaches its wall base via a `__dv` teleport, not real travel.
- Don't wipe `docs/qa/screens/`; specs overwrite only their own files.

Bot balance history moved to `docs/qa/balance.md` and `docs/qa/CHANGELOG.md` — this file only tracks
current state.
