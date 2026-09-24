// The help screen: H opens it over the world, H or Esc closes it.
// It stays asleep in the background and only draws while open.

import Phaser from 'phaser';
import { wasPressed } from '../engine/input';
import { currentModal, openModal, closeModal } from '../engine/modal';
import { addText, textWidth } from '../engine/font';
import { COLORS } from '../engine/colors';
import { SCREEN_WIDTH } from '../engine/layout';
import { t } from '../ui/strings';

// Nearly full width with a 4 px text margin, so a 52-character line (312 px) fits inside.
const BOX_X = 1;
const BOX_Y = 10;
const BOX_W = SCREEN_WIDTH - 2;
const TEXT_X = 4;
const BOX_H = 150;
const LINE_HEIGHT = 10;

export class HelpScene extends Phaser.Scene {
  private panel!: Phaser.GameObjects.Container;

  constructor() {
    super('Help');
  }

  create(): void {
    const frame = this.add.graphics();
    frame.fillStyle(COLORS.black).fillRect(BOX_X, BOX_Y, BOX_W, BOX_H);
    frame.fillStyle(COLORS.white).fillRect(BOX_X + 1, BOX_Y + 1, BOX_W - 2, BOX_H - 2);
    // The double rule inside the frame, like an old Mac dialog box.
    frame.fillStyle(COLORS.black).fillRect(BOX_X + 3, BOX_Y + 3, BOX_W - 6, 1);
    frame.fillStyle(COLORS.black).fillRect(BOX_X + 3, BOX_Y + BOX_H - 4, BOX_W - 6, 1);

    const parts: Phaser.GameObjects.GameObject[] = [frame];
    const title = t('help_title');
    parts.push(addText(this, SCREEN_WIDTH / 2 - textWidth(title) / 2, BOX_Y + 10, title, COLORS.red));
    const lines = [...t('help_goal').split('\n'), '', ...t('help_keys').split('\n')];
    lines.forEach((line, i) => {
      parts.push(addText(this, TEXT_X, BOX_Y + 30 + i * LINE_HEIGHT, line, COLORS.black));
    });
    const close = t('hint_help_close');
    parts.push(addText(this, SCREEN_WIDTH / 2 - textWidth(close) / 2, BOX_Y + BOX_H - 16, close, COLORS.darkGrey));
    this.panel = this.add.container(0, 0, parts).setVisible(false);
  }

  update(): void {
    // Help opens over the world or the camp strip, but not over another overlay.
    const open = currentModal() === 'help';
    if (!open && wasPressed('help') && currentModal() === null) {
      openModal('help', t('hint_help_close'));
    } else if (open && (wasPressed('help') || wasPressed('pause'))) {
      closeModal('help');
    }
    this.panel.setVisible(currentModal() === 'help');
  }
}
