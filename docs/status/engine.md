# Engine status (src/main.ts, src/engine, src/scenes, src/ui)

## State
- M0-M3 engine work and M4 audio are in. npm test (254) and e2e (34, m1-slice flaky once) are green.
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
- Camp strip: `scenes/CampStripScene.ts`, layers in `ui/campStripLayout.ts`, raids `ui/stripRaids.ts`. Gear pile
  stage = how many gear kinds you own (rope, rack, haul, portaledge), any order.
- Palette: night remap, colour cycling and weather remaps (`storm`, `coldSnap` in palette.json) run per
  screen area in `engine/screenPalette.ts`. Rain is drawn by `scenes/RainScene.ts` (fx_rain tiles).
- `window.__dv` (`engine/debugHook.ts`): the contract fields, plus view(){list, endStep, hint, focus,
  focusId, flash, climbAnim, bubbles, conversation, wall, audio}, skipCrux, clearFlash,
  playConversation, previewWeather, showEvents.

## Open items
- Content asked (via lead): gear pile gets `opens: 'pack'` and look_strip_gear loses its fixed "shoes and a
  beanie" line (that static text was the "camp list only shows start items" bug).
- Content: Threat.background/obstacles for ranger and coyote (they use the forest look until then).
- Audio: footstep/rain/land were already wired code-side (climber.ts's `playFootstep()` on the walk
  cycle, RainScene's `setSampleLoop` for rain, `playSfx('land')` on landing) — they just had no WAV.
  Now that the artist added footstep.wav/rain.wav/land.wav to the sfx manifest, all three play for
  real with no code change needed (`playSample` succeeds, so the stand-in beep for `land` is skipped).

## Gotchas
- Use `pkill -f "[v]ite --port N"` in its own command, never on the line that starts vite.
- Run e2e on your own port (DV_PORT=5195) with HMR off; 5191 is shared by qa and the artist.
- Phaser updates the top scene first: closing an overlay swallows that frame's keys (`modal.ts`).
