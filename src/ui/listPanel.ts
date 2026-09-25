// A boxed list with a title, where one row is selected (drawn inverted, white on black, like a
// classic Mac menu). Used by the context menu, the map, stores and dialogue choices.

import Phaser from 'phaser';
import { COLORS } from '../engine/colors';
import { addText, setTextColor, textWidth, CHAR_HEIGHT } from '../engine/font';
import { SCREEN_WIDTH } from '../engine/layout';
import { drawRaisedBox } from './box';

// right: e.g. a price. warning: a risky choice, drawn in red.
export type ListRow = { text: string; enabled: boolean; right?: string; warning?: boolean };

export type ListPanelLayout = {
  title?: string;
  rows: ListRow[];
  centerX: number;         // the panel is centred here, but kept on screen
  top: number;
  minWidth?: number;
};

export type ListPanel = {
  setSelected(index: number): void;
  destroy(): void;
};

const PADDING = 4;
const ROW_HEIGHT = CHAR_HEIGHT + 2;

export function createListPanel(scene: Phaser.Scene, layout: ListPanelLayout): ListPanel {
  const rowWidths = layout.rows.map(row => textWidth(row.text) + (row.right ? textWidth(row.right) + 12 : 0));
  const titleWidth = layout.title ? textWidth(layout.title) : 0;
  const width = Math.min(SCREEN_WIDTH - 2, Math.max(layout.minWidth ?? 0, titleWidth, ...rowWidths) + PADDING * 2);
  const titleHeight = layout.title ? ROW_HEIGHT + 2 : 0;
  const height = titleHeight + layout.rows.length * ROW_HEIGHT + PADDING * 2 - 2;
  const left = Math.round(Math.max(1, Math.min(SCREEN_WIDTH - width - 2, layout.centerX - width / 2)));
  const top = layout.top;

  const frame = scene.add.graphics();
  drawRaisedBox(frame, left, top, width, height);
  const selection = scene.add.graphics();
  const objects: Phaser.GameObjects.GameObject[] = [frame, selection];
  if (layout.title) {
    objects.push(addText(scene, left + PADDING, top + PADDING, layout.title, COLORS.red));
    frame.fillStyle(COLORS.black).fillRect(left + 1, top + PADDING + ROW_HEIGHT, width - 2, 1);
  }
  const rowTop = (i: number) => top + PADDING + titleHeight + i * ROW_HEIGHT;
  const colorFor = (row: ListRow, selected: boolean) => {
    if (!row.enabled) return COLORS.midGrey;
    if (selected) return COLORS.white;
    return row.warning ? COLORS.red : COLORS.black;
  };
  const labels = layout.rows.map((row, i) => {
    const label = addText(scene, left + PADDING, rowTop(i), row.text, colorFor(row, false));
    const right = row.right ? addText(scene, left + width - PADDING - textWidth(row.right), rowTop(i), row.right, colorFor(row, false)) : null;
    objects.push(label);
    if (right) objects.push(right);
    return { label, right };
  });
  let selected = -1;

  return {
    setSelected(index) {
      if (index === selected) return;
      selected = index;
      selection.clear();
      selection.fillStyle(COLORS.black).fillRect(left + 1, rowTop(index) - 1, width - 2, ROW_HEIGHT);
      layout.rows.forEach((row, i) => {
        setTextColor(scene, labels[i].label, colorFor(row, i === index));
        if (labels[i].right) setTextColor(scene, labels[i].right!, colorFor(row, i === index));
      });
    },
    destroy() {
      for (const object of objects) object.destroy();
    },
  };
}
