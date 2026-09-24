// Validates the M1 world data (contracts section 11): the area, stores and can returns, crags,
// threats, endings, map positions and barks. Missing kinds are skipped, never passed.
import { describe, expect, it } from 'vitest';
import { conditionsAndEffects, loadGameData, type Row } from './helpers/game-data';
import { textFitProblems } from './helpers/text-fit';

const data = loadGameData();
const locationIds = new Set(data.locations.map((location) => location.id));
const itemIds = new Set(data.items.map((item) => item.id));
const threatIds = new Set(data.threats.map((threat) => threat.id));
// Must match EndCause in src/sim/types.ts.
const endCauses = ['summit', 'season_end', 'evicted', 'clinic'];
// The map drawing covers the world view.
const mapWidth = 320;
const mapHeight = 168;

describe.skipIf(data.areas.length === 0)('area', () => {
  it('starts and camps in real locations with a real start kit', () => {
    const problems: string[] = [];
    for (const area of data.areas) {
      if (!locationIds.has(area.startLocation)) problems.push(`startLocation "${area.startLocation}"`);
      if (!locationIds.has(area.campLocation)) problems.push(`campLocation "${area.campLocation}"`);
      for (const item of area.startKit ?? []) if (!itemIds.has(item)) problems.push(`startKit item "${item}"`);
      if (!(Number.isInteger(area.seasonDays) && area.seasonDays > 0)) problems.push(`seasonDays ${area.seasonDays}`);
      if (!(Number.isInteger(area.startMoney) && area.startMoney >= 0)) problems.push(`startMoney must be whole cents`);
      if (!endCauses.includes(area.seasonEnd?.cause)) problems.push(`seasonEnd.cause "${area.seasonEnd?.cause}"`);
      if (!(area.seasonEnd?.textId in data.strings)) problems.push(`seasonEnd.textId "${area.seasonEnd?.textId}" is not a strings key`);
      if (!(area.currency?.format in data.strings)) problems.push(`currency.format "${area.currency?.format}" is not a strings key`);
      if (Number.isNaN(Date.parse(area.startDate))) problems.push(`startDate "${area.startDate}"`);
    }
    expect(problems).toEqual([]);
  });
});

describe.skipIf(data.stores.length === 0)('stores', () => {
  it('buy back only real items, for whole cents above 0', () => {
    const problems: string[] = [];
    for (const store of data.stores) {
      for (const entry of store.buys ?? []) {
        if (!itemIds.has(entry.itemId)) problems.push(`${store.id} buys unknown item "${entry.itemId}"`);
        if (!(Number.isInteger(entry.price) && entry.price > 0)) problems.push(`${store.id} buys ${entry.itemId} for ${entry.price}`);
      }
    }
    expect(problems).toEqual([]);
  });

  it('somewhere takes empty cans back, as TASK.md 3.6 promises', () => {
    const takesCans = data.stores.some((store) => (store.buys ?? []).some((entry: Row) => entry.itemId === 'empty_can'));
    expect(takesCans).toBe(true);
  });

  it('never buy an item back for more than any store sells it', () => {
    const problems: string[] = [];
    for (const store of data.stores) {
      for (const entry of store.buys ?? []) {
        const cheapest = Math.min(...data.stores.flatMap((other) =>
          (other.stock ?? []).filter((sold: Row) => sold.itemId === entry.itemId).map((sold: Row) => sold.price)));
        if (entry.price > cheapest) problems.push(`${store.id} buys ${entry.itemId} for ${entry.price}, sold for ${cheapest}`);
      }
    }
    expect(problems).toEqual([]);
  });
});

describe.skipIf(data.crags.length === 0)('crags', () => {
  it('have sane numbers and needs that name real items', () => {
    const problems: string[] = [];
    for (const crag of data.crags) {
      if (!(crag.skillCap > 0 && crag.skillCap <= 100)) problems.push(`${crag.id}: skillCap ${crag.skillCap}`);
      if (!(crag.bootyChance >= 0 && crag.bootyChance <= 1)) problems.push(`${crag.id}: bootyChance ${crag.bootyChance}`);
      if (!(Number.isInteger(crag.phaseCost) && crag.phaseCost >= 1)) problems.push(`${crag.id}: phaseCost ${crag.phaseCost}`);
      if (!locationIds.has(crag.id) && !locationIds.has(crag.locationId)) problems.push(`${crag.id}: no location with this id`);
      for (const need of crag.needs ?? []) {
        if (need.item && !itemIds.has(need.item)) problems.push(`${crag.id}: needs unknown item "${need.item}"`);
        problems.push(...textFitProblems(need.label ?? '', 1).map((problem) => `${crag.id} need: ${problem}`));
      }
    }
    expect(problems).toEqual([]);
  });

  it('Swan Slab is the M1 crag, capped at 20', () => {
    expect(data.crags.find((crag) => crag.id === 'swan_slab')?.skillCap).toBe(20);
  });
});

describe.skipIf(data.threats.length === 0)('threats', () => {
  it('have difficulty 0-1 and a running length', () => {
    const problems = data.threats.flatMap((threat) => [
      ...(threat.difficulty >= 0 && threat.difficulty <= 1 ? [] : [`${threat.id}: difficulty ${threat.difficulty}`]),
      ...(threat.length > 0 ? [] : [`${threat.id}: length ${threat.length}`]),
    ]);
    expect(problems).toEqual([]);
  });

  it('have start, escape and caught texts that fit in a box', () => {
    const problems: string[] = [];
    for (const threat of data.threats) {
      for (const field of ['startText', 'escapeText', 'caughtText']) {
        if (typeof threat[field] !== 'string') continue;
        problems.push(...textFitProblems(threat[field]).map((problem) => `${threat.id}.${field}: ${problem}`));
      }
    }
    expect(problems).toEqual([]);
  });

  it("every 'chase_<threat>' event in the data names a threat that exists", () => {
    const problems = conditionsAndEffects(data)
      .filter(({ effect }) => typeof effect?.event === 'string' && effect.event.startsWith('chase_'))
      .filter(({ effect }) => !threatIds.has(effect!.event.slice('chase_'.length)))
      .map(({ where, effect }) => `${where}: ${effect!.event}`);
    expect(problems).toEqual([]);
  });

  it('M1 has the bear, set off by dumpster diving', () => {
    expect(threatIds.has('bear')).toBe(true);
    const bearEvents = conditionsAndEffects(data).filter(({ effect }) => effect?.event === 'chase_bear');
    expect(bearEvents.length, 'no effect in the data starts a bear chase').toBeGreaterThan(0);
  });
});

describe.skipIf(data.endings.length === 0)('endings', () => {
  it('have exactly one ending per EndCause', () => {
    const causes = data.endings.map((ending) => ending.cause).sort();
    expect(causes).toEqual([...endCauses].sort());
  });

  it('point to strings keys for their headline and text', () => {
    const problems: string[] = [];
    for (const ending of data.endings) {
      for (const [field, value] of Object.entries(ending)) {
        if (field.endsWith('Id') && !(String(value) in data.strings)) problems.push(`${ending.id}.${field}: "${value}" is not a strings key`);
      }
      if (!ending.textId) problems.push(`${ending.id}: no textId`);
    }
    expect(problems).toEqual([]);
  });
});

describe.skipIf(!data.locations.some((location) => 'mapX' in location))('map', () => {
  it('places every location on the map drawing, apart from each other', () => {
    const problems: string[] = [];
    const seen = new Map<string, string>();
    for (const location of data.locations) {
      const { mapX, mapY, mapName } = location;
      if (!(mapX >= 0 && mapX < mapWidth && mapY >= 0 && mapY < mapHeight)) problems.push(`${location.id}: map ${mapX},${mapY}`);
      if (typeof mapName !== 'string' || mapName === '') problems.push(`${location.id}: no mapName`);
      else problems.push(...textFitProblems(mapName, 1).map((problem) => `${location.id} mapName: ${problem}`));
      const key = `${mapX},${mapY}`;
      if (seen.has(key)) problems.push(`${location.id} sits on top of ${seen.get(key)}`);
      seen.set(key, location.id);
    }
    expect(problems).toEqual([]);
  });

  it('has Camp 4, Swan Slab and Yosemite Village (M1)', () => {
    for (const id of ['camp4', 'swan_slab', 'yosemite_village']) expect(locationIds.has(id), id).toBe(true);
  });
});

describe('barks', () => {
  it('Lasse and at least one tourist have barks', () => {
    const lasse = data.npcs.find((npc) => npc.id === 'lasse');
    expect(lasse?.barks?.length ?? 0, 'Lasse has no barks').toBeGreaterThan(0);
    const tourists = data.npcs.filter((npc) => npc.id.includes('tourist') && (npc.barks ?? []).length > 0);
    expect(tourists.length, 'no npc with "tourist" in its id has barks').toBeGreaterThan(0);
  });
});

describe('camp strip', () => {
  it('keeps hotspots inside the 320x56 strip, with real dialogues and labels that fit', async () => {
    const { campStrip } = await import('../src/data');
    const dialogueIds = new Set(data.dialogues.map((dialogue) => dialogue.id));
    const problems: string[] = [];
    for (const hotspot of campStrip.hotspots) {
      const where = `strip/${hotspot.id}`;
      if (hotspot.x < 0 || hotspot.x + hotspot.w > 320 || hotspot.y < 0 || hotspot.y + hotspot.h > 56) problems.push(`${where}: outside 320x56`);
      problems.push(...textFitProblems(hotspot.name, 1).map((problem) => `${where} name: ${problem}`));
      for (const action of hotspot.actions) {
        if (action.dialogue && !dialogueIds.has(action.dialogue)) problems.push(`${where}: unknown dialogue "${action.dialogue}"`);
        problems.push(...textFitProblems(action.label, 1).map((problem) => `${where} ${action.verb}: ${problem}`));
      }
    }
    expect(problems).toEqual([]);
    expect(campStrip.hotspots.some((hotspot) => hotspot.actions.some((action) => action.verb === 'sleep')), 'no place to sleep in the strip').toBe(true);
  });
});
