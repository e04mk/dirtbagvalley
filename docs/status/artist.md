# Artist status

**State:** `npm run art` builds all graphics (`public/assets/gfx/`), SFX (`public/assets/sfx/`) and
voice lines (`public/assets/voice/`) from `art/` and `tools/art/`+`tools/audio/`. tsc/`npm test`
clean.

**Graphics pipeline** (`tools/art/build.ts`): palette → backgrounds (`art/bg/*.ts`, day+night) →
signs → font → sprites (`art/sprites/*.px`) → strip → chase → map → end screens → fx → wall topos
→ **sfx** → **voices** (last two added M4). `-- --sheet` writes contact sheets/mockups to `art/`
(gitignored); `-- --compare` writes `docs/qa/screens/m0-art-vs-reference.png`.

**Audio pipeline** (`tools/audio/`, M4):
- **Voices**: `lines.ts` walks `npcs` (barks) + `dialogues` (`DialogueNode.say`) from `src/data`;
  `build-voices.ts` runs Piper (`.venv`, gitignored — `python3 -m venv .venv && pip install
  piper-tts`) + ffmpeg (pitch/tempo + loudnorm, per `style-demo-voices.py`) → `public/assets/voice/
  *.wav` + `manifest.json`: `{id, file, hash, durationMs, kind, say, npc?, dialogue?, node?,
  gender?}`. `id` = `'<npc>:<bark>'` or `'<dialogue>:<node>'` (`:m`/`:f` for player lines) — matches
  engine's `voiceLines.ts` exactly. Reruns hash voice+text and skip unchanged (~1s no-op, ~2min
  clean). Models (~725MB) in `art/voices/` (gitignored): `python -m piper.download_voices
  --download-dir art/voices <model>...`. Missing `.venv`/model → build logs a skip, doesn't fail.
  Conversation openers (TASK 3.13: only the first line of each `Conversation` is voiced) are also
  built, id `'<conversation>:0'`, `kind: 'conversation'` — 11 lines, one per `conversations.ts` entry.
- **SFX**: `sfx.ts`+`synth.ts`+`wav.ts`, an offline oscillator/noise/envelope synth (ported from
  style-demo.html's WebAudio recipes) → `public/assets/sfx/*.wav` + `manifest.json`:
  `{id, file, durationMs, loop?}`. 20 ids, all match actual `playSfx()` call sites in
  `src/engine/audio/`: footstep, jump, land, menu_move, menu_select, menu_back, buy, eat, can_clink,
  chalk, fall, bivy, chase_start, caught, escape, summit, bail, rain (loop), pack_open, error.
- **Tunes**: `art/music/{title,summit,end,chase}.json`, hand-written source (not generated).
  Schema: `{id, bpm, voices: [{wave: 'square'|'fm', gain, notes: [{note: string|null, beats}]}]}`.

**Gotchas**
- Mac palette only; avoid cycle colours (water/stars/glow) and #000011 in normal art.
- Ground line y 150 (world) / 46 (strip); strip pieces are full 320×56 layers (order in
  `src/ui/campStripLayout.ts`).
- In-game checks: vite on port 5191, scratch Playwright + `__dv.goto(loc)`, dismiss intro with E.
- Audio: espeak-ng (`espeak-ng -q -x -v <lang>`) confirms no `(en)` fallback on any accented line,
  so Piper's accent should hold; can't listen, so durations/levels (ffmpeg volumedetect) are the
  only checks available.

**Open**
- contracts.md's audio section needs the exact manifest/tune JSON shapes above added — it currently
  just says "manifest.json" / "note sequences".
- contracts.md says `topo_<wallId>` is 320×168 day+night; code actually draws it 120×156, day only.

**Gear overlays, raven flight, loot icons (latest task)**
- `climber_<g>_backpack` / `climber_<g>_rope` (g = m/f): 22-frame overlays, same size/frame numbers
  as `climber_m`/`climber_f` (24×42), draw over the plain body sprite. Built in `gen-people.ts` by
  `diffOverlay()`: render the look with and without the gear and keep only differing pixels, so
  anything that already covers the gear (an arm swinging back, etc.) is cut out automatically —
  no draw-order coordination needed on the engine side, just draw the overlay on top whenever the
  player owns `backpack` / a rope item. Removed `rope: true` from the base `CLIMBER_CLOTHES` (was
  baked into every climber frame); chalk bag stays baked in (start-kit item).
- `animal_raven`'s `fly` anim is now 4 frames (up, tucked, down, tucked) instead of 2, for a real
  wingbeat on the fly-off; same id/anim name, existing intro/chase code needs no changes. Frame
  indices after peck/unzip shifted accordingly (see `gen-animals.ts` comment).
- New loot-drop icons in `gen-icons.ts`: `icon_stuck_nut`, `icon_lost_cam`, `icon_energy_bar`,
  `icon_coins`. Reuse `icon_carabiner` (already existed) for "lost carabiner" — no new art needed
  there. Content should use these exact ids for the matching item ids.
- Follow-up: engine found the backpack/rope unreadable in game at 1x (same red as the shirt, a
  couple of cyan pixels). Fixed in `tools/art/people/extras.ts` (`drawBackpack`, shared with the
  tourist NPC's pack too: now 4 px deep, taller, with a flap and a pocket seam) and `person.ts`
  (the rope: a 3 px gold `#FFCC00`/`#CC9900` band with wrap ticks and a coil hank at the hip,
  instead of two 1 px cyan lines). Climber's pack colour is now olive (`#666633`/`#333300`),
  distinct from the red shirt and blue jeans. Reran `npm run art` (also picked up content's 6 new
  Conversations' voiced line 0: 144 voice lines built) and the `m4-climber-gear` e2e spec —
  confirmed readable in `docs/qa/screens/m4-gear-pack-rope.png` and `m4-raven-fly.png`.
- The `strings-used.test.ts` failure above is gone now (fixed elsewhere); `npm test` is clean again.
- `camp4_slackline` hotspot (content, x 120-170 on Camp 4 screen 0) now has art: a new
  `slackline()` helper in `tools/art/scenery/props.ts` (sagging 1-inch webbing between two trunks,
  bright tree-protection pads at the ties). Added a second pine at x172 in `art/bg/camp4.ts` as the
  east anchor (west anchor is the existing x118 pine); line tied hip-height (y130, sag 6) to clear
  the picnic table's top. Blue `#3366CC` webbing, red `#CC0000` pads — both have a night remap in
  `art/palette.json`, unlike the fire's oranges, so pick from already-mapped colours for any new
  prop rather than introducing a fresh hex (checked with a python md5/pixel probe, not by eye alone
  — an unmapped colour stayed full-bright at night and looked like a glow). Only `bg_camp4_0`
  (day+night) changed (md5-checked). Checked day+night crops directly; not wired to a dedicated e2e
  screenshot spec.

**`icon_old_cup` (latest task)**
- Added `art/sprites/icon_old_cup.px` (16×16 grey tin mug with a handle, a dent and a base scuff)
  and an `old_cup` entry in `tools/art/gen-icons.ts`'s `ICONS` table. Since rerunning
  `gen-icons.ts` overwrites every hand-edited `.px` file, I generated only this one icon with a
  throwaway script (same `Layer`/`formatPx`/`palette` calls as the helper, deleted after use)
  instead of running the whole helper.
- The handle is hand-drawn pixel-by-pixel in a `details`-style pass (own fill + own black
  outline) rather than run through the auto-outliner with the body: overlapping the ring's
  auto-punched hole with the body's outline produced broken, illegible edges. Hand-drawing it
  keeps a clean open hole and reads clearly next to `icon_coffee` (white cup, no handle) and
  `icon_empty_can` (grey can, red label, no handle) — checked by cropping and zooming a pack
  screenshot with the item in slot, then deleted the screenshot (one-off check, not a committed
  e2e spec).
- `npm run art` regenerated `public/assets/gfx/icon_old_cup.png` + `manifest.json`; `npm test` and
  `tsc --noEmit` clean.
