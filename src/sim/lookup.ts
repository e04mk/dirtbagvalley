// The one place where the sim reads game data from src/data, so the rest of the sim stays free
// of area facts and the data wiring is easy to find.

import { area } from '../data/area';
import { items, locations, npcs } from '../data';
import { crags } from '../data/crags';
import { walls } from '../data/walls';
import { stores } from '../data/stores';
import { threats } from '../data/threats';
import { campStrip } from '../data/campStrip';
import { loot } from '../data/loot';
import { swedishNamesFemale, swedishNamesMale } from '../data/names';
import type { LootEntry } from './types';
import type { Area, Crag, Hotspot, Item, Location, Npc, Store, Threat, Wall } from '../data/schema';

export { area, stores, swedishNamesFemale, swedishNamesMale, walls };

// Everything that can be found lying around (loot.ts rolls for it).
export function lootEntries(): LootEntry[] {
  return loot;
}

export function findItem(id: string): Item | undefined {
  return items.find((item) => item.id === id);
}

export function findStore(id: string): Store | undefined {
  return stores.find((store) => store.id === id);
}

export function findCrag(id: string): Crag | undefined {
  return crags.find((crag) => crag.id === id);
}

export function findWall(id: string): Wall | undefined {
  return walls.find((wall) => wall.id === id);
}

export function findThreat(id: string): Threat | undefined {
  return threats.find((threat) => threat.id === id);
}

export function findNpc(id: string): Npc | undefined {
  return npcs.find((npc) => npc.id === id);
}

export function findLocation(id: string): Location | undefined {
  return locations.find((location) => location.id === id);
}

// The camp strip is not a location, but its hotspots work the same way (location 'camp_strip').
// Two locations are neighbours when either has an exit (left, right, up or down) to the other.
export function areNeighbours(fromId: string, toId: string): boolean {
  const leadsTo = (a: string, b: string) => findLocation(a)?.exits.some((exit) => exit.to === b) ?? false;
  return leadsTo(fromId, toId) || leadsTo(toId, fromId);
}

export function findHotspot(locationId: string, hotspotId: string): Hotspot | undefined {
  if (locationId === campStrip.id) return campStrip.hotspots.find((hotspot) => hotspot.id === hotspotId);
  return findLocation(locationId)?.hotspots.find((hotspot) => hotspot.id === hotspotId);
}

// Where a camp is on the map. Camps that are not locations themselves (the Camp 4 boulders, the
// YOSAR site) are spots inside the area's campground location.
export function campLocationOf(campId: string): string {
  return findLocation(campId) !== undefined ? campId : currentArea().campLocation;
}

// The area this run is set in. Only Yosemite exists for now (TASK.md 11.1).
export function currentArea(): Area {
  return area;
}
