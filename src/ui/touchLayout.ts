// Where the game picture and the touch controls go on a phone. Upright: the picture on top, a row
// of keys under it and the pad and buttons below. Sideways: the picture in the middle, the pad on
// the left, the keys and buttons on the right. Pure numbers, so it can be unit tested.

import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../engine/layout';

export type Box = { left: number; top: number; width: number; height: number };

export type TouchLayout = {
  canvasScale: number;   // CSS pixels per art pixel
  game: Box;             // the canvas is centred in this box
  keys: Box;             // the row of small keys (I, M, L ...)
  pad: Box;              // the slide pad's touch area
  buttons: Box;          // E, SPACE and (in the crux) SHIFT
};

const CONTROLS_MIN_HEIGHT = 240;   // upright: room kept under the picture for the controls
const SIDE_MIN_WIDTH = 150;        // sideways: room kept on each side of the picture
const KEY_ROW_HEIGHT = 44;
const GAP = 8;

// The biggest scale that is a whole number of *device* pixels per art pixel. Phones have 2-3
// device pixels per CSS pixel, so this is often bigger than a whole CSS scale and still sharp.
export function deviceIntegerScale(areaWidth: number, areaHeight: number, devicePixelRatio: number): number {
  const fitWidth = (areaWidth * devicePixelRatio) / SCREEN_WIDTH;
  const fitHeight = (areaHeight * devicePixelRatio) / SCREEN_HEIGHT;
  const devicePixels = Math.max(1, Math.floor(Math.min(fitWidth, fitHeight)));
  return devicePixels / devicePixelRatio;
}

export function touchLayout(width: number, height: number, devicePixelRatio: number): TouchLayout {
  if (height >= width) return uprightLayout(width, height, devicePixelRatio);
  return sidewaysLayout(width, height, devicePixelRatio);
}

function uprightLayout(width: number, height: number, devicePixelRatio: number): TouchLayout {
  const scale = deviceIntegerScale(width, height - CONTROLS_MIN_HEIGHT, devicePixelRatio);
  const canvasHeight = SCREEN_HEIGHT * scale;
  const keysTop = canvasHeight + GAP;
  const controlsTop = keysTop + KEY_ROW_HEIGHT + GAP;
  const controlsHeight = height - controlsTop;
  return {
    canvasScale: scale,
    game: { left: 0, top: 0, width, height: canvasHeight },
    keys: { left: GAP, top: keysTop, width: width - 2 * GAP, height: KEY_ROW_HEIGHT },
    pad: { left: 0, top: controlsTop, width: width / 2, height: controlsHeight },
    buttons: { left: width / 2, top: controlsTop, width: width / 2, height: controlsHeight },
  };
}

function sidewaysLayout(width: number, height: number, devicePixelRatio: number): TouchLayout {
  const scale = deviceIntegerScale(width - 2 * SIDE_MIN_WIDTH, height, devicePixelRatio);
  const canvasWidth = SCREEN_WIDTH * scale;
  const side = (width - canvasWidth) / 2;
  // Two rows of small keys at the top right, the big buttons under them.
  const keysHeight = 2 * KEY_ROW_HEIGHT;
  const buttonsTop = GAP + keysHeight + GAP;
  return {
    canvasScale: scale,
    game: { left: side, top: 0, width: canvasWidth, height },
    keys: { left: width - side + GAP, top: GAP, width: side - 2 * GAP, height: keysHeight },
    pad: { left: 0, top: 0, width: side, height },
    buttons: { left: width - side, top: buttonsTop, width: side, height: height - buttonsTop },
  };
}
