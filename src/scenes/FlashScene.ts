// Draws the short pop-up messages from engine/flash.ts ("+1 TOP RAMEN") in a yellow box over
// the world, like the style demo. Always running; it never takes the keyboard.

import Phaser from 'phaser';
import { updateFlash } from '../engine/flash';
import { currentModal } from '../engine/modal';
import { COLORS } from '../engine/colors';
import { addText, textWidth } from '../engine/font';
import { SCREEN_WIDTH } from '../engine/layout';
import { drawRaisedBox } from '../ui/box';

const FLASH_TOP = 70;
const LINE_HEIGHT = 9;

export class FlashScene extends Phaser.Scene {
  private box!: Phaser.GameObjects.Graphics;
  private labels: Phaser.GameObjects.BitmapText[] = [];
  private shown: string | null = null;

  constructor() {
    super('Flash');
  }

  create(): void {
    this.box = this.add.graphics();
    this.labels = [];
  }

  update(_time: number, deltaMs: number): void {
    // Under the map and the end screen, messages keep counting down but stay hidden, so they
    // never cover a label and old news is gone when you return. While you sleep or sit out a
    // night on the rock, or watch a climb, they wait, so the news is still there afterwards.
    const modal = currentModal();
    const waiting = modal === 'sleep' || modal === 'benighted' || modal === 'climb';
    const counted = updateFlash(waiting ? 0 : Math.min(0.05, deltaMs / 1000));
    const text = modal === 'map' || modal === 'end' || waiting ? null : counted;
    if (text === this.shown) return;
    this.shown = text;
    this.box.clear();
    for (const label of this.labels) label.destroy();
    this.labels = [];
    if (!text) return;
    // A message may have a line break, like a threat's two-line escape text.
    const lines = text.split('\n');
    const width = Math.max(...lines.map(line => textWidth(line))) + 8;
    const left = Math.round(SCREEN_WIDTH / 2 - width / 2);
    drawRaisedBox(this.box, left, FLASH_TOP, width, 4 + lines.length * LINE_HEIGHT, COLORS.yellow);
    this.labels = lines.map((line, i) => addText(this, left + 4, FLASH_TOP + 3 + i * LINE_HEIGHT, line, COLORS.black));
  }
}
