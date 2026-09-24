// The Valley map (M): a simple drawing with the places you can go. Up/down picks one,
// E travels there (which costs time, unlike walking next door), Esc closes.

import Phaser from 'phaser';
import { locations } from '../data';
import type { Location } from '../data';
import { currentState, act } from '../engine/session';
import { closeModal, setModalHint } from '../engine/modal';
import { moveSelection, readListChoice } from '../engine/listInput';
import { setListView } from '../engine/listView';
import { COLORS } from '../engine/colors';
import { addText, setTextColor, textWidth } from '../engine/font';
import { SCREEN_WIDTH, WORLD_HEIGHT } from '../engine/layout';
import { drawBox, drawRaisedBox } from '../ui/box';
import { hasGfx } from '../engine/gfx';
import { t } from '../ui/strings';

const DOT = 5;

export class MapScene extends Phaser.Scene {
  private places: Location[] = [];
  private selected = 0;
  private marks!: Phaser.GameObjects.Graphics;
  private labels: Phaser.GameObjects.BitmapText[] = [];

  constructor() {
    super('Map');
  }

  create(): void {
    const here = currentState().location;
    // Left to right, like the Valley itself.
    this.places = [...locations].sort((a, b) => a.mapX - b.mapX);
    this.selected = Math.max(0, this.places.findIndex(place => place.id === here));

    // The artist's map drawing, or plain paper with a valley floor and river until it exists.
    if (hasGfx(this, 'map_valley')) {
      this.add.image(0, 0, 'map_valley').setOrigin(0, 0);
    } else {
      const paper = this.add.graphics();
      drawBox(paper, 0, 0, SCREEN_WIDTH, WORLD_HEIGHT, COLORS.cream);
      paper.fillStyle(COLORS.lightGreen).fillRect(1, 70, SCREEN_WIDTH - 2, 60);
      paper.fillStyle(COLORS.skyBlue).fillRect(1, 112, SCREEN_WIDTH - 2, 3);
    }
    const title = t('map_title');
    const titleShapes = this.add.graphics();
    drawRaisedBox(titleShapes, SCREEN_WIDTH / 2 - textWidth(title) / 2 - 4, 4, textWidth(title) + 8, 12);
    addText(this, SCREEN_WIDTH / 2 - textWidth(title) / 2, 6, title, COLORS.red);

    this.marks = this.add.graphics();
    this.labels = this.places.map(place => addText(this, 0, 0, place.mapName, COLORS.black));
    this.drawMarks();
    setModalHint('map', t('hint_map_keys'));
  }

  update(): void {
    const before = this.selected;
    this.selected = moveSelection(this.selected, this.places.length);
    if (before !== this.selected) this.drawMarks();
    setListView({ title: t('map_title'), items: this.places.map(place => place.mapName), selected: this.selected });
    const choice = readListChoice(this.selected, this.places.length);
    if (choice.kind === 'cancel') this.close();
    if (choice.kind !== 'picked') return;
    const place = this.places[choice.index];
    this.close();
    if (place.id !== currentState().location) act({ type: 'travel', to: place.id });
  }

  private drawMarks(): void {
    const here = currentState().location;
    this.marks.clear();
    this.places.forEach((place, i) => {
      const selected = i === this.selected;
      const x = Math.round(place.mapX);
      const y = Math.round(place.mapY);
      this.marks.fillStyle(COLORS.black).fillRect(x - 2, y - 2, DOT, DOT);
      this.marks.fillStyle(place.id === here ? COLORS.red : COLORS.white).fillRect(x - 1, y - 1, DOT - 2, DOT - 2);
      const label = this.labels[i];
      const labelX = Math.round(Math.max(2, Math.min(SCREEN_WIDTH - 2 - textWidth(place.mapName), x - textWidth(place.mapName) / 2)));
      // Neighbouring places are close together, so labels take turns above and below the dot.
      const labelY = i % 2 === 0 ? y + 5 : y - 13;
      label.setPosition(labelX, labelY);
      // A little label box keeps the name readable on top of the drawing.
      this.marks.fillStyle(selected ? COLORS.black : COLORS.white).fillRect(labelX - 1, labelY - 1, textWidth(place.mapName) + 2, 10);
      setTextColor(this, label, selected ? COLORS.white : COLORS.black);
    });
  }

  private close(): void {
    setListView(null);
    closeModal('map');
    this.scene.stop();
  }
}
