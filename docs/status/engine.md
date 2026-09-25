# Engine status (src/main.ts, src/engine, src/scenes, src/ui)

## State
- M0, M1, M2 wave 1 and wave 2 engine work are in. tsc, build, npm test and e2e (18/18) are green.
- Phaser 3.90, Canvas renderer, 320x240 scaled by whole numbers. Scenes are listed in draw order in
  `src/main.ts`. Overlays open only through `present()` (`engine/presentQueue.ts`) and close with
  `closeModal()`. `engine/eventRouter.ts` is the one place that turns SimEvents into pop-ups and scenes.
- World view: `scenes/LocationScene.ts` plus `engine/worldWalking.ts` (edges, ▲/▼ paths via
  `engine/pathExits.ts`), `ui/peopleView.ts` (NPCs, barks, `engine/exchanges.ts`), and
  `ui/propsView.ts`.
- Camp strip: `scenes/CampStripScene.ts`. Its layers and their show rules (per camp, bedding, torn tent,
  opened pack, gear stages) are in `ui/campStripLayout.ts`, live raids in `ui/stripRaids.ts`, and the
  partner on the bench in `ui/partnerView.ts`.
- The chase uses Threat.sprite, Threat.background (`<bg>_far/_near`) and Threat.obstacles. Climb, benighted,
  sleep, end, map, store, pack, menu and dialogue are one scene each.
- Palette: night remap, colour cycling and weather remaps (`storm`, `coldSnap` in palette.json) run per
  screen area in `engine/screenPalette.ts`. Rain is drawn by `scenes/RainScene.ts` (fx_rain tiles).
- `window.__dv` (`engine/debugHook.ts`): the contract fields, plus view(){list, endStep, hint, focus,
  focusId, flash, climbAnim, bubbles, conversation}, playConversation(id) and previewWeather(kind).

## Open items
- Content: set Threat.background/obstacles for ranger ('chase_camp4') and coyote ('chase_meadow').
  Until then they use the forest look.
- Not built yet: audio (M4), the raven fly-off in the intro, the coyote chase screenshot, and a cold-snap
  screenshot (the remap exists now).
- M3: wall topo and crux mini-game scenes.

## Gotchas
- Never `pkill -f "vite --port N"` in the same shell line that starts vite: it kills itself.
  Use `pkill -f "[v]ite --port N"` in a separate command.
- Run e2e on your own port (DV_PORT=5195) with HMR off; 5191 is shared by qa and the artist.
- Phaser updates the top scene first: closing an overlay swallows that frame's keys (`modal.ts`).
- `window.__dv` appears only after boot; seeding earlier used to break the black font.
- Keep files under ~200 lines (the owner learns from the code); update docs/learn for new patterns.
