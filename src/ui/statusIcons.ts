// Small drawings for the status bar: stat bars and the two score icons, drawn with rectangles
// (as in the style demo) until the artist's icon sprites exist.

import Phaser from 'phaser';
import { COLORS } from '../engine/colors';

export const STAT_BAR_WIDTH = 22;
export const SCORE_ICON_WIDTH = 8;

// A 22x5 bar with a black frame; value is 0-100.
export function drawStatBar(shapes: Phaser.GameObjects.Graphics, x: number, y: number, value: number, color: number): void {
  const clamped = Math.max(0, Math.min(100, value));
  shapes.fillStyle(COLORS.black).fillRect(x, y, STAT_BAR_WIDTH, 5);
  shapes.fillStyle(COLORS.white).fillRect(x + 1, y + 1, STAT_BAR_WIDTH - 2, 3);
  shapes.fillStyle(color).fillRect(x + 1, y + 1, Math.round((STAT_BAR_WIDTH - 2) * clamped / 100), 3);
}

// The dirtbag side of the score: a red grinning devil face with horns.
export function drawDirtbagIcon(shapes: Phaser.GameObjects.Graphics, x: number, y: number): void {
  shapes.fillStyle(COLORS.red);
  shapes.fillRect(x + 1, y + 1, 6, 5);
  shapes.fillRect(x, y, 1, 1);
  shapes.fillRect(x + 7, y, 1, 1);
  shapes.fillStyle(COLORS.white);
  shapes.fillRect(x + 2, y + 2, 1, 1);
  shapes.fillRect(x + 5, y + 2, 1, 1);
  shapes.fillRect(x + 2, y + 4, 4, 1);
}

// The karma side: a gold halo over a small blue angel.
export function drawKarmaIcon(shapes: Phaser.GameObjects.Graphics, x: number, y: number): void {
  shapes.fillStyle(COLORS.gold);
  shapes.fillRect(x + 1, y, 5, 1);
  shapes.fillRect(x, y + 1, 1, 1);
  shapes.fillRect(x + 6, y + 1, 1, 1);
  shapes.fillRect(x + 1, y + 2, 5, 1);
  shapes.fillStyle(COLORS.blue);
  shapes.fillRect(x + 2, y + 3, 3, 3);
}
