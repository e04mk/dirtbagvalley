// The one place where the sim reads game data from src/data, so the rest of the sim stays free
// of area facts and the data wiring is easy to find.

import { area } from '../data/area';
import { items, locations } from '../data';
import { crags } from '../data/crags';
import { stores } from '../data/stores';
import { threats } from '../data/threats';
import { campStrip } from '../data/campStrip';
import { swedishNamesFemale, swedishNamesMale } from '../data/names';
import type { Area, Crag, Hotspot, Item, Location, Store, Threat } from '../data/schema';

export { area, swedishNamesFemale, swedishNamesMale };

export function findItem(id: string): Item | undefined {
  return items.find((item) => item.id === id);
}

export function findStore(id: string): Store | undefined {
  return stores.find((store) => store.id === id);
}

export function findCrag(id: string): Crag | undefined {
  return crags.find((crag) => crag.id === id);
}

export function findThreat(id: string): Threat | undefined {
  return threats.find((threat) => threat.id === id);
}

export function findLocation(id: string): Location | undefined {
  return locations.find((location) => location.id === id);
}

// The camp strip is not a location, but its hotspots work the same way (location 'camp_strip').
export function findHotspot(locationId: string, hotspotId: string): Hotspot | undefined {
  if (locationId === campStrip.id) return campStrip.hotspots.find((hotspot) => hotspot.id === hotspotId);
  return findLocation(locationId)?.hotspots.find((hotspot) => hotspot.id === hotspotId);
}

// The area this run is set in. Only Yosemite exists for now (TASK.md 11.1).
export function currentArea(): Area {
  return area;
}
