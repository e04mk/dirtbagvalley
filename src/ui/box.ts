// The old-Mac box: a 1 px black border around a flat fill. Every panel, menu and bubble uses it.

import Phaser from 'phaser';
import { COLORS } from '../engine/colors';

export function drawBox(shapes: Phaser.GameObjects.Graphics, x: number, y: number, width: number, height: number, fill: number = COLORS.white): void {
  shapes.fillStyle(COLORS.black).fillRect(x, y, width, height);
  shapes.fillStyle(fill).fillRect(x + 1, y + 1, width - 2, height - 2);
}

// A box with a drop shadow one pixel down and right, for things that float over the world.
export function drawRaisedBox(shapes: Phaser.GameObjects.Graphics, x: number, y: number, width: number, height: number, fill: number = COLORS.white): void {
  shapes.fillStyle(COLORS.black).fillRect(x + 1, y + 1, width, height);
  drawBox(shapes, x, y, width, height, fill);
}
