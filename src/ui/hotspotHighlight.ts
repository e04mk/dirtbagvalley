// The highlighted hotspot: a blinking 1 px outline around it and its name in a tag above
// (art bible: "The highlighted hotspot in the world blinks its 1 px outline").

import Phaser from 'phaser';
import type { Target } from '../engine/hotspots';
import { COLORS } from '../engine/colors';
import { createBubble, BUBBLE_DEPTH, BUBBLE_FULL_HEIGHT } from './bubble';

const BLINKS_PER_SECOND = 2;
// Big things (a whole boulder) get corner brackets instead of a box, so the art stays visible.
const BIG_SIZE = 60;
const BRACKET_LENGTH = 6;
const NAME_TAG_HEIGHT = BUBBLE_FULL_HEIGHT;

export type Highlight = {
  show(target: Target, screenLeft: number, seconds: number, labelX: number, withName?: boolean): void;
  hide(): void;
};

// Each edge is a 1 px rectangle, so the outline sits exactly on whole pixels.
function drawOutline(shapes: Phaser.GameObjects.Graphics, left: number, top: number, width: number, height: number): void {
  shapes.fillRect(left, top, width, 1);
  shapes.fillRect(left, top + height - 1, width, 1);
  shapes.fillRect(left, top, 1, height);
  shapes.fillRect(left + width - 1, top, 1, height);
}

function drawBrackets(shapes: Phaser.GameObjects.Graphics, left: number, top: number, width: number, height: number): void {
  const right = left + width - 1;
  const bottom = top + height - 1;
  for (const x of [left, right - BRACKET_LENGTH + 1]) {
    shapes.fillRect(x, top, BRACKET_LENGTH, 1);
    shapes.fillRect(x, bottom, BRACKET_LENGTH, 1);
  }
  for (const y of [top, bottom - BRACKET_LENGTH + 1]) {
    shapes.fillRect(left, y, 1, BRACKET_LENGTH);
    shapes.fillRect(right, y, 1, BRACKET_LENGTH);
  }
}

// topClear: name tags stay below this y (the location sign lives above it).
export function createHighlight(scene: Phaser.Scene, topClear = 0): Highlight {
  const outline = scene.add.graphics().setDepth(BUBBLE_DEPTH);
  const nameTag = createBubble(scene);
  return {
    show(target, screenLeft, seconds, labelX, withName = true) {
      outline.clear();
      const on = Math.floor(seconds * BLINKS_PER_SECOND) % 2 === 0;
      if (on) {
        const left = Math.round(target.left - screenLeft);
        const width = Math.round(target.right - target.left);
        const height = Math.round(target.bottom - target.top);
        const top = Math.round(target.top);
        outline.fillStyle(COLORS.brightRed);
        if (width >= BIG_SIZE || height >= BIG_SIZE) drawBrackets(outline, left, top, width, height);
        else drawOutline(outline, left, top, width, height);
      }
      // The name follows the climber along wide things, like the demo, but stays over the thing.
      const tagX = Math.max(target.left, Math.min(target.right, labelX)) - screenLeft;
      // A tall thing's tag would sit at the very top, over the sign; then it goes lower.
      if (withName) nameTag.show(target.name, tagX, Math.max(target.top, topClear + NAME_TAG_HEIGHT));
      else nameTag.hide();
      outline.setVisible(true);
    },
    hide() {
      outline.clear();
      nameTag.hide();
    },
  };
}
