// The game's entry point: creates the 320x240 Phaser canvas, scales it up by a whole number,
// hooks up the keyboard (and the touch controls on phones), the palette effects, and starts the Boot scene.

import Phaser from 'phaser';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from './engine/layout';
import { fitCanvasToWindow } from './engine/pixelScale';
import { installKeyboard, startInputFrame } from './engine/input';
import { isTouchMode } from './engine/touchMode';
import { unlockAudio } from './engine/audio/audioCore';
import { installTouchControls } from './ui/touchControls';
import { applyScreenPalette } from './engine/screenPalette';
import { installDebugHook } from './engine/debugHook';
import { whenBooted } from './engine/ready';
import { BootScene } from './scenes/BootScene';
import { LocationScene } from './scenes/LocationScene';
import { StatusBarScene } from './scenes/StatusBarScene';
import { CampStripScene } from './scenes/CampStripScene';
import { HelpScene } from './scenes/HelpScene';
import { FlashScene } from './scenes/FlashScene';
import { MenuScene } from './scenes/MenuScene';
import { DialogueScene } from './scenes/DialogueScene';
import { StoreScene } from './scenes/StoreScene';
import { PackScene } from './scenes/PackScene';
import { MapScene } from './scenes/MapScene';
import { ChaseScene } from './scenes/ChaseScene';
import { SleepScene } from './scenes/SleepScene';
import { EndScene } from './scenes/EndScene';
import { BenightedScene } from './scenes/BenightedScene';
import { ClimbScene } from './scenes/ClimbScene';
import { RainScene } from './scenes/RainScene';
import { GoalsScene } from './scenes/GoalsScene';
import { WallScene } from './scenes/WallScene';
import { CruxScene } from './scenes/CruxScene';
import { setSceneStarter, startNextPresentation } from './engine/presentQueue';
import { installEventRouter } from './engine/eventRouter';
import { onNewRun } from './engine/newRun';
import { installAudio, handleMuteKey } from './engine/audio';

// We make the canvas ourselves so its 2D context allows fast pixel reads (for the palette pass).
const canvas = document.createElement('canvas');
canvas.width = SCREEN_WIDTH;
canvas.height = SCREEN_HEIGHT;
const context = canvas.getContext('2d', { willReadFrequently: true })!;
document.getElementById('game')!.appendChild(canvas);

const game = new Phaser.Game({
  // The Canvas renderer draws exact colours with no filtering, which the palette rules need.
  type: Phaser.CANVAS,
  canvas,
  context,
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
  backgroundColor: '#000000',
  pixelArt: true,
  roundPixels: true,
  scale: { mode: Phaser.Scale.NONE },
  // Drawn in this order, so later ones are on top: the chase covers the world, messages
  // float over the chase, and the end screen covers everything.
  scene: [
    BootScene, LocationScene, RainScene, StatusBarScene, CampStripScene, ClimbScene, WallScene, CruxScene, ChaseScene, BenightedScene, MapScene,
    MenuScene, DialogueScene, StoreScene, PackScene, GoalsScene, FlashScene, SleepScene, HelpScene, EndScene,
  ],
});

// On phones the touch controls place and scale the canvas themselves, to leave room for the buttons.
const touchControls = isTouchMode()
  ? installTouchControls(canvas, { cruxOpen: () => game.scene.isActive('Crux'), onTouchEnd: unlockAudio })
  : null;
if (!touchControls) fitCanvasToWindow(canvas);
installKeyboard(window);
game.events.on(Phaser.Core.Events.PRE_STEP, () => {
  startInputFrame();
  if (touchControls) touchControls.update();
  handleMuteKey();
  startNextPresentation();
});
setSceneStarter((key, data) => game.scene.run(key, data));
installEventRouter();
installAudio();
// The camp strip draws the climber too, so it rebuilds for a new run's climber.
const OVERLAY_SCENES = ['Menu', 'Dialogue', 'Store', 'Pack', 'Goals', 'Wall', 'Crux', 'Map', 'Climb', 'Chase', 'Benighted', 'Sleep', 'End'];
onNewRun(() => {
  // Close any overlay left from the old run, and rebuild the strip for the new climber.
  for (const key of OVERLAY_SCENES) {
    if (game.scene.isActive(key)) game.scene.stop(key);
  }
  const strip = game.scene.getScene('CampStrip');
  if (strip && strip.sys.isActive()) strip.scene.restart();
});
game.events.on(Phaser.Core.Events.POST_RENDER, () => applyScreenPalette(context, game.loop.time));

// The hook appears only once everything has loaded, so a test that waits for window.__dv
// can't start a run before the font and art exist.
if (import.meta.env.DEV || import.meta.env.VITE_DEBUG_HOOK === '1') whenBooted().then(() => installDebugHook(context));
