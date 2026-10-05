// Where you can act in the camp strip: its hotspots from src/data/campStrip.ts. Their x is
// strip-local (0-320) and y is in strip rows (0-48); the sim knows the place as 'camp_strip'.

import { campStrip } from '../data';

export function campStripPlace(): typeof campStrip {
  return campStrip;
}
