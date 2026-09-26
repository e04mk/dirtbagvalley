// The pack (I or Tab): everything you own as a row of icons, and under it the snacks packed
// in your backpack. Arrows pick, E uses (or opens a small choice when there are several
// things to do), L looks, Esc closes.

import Phaser from 'phaser';
import { currentState, act } from '../engine/session';
import { closeModal, setModalHint } from '../engine/modal';
import { wasPressed } from '../engine/input';
import { playSfx } from '../engine/audio/sfx';
import { setListView } from '../engine/listView';
import { flash } from '../engine/flash';
import { packSlots, packChoices } from '../engine/packOptions';
import type { PackSlot, PackChoice } from '../engine/packOptions';
import { textureFor } from '../engine/gfx';
import { COLORS } from '../engine/colors';
import { addText, textWidth } from '../engine/font';
import { SCREEN_WIDTH } from '../engine/layout';
import { drawRaisedBox } from '../ui/box';
import { wrapText } from '../ui/wrap';
import { t, formatMoney } from '../ui/strings';

const PANEL_X = 10;
const PANEL_Y = 8;
const PANEL_W = SCREEN_WIDTH - 20;
const PANEL_H = 154;
const CELL = 24;                 // one slot: a 16 px icon with room for the count
const ICON = 16;
const COLUMNS = Math.floor((PANEL_W - 8) / CELL);
const OWNED_TOP = PANEL_Y + 16;
const SNACKS_LABEL_TOP = PANEL_Y + 66;
const SNACKS_TOP = PANEL_Y + 76;
const DETAILS_TOP = PANEL_Y + 104;

export class PackScene extends Phaser.Scene {
  private slots: PackSlot[] = [];
  private selected = 0;
  private looking = false;
  private choices: PackChoice[] | null = null;   // the small choice list, while it is open
  private choice = 0;
  private objects: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super('Pack');
  }

  create(): void {
    playSfx('pack_open');
    this.selected = 0;
    this.looking = false;
    this.choices = null;
    this.redraw();
  }

  update(): void {
    if (this.choices) {
      this.updateChoosing(this.choices);
      return;
    }
    if (wasPressed('pause') || wasPressed('pack')) {
      this.close();
      return;
    }
    const count = this.slots.length;
    if (count === 0) return;
    let changed = false;
    if (wasPressed('left') || wasPressed('up')) { this.selected = (this.selected - 1 + count) % count; changed = true; }
    if (wasPressed('right') || wasPressed('down')) { this.selected = (this.selected + 1) % count; changed = true; }
    if (changed) this.looking = false;
    if (wasPressed('look')) { this.looking = !this.looking; changed = true; }
    if (wasPressed('act')) {
      const choices = packChoices(currentState(), this.slots[this.selected]);
      // One thing to do runs straight away; several open the small choice list.
      if (choices.length === 1) this.run(choices[0]);
      else if (choices.length > 1) { this.choices = choices; this.choice = 0; }
      changed = true;
    }
    if (changed) this.redraw();
  }

  private updateChoosing(choices: PackChoice[]): void {
    let changed = false;
    if (wasPressed('pause')) { this.choices = null; changed = true; }
    else if (wasPressed('up')) { this.choice = (this.choice - 1 + choices.length) % choices.length; changed = true; }
    else if (wasPressed('down')) { this.choice = (this.choice + 1) % choices.length; changed = true; }
    else if (wasPressed('act')) { this.choices = null; this.run(choices[this.choice]); changed = true; }
    if (changed) this.redraw();
  }

  private run(choice: PackChoice): void {
    if (!choice.enabled) {
      flash(t(`reason_${choice.reason ?? 'not_now'}`));
      return;
    }
    act(choice.action);
  }

  private redraw(): void {
    for (const object of this.objects) object.destroy();
    this.objects = [];
    const state = currentState();
    this.slots = packSlots(state);
    this.selected = Math.min(this.selected, Math.max(0, this.slots.length - 1));
    setModalHint('pack', t(this.choices ? 'hint_pack_choose' : 'hint_pack_keys'));

    const frame = this.add.graphics();
    drawRaisedBox(frame, PANEL_X, PANEL_Y, PANEL_W, PANEL_H);
    this.objects.push(frame);
    this.objects.push(addText(this, PANEL_X + 4, PANEL_Y + 4, t('pack_title'), COLORS.red));
    const money = formatMoney(state.stats.money);
    this.objects.push(addText(this, PANEL_X + PANEL_W - 4 - textWidth(money), PANEL_Y + 4, money, COLORS.darkGreen));
    this.objects.push(addText(this, PANEL_X + 4, SNACKS_LABEL_TOP, t('pack_snacks_title'), COLORS.red));
    const owned = this.slots.filter(slot => !slot.packed);
    const packed = this.slots.filter(slot => slot.packed);
    if (owned.length === 0) this.objects.push(addText(this, PANEL_X + 4, OWNED_TOP + 4, t('pack_empty'), COLORS.darkGrey));
    if (packed.length === 0) this.objects.push(addText(this, PANEL_X + 4, SNACKS_TOP + 4, t('pack_no_snacks'), COLORS.darkGrey));
    owned.forEach((slot, i) => this.drawSlot(frame, slot, i, OWNED_TOP));
    packed.forEach((slot, i) => this.drawSlot(frame, slot, i, SNACKS_TOP));
    this.setList();
    if (this.slots.length > 0) this.drawDetails(this.slots[this.selected]);
  }

  // For the debug hook: the choice list while it is open, or else every slot.
  private setList(): void {
    if (this.choices) {
      setListView({ title: this.slots[this.selected].item.name, items: this.choices.map(choice => choice.label), selected: this.choice });
    } else if (this.slots.length > 0) {
      const names = this.slots.map(slot => (slot.packed ? `${slot.item.name} (packed)` : slot.item.name));
      setListView({ title: t('pack_title'), items: names, selected: this.selected });
    } else {
      setListView(null);
    }
  }

  private drawSlot(frame: Phaser.GameObjects.Graphics, slot: PackSlot, indexInRow: number, top: number): void {
    const x = PANEL_X + 4 + (indexInRow % COLUMNS) * CELL;
    const y = top + Math.floor(indexInRow / COLUMNS) * CELL;
    if (this.slots[this.selected] === slot) {
      frame.fillStyle(COLORS.black).fillRect(x, y, CELL - 2, CELL - 2);
      frame.fillStyle(COLORS.yellow).fillRect(x + 1, y + 1, CELL - 4, CELL - 4);
    }
    this.objects.push(this.add.image(x + 3, y + 2, textureFor(this, slot.item.icon, ICON, ICON)).setOrigin(0, 0));
    if (slot.count > 1) {
      const label = String(slot.count);
      this.objects.push(addText(this, x + CELL - 3 - textWidth(label), y + CELL - 10, label, COLORS.black));
    }
  }

  // The selected item's name, then the choice list, or when looking (L) a line about it.
  private drawDetails(slot: PackSlot): void {
    this.objects.push(addText(this, PANEL_X + 4, DETAILS_TOP, slot.item.name, COLORS.black));
    if (this.choices) {
      this.choices.forEach((choice, i) => {
        const marker = i === this.choice ? '>' : ' ';
        const color = choice.enabled ? COLORS.black : COLORS.darkGrey;
        this.objects.push(addText(this, PANEL_X + 10, DETAILS_TOP + 11 + i * 9, `${marker} ${choice.label}`, color));
      });
      return;
    }
    if (!this.looking) return;
    const facts: string[] = [];
    if (slot.item.calories) facts.push(t('pack_calories', { n: slot.item.calories }));
    if (slot.item.warmth) facts.push(t('pack_warmth', { n: slot.item.warmth }));
    facts.push(t('pack_weight', { n: slot.item.weight }));
    const lines = wrapText(facts.join('  '), Math.floor((PANEL_W - 8) / 6));
    lines.slice(0, 2).forEach((line, i) => {
      this.objects.push(addText(this, PANEL_X + 4, DETAILS_TOP + 11 + i * 9, line, COLORS.darkGrey));
    });
  }

  private close(): void {
    setListView(null);
    closeModal('pack');
    this.scene.stop();
  }
}
