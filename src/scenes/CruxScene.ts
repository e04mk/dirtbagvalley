// The crux pitch mini-game (TASK 3.10, contracts M3): arrow-key sequence prompts against
// a rising pump meter. Space places gear, Shift rests to drop pump.

import Phaser from 'phaser';
import type { CruxParams } from '../sim';
import { act } from '../engine/session';
import { closeModal, setModalHint } from '../engine/modal';
import { wasPressed, isHeld } from '../engine/input';
import { setCruxFinisher } from '../engine/cruxControl';
import { COLORS } from '../engine/colors';
import { addText } from '../engine/font';
import { SCREEN_WIDTH } from '../engine/layout';
import { drawRaisedBox } from '../ui/box';
import { t } from '../ui/strings';

const PANEL_X = 20;
const PANEL_Y = 16;
const PANEL_W = SCREEN_WIDTH - 40; // 280 px
const PANEL_H = 136;

const PUMP_BAR_X = PANEL_X + 16;
const PUMP_BAR_Y = PANEL_Y + 44;
const PUMP_BAR_W = PANEL_W - 32;
const PUMP_BAR_H = 12;

type MoveDir = 'up' | 'down' | 'left' | 'right';
const MOVE_CYCLE: MoveDir[] = ['up', 'right', 'up', 'left', 'up', 'down', 'right', 'left'];

export class CruxScene extends Phaser.Scene {
  private params!: CruxParams;
  private moves: MoveDir[] = [];
  private currentMove = 0;
  private pump = 0.15;
  private placements = 0;
  private done = false;
  private graphics!: Phaser.GameObjects.Graphics;
  private objects: Phaser.GameObjects.GameObject[] = [];
  private statusText!: Phaser.GameObjects.BitmapText;
  private pumpText!: Phaser.GameObjects.BitmapText;
  private gearText!: Phaser.GameObjects.BitmapText;
  private movePrompts: Phaser.GameObjects.BitmapText[] = [];

  constructor() {
    super('Crux');
  }

  create(data: CruxParams): void {
    this.params = data;
    this.currentMove = 0;
    this.pump = 0.15;
    this.placements = 0;
    this.done = false;
    this.objects = [];
    this.movePrompts = [];

    // Generate sequence of moves deterministically from pitch
    this.moves = [];
    for (let i = 0; i < data.moves; i++) {
      const idx = (data.pitch * 3 + i) % MOVE_CYCLE.length;
      this.moves.push(MOVE_CYCLE[idx]);
    }

    this.graphics = this.add.graphics();
    drawRaisedBox(this.graphics, PANEL_X, PANEL_Y, PANEL_W, PANEL_H);

    // Title & headers
    this.objects.push(addText(this, PANEL_X + 12, PANEL_Y + 8, t('crux_title'), COLORS.red));
    const sub = `PITCH ${data.pitch + 1} - ${data.moves} MOVES`;
    this.objects.push(addText(this, PANEL_X + 12, PANEL_Y + 20, sub, COLORS.black));

    this.pumpText = addText(this, PUMP_BAR_X, PUMP_BAR_Y - 10, 'PUMP', COLORS.black);
    this.gearText = addText(this, PUMP_BAR_X, PANEL_Y + 64, 'GEAR PLACED: 0', COLORS.darkGreen);
    this.statusText = addText(this, PUMP_BAR_X, PANEL_Y + 114, '', COLORS.black);

    this.objects.push(this.pumpText, this.gearText, this.statusText);

    setCruxFinisher((success, placements = 3) => {
      this.finish(success, success ? 1 : 0, placements);
    });

    setModalHint('crux', t('hint_crux_keys'));
  }

  update(_time: number, delta: number): void {
    if (this.done) return;
    const dt = delta / 1000;

    // Resting with Shift lowers pump
    if (isHeld('run')) {
      this.pump = Math.max(0.05, this.pump - 0.28 * dt);
    } else {
      // Pump rises naturally
      this.pump += this.params.pumpRate * dt;
    }

    // Placing gear with Space
    if (wasPressed('jump')) {
      this.placements += 1;
      this.pump += 0.03; // small exertion to fiddle gear in
      this.gearText.setText(`GEAR PLACED: ${this.placements}`);
    }

    // Check arrow keys
    const targetMove = this.moves[this.currentMove];
    const pressedMove = this.readArrowPress();

    if (pressedMove !== null) {
      if (pressedMove === targetMove) {
        this.currentMove += 1;
        if (this.currentMove >= this.moves.length) {
          const quality = Math.max(0.2, 1.0 - this.pump * 0.6);
          this.finish(true, quality, this.placements);
          return;
        }
      } else {
        // Wrong arrow adds pump penalty
        this.pump += 0.08;
      }
    }

    // Pump overflow = fall
    if (this.pump >= 1.0) {
      this.pump = 1.0;
      this.finish(false, 0, this.placements);
      return;
    }

    this.drawPumpAndPrompts();
  }

  private readArrowPress(): MoveDir | null {
    if (wasPressed('up')) return 'up';
    if (wasPressed('down')) return 'down';
    if (wasPressed('left')) return 'left';
    if (wasPressed('right')) return 'right';
    return null;
  }

  private drawPumpAndPrompts(): void {
    this.graphics.clear();
    drawRaisedBox(this.graphics, PANEL_X, PANEL_Y, PANEL_W, PANEL_H);

    // Pump bar background
    this.graphics.fillStyle(COLORS.black).fillRect(PUMP_BAR_X, PUMP_BAR_Y, PUMP_BAR_W, PUMP_BAR_H);
    this.graphics.fillStyle(COLORS.white).fillRect(PUMP_BAR_X + 1, PUMP_BAR_Y + 1, PUMP_BAR_W - 2, PUMP_BAR_H - 2);

    // Fill
    const fillW = Math.round((PUMP_BAR_W - 2) * Math.min(1, Math.max(0, this.pump)));
    const pumpColor = this.pump > 0.75 ? COLORS.red : this.pump > 0.45 ? COLORS.orange : COLORS.green;
    this.graphics.fillStyle(pumpColor).fillRect(PUMP_BAR_X + 1, PUMP_BAR_Y + 1, fillW, PUMP_BAR_H - 2);

    this.pumpText.setText(`PUMP: ${Math.round(this.pump * 100)}%${isHeld('run') ? ' (RESTING)' : ''}`);

    // Clean previous move prompts
    for (const prompt of this.movePrompts) prompt.destroy();
    this.movePrompts = [];

    // Draw move prompt sequence
    const promptY = PANEL_Y + 84;
    const promptX = PUMP_BAR_X;
    const remaining = this.moves.length - this.currentMove;
    const showCount = Math.min(6, remaining);

    for (let i = 0; i < showCount; i++) {
      const move = this.moves[this.currentMove + i];
      const x = promptX + i * 40;
      const isCurrent = i === 0;

      if (isCurrent) {
        this.graphics.fillStyle(COLORS.black).fillRect(x - 2, promptY - 2, 34, 18);
        this.graphics.fillStyle(COLORS.white).fillRect(x - 1, promptY - 1, 32, 16);
      } else {
        this.graphics.fillStyle(COLORS.midGrey).fillRect(x - 1, promptY - 1, 32, 16);
      }

      const arrow = move === 'up' ? '^ UP' : move === 'down' ? 'v DOWN' : move === 'left' ? '< LEFT' : '> RGHT';
      const color = isCurrent ? COLORS.red : COLORS.darkGrey;
      this.movePrompts.push(addText(this, x + 2, promptY + 3, arrow, color));
    }

    this.statusText.setText(`MOVE ${this.currentMove + 1}/${this.moves.length}`);
  }

  private finish(success: boolean, quality: number, placements: number): void {
    if (this.done) return;
    this.done = true;
    setCruxFinisher(null);
    closeModal('crux');
    this.scene.stop();
    act({ type: 'crux_result', success, quality, placements });
  }
}
