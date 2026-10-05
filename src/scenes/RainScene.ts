// Weather in the world view: on a storm day, rain falls over the world (only the top 176
// rows), using the artist's tiling fx_rain, or drawn streaks if it's missing. The palette
// darkens the scene for storms and cold snaps.

import Phaser from 'phaser';
import { currentState } from '../engine/session';
import { weatherPreview } from '../engine/weatherPreview';
import { setWeatherLook } from '../engine/screenPalette';
import { viewRandom } from '../engine/viewRandom';
import { hasGfx, loopingFrame } from '../engine/gfx';
import { COLORS } from '../engine/colors';
import { setSampleLoop } from '../engine/audio/samples';
import { SCREEN_WIDTH, WORLD_HEIGHT } from '../engine/layout';

const RAIN_TILE = 32;
const DROPS = 90;
const FALL_SPEED = 170;       // px per second down
const DRIFT_SPEED = -45;      // and a little to the left, blown by the wind
const STREAK = 4;             // pixels per streak
const RAIN_VOLUME = 0.4;

type Drop = { x: number; y: number };

export class RainScene extends Phaser.Scene {
  private drops: Drop[] = [];
  private rain!: Phaser.GameObjects.Graphics;
  private tiles: Phaser.GameObjects.Image[] = [];

  constructor() {
    super('Rain');
  }

  create(): void {
    this.rain = this.add.graphics();
    // One tile image per 32x32 cell of the world view, all showing the same frame.
    if (hasGfx(this, 'fx_rain')) {
      for (let y = 0; y < WORLD_HEIGHT; y += RAIN_TILE) {
        for (let x = 0; x < SCREEN_WIDTH; x += RAIN_TILE) {
          const tile = this.add.image(x, y, 'fx_rain', 0).setOrigin(0, 0).setVisible(false);
          // The bottom row of tiles is cut at the world's edge, over the status bar.
          if (y + RAIN_TILE > WORLD_HEIGHT) tile.setCrop(0, 0, RAIN_TILE, WORLD_HEIGHT - y);
          this.tiles.push(tile);
        }
      }
    }
    this.drops = Array.from({ length: DROPS }, () => ({ x: viewRandom() * SCREEN_WIDTH, y: viewRandom() * WORLD_HEIGHT }));
  }

  update(time: number, deltaMs: number): void {
    const weather = weatherPreview() ?? currentState().weather.today;
    setWeatherLook(weather === 'clear' ? null : weather);
    this.rain.clear();
    const storm = weather === 'storm';
    setSampleLoop('sfx', 'rain', storm, RAIN_VOLUME);
    for (const tile of this.tiles) tile.setVisible(storm);
    if (!storm) return;
    if (this.tiles.length > 0) {
      const frame = loopingFrame('fx_rain', 'fall', time / 1000);
      for (const tile of this.tiles) tile.setFrame(frame);
      return;
    }
    const dt = Math.min(0.05, deltaMs / 1000);
    this.rain.fillStyle(COLORS.skyBlue);
    for (const drop of this.drops) {
      drop.y += FALL_SPEED * dt;
      drop.x += DRIFT_SPEED * dt;
      if (drop.y > WORLD_HEIGHT) drop.y -= WORLD_HEIGHT;
      if (drop.x < 0) drop.x += SCREEN_WIDTH;
      // A streak slants one pixel left per row, like wind-driven rain.
      for (let i = 0; i < STREAK; i++) {
        const y = Math.round(drop.y) - i;
        if (y >= 0 && y < WORLD_HEIGHT) this.rain.fillRect(Math.round(drop.x) + i, y, 1, 1);
      }
    }
  }
}
