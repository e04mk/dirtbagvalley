// Loads the graphics manifest, the font and every image listed in the manifest, then starts
// the three screen areas. Missing files are fine: the engine draws placeholders instead.

import Phaser from 'phaser';
import { setManifest, queueManifestImages, GFX_BASE_URL } from '../engine/gfx';
import type { GfxEntry } from '../engine/gfx';
import { prepareFont, FONT_BASE_KEY } from '../engine/font';
import type { FontSheet } from '../engine/font';
import { markBooted } from '../engine/ready';
import { setEndLayouts } from '../engine/endLayout';
import { presentIntro } from '../engine/eventRouter';
import { currentState } from '../engine/session';
import { buildNightTextures } from '../engine/nightTextures';
import { buildDitherTextures } from '../engine/dither';

// A missing file is normal before the artist has made it. The dev server answers a missing
// file with the HTML page, so anything that isn't valid JSON counts as missing too.
async function fetchJsonOrNull<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  async create(): Promise<void> {
    const manifest = await fetchJsonOrNull<GfxEntry[]>(GFX_BASE_URL + 'manifest.json');
    const fontSheet = await fetchJsonOrNull<FontSheet>(GFX_BASE_URL + 'font.json');
    setEndLayouts(await fetchJsonOrNull<unknown>(GFX_BASE_URL + 'end-screens.json'));
    setManifest(Array.isArray(manifest) ? manifest : []);
    queueManifestImages(this);
    if (fontSheet) this.load.image(FONT_BASE_KEY, GFX_BASE_URL + 'font.png');
    this.load.once(Phaser.Loader.Events.COMPLETE, () => this.startGame(fontSheet));
    this.load.start();
  }

  private startGame(fontSheet: FontSheet | null): void {
    prepareFont(this, fontSheet);
    buildNightTextures(this);
    buildDitherTextures(this);
    // Scenes started later draw on top, so the camp strip (and the rope down to it) is above the bar.
    this.scene.launch('Location');
    this.scene.launch('Rain');
    this.scene.launch('StatusBar');
    this.scene.launch('CampStrip');
    this.scene.launch('Flash');
    this.scene.launch('Help');
    // The first run was created before loading; its intro starts now.
    presentIntro(currentState());
    markBooted();
    this.scene.stop();
  }
}
