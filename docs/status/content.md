# Content status (src/data, docs/design)

## State (end of M2 wave 2, npm test green: 216 passed)
- Types are split by topic in `src/data/types/` (ids, world, people, things, climbing, story);
  `schema.ts` only re-exports them. Wave 2 shapes are frozen (systems builds on them).
- 10 locations: camp4, swan_slab, yosemite_village, yosemite_lodge, curry_village, el_cap_meadow,
  manure_pile, cookie_cliff, ahwahnee, washington_column. Hotspots match the artist's art.
- Crags: swan_slab, after_six, nutcracker, outer_limits, royal_arches, astroman (`crags.ts`).
- NPCs in `npcs/`: lasse, tourist_us/de, nigel, skye, bartender, shop_clerk, ranger, security,
  yosar_captain. Partners (Lasse, Nigel, Skye) get a hire/borrow/return/trade menu on every chat
  via `npcs/menu.ts`. Ambient exchanges are in `conversations.ts`.
- Area facts are in `area.ts` and `yosemiteText.ts`; generic UI text is in `strings.ts`
  (merged into one `strings` export).
- Economy is frozen by the lead: $4-5.50/day gross, karma pays about 75% of dirtbag, the payer's
  cheapo bag around day 15, the $3 fee, and used gear on the Camp 4 board at a third of new.

## Open items
- M3: walls.ts (the five walls, pitches, cruxes, bivies), partners Dee and Big Walt, wall endings.
- qa should confirm the skill path (40 by day 10-12 via partners, trades and loans) with the bot.
- Voices: every `say` is checked with `espeak-ng -q -x -v <lang>` (no "(en)"); keep doing that.

## Gotchas
- Every effect lists both `dirtbag` and `karma`; daily deeds use `today_*` flags (cleared at dawn).
- Money paid goes in `cost.money`, money received in `effect.money`, all in cents.
- Text limits: 52 characters x 4 lines per box, barks and conversation lines 30 characters.
  End texts reflow into the artist's boxes (`public/assets/gfx/end-screens.json` limits).
- Nobody speaks Swedish: no Swedish words in text (only "fika" and "mamma").
- New engine string keys often arrive as templates (`reason_*`, `story_*`, `flash_*`); run
  `npx vitest run tests/strings-used.test.ts` after engine changes.
- Design decisions and the tuning history are in `docs/design/log.md`; facts are in
  `docs/design/research.md`.
