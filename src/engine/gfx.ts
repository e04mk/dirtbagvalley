// Graphics lookup: reads public/assets/gfx/manifest.json and hands out texture keys by GfxId.
// An id the artist hasn't drawn yet gets a labelled pink placeholder box instead of a crash.

import Phaser from 'phaser';
import { COLORS, colorToHex } from './colors';
import { drawTextOnCanvas, CHAR_WIDTH, CHAR_HEIGHT } from './font';

export type GfxAnim = { frames: number[]; fps: number };

// One entry in the artist's manifest (contracts section 3).
export type GfxEntry = {
  id: string;
  file: string;              // relative to assets/gfx/
  w: number;
  h: number;
  frames?: number;
  frameW?: number;
  anims?: Record<string, GfxAnim>;
};

export const GFX_BASE_URL = 'assets/gfx/';

const entries = new Map<string, GfxEntry>();

export function setManifest(list: GfxEntry[]): void {
  entries.clear();
  for (const entry of list) entries.set(entry.id, entry);
}

export function gfxEntry(id: string): GfxEntry | undefined {
  return entries.get(id);
}

export function allGfxEntries(): GfxEntry[] {
  return [...entries.values()];
}

// Queues every manifest image in the Phaser loader; sheets with frames load as spritesheets.
export function queueManifestImages(scene: Phaser.Scene): void {
  for (const entry of entries.values()) {
    const url = GFX_BASE_URL + entry.file;
    if (entry.frameW && entry.frames && entry.frames > 1) {
      scene.load.spritesheet(entry.id, url, { frameWidth: entry.frameW, frameHeight: entry.h });
    } else {
      scene.load.image(entry.id, url);
    }
  }
}

// The frame of a looping animation at a given time, e.g. the fire's 'burn' at 7 fps.
export function loopingFrame(id: string, animName: string, seconds: number): number {
  const anim = entries.get(id)?.anims?.[animName];
  if (!anim || anim.frames.length === 0) return 0;
  return anim.frames[Math.floor(seconds * anim.fps) % anim.frames.length];
}

export function hasGfx(scene: Phaser.Scene, id: string): boolean {
  return scene.textures.exists(id) && entries.has(id);
}

// Returns a texture key that is safe to draw: the real art, or a placeholder of the given size.
export function textureFor(scene: Phaser.Scene, id: string, width: number, height: number): string {
  if (hasGfx(scene, id)) return id;
  const key = `placeholder_${id}_${width}x${height}`;
  if (!scene.textures.exists(key)) drawPlaceholder(scene, key, id, width, height);
  return key;
}

// A pink box with a black outline and the id written inside, so missing art is obvious.
function drawPlaceholder(scene: Phaser.Scene, key: string, id: string, width: number, height: number): void {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d')!;
  context.fillStyle = colorToHex(COLORS.black);
  context.fillRect(0, 0, width, height);
  context.fillStyle = colorToHex(COLORS.placeholder);
  context.fillRect(1, 1, width - 2, height - 2);
  // Wrap the id into lines that fit inside the box.
  const charsPerLine = Math.max(1, Math.floor((width - 3) / CHAR_WIDTH));
  const linesThatFit = Math.max(1, Math.floor((height - 3) / CHAR_HEIGHT));
  for (let line = 0; line < linesThatFit; line++) {
    const part = id.slice(line * charsPerLine, (line + 1) * charsPerLine);
    if (part) drawTextOnCanvas(scene, context, part, 2, 2 + line * CHAR_HEIGHT, COLORS.black);
  }
  scene.textures.addCanvas(key, canvas);
}
