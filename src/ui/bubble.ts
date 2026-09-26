// A small speech bubble or name tag: text in a white box with a little tail pointing down at
// whoever speaks. Used for hotspot names, barks and the player's own remarks.

import Phaser from 'phaser';
import { COLORS } from '../engine/colors';
import { addText, textWidth, setTextColor } from '../engine/font';
import { SCREEN_WIDTH } from '../engine/layout';
import { drawBox } from './box';

export type Bubble = {
  show(text: string, centerX: number, bottomY: number, color?: number): void;
  hide(): void;
  destroy(): void;
};

const PADDING = 3;
const HEIGHT = 8 + PADDING * 2 - 1;
export const BUBBLE_DEPTH = 20;
export const BUBBLE_FULL_HEIGHT = HEIGHT + 3;   // the box and its tail

export function createBubble(scene: Phaser.Scene): Bubble {
  // Bubbles float above everything else in their scene.
  const shapes = scene.add.graphics().setDepth(BUBBLE_DEPTH);
  const label = addText(scene, 0, 0, '', COLORS.black).setDepth(BUBBLE_DEPTH);
  let labelColor: number = COLORS.black;

  return {
    show(text, centerX, bottomY, color = COLORS.black) {
      const width = textWidth(text) + PADDING * 2;
      // Keep the whole bubble on screen, but let the tail follow the speaker.
      const left = Math.round(Math.max(1, Math.min(SCREEN_WIDTH - width - 1, centerX - width / 2)));
      const top = Math.round(Math.max(1, bottomY - HEIGHT - 3));
      shapes.clear();
      drawBox(shapes, left, top, width, HEIGHT);
      const tailX = Math.round(Math.max(left + 2, Math.min(left + width - 4, centerX - 1)));
      shapes.fillStyle(COLORS.white).fillRect(tailX, top + HEIGHT - 1, 2, 1);
      shapes.fillStyle(COLORS.black).fillRect(tailX, top + HEIGHT, 2, 1);
      shapes.fillStyle(COLORS.black).fillRect(tailX + 1, top + HEIGHT + 1, 1, 1);
      if (color !== labelColor) {
        setTextColor(scene, label, color);
        labelColor = color;
      }
      label.setText(text).setPosition(left + PADDING, top + PADDING - 1);
      shapes.setVisible(true);
      label.setVisible(true);
    },
    hide() {
      shapes.setVisible(false);
      label.setVisible(false);
    },
    destroy() {
      shapes.destroy();
      label.destroy();
    },
  };
}
