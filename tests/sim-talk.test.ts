// M2 wave 1 sim rules (contracts section 15): talking picks a seeded chat and never the same one
// twice in a row, walking only reaches neighbours, and the new crags want their gear.
import { describe, expect, it } from 'vitest';
import { newRun } from '../src/sim/index';
import type { GameState, SimEvent } from '../src/sim/types';
import { loadGameData, type Row } from './helpers/game-data';
import { atPhase, play, rejection, withItem, withStat } from './helpers/sim-helpers';

const data = loadGameData();
// An NPC with a chatter pool and a tree dialogue that stops being due once a flag is set.
const chatty = data.npcs.find((npc) => (npc.chatter ?? []).length >= 3 && typeof npc.dialogueWhen?.notFlag === 'string');
const home: string | undefined = chatty?.places?.[0]?.location;

function dialogueIn(events: SimEvent[]): string | null {
  const event = events.find((candidate) => candidate.type === 'dialogue');
  return event && event.type === 'dialogue' ? event.id : null;
}

// A run standing where the chatty NPC is, with its tree dialogue already done.
function readyToChat(seed: number): GameState {
  const state = play(newRun(seed), [{ type: 'debug_goto', location: home! }]).state;
  return play(state, [{ type: 'effect', effect: { setFlag: chatty!.dialogueWhen.notFlag } }]).state;
}

function chats(seed: number, count: number): string[] {
  let state = readyToChat(seed);
  const ids: string[] = [];
  for (let step = 0; step < count; step++) {
    const { state: after, events } = play(state, [{ type: 'talk', npc: chatty!.id }]);
    ids.push(dialogueIn(events) ?? '(none)');
    state = after;
  }
  return ids;
}

describe.skipIf(!chatty || !home)('talk', () => {
  it('runs the tree dialogue while it is due', () => {
    const state = play(newRun(1), [{ type: 'debug_goto', location: home! }]).state;
    expect(dialogueIn(play(state, [{ type: 'talk', npc: chatty!.id }]).events)).toBe(chatty!.dialogue);
  });

  it('then picks chats from the pool, never the same one twice in a row', () => {
    const ids = chats(2, 60);
    for (const id of ids) expect(chatty!.chatter).toContain(id);
    for (let index = 1; index < ids.length; index++) expect(ids[index], `chat ${index} repeats`).not.toBe(ids[index - 1]);
    expect(new Set(ids).size).toBeGreaterThanOrEqual(3);
  });

  it('is seeded: the same seed gives the same chats, and seeds differ', () => {
    expect(chats(3, 12)).toEqual(chats(3, 12));
    const firstChats = new Set(Array.from({ length: 10 }, (_, seed) => chats(seed + 10, 3).join(',')));
    expect(firstChats.size).toBeGreaterThan(1);
  });

  it('costs no time', () => {
    const state = readyToChat(4);
    const { state: after } = play(state, [{ type: 'talk', npc: chatty!.id }]);
    expect([after.day, after.phase]).toEqual([state.day, state.phase]);
  });

  it("is rejected with 'not_here' when the NPC is somewhere else", () => {
    const elsewhere = data.locations.find((spot) => !(chatty!.places ?? []).some((place: Row) => place.location === spot.id));
    const state = play(newRun(5), [{ type: 'debug_goto', location: elsewhere!.id }]).state;
    const { events } = play(state, [{ type: 'talk', npc: chatty!.id }]);
    expect(rejection(events)).toBe('not_here');
    expect(dialogueIn(events)).toBeNull();
  });

  it('respects the hours in Npc.places (the bartender only works evenings and nights)', () => {
    const closedInTheMorning = (place: Row) => (place.when?.phase ?? []).length > 0 && !place.when.phase.includes('morning');
    // Only NPCs who are nowhere in the morning: someone like Nigel is in Camp 4 by day instead.
    const timed = data.npcs.find((npc) => (npc.places ?? []).length === 1 && closedInTheMorning(npc.places[0]));
    if (!timed) return;
    const place = timed.places[0];
    const morning = play(newRun(6), [{ type: 'debug_goto', location: place.location }]).state;
    expect(rejection(play(morning, [{ type: 'talk', npc: timed.id }]).events)).toBe('not_here');
    const open = atPhase(morning, place.when.phase[0]);
    expect(rejection(play(open, [{ type: 'talk', npc: timed.id }]).events)).toBeNull();
  });
});

describe('walking', () => {
  it("only reaches neighbours; anything else is 'not_neighbour'", () => {
    const start = newRun(7);
    const camp = data.locations.find((spot) => spot.id === start.location)!;
    const neighbours = new Set((camp.exits ?? []).map((exit: Row) => exit.to));
    for (const spot of data.locations) {
      if (neighbours.has(spot.id)) continue;
      // Reverse exits count too: a neighbour may only list the way back.
      if ((spot.exits ?? []).some((exit: Row) => exit.to === camp.id)) continue;
      if (spot.id === camp.id) continue;
      expect(rejection(play(start, [{ type: 'walk', to: spot.id }]).events), `walk to ${spot.id}`).toBe('not_neighbour');
    }
    const next = [...neighbours][0] as string;
    const { state: after, events } = play(start, [{ type: 'walk', to: next }]);
    expect(rejection(events)).toBeNull();
    expect(after.location).toBe(next);
    expect([after.day, after.phase]).toEqual([start.day, start.phase]);
  });
});

describe('the new crags', () => {
  for (const cragId of ['after_six', 'nutcracker', 'outer_limits']) {
    const crag = data.crags.find((candidate) => candidate.id === cragId);
    it.skipIf(!crag)(`${cragId}: refused without its gear, a send with it`, () => {
      let state = play(newRun(8), [{ type: 'debug_goto', location: crag!.locationId }]).state;
      // Enough skill for the crag's minSkill, so the test is about the gear.
      state = withStat(withStat(withStat(state, 'hunger', 0), 'warmth', 100), 'skill', crag!.minSkill ?? 0);
      expect(rejection(play(state, [{ type: 'climb_crag', crag: cragId }]).events)).not.toBeNull();
      // Give every item it asks for; for an anyOf choice, the first option that is an item.
      for (const need of crag!.needs as Row[]) {
        const option = need.item ? need : (need.anyOf ?? []).find((choice: Row) => choice.item);
        if (option) state = withItem(state, option.item, option.count ?? 1);
      }
      const { state: after, events } = play(state, [{ type: 'climb_crag', crag: cragId }]);
      expect(rejection(events)).toBeNull();
      expect(after.stats.skill).toBeGreaterThan(state.stats.skill);
      expect(after.stats.skill).toBeLessThanOrEqual(crag!.skillCap);
    });
  }
});
