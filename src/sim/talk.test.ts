// Unit tests for talking (tree dialogue vs random chatter) and for the M2 crags and paths.

import { describe, expect, it } from 'vitest';
import { apply, availableActions, newRun } from './index';
import { findCrag, findNpc } from './lookup';
import { locations } from '../data';
import { play, runAt } from './testHelpers';
import type { Action, GameState, SimEvent } from './types';

const lasse = findNpc('lasse')!;
const talkToLasse: Action = { type: 'talk', npc: 'lasse' };

function dialogueOf(events: SimEvent[]): string | undefined {
  const event = events.find((candidate) => candidate.type === 'dialogue');
  return event?.type === 'dialogue' ? event.id : undefined;
}

// Lasse once his tree dialogue is done, so he only chats.
function chattyLasse(seed: number): GameState {
  return play(newRun(seed), [{ type: 'effect', effect: { setFlag: 'lasse_fika_done' } }]).state;
}

describe('talk', () => {
  it('opens the tree dialogue while its `when` holds', () => {
    const { state, events } = apply(runAt('camp4'), talkToLasse);
    expect(dialogueOf(events)).toBe(lasse.dialogue);
    expect(state.phase).toBe('morning');
  });

  it('then picks chatter from the pool, never the same twice in a row', () => {
    let state = chattyLasse(4);
    const seen: string[] = [];
    for (let i = 0; i < 30; i++) {
      const result = apply(state, talkToLasse);
      seen.push(dialogueOf(result.events)!);
      state = result.state;
    }
    for (const id of seen) expect(lasse.chatter).toContain(id);
    for (let i = 1; i < seen.length; i++) expect(seen[i]).not.toBe(seen[i - 1]);
    expect(new Set(seen).size).toBeGreaterThan(2);
  });

  it('is seeded: the same seed gives the same chats', () => {
    const chats = (seed: number) => {
      let state = chattyLasse(seed);
      const ids: string[] = [];
      for (let i = 0; i < 5; i++) {
        const result = apply(state, talkToLasse);
        ids.push(dialogueOf(result.events)!);
        state = result.state;
      }
      return ids;
    };
    expect(chats(9)).toEqual(chats(9));
  });

  it('only works where the NPC stands, and availableActions offers it', () => {
    expect(apply(runAt('swan_slab'), talkToLasse).events).toEqual([{ type: 'rejected', reason: 'not_here' }]);
    expect(availableActions(runAt('camp4'), { location: 'camp4', npcId: 'lasse' })[0])
      .toEqual({ action: talkToLasse, label: 'action_talk', verb: 'talk', enabled: true, reason: undefined });
  });
});

describe('M2 crags and paths', () => {
  const rackedUp = { climbing_shoes: 1, harness: 1, rope: 1, belay_device: 1, small_rack: 1 };

  it('After Six needs the roped basics, Outer Limits also needs cams', () => {
    const afterSix: Action = { type: 'climb_crag', crag: 'after_six' };
    expect(apply(runAt('manure_pile', { skill: 50 }), afterSix).events).toEqual([{ type: 'rejected', reason: 'missing_gear' }]);
    const sent = apply(runAt('manure_pile', { items: rackedUp, skill: 50 }), afterSix).events;
    expect(sent.some((event) => event.type === 'climbed')).toBe(true);

    const outerLimits: Action = { type: 'climb_crag', crag: 'outer_limits' };
    expect(apply(runAt('cookie_cliff', { items: rackedUp, skill: 50 }), outerLimits).events)
      .toEqual([{ type: 'rejected', reason: 'missing_gear' }]);
    const withCams = apply(runAt('cookie_cliff', { items: { ...rackedUp, cams: 1 }, skill: 50 }), outerLimits).events;
    expect(withCams.some((event) => event.type === 'climbed')).toBe(true);
  });

  it('crag routes pass through as data', () => {
    expect(findCrag('after_six')?.route).toBeDefined();
  });

  it('the ▲ paths from El Cap Meadow are free walks, both ways', () => {
    const meadow = runAt('el_cap_meadow');
    const up = apply(meadow, { type: 'walk', to: 'manure_pile' });
    expect(up.state.location).toBe('manure_pile');
    expect(up.state.phase).toBe('morning');
    expect(apply(up.state, { type: 'walk', to: 'el_cap_meadow' }).state.location).toBe('el_cap_meadow');
    expect(apply(meadow, { type: 'walk', to: 'cookie_cliff' }).state.location).toBe('cookie_cliff');
  });

  it('every exit in the data, whatever its side (left, right, up, down), is a free walk', () => {
    for (const location of locations) {
      for (const exit of location.exits) {
        const { state, events } = apply(runAt(location.id), { type: 'walk', to: exit.to });
        expect(events, `${location.id} -> ${exit.to} (${exit.side})`).toEqual([{ type: 'moved', to: exit.to }]);
        expect(state.phase).toBe('morning');
      }
    }
  });
});
