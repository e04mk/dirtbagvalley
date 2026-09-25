// Benighted: you climbed in the dark and got stuck on the rock until morning. The world fades
// to a dark night, the climber shivers on a ledge, and a few lines tell what it cost.
// E moves on once it has sunk in.

import Phaser from 'phaser';
import { crags } from '../data';
import { closeModal, setModalHint } from '../engine/modal';
import { wasPressed } from '../engine/input';
import { ditherKey, DITHER_LEVELS } from '../engine/dither';
import { textureFor, hasGfx, loopingFrame } from '../engine/gfx';
import { COLORS } from '../engine/colors';
import { addText, textWidth } from '../engine/font';
import { SCREEN_WIDTH, WORLD_HEIGHT } from '../engine/layout';
import { t } from '../ui/strings';

export type BenightedData = { crag: string };

const FADE_SECONDS = 1.0;
const MIN_SECONDS = 1.5;         // E does nothing before this, so a held key can't skip it
const TEXT_TOP = 104;

export class BenightedScene extends Phaser.Scene {
  private seconds = 0;
  private cover!: Phaser.GameObjects.Image;
  private shiver!: Phaser.GameObjects.Sprite;
  private words: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super('Benighted');
  }

  create(data: BenightedData): void {
    this.seconds = 0;
    const night = this.add.graphics();
    night.fillStyle(COLORS.nightSky).fillRect(0, 0, SCREEN_WIDTH, WORLD_HEIGHT);
    // A few fixed stars; the scene is short, so they don't need to twinkle.
    night.fillStyle(COLORS.white);
    for (const [x, y] of STARS) night.fillRect(x, y, 1, 1);
    this.shiver = this.add.sprite(SCREEN_WIDTH / 2, 90, textureFor(this, 'fx_benighted', 34, 30)).setOrigin(0.5, 1);

    const cragName = crags.find(crag => crag.id === data.crag)?.name ?? data.crag;
    const title = t('benighted_title');
    this.words = [addText(this, SCREEN_WIDTH / 2 - textWidth(title) / 2, 12, title, COLORS.gold)];
    t('benighted_text', { crag: cragName }).split('\n').forEach((line, i) => {
      this.words.push(addText(this, SCREEN_WIDTH / 2 - textWidth(line) / 2, TEXT_TOP + i * 10, line, COLORS.white));
    });
    // The dither sits on top and clears, so the night fades in rather than popping up.
    // Only over the world view; the status bar and camp strip stay as they are.
    this.cover = this.add.image(0, 0, ditherKey(DITHER_LEVELS)).setOrigin(0, 0).setCrop(0, 0, SCREEN_WIDTH, WORLD_HEIGHT);
    setModalHint('benighted', t('hint_end_next'));
  }

  update(time: number, deltaMs: number): void {
    this.seconds += Math.min(0.05, deltaMs / 1000);
    const darkness = Math.max(0, 1 - this.seconds / FADE_SECONDS);
    this.cover.setTexture(ditherKey(Math.round(darkness * DITHER_LEVELS)));
    if (hasGfx(this, 'fx_benighted')) this.shiver.setFrame(loopingFrame('fx_benighted', 'shiver', time / 1000));
    if (this.seconds >= MIN_SECONDS && wasPressed('act')) {
      closeModal('benighted');
      this.scene.stop();
    }
  }
}

const STARS: [number, number][] = [
  [14, 8], [40, 30], [71, 12], [98, 44], [130, 20], [161, 6], [190, 36], [222, 14],
  [250, 40], [281, 10], [305, 28], [55, 58], [120, 66], [210, 60], [290, 70],
];
