// Going to bed: the screen fades to black with the Mac dither, the sim sleeps through the
// night while it is dark, then the new morning fades back in (TASK.md 3.3b).

import Phaser from 'phaser';
import { act } from '../engine/session';
import { closeModal } from '../engine/modal';
import { ditherKey, DITHER_LEVELS } from '../engine/dither';
import { COLORS } from '../engine/colors';
import { addText, textWidth } from '../engine/font';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../engine/layout';
import { t } from '../ui/strings';

const FADE_SECONDS = 1.2;
const DARK_SECONDS = 1.2;

export class SleepScene extends Phaser.Scene {
  private seconds = 0;
  private slept = false;
  private cover!: Phaser.GameObjects.Image;
  private message!: Phaser.GameObjects.BitmapText;

  constructor() {
    super('Sleep');
  }

  create(): void {
    this.seconds = 0;
    this.slept = false;
    this.cover = this.add.image(0, 0, ditherKey(0)).setOrigin(0, 0);
    const text = t('sleep_fade');
    this.message = addText(this, SCREEN_WIDTH / 2 - textWidth(text) / 2, SCREEN_HEIGHT / 2 - 4, text, COLORS.white).setVisible(false);
  }

  update(_time: number, deltaMs: number): void {
    this.seconds += Math.min(0.05, deltaMs / 1000);
    const fadeOutEnd = FADE_SECONDS;
    const darkEnd = FADE_SECONDS + DARK_SECONDS;
    let darkness: number;
    if (this.seconds < fadeOutEnd) darkness = this.seconds / FADE_SECONDS;
    else if (this.seconds < darkEnd) darkness = 1;
    else darkness = Math.max(0, 1 - (this.seconds - darkEnd) / FADE_SECONDS);
    this.cover.setTexture(ditherKey(Math.round(darkness * DITHER_LEVELS)));
    this.message.setVisible(darkness === 1);

    // The night passes while the screen is black, so the morning is already there when it clears.
    if (!this.slept && this.seconds >= fadeOutEnd) {
      this.slept = true;
      act({ type: 'sleep' });
    }
    if (this.seconds >= darkEnd + FADE_SECONDS) {
      closeModal('sleep');
      this.scene.stop();
    }
  }
}
