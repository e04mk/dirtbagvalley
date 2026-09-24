// The pack (I or Tab): everything you carry as a row of icons. Left/right picks an item,
// E uses it (eat, drink, put on), L looks at it, Esc closes.

import Phaser from 'phaser';
import { items } from '../data';
import type { Item } from '../data';
import { currentState, act } from '../engine/session';
import { closeModal, setModalHint } from '../engine/modal';
import { wasPressed } from '../engine/input';
import { setListView } from '../engine/listView';
import { textureFor } from '../engine/gfx';
import { COLORS } from '../engine/colors';
import { addText, textWidth } from '../engine/font';
import { SCREEN_WIDTH } from '../engine/layout';
import { drawRaisedBox } from '../ui/box';
import { wrapText } from '../ui/wrap';
import { t, formatMoney } from '../ui/strings';

const PANEL_X = 10;
const PANEL_Y = 12;
const PANEL_W = SCREEN_WIDTH - 20;
const PANEL_H = 120;
const CELL = 24;                 // one slot: a 16 px icon with room for the count
const ICON = 16;
const COLUMNS = Math.floor((PANEL_W - 8) / CELL);

type Carried = { item: Item; count: number };

export class PackScene extends Phaser.Scene {
  private carried: Carried[] = [];
  private selected = 0;
  private looking = false;
  private objects: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super('Pack');
  }

  create(): void {
    this.selected = 0;
    this.looking = false;
    this.redraw();
    setModalHint('pack', t('hint_pack_keys'));
  }

  update(): void {
    if (wasPressed('pause') || wasPressed('pack')) {
      this.close();
      return;
    }
    const count = this.carried.length;
    if (count === 0) return;
    let changed = false;
    if (wasPressed('left')) { this.selected = (this.selected - 1 + count) % count; changed = true; }
    if (wasPressed('right')) { this.selected = (this.selected + 1) % count; changed = true; }
    if (wasPressed('up')) { this.selected = Math.max(0, this.selected - COLUMNS); changed = true; }
    if (wasPressed('down')) { this.selected = Math.min(count - 1, this.selected + COLUMNS); changed = true; }
    if (changed) this.looking = false;
    if (wasPressed('look')) { this.looking = !this.looking; changed = true; }
    if (wasPressed('act')) {
      act({ type: 'use_item', item: this.carried[this.selected].item.id });
      changed = true;
    }
    if (changed) this.redraw();
  }

  private redraw(): void {
    for (const object of this.objects) object.destroy();
    this.objects = [];
    const state = currentState();
    this.carried = items
      .filter(item => (state.items[item.id] ?? 0) > 0)
      .map(item => ({ item, count: state.items[item.id] }));
    this.selected = Math.min(this.selected, Math.max(0, this.carried.length - 1));

    const frame = this.add.graphics();
    drawRaisedBox(frame, PANEL_X, PANEL_Y, PANEL_W, PANEL_H);
    this.objects.push(frame);
    this.objects.push(addText(this, PANEL_X + 4, PANEL_Y + 4, t('pack_title'), COLORS.red));
    const money = formatMoney(state.stats.money);
    this.objects.push(addText(this, PANEL_X + PANEL_W - 4 - textWidth(money), PANEL_Y + 4, money, COLORS.darkGreen));
    if (this.carried.length === 0) {
      setListView(null);
      this.objects.push(addText(this, PANEL_X + 4, PANEL_Y + 20, t('pack_empty'), COLORS.darkGrey));
      return;
    }
    setListView({ title: t('pack_title'), items: this.carried.map(thing => thing.item.name), selected: this.selected });
    this.carried.forEach((thing, i) => this.drawSlot(frame, thing, i));
    this.drawDetails(this.carried[this.selected]);
  }

  private drawSlot(frame: Phaser.GameObjects.Graphics, thing: Carried, index: number): void {
    const x = PANEL_X + 4 + (index % COLUMNS) * CELL;
    const y = PANEL_Y + 16 + Math.floor(index / COLUMNS) * CELL;
    if (index === this.selected) {
      frame.fillStyle(COLORS.black).fillRect(x, y, CELL - 2, CELL - 2);
      frame.fillStyle(COLORS.yellow).fillRect(x + 1, y + 1, CELL - 4, CELL - 4);
    }
    this.objects.push(this.add.image(x + 3, y + 2, textureFor(this, thing.item.icon, ICON, ICON)).setOrigin(0, 0));
    if (thing.count > 1) {
      const label = String(thing.count);
      this.objects.push(addText(this, x + CELL - 3 - textWidth(label), y + CELL - 10, label, COLORS.black));
    }
  }

  // The selected item's name, and when looking (L) a line or two about it.
  private drawDetails(thing: Carried): void {
    const detailTop = PANEL_Y + PANEL_H - 30;
    this.objects.push(addText(this, PANEL_X + 4, detailTop, thing.item.name, COLORS.black));
    if (!this.looking) return;
    const facts: string[] = [];
    if (thing.item.calories) facts.push(t('pack_calories', { n: thing.item.calories }));
    if (thing.item.warmth) facts.push(t('pack_warmth', { n: thing.item.warmth }));
    facts.push(t('pack_weight', { n: thing.item.weight }));
    const lines = wrapText(facts.join('  '), Math.floor((PANEL_W - 8) / 6));
    lines.slice(0, 2).forEach((line, i) => {
      this.objects.push(addText(this, PANEL_X + 4, detailTop + 10 + i * 9, line, COLORS.darkGrey));
    });
  }

  private close(): void {
    setListView(null);
    closeModal('pack');
    this.scene.stop();
  }
}
