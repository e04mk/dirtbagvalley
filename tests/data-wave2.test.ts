// M2 wave 2 data (contracts section 16): the 7-night limit, weather, partners, lending, limited
// used-gear stock, rangers and coyotes, the backpack, the Ahwahnee and Washington Column crags.
// Each part skips (visibly) until its data exists.
import { describe, expect, it } from 'vitest';
import { loadGameData, type Row } from './helpers/game-data';
import { textFitProblems } from './helpers/text-fit';

const data = loadGameData();
const area = data.areas[0];
const itemIds = new Set(data.items.map((item) => item.id));
const threatIds = new Set(data.threats.map((threat) => threat.id));
const crag = (id: string) => data.crags.find((candidate) => candidate.id === id);
const partners = data.npcs.filter((npc) => npc.partner);
const lenders = data.npcs.filter((npc) => (npc.lends ?? []).length > 0);
const limitedStock = data.stores.flatMap((store) => (store.stock ?? []).filter((entry: Row) => entry.limit !== undefined)
  .map((entry: Row) => ({ store, entry })));

describe.skipIf(!area?.campsite?.nightLimit)('the Camp 4 night limit', () => {
  it('is 7 nights, and the campsite still has its paid flag and unpaid-night effect', () => {
    expect(area.campsite.nightLimit).toBe(7);
    expect(typeof area.campsite.paidFlag === 'string' || typeof area.campsite.settledFlag === 'string').toBe(true);
  });

  it('Camp 4 offers boulder camping (camp: camp4_boulders)', () => {
    const actions = data.locations.find((spot) => spot.id === 'camp4')!.hotspots.flatMap((hotspot: Row) => hotspot.actions);
    const boulder = actions.find((action: Row) => JSON.stringify(action.effect ?? {}).includes('camp4_boulders'));
    expect(boulder, 'no Camp 4 action moves your camp to the boulders').toBeDefined();
  });
});

describe.skipIf(!area?.weather)('weather', () => {
  it('has chances between 0 and 1 and at most 2 storms a season', () => {
    const weather = area.weather as Row;
    const chances = Object.entries(weather).filter(([key, value]) => typeof value === 'number' && /chance/i.test(key));
    expect(chances.length).toBeGreaterThan(0);
    for (const [key, value] of chances) expect(value as number, key).toBeGreaterThanOrEqual(0);
    for (const [key, value] of chances) expect(value as number, key).toBeLessThanOrEqual(1);
    const maxStorms = weather.maxStorms ?? weather.stormsPerSeason ?? weather.maxStormsPerSeason;
    expect(maxStorms, 'no storm limit in Area.weather').toBeLessThanOrEqual(2);
  });

  it('the Visitor Center in the Village has a forecast hotspot', () => {
    const village = data.locations.find((spot) => spot.id === 'yosemite_village');
    const forecast = (village?.hotspots ?? []).find((hotspot: Row) => /visitor/i.test(hotspot.id) || /visitor/i.test(hotspot.name));
    expect(forecast, 'no Visitor Center hotspot in yosemite_village').toBeDefined();
  });
});

describe('threats', () => {
  it.skipIf(!threatIds.has('ranger'))('rangers and coyotes are chase threats with sane numbers', () => {
    for (const id of ['ranger', 'coyote']) {
      const threat = data.threats.find((candidate) => candidate.id === id);
      expect(threat, `${id} missing`).toBeDefined();
      expect(threat!.difficulty).toBeGreaterThanOrEqual(0);
      expect(threat!.difficulty).toBeLessThanOrEqual(1);
      expect(threat!.length).toBeGreaterThan(0);
    }
  });
});

describe.skipIf(partners.length === 0)('partners', () => {
  it('Nigel, Skye and Lasse can be partners, with an unlock condition, a demand and a quirk', () => {
    const ids = partners.map((npc) => npc.id).sort();
    for (const id of ['lasse', 'nigel', 'skye']) expect(ids).toContain(id);
    const problems: string[] = [];
    for (const npc of partners) {
      const partner = npc.partner as Row;
      if (typeof partner.unlock !== 'object') problems.push(`${npc.id}: no unlock condition`);
      if (partner.demand === undefined) problems.push(`${npc.id}: no demand`);
      if (typeof partner.quirk !== 'string' || partner.quirk === '') problems.push(`${npc.id}: no quirk`);
      for (const entry of [...(partner.demand?.take ?? []), ...(partner.demand?.give ?? [])]) {
        if (!itemIds.has(entry.item)) problems.push(`${npc.id}: demand names unknown item ${entry.item}`);
      }
    }
    expect(problems).toEqual([]);
  });

  it.skipIf(!crag('after_six'))('After Six accepts a small rack OR a partner for the day (Requirement.anyOf)', () => {
    const needs = crag('after_six')!.needs as Row[];
    const choice = needs.find((need) => Array.isArray(need.anyOf));
    expect(choice, 'After Six has no anyOf requirement').toBeDefined();
    const options = JSON.stringify(choice!.anyOf);
    expect(options).toContain('small_rack');
    expect(options).toMatch(/partner/);
  });
});

describe.skipIf(lenders.length === 0)('lending', () => {
  it('lenders lend real items for a number of days, above a karma level', () => {
    const problems: string[] = [];
    for (const npc of lenders) {
      for (const loan of npc.lends as Row[]) {
        const where = `${npc.id} lends ${loan.item}`;
        if (!itemIds.has(loan.item)) problems.push(`${where}: unknown item`);
        if (!(Number.isInteger(loan.days) && loan.days > 0)) problems.push(`${where}: days ${loan.days}`);
        if (!(typeof loan.minKarma === 'number' && loan.minKarma >= 0)) problems.push(`${where}: minKarma ${loan.minKarma}`);
      }
    }
    expect(problems).toEqual([]);
  });
});

describe.skipIf(limitedStock.length === 0)('used gear on the board', () => {
  it('limited stock is a whole number above 0, and the store says when it restocks', () => {
    const problems = limitedStock.flatMap(({ store, entry }) => [
      ...(Number.isInteger(entry.limit) && entry.limit > 0 ? [] : [`${store.id}/${entry.itemId}: limit ${entry.limit}`]),
      ...(Number.isInteger(store.restockDays) && store.restockDays > 0 ? [] : [`${store.id}: restockDays ${store.restockDays}`]),
    ]);
    expect(problems).toEqual([]);
  });
});

describe.skipIf(!itemIds.has('backpack'))('the snack-bag rule', () => {
  it('a backpack exists and some store sells it', () => {
    const sold = data.stores.some((store) => (store.stock ?? []).some((entry: Row) => entry.itemId === 'backpack'));
    expect(sold).toBe(true);
  });
});

describe('new places and crags', () => {
  it.skipIf(!data.locations.some((spot) => spot.id === 'ahwahnee'))('the Ahwahnee and Washington Column are one screen each, on the map', () => {
    for (const id of ['ahwahnee', 'washington_column']) {
      const spot = data.locations.find((candidate) => candidate.id === id);
      expect(spot, `${id} missing`).toBeDefined();
      expect(spot!.screens).toBe(1);
      expect(typeof spot!.mapName).toBe('string');
      problemsFree(textFitProblems(spot!.mapName, 1));
    }
  });

  it.skipIf(!crag('royal_arches'))('Royal Arches: at the Ahwahnee, cap 50, a headlamp and a small rack, 2 phases', () => {
    const arches = crag('royal_arches')!;
    expect(arches.locationId).toBe('ahwahnee');
    expect(arches.skillCap).toBe(50);
    expect(arches.phaseCost).toBe(2);
    const needs = JSON.stringify(arches.needs);
    expect(needs).toContain('headlamp');
    expect(needs).toContain('small_rack');
  });

  it.skipIf(!crag('astroman'))('Astroman: at Washington Column, cap 85, skill 60 or more, a full rack', () => {
    const astroman = crag('astroman')!;
    expect(astroman.locationId).toBe('washington_column');
    expect(astroman.skillCap).toBe(85);
    expect(JSON.stringify(astroman)).toMatch(/60/);
    expect(JSON.stringify(astroman.needs)).toMatch(/rack/);
  });
});

function problemsFree(problems: string[]): void {
  expect(problems).toEqual([]);
}
