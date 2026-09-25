# Artist status

**State (after M2 wave 2):** `npm run art` builds everything in `public/assets/gfx/` (manifest.json,
font.json, end-screens.json). tsc is clean for `art/` and `tools/art/`. All ids that `src/` references exist.

**Pipeline** (`tools/art/build.ts`): palette (`make-palette.ts`, writes `art/palette.json` with night,
storm and coldSnap remaps and cycle ranges) → backgrounds (`art/bg/*.ts`, day + generated night) →
signs (from `loc_*` strings) → font → sprites (`art/sprites/*.px`) → strip → chase tiles → map → end screens → fx.
`-- --sheet` writes contact sheets and mockups to `art/` (gitignored); `-- --compare` writes
`docs/qa/screens/m0-art-vs-reference.png`.

**Sprite sources:** people, animals and icons are drawn by generators (`gen-people.ts`,
`gen-animals.ts`, `gen-icons.ts`) that WRITE the `.px` files; the build only reads `.px`. After
regenerating, check that the other files are unchanged (`md5sum` before and after).

**Gotchas**
- Colours must be in the Mac palette. Don't use the cycle colours (water #99FFFF #66CCFF #3399CC,
  stars #AAAAAA #777777 #444444, glow #FF9933 #FFCC66 #FF9900) or #000011 (transparent) in normal art.
- Ground line y 150 (world) and 46 (strip). Sprite frames end at the shoe soles.
- Every strip piece is a full 320×56 layer. The stacking order is in engine's `src/ui/campStripLayout.ts`.
- Crag routes are chalked lines that run straight up from `Crag.route.x` to `topY` (content's data matches).
- `fx_benighted` is baked in night colours with black outlines, so engine skips the night pass for it.
- In-game checks: run vite on port 5191 with a scratch Playwright script, `__dv.goto(loc)`, and dismiss the intro with E.

**Open**
- Visitor Center at yosemite_village screen 0, x 4-34 (content's new hotspot): not drawn yet. A narrow
  ranger-station front with a weather board, left of the Village Store (the store starts at x 28, so shift it or squeeze).
- SFX, tunes and voice lines (`tools/audio/`) are not started. Animal calls (coyote_yip etc.) are synthesised by engine.
