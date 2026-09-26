// The Camp 4 goal board: inspect the five big walls, check requirement checklists live
// against your inventory and partner, and pick your season goal with E.

import Phaser from 'phaser';
import { walls } from '../data';
import type { Wall } from '../data';
import { currentState, act } from '../engine/session';
import { wallChecklist } from '../sim';
import { closeModal, setModalHint } from '../engine/modal';
import { wasPressed } from '../engine/input';
import { setListView } from '../engine/listView';
import { COLORS } from '../engine/colors';
import { addText } from '../engine/font';
import { SCREEN_WIDTH } from '../engine/layout';
import { drawRaisedBox } from '../ui/box';
import { t } from '../ui/strings';

const BOX_X = 6;
const BOX_Y = 6;
const BOX_W = SCREEN_WIDTH - 12; // 308 px
const BOX_H = 156;
const SPLIT_X = 116;

export class GoalsScene extends Phaser.Scene {
  private selected = 0;
  private objects: Phaser.GameObjects.GameObject[] = [];
  private frameGraphics!: Phaser.GameObjects.Graphics;

  constructor() {
    super('Goals');
  }

  create(): void {
    const state = currentState();
    const currentGoalIndex = walls.findIndex(w => w.id === state.climb.goalRouteId);
    this.selected = currentGoalIndex >= 0 ? currentGoalIndex : 0;
    this.frameGraphics = this.add.graphics();
    this.redraw();
    setModalHint('goals', t('hint_goals_keys'));
  }

  update(): void {
    if (wasPressed('pause')) {
      this.close();
      return;
    }

    let changed = false;
    if (wasPressed('up')) {
      this.selected = (this.selected - 1 + walls.length) % walls.length;
      changed = true;
    }
    if (wasPressed('down')) {
      this.selected = (this.selected + 1) % walls.length;
      changed = true;
    }

    if (wasPressed('act')) {
      const wall = walls[this.selected];
      act({ type: 'set_goal', wall: wall.id });
      changed = true;
    }

    if (changed) {
      this.redraw();
    }
  }

  private clean(): void {
    for (const obj of this.objects) obj.destroy();
    this.objects = [];
    this.frameGraphics.clear();
  }

  private redraw(): void {
    this.clean();
    const state = currentState();
    drawRaisedBox(this.frameGraphics, BOX_X, BOX_Y, BOX_W, BOX_H);

    // Title
    const title = t('goals_title');
    this.objects.push(addText(this, BOX_X + 6, BOX_Y + 5, title, COLORS.red));

    // Divider line under title
    this.frameGraphics.fillStyle(COLORS.black).fillRect(BOX_X + 2, BOX_Y + 16, BOX_W - 4, 1);
    // Vertical divider line between wall list and details
    this.frameGraphics.fillStyle(COLORS.black).fillRect(SPLIT_X, BOX_Y + 17, 1, BOX_H - 19);

    // Left column: list of walls
    const listY = BOX_Y + 20;
    walls.forEach((wall, i) => {
      const y = listY + i * 24;
      const isSel = i === this.selected;
      const isGoal = state.climb.goalRouteId === wall.id;

      if (isSel) {
        this.frameGraphics.fillStyle(COLORS.black).fillRect(BOX_X + 2, y - 2, SPLIT_X - BOX_X - 2, 22);
      }

      const nameColor = isSel ? COLORS.white : isGoal ? COLORS.darkGreen : COLORS.black;
      const subColor = isSel ? COLORS.lightGrey : COLORS.darkGrey;

      const prefix = isGoal ? '* ' : '  ';
      const name = prefix + this.shortName(wall.id);
      this.objects.push(addText(this, BOX_X + 4, y, name, nameColor));

      const sub = `   ${wall.grade} x${wall.multiplier}`;
      this.objects.push(addText(this, BOX_X + 4, y + 10, sub, subColor));
    });

    // Right column: selected wall details and live checklist
    const selWall = walls[this.selected];
    this.drawDetails(selWall);

    setListView({
      title,
      items: walls.map(w => w.name),
      selected: this.selected,
    });
  }

  private drawDetails(wall: Wall): void {
    const state = currentState();
    const rightX = SPLIT_X + 6;
    let y = BOX_Y + 20;

    // Full name and stats
    this.objects.push(addText(this, rightX, y, wall.name, COLORS.black));
    y += 10;
    const meta = `${wall.grade} - ${wall.days} DAYS - MIN SKILL ${wall.minSkill}`;
    this.objects.push(addText(this, rightX, y, meta, COLORS.darkGrey));
    y += 12;

    // Goal indicator
    const isGoal = state.climb.goalRouteId === wall.id;
    const goalText = isGoal
      ? t('status_goal', { wall: this.shortName(wall.id) }) + ' (SET)'
      : '[E] SET AS GOAL';
    const goalColor = isGoal ? COLORS.darkGreen : COLORS.blue;
    this.objects.push(addText(this, rightX, y, goalText, goalColor));
    y += 13;

    // Checklist divider
    this.frameGraphics.fillStyle(COLORS.lightGrey).fillRect(rightX, y - 2, BOX_W - (rightX - BOX_X) - 4, 1);

    // Checklist items
    const checklist = wallChecklist(state, wall.id);
    const maxLines = 8;
    const shown = checklist.slice(0, maxLines);

    shown.forEach((item, idx) => {
      const lineY = y + idx * 10;
      const mark = item.met ? '[v] ' : '[x] ';
      const color = item.met ? COLORS.darkGreen : COLORS.darkGrey;
      this.objects.push(addText(this, rightX, lineY, mark + item.label, color));
    });

    if (checklist.length > maxLines) {
      this.objects.push(addText(this, rightX, y + maxLines * 10, `+${checklist.length - maxLines} MORE...`, COLORS.darkGrey));
    }
  }

  private shortName(wallId: string): string {
    switch (wallId) {
      case 'column': return 'COLUMN';
      case 'half_dome': return 'HALF DOME';
      case 'nose': return 'THE NOSE';
      case 'zodiac': return 'ZODIAC';
      case 'sea': return 'SEA OF DREAMS';
      default: return wallId.toUpperCase();
    }
  }

  private close(): void {
    setListView(null);
    this.clean();
    closeModal('goals');
    this.scene.stop();
  }
}
