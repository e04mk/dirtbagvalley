// Draws the ▲/▼ markers of a location's up and down paths in the dirt under the ground line,
// and a name tag saying where the path goes when you stand at one.

import Phaser from 'phaser';
import type { Location } from '../data';
import { findLocation } from '../engine/world';
import { isPathExit } from '../engine/pathExits';
import { COLORS } from '../engine/colors';
import { addText } from '../engine/font';
import { SCREEN_WIDTH } from '../engine/layout';
import { drawBox } from './box';
import { createBubble } from './bubble';

const MARKER_W = 9;
const MARKER_H = 10;

export type ExitMarkers = { update(screenLeft: number, nearExitTo: string | null): void };

export function createExitMarkers(scene: Phaser.Scene, location: Location): ExitMarkers {
  const exits = location.exits.filter(isPathExit);
  const markers = exits.map(exit => {
    const shapes = scene.add.graphics();
    drawBox(shapes, 0, 0, MARKER_W, MARKER_H);
    const arrow = addText(scene, 2, 1, exit.side === 'up' ? '▲' : '▼', COLORS.black);
    return { exit, parts: [shapes, arrow] };
  });
  const nameTag = createBubble(scene);
  const top = location.groundY + 3;

  return {
    update(screenLeft, nearExitTo) {
      for (const { exit, parts } of markers) {
        const left = Math.round(exit.x! - screenLeft - MARKER_W / 2);
        const onScreen = left > -MARKER_W && left < SCREEN_WIDTH;
        parts[0].setPosition(left, top).setVisible(onScreen);
        parts[1].setPosition(left + 2, top + 1).setVisible(onScreen);
      }
      const near = exits.find(exit => exit.to === nearExitTo);
      if (near) nameTag.show(findLocation(near.to).mapName, near.x! - screenLeft, top - 1);
      else nameTag.hide();
    },
  };
}
