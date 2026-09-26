// The end screen shows one story line per tally the run recorded, looked up as `story_<id>`
// (src/scenes/EndScene.ts) with a raw fallback to the key itself if the string is missing (see
// docs/qa/CHANGELOG.md, "M4 full Playwright run-through": `story_partner_lasse` showed literally
// until content added it in 4762e4c). This test derives every tally id the sim can record and
// checks that a matching string exists, so a future partner/wall/crag/item without one is caught
// here instead of on an end-screen screenshot.
import { describe, expect, it } from 'vitest';
import { crags, items, npcs, stores, strings, threats, walls } from '../src/data';
import { loadGameData } from './helpers/game-data';

// Ids written straight into an `addTally` call in src/sim/*.ts, not built from any data list.
const fixedTallyIds = [
  'bivies', 'loot_found', 'cents_spent', 'booty_found', 'dark_sends', 'benighted', 'bails',
  'crux_falls', 'big_falls', 'gear_dropped', 'food_dropped',
];

// RaiderId (src/sim/types.ts): who can raid your food, at camp (src/sim/camp.ts) or a crag
// (src/sim/crags.ts). Not a data list, so it's named here the same way sim/types.ts names it.
const raiderIds = ['chipmunk', 'raven', 'bear'];

// Tally ids the sim builds from an id in a data list (`partner_<npc>`, `sends_<crag>`, ...).
function dynamicTallyIds(): string[] {
  const ids = [...fixedTallyIds];
  for (const npc of npcs) if (npc.partner !== undefined) ids.push(`partner_${npc.id}`);
  for (const raider of raiderIds) ids.push(`raided_by_${raider}`);
  for (const threat of threats) ids.push(`escaped_${threat.id}`, `caught_by_${threat.id}`);
  for (const crag of crags) ids.push(`sends_${crag.id}`);
  for (const wall of walls) ids.push(`wall_attempt_${wall.id}`, `summit_${wall.id}`);
  for (const item of items) {
    if (item.kind === 'food') ids.push(`eaten_${item.id}`);
    if (item.kind === 'booze') ids.push(`drunk_${item.id}`);
  }
  for (const store of stores) for (const line of store.buys ?? []) ids.push(`sold_${line.itemId}`);
  return ids;
}

// Tally ids content names directly (`effect: { ..., tally: 'dumpster_dives' }`), wherever that
// field sits in src/data - a hotspot action, a dialogue choice, a chance branch, the area's
// campsite/campNights rules. Walked generically so a new spot doesn't need a new special case.
function tallyIdsInData(value: unknown, found: Set<string>): void {
  if (Array.isArray(value)) {
    for (const entry of value) tallyIdsInData(entry, found);
    return;
  }
  if (typeof value !== 'object' || value === null) return;
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (key === 'tally' && typeof entry === 'string') found.add(entry);
    else tallyIdsInData(entry, found);
  }
}

describe('end-screen story lines', () => {
  it('has a story_<id> string for every tally id the sim can record', () => {
    const data = loadGameData();
    const found = new Set<string>();
    for (const [kind, rows] of Object.entries(data)) {
      if (kind === 'strings' || kind === 'fileNames') continue;
      tallyIdsInData(rows, found);
    }
    const allIds = new Set([...dynamicTallyIds(), ...found]);
    const missing = [...allIds].filter((id) => strings[`story_${id}`] === undefined).sort();
    expect(missing).toEqual([]);
  });
});
