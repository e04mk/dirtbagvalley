// The on-screen controls for phones: the slide pad, the big E and SPACE buttons, and a row of the
// other keys, labelled like the status bar hints. They press the same game keys as the keyboard
// (engine/input.ts), so no scene knows the difference.

import { pressKey, releaseKey, type GameKey } from '../engine/input';
import { setCanvasScale } from '../engine/pixelScale';
import { createTouchPad } from './touchPad';
import { touchLayout, type Box } from './touchLayout';
import { t } from './strings';

export type TouchControlsOptions = {
  cruxOpen: () => boolean;   // the crux uses Shift alone for "rest", so SHIFT shows only there
  onTouchEnd: () => void;    // phones allow sound only from a finished tap, so audio unlocks here
};

export type TouchControls = { update(): void };

export function installTouchControls(canvas: HTMLCanvasElement, options: TouchControlsOptions): TouchControls {
  document.body.classList.add('dv-touch');
  const gameBox = document.getElementById('game');
  const root = addDiv(document.body, 'dv-touch-controls');
  const pad = addDiv(root, 'dv-touch-pad');
  const keys = addDiv(root, 'dv-touch-keys');
  const buttons = addDiv(root, 'dv-touch-buttons');

  createTouchPad(pad, () => !options.cruxOpen());
  addKeyButton(keys, t('touch_pack'), 'pack');
  addKeyButton(keys, t('touch_map'), 'map');
  addKeyButton(keys, t('touch_look'), 'look');
  addKeyButton(keys, t('touch_drop'), 'drop');
  addKeyButton(keys, t('touch_bivy'), 'bivy');
  addKeyButton(keys, t('touch_help'), 'help');
  addKeyButton(keys, t('touch_mute'), 'mute');
  addKeyButton(keys, t('touch_pause'), 'pause');
  const restButton = addKeyButton(buttons, t('touch_rest'), 'run', 'dv-big');
  addKeyButton(buttons, t('touch_jump'), 'jump', 'dv-big');
  addKeyButton(buttons, t('touch_act'), 'act', 'dv-big');

  const applyLayout = () => {
    const layout = touchLayout(window.innerWidth, window.innerHeight, window.devicePixelRatio || 1);
    setCanvasScale(canvas, layout.canvasScale);
    if (gameBox) placeBox(gameBox, layout.game);
    placeBox(pad, layout.pad);
    placeBox(keys, layout.keys);
    placeBox(buttons, layout.buttons);
  };
  applyLayout();
  window.addEventListener('resize', applyLayout);
  window.addEventListener('pointerup', options.onTouchEnd);
  // A long press would otherwise open the phone's copy menu or magnifier.
  root.addEventListener('contextmenu', (event) => event.preventDefault());

  let restShown = true;
  return {
    update() {
      const showRest = options.cruxOpen();
      if (showRest === restShown) return;
      restShown = showRest;
      restButton.style.display = showRest ? '' : 'none';
    },
  };
}

function addDiv(parent: HTMLElement, className: string): HTMLElement {
  const div = document.createElement('div');
  div.className = className;
  parent.appendChild(div);
  return div;
}

// A button that holds its game key down for as long as the finger stays on it.
function addKeyButton(parent: HTMLElement, label: string, key: GameKey, extraClass = ''): HTMLElement {
  const button = addDiv(parent, `dv-touch-button ${extraClass}`.trim());
  button.textContent = label;
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    button.classList.add('dv-down');
    pressKey(key);
  });
  const lift = () => {
    button.classList.remove('dv-down');
    releaseKey(key);
  };
  button.addEventListener('pointerup', lift);
  button.addEventListener('pointercancel', lift);
  return button;
}

function placeBox(element: HTMLElement, box: Box): void {
  element.style.left = `${box.left}px`;
  element.style.top = `${box.top}px`;
  element.style.width = `${box.width}px`;
  element.style.height = `${box.height}px`;
}
