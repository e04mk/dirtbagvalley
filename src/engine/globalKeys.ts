// Keys that open an overlay from wherever you are walking: I/Tab the pack, M the map.
// Called by the world and the camp strip while no overlay is open.

import { wasPressed } from './input';
import { present } from './presentQueue';

export function handleOverlayKeys(canUseMap: boolean): void {
  if (wasPressed('pack')) present({ scene: 'Pack', modal: 'pack' });
  else if (canUseMap && wasPressed('map')) present({ scene: 'Map', modal: 'map' });
}
