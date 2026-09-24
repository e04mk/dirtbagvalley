// Arcade-style initials: three letters, up/down changes the letter, left/right moves between
// them, E confirms. Starts at "AAA" like every arcade cabinet ever.

import Phaser from 'phaser';
import { wasPressed } from '../engine/input';
import { COLORS } from '../engine/colors';
import { addText, textWidth } from '../engine/font';
import { SCREEN_WIDTH } from '../engine/layout';
import { t } from './strings';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ';
const SLOTS = 3;
const SLOT_SPACING = 16;

export type InitialsEntry = {
  update(): boolean;        // true once the player confirms
  value(): string;
  destroy(): void;
};

export function createInitialsEntry(scene: Phaser.Scene, top: number): InitialsEntry {
  const picks = [0, 0, 0];
  let slot = 0;
  const prompt = t('initials_prompt');
  const objects: Phaser.GameObjects.GameObject[] = [addText(scene, SCREEN_WIDTH / 2 - textWidth(prompt) / 2, top, prompt, COLORS.white)];
  const cursor = scene.add.graphics();
  objects.push(cursor);
  const left = SCREEN_WIDTH / 2 - SLOT_SPACING;
  const letters = picks.map((_, i) => addText(scene, left + i * SLOT_SPACING - 3, top + 20, 'A', COLORS.gold));
  objects.push(...letters);

  function redraw(): void {
    picks.forEach((pick, i) => letters[i].setText(LETTERS[pick]));
    cursor.clear();
    cursor.fillStyle(COLORS.white).fillRect(left + slot * SLOT_SPACING - 4, top + 30, 8, 1);
  }
  redraw();

  return {
    update() {
      if (wasPressed('act')) return true;
      if (wasPressed('up')) picks[slot] = (picks[slot] + 1) % LETTERS.length;
      if (wasPressed('down')) picks[slot] = (picks[slot] - 1 + LETTERS.length) % LETTERS.length;
      if (wasPressed('left')) slot = Math.max(0, slot - 1);
      if (wasPressed('right')) slot = Math.min(SLOTS - 1, slot + 1);
      redraw();
      return false;
    },
    value() {
      return picks.map(pick => LETTERS[pick]).join('');
    },
    destroy() {
      for (const object of objects) object.destroy();
    },
  };
}
