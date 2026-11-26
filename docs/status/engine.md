# Engine status (src/main.ts, src/engine, src/scenes, src/ui)

## State
- M0-M3 engine work and M4 audio are in. npm test (260) and e2e (35) are green.
- 5 Oct layout: world 320x176, status bar at y 176, strip 320x48 at y 192, strip ground 40, default ground
  158 — all in `engine/layout.ts` (use its constants, no literals). Partner bench feet = STRIP_GROUND_Y - 1.
- Phaser 3.90, Canvas renderer, 320x240 scaled by whole numbers. Scenes are listed in draw order in
  `src/main.ts`. Overlays open only through `present()` (`engine/presentQueue.ts`) and close with
  `closeModal()`. `engine/eventRouter.ts` is the one place that turns SimEvents into pop-ups and scenes.
- World: `scenes/LocationScene.ts`, `engine/worldWalking.ts`, `ui/peopleView.ts`, `ui/propsView.ts`. People who
  leave at a phase change walk off the nearest edge (`engine/peopleComings.ts`), newcomers walk in; leavers
  are not targets or in `__dv.people()`. A bark bubble lifts above the name tag of the focused person.
- Climber gear layers (`ui/climberGear.ts`): `climber_<g>_backpack`/`_rope` when owned, headlamp when worn;
  used by Location, CampStrip, Chase, Climb (Climb: pack + headlamp only, it draws its own rope). Birds with
  a `fly` anim fly off (`ui/flyOffs.ts`) when a prop's condition drops on screen or after a strip raid.
- Pack: owned row + packed-snacks row; E runs the one choice or opens a small list (`engine/packOptions.ts`,
  choices from sim availableActions). End score page shows cause + one tip (`engine/endTip.ts`). `found`
  events flash with an icon (`flash(text, icon)`); `__dv.showEvents(events)` previews events without state.
- Camp strip: `scenes/CampStripScene.ts`, layers in `ui/campStripLayout.ts`, raids `ui/stripRaids.ts`. DOWN/UP
  climb a 1 px fixed rope (`ui/stripRope.ts`, places `rope_down`/`rope_up`, ROPE_SECONDS 0.7, E/Space finish it;
  rope colours from fx_rope via `ui/ropeColors.ts`, shared with ClimbScene). Gear pile
  stage = how many gear kinds you own (rope, rack, haul, portaledge), any order.
- Palette: night remap, colour cycling and weather remaps (`storm`, `coldSnap` in palette.json) run per
  screen area in `engine/screenPalette.ts`. Rain is drawn by `scenes/RainScene.ts` (fx_rain tiles).
- Phone touch controls (26 Nov): `ui/touchControls.ts` (buttons, layout), `ui/touchPad.ts` (slide pad),
  `ui/touchLayout.ts` (pure layout, scale in whole *device* pixels), `engine/touchPadKeys.ts` (slide -> keys),
  `engine/touchMode.ts` (coarse pointer, or `?touch=1`/`?touch=0`). They only call pressKey/releaseKey;
  CSS is in index.html. SHIFT shows only in the crux; the pad never holds Run there. e2e: m5-touch.spec.ts.
- `window.__dv` (`engine/debugHook.ts`): the contract fields, plus view(){list, endStep, hint, focus,
  focusId, flash, climbAnim, bubbles, conversation, wall, audio}, skipCrux, clearFlash,
  playConversation, previewWeather, showEvents.

## Open items
- Old 168/56-tall art still shows a black band under the world and a cropped strip until the artist's
  176/48 redraw lands; no code change needed then.

## Gotchas
- Use `pkill -f "[v]ite --port N"` in its own command, never on the line that starts vite.
- Run e2e on your own port (DV_PORT=5195) with HMR off; 5191 is shared by qa and the artist.
- Phaser updates the top scene first: closing an overlay swallows that frame's keys (`modal.ts`).
