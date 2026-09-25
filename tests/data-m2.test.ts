// M2 wave 1 data (contracts section 15): the new locations and crag spots, the new crags and their
// animation routes, the Mountain Shop, NPC chatter pools and ambient conversations.
import { describe, expect, it } from 'vitest';
import { loadGameData, type Row } from './helpers/game-data';
import { barkMaxChars, textFitProblems } from './helpers/text-fit';

const data = loadGameData();
const location = (id: string) => data.locations.find((candidate) => candidate.id === id);
const npcIds = new Set(data.npcs.map((npc) => npc.id));
const dialogueIds = new Set(data.dialogues.map((dialogue) => dialogue.id));
const worldHeight = 168;
const screenWidth = 320;

// Where an NPC can stand (Npc.places), as location ids.
function placesOf(npcId: string): string[] {
  return (data.npcs.find((npc) => npc.id === npcId)?.places ?? []).map((place: Row) => place.location);
}

describe('M2 wave 1 locations', () => {
  const expected: [string, number][] = [
    ['yosemite_lodge', 2], ['curry_village', 2], ['el_cap_meadow', 2], ['manure_pile', 1], ['cookie_cliff', 1],
  ];
  for (const [id, screens] of expected) {
    it(`${id} exists with ${screens} screen(s) and a place on the map`, () => {
      const found = location(id);
      expect(found, `${id} is missing`).toBeDefined();
      expect(found!.screens).toBe(screens);
      expect(typeof found!.mapName).toBe('string');
    });
  }

  it("El Cap Meadow's 'up' exits lead to the Manure Pile and Cookie Cliff", () => {
    const ups = (location('el_cap_meadow')?.exits ?? []).filter((exit: Row) => exit.side === 'up').map((exit: Row) => exit.to).sort();
    expect(ups).toEqual(['cookie_cliff', 'manure_pile']);
  });

  it("the crag spots lead back down to the meadow with a 'down' exit (contracts 15)", () => {
    for (const id of ['manure_pile', 'cookie_cliff']) {
      const down = (location(id)?.exits ?? []).filter((exit: Row) => exit.side === 'down');
      expect(down.map((exit: Row) => exit.to), `${id} down exits`).toEqual(['el_cap_meadow']);
    }
  });

  it('every location can be left again (an exit, or the map)', () => {
    const stuck = data.locations.filter((candidate) => (candidate.exits ?? []).length === 0 && typeof candidate.mapName !== 'string');
    expect(stuck.map((candidate) => candidate.id)).toEqual([]);
  });
});

describe('M2 wave 1 crags', () => {
  // Caps from TASK.md 3.8.
  const caps: [string, string, number][] = [
    ['after_six', 'manure_pile', 35], ['nutcracker', 'manure_pile', 55], ['outer_limits', 'cookie_cliff', 70],
  ];
  for (const [id, where, cap] of caps) {
    it(`${id} is at ${where}, capped at ${cap}, daylight only`, () => {
      const crag = data.crags.find((candidate) => candidate.id === id);
      expect(crag, `${id} is missing`).toBeDefined();
      expect(crag!.locationId).toBe(where);
      expect(crag!.skillCap).toBe(cap);
      expect(crag!.hours).toEqual(['morning', 'afternoon']);
    });
  }

  it('each harder crag needs everything the easier one at the same place needs', () => {
    // Items a crag asks for, including those inside an anyOf choice ("a small rack or a partner").
    const itemsIn = (need: Row): string[] => [need.item, ...(need.anyOf ?? []).flatMap(itemsIn)].filter(Boolean);
    const needs = (id: string) => new Set((data.crags.find((crag) => crag.id === id)?.needs ?? []).flatMap(itemsIn));
    for (const item of needs('after_six')) expect(needs('nutcracker').has(item), `nutcracker lacks ${item}`).toBe(true);
    expect(needs('outer_limits').has('cams')).toBe(true);
  });

  it('every crag has an animation route on its own screen, above the ground', () => {
    const problems: string[] = [];
    for (const crag of data.crags) {
      const spot = location(crag.locationId);
      if (!crag.route) { problems.push(`${crag.id}: no route`); continue; }
      if (!spot) { problems.push(`${crag.id}: unknown location ${crag.locationId}`); continue; }
      if (!(crag.route.x >= 0 && crag.route.x < spot.screens * screenWidth)) problems.push(`${crag.id}: route.x ${crag.route.x} off the location`);
      if (!(crag.route.topY >= 0 && crag.route.topY < spot.groundY && crag.route.topY < worldHeight)) problems.push(`${crag.id}: route.topY ${crag.route.topY}`);
    }
    expect(problems).toEqual([]);
  });

  it('a crag hotspot sends climb_crag for each crag', () => {
    const offered = new Set(data.locations.flatMap((spot) => (spot.hotspots ?? []).flatMap((hotspot: Row) =>
      hotspot.actions.map((action: Row) => action.crag)).filter(Boolean)));
    expect(data.crags.map((crag) => crag.id).filter((id) => !offered.has(id))).toEqual([]);
  });
});

describe('the Mountain Shop', () => {
  it('sells the 1994 gear the new crags need, a real sleeping bag and a headlamp', () => {
    const shop = data.stores.find((store) => store.locationId === 'curry_village' && (store.stock ?? []).some((entry: Row) => entry.itemId === 'rope'));
    expect(shop, 'no store at Curry Village sells rope').toBeDefined();
    const sold = new Set(shop!.stock.map((entry: Row) => entry.itemId));
    for (const item of ['rope', 'harness', 'belay_device', 'small_rack', 'cams', 'sleeping_bag', 'headlamp']) {
      expect(sold.has(item), `Mountain Shop does not sell ${item}`).toBe(true);
    }
  });

  it('every crag need can be bought somewhere (or is in the start kit)', () => {
    const sold = new Set(data.stores.flatMap((store) => (store.stock ?? []).map((entry: Row) => entry.itemId)));
    const kit = new Set(data.areas.flatMap((area) => area.startKit ?? []));
    const missing = data.crags.flatMap((crag) => (crag.needs ?? []).filter((need: Row) => need.item && !sold.has(need.item) && !kit.has(need.item))
      .map((need: Row) => `${crag.id}: ${need.item}`));
    expect(missing).toEqual([]);
  });
});

describe.skipIf(!data.npcs.some((npc) => npc.chatter))('NPC chatter', () => {
  it('pools name real dialogues and hold at least two, so no chat has to repeat', () => {
    const problems: string[] = [];
    for (const npc of data.npcs.filter((candidate) => candidate.chatter)) {
      if (npc.chatter.length < 2) problems.push(`${npc.id}: only ${npc.chatter.length} chat`);
      for (const id of npc.chatter) if (!dialogueIds.has(id)) problems.push(`${npc.id}: unknown chat "${id}"`);
      if (new Set(npc.chatter).size !== npc.chatter.length) problems.push(`${npc.id}: a chat is listed twice`);
    }
    expect(problems).toEqual([]);
  });
});

describe.skipIf(data.conversations.length === 0)('ambient conversations', () => {
  it('have unique ids and name two different NPCs who can both stand at the location', () => {
    const problems: string[] = [];
    const ids = data.conversations.map((conversation) => conversation.id);
    if (new Set(ids).size !== ids.length) problems.push('duplicate conversation ids');
    for (const conversation of data.conversations) {
      const where = conversation.id;
      if (!data.locations.some((spot) => spot.id === conversation.locationId)) problems.push(`${where}: unknown location`);
      for (const side of ['a', 'b']) {
        const npc = conversation[side];
        if (!npcIds.has(npc)) problems.push(`${where}: unknown npc "${npc}"`);
        else if (!placesOf(npc).includes(conversation.locationId)) problems.push(`${where}: ${npc} never stands at ${conversation.locationId}`);
      }
      if (conversation.a === conversation.b) problems.push(`${where}: talks to itself`);
    }
    expect(problems).toEqual([]);
  });

  it(`lines are bubble-sized (≤ ${barkMaxChars} characters), spoken, and both sides talk`, () => {
    const problems: string[] = [];
    for (const conversation of data.conversations) {
      const lines: Row[] = conversation.lines ?? [];
      if (lines.length < 2) problems.push(`${conversation.id}: fewer than two lines`);
      const speakers = new Set(lines.map((line) => line.by));
      if (!(speakers.has('a') && speakers.has('b'))) problems.push(`${conversation.id}: only one side speaks`);
      lines.forEach((line, index) => {
        const where = `${conversation.id}[${index}]`;
        if (!['a', 'b'].includes(line.by)) problems.push(`${where}: by "${line.by}"`);
        if (line.text.length > barkMaxChars) problems.push(`${where}: ${line.text.length} chars: "${line.text}"`);
        if (!(typeof line.say === 'string' && line.say.length > 0)) problems.push(`${where}: missing say`);
        problems.push(...textFitProblems(line.text, 1).map((problem) => `${where}: ${problem}`));
      });
    }
    expect(problems).toEqual([]);
  });
});
