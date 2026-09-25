// The location's name sign (script lettering in a white box) in the top-right corner of the
// world view, like the remake.

import Phaser from 'phaser';
import { textureFor, gfxEntry } from '../engine/gfx';
import { SCREEN_WIDTH } from '../engine/layout';

const SIGN_MARGIN = 5;
const PLACEHOLDER_W = 72;
const PLACEHOLDER_H = 20;

// Returns the y just below the sign, so name tags can keep clear of it.
export function addLocationSign(scene: Phaser.Scene, locationId: string): number {
  const id = `sign_${locationId}`;
  const entry = gfxEntry(id);
  const width = entry?.w ?? PLACEHOLDER_W;
  const height = entry?.h ?? PLACEHOLDER_H;
  scene.add.image(SCREEN_WIDTH - SIGN_MARGIN - width, SIGN_MARGIN, textureFor(scene, id, width, height)).setOrigin(0, 0);
  return SIGN_MARGIN + height;
}
