// A store counter: the list of things to buy (or to return, at the recycling bins) with
// prices. Up/down and E buy one at a time; Esc leaves. The sim does the money.

import Phaser from 'phaser';
import { stores } from '../data';
import type { ActionOption } from '../sim';
import { availableActions } from '../sim';
import { currentState, act } from '../engine/session';
import { closeModal, setModalHint } from '../engine/modal';
import { moveSelection, readListChoice } from '../engine/listInput';
import { flash } from '../engine/flash';
import { setListView } from '../engine/listView';
import { SCREEN_WIDTH } from '../engine/layout';
import { createListPanel } from '../ui/listPanel';
import type { ListPanel } from '../ui/listPanel';
import { t, formatMoney } from '../ui/strings';

export type StoreData = { storeId: string; verb?: string; hotspotId: string; locationId: string };

const PANEL_TOP = 14;

export class StoreScene extends Phaser.Scene {
  private storeData!: StoreData;
  private options: ActionOption[] = [];
  private selected = 0;
  private panel: ListPanel | null = null;

  constructor() {
    super('Store');
  }

  create(data: StoreData): void {
    this.storeData = data;
    this.selected = 0;
    this.panel = null;
    this.rebuild();
    setModalHint('store', t(data.verb === 'buy' ? 'hint_store_keys' : 'hint_sell_keys'));
    if (this.options.length === 0) {
      flash(t(data.verb === 'buy' ? 'store_empty' : 'store_nothing_to_sell'));
      this.close();
    }
  }

  update(): void {
    if (this.options.length === 0) return;
    const before = this.selected;
    this.selected = moveSelection(this.selected, this.options.length);
    if (before !== this.selected) this.panel?.setSelected(this.selected);
    const store = stores.find(candidate => candidate.id === this.storeData.storeId);
    setListView({ title: store?.name ?? this.storeData.storeId, items: this.options.map(option => option.label), selected: this.selected });
    const choice = readListChoice(this.selected, this.options.length);
    if (choice.kind === 'cancel') this.close();
    if (choice.kind !== 'picked') return;
    const option = this.options[choice.index];
    if (!option.enabled) {
      flash(t(`reason_${option.reason ?? 'not_now'}`));
      return;
    }
    act(option.action);
    // Prices you can no longer afford grey out, and returned cans disappear from the list.
    this.rebuild();
    if (this.options.length === 0) this.close();
  }

  // The store's lines come from the sim, so "closed" and "too expensive" match the rules.
  private rebuild(): void {
    const { storeId, hotspotId, locationId } = this.storeData;
    this.options = availableActions(currentState(), { location: locationId, hotspotId })
      .filter(option => (option.action.type === 'buy' || option.action.type === 'sell') && option.action.store === storeId);
    this.selected = Math.min(this.selected, Math.max(0, this.options.length - 1));
    this.panel?.destroy();
    if (this.options.length === 0) return;
    const store = stores.find(candidate => candidate.id === storeId);
    const money = formatMoney(currentState().stats.money);
    this.panel = createListPanel(this, {
      title: `${store?.name ?? storeId}  ${money}`,
      rows: this.options.map(option => ({ text: option.label, enabled: option.enabled, right: this.priceOf(option) })),
      centerX: SCREEN_WIDTH / 2,
      top: PANEL_TOP,
      minWidth: 180,
    });
    this.panel.setSelected(this.selected);
  }

  private priceOf(option: ActionOption): string {
    const action = option.action;
    const store = stores.find(candidate => candidate.id === this.storeData.storeId);
    if (action.type === 'buy') {
      const line = store?.stock.find(stockLine => stockLine.itemId === action.item);
      return line ? formatMoney(line.price) : '';
    }
    if (action.type === 'sell') {
      const line = store?.buys?.find(buyLine => buyLine.itemId === action.item);
      return line ? `${action.n} x ${formatMoney(line.price)}` : '';
    }
    return '';
  }

  private close(): void {
    setListView(null);
    this.panel?.destroy();
    closeModal('store');
    this.scene.stop();
  }
}
