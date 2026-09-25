// The context menu: opens when the highlighted thing has several actions (Look, Take, Use...).
// Up/down and Enter pick one, Esc closes it.

import Phaser from 'phaser';
import type { MenuOption } from '../engine/hotspots';
import { closeModal, setModalHint } from '../engine/modal';
import { runOption } from '../engine/interact';
import { setListView } from '../engine/listView';
import { moveSelection, readListChoice } from '../engine/listInput';
import { climber } from '../engine/climber';
import { SCREEN_WIDTH } from '../engine/layout';
import { createListPanel } from '../ui/listPanel';
import type { ListPanel } from '../ui/listPanel';
import { t } from '../ui/strings';

export type MenuData = { title: string; options: MenuOption[] };

const MENU_TOP = 24;

export class MenuScene extends Phaser.Scene {
  private options: MenuOption[] = [];
  private selected = 0;
  private panel!: ListPanel;
  private title = '';

  constructor() {
    super('Menu');
  }

  create(data: MenuData): void {
    this.options = data.options;
    this.title = data.title;
    // Start on the first thing you can actually do.
    this.selected = Math.max(0, this.options.findIndex(option => option.enabled));
    const centerX = climber.place === 'world' ? climber.x % SCREEN_WIDTH : climber.x;
    this.panel = createListPanel(this, {
      title: data.title,
      rows: this.options.map(option => ({ text: option.label, enabled: option.enabled, warning: option.warning })),
      centerX,
      top: MENU_TOP,
    });
    this.panel.setSelected(this.selected);
    setModalHint('menu', t('hint_menu'));
  }

  update(): void {
    this.selected = moveSelection(this.selected, this.options.length);
    this.panel.setSelected(this.selected);
    setListView({ title: this.title, items: this.options.map(option => option.label), selected: this.selected });
    const choice = readListChoice(this.selected, this.options.length);
    if (choice.kind === 'none') return;
    this.close();
    // Close first, so a dialogue or store the option opens can take over the keyboard.
    if (choice.kind === 'picked') runOption(this.options[choice.index]);
  }

  private close(): void {
    setListView(null);
    closeModal('menu');
    this.scene.stop();
  }
}
