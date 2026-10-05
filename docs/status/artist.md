# Artist status

**State:** `npm run art` builds all graphics (`public/assets/gfx/`), SFX (`public/assets/sfx/`) and
voice lines (`public/assets/voice/`) from `art/` and `tools/art/`+`tools/audio/`. tsc/`npm test` clean.

**Pipeline** (`tools/art/build.ts`): palette → backgrounds (`art/bg/*.ts`, day+night) → signs → font
→ sprites (`art/sprites/*.px`) → strip → chase → map → end screens → fx → wall topos → sfx → voices.
`-- --sheet` writes contact sheets/mockups to `art/` (gitignored); `-- --compare` writes
`docs/qa/screens/m0-art-vs-reference.png`.

**Latest task: world/strip resize (5 Oct).** World view 320×168 → 320×176 (8 rows of sky/scenery
added at the top; ground 150→158 everywhere). Camp strip 320×56 → 320×48 (ground 46→40; trimmed
6 rows above, 2 below). Changed: `tools/art/backgrounds.ts` (`WORLD_HEIGHT`), `tools/art/chase.ts` +
`chase-themes.ts` (`HEIGHT`/`GROUND`, world-sized), `tools/art/strip.ts`/`strip-camps.ts`/
`strip-gear.ts` (`STRIP_HEIGHT`/`GROUND`), `tools/art/mockup.ts`, `tools/art/map.ts` (map_valley is
shown at the same size/origin as the world view, so it resized too), and every `art/bg/*.ts`. Rule
used per file: `GROUND` constant +8; every other y-coordinate +8; EXCEPT a cliff/ridge point that
already touched the old top edge (literal `-2` or `0`, the artist's existing "goes past the frame"
convention) got extended further up (`-10`/`-8`) instead, so the new rows show more cliff/wall/falls,
not a flat sky band. Buildings positioned with literal (non-`GROUND`-relative) y — all of
`ahwahnee.ts`'s hotel and all of `yosemite_village.ts` — got +8 by hand since they don't auto-shift.
`npm run art` + `npm test` (260 passed) clean; checked `bg_camp4_0`, `bg_el_cap_meadow_0`,
`map_valley`, `strip_ground`, `strip_tent`, `strip_gear_4`, `strip_yosar_site` by eye at 3×.

**Gotchas**
- Ground line is now y 158 (world) / 40 (strip); strip pieces are full 320×48 layers.
- `tools/art/topos.ts` (wall topo panels, 120×156) and `tools/art/end-screens.ts` (320×240) are NOT
  world-sized and were left alone.
- Known pre-existing tightness, not introduced by this resize: the camp strip's climber sprite
  (~42px tall) now has *negative* headroom against the new 48-tall strip / ground-40 (old strip had
  only ~4px margin at ground-46). `CampStripScene.ts` already comments the strip is "too low for a
  name tag above the head" — worth an engine/qa look if the player's head reads as clipped in-game.
- Mac palette only; avoid cycle colours (water/stars/glow) and #000011 in normal art.
- In-game checks: vite on port 5191, scratch Playwright + `__dv.goto(loc)`, dismiss intro with E.

**Open**
- contracts.md's audio section needs the exact manifest/tune JSON shapes added (still just says
  "manifest.json" / "note sequences").
