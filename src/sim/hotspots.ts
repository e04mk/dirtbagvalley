// availableActions: turns what the player is facing into a ready-made menu, so the engine never
// has to evaluate conditions. Each option carries the exact Action to send to apply().

import type { ActionContext, ActionOption, GameState } from './types';
import type { HotspotAction, Store } from '../data/schema';
import { checkCondition } from './effects';
import { findCrag, findHotspot, findItem, findStore } from './lookup';
import { cragOpen, meetsRequirement } from './crags';
import { itemCount } from './inventory';
import { canSleep } from './actions';

// With a hotspot: its actions whose `when` holds. Without one: wait and sleep.
export function availableActions(state: GameState, context: ActionContext): ActionOption[] {
  if (state.over !== null || state.chase !== null) return [];
  if (context.hotspotId === undefined) return generalOptions(state);

  const hotspot = findHotspot(context.location, context.hotspotId);
  if (hotspot === undefined || !checkCondition(state, hotspot.when)) return [];
  const options: ActionOption[] = [];
  for (const hotspotAction of hotspot.actions) {
    if (!checkCondition(state, hotspotAction.when)) continue;
    options.push(...optionsFor(state, hotspotAction));
  }
  return options;
}

function generalOptions(state: GameState): ActionOption[] {
  const sleepAllowed = canSleep(state);
  return [
    { action: { type: 'wait' }, label: 'action_wait', enabled: true },
    {
      action: { type: 'sleep' },
      label: 'action_sleep',
      enabled: sleepAllowed,
      reason: sleepAllowed ? undefined : 'not_tired',
    },
  ];
}

// One hotspot action becomes one option, or several for a store (one per item).
function optionsFor(state: GameState, hotspotAction: HotspotAction): ActionOption[] {
  const verb = hotspotAction.verb;
  if (hotspotAction.crag !== undefined) {
    const crag = findCrag(hotspotAction.crag);
    const here = crag !== undefined && crag.locationId === state.location;
    const open = here && cragOpen(state, crag);
    const ready = open && crag.needs.every((need) => meetsRequirement(state, need));
    return [{
      action: { type: 'climb_crag', crag: hotspotAction.crag, effect: hotspotAction.effect },
      label: hotspotAction.label,
      verb,
      enabled: ready,
      reason: ready ? undefined : !here ? 'not_here' : !open ? 'closed' : 'missing_gear',
    }];
  }
  if (hotspotAction.store !== undefined) return storeOptions(state, hotspotAction.store, verb);
  if (hotspotAction.simAction !== undefined) return [campOption(state, hotspotAction)];
  if (hotspotAction.opens !== undefined) {
    return [{ action: { type: 'effect', effect: {} }, label: hotspotAction.label, verb, enabled: true, opens: hotspotAction.opens }];
  }

  const price = hotspotAction.cost?.money ?? 0;
  const affordable = price <= state.stats.money;
  return [{
    action: { type: 'effect', effect: hotspotAction.effect ?? {}, cost: hotspotAction.cost },
    label: hotspotAction.label,
    verb,
    enabled: affordable,
    reason: affordable ? undefined : 'no_money',
    dialogue: hotspotAction.dialogue,
  }];
}

// Camp strip actions: the bear box and going to bed.
function campOption(state: GameState, hotspotAction: HotspotAction): ActionOption {
  const base = { label: hotspotAction.label, verb: hotspotAction.verb };
  switch (hotspotAction.simAction) {
    case 'stash': {
      const hasFood = Object.keys(state.items).some((id) => findItem(id)?.kind === 'food');
      return { ...base, action: { type: 'stash' }, enabled: hasFood, reason: hasFood ? undefined : 'no_food' };
    }
    case 'unstash': {
      const boxed = Object.keys(state.bearBox).length > 0;
      return { ...base, action: { type: 'unstash' }, enabled: boxed, reason: boxed ? undefined : 'not_in_box' };
    }
    default: {
      const tired = canSleep(state);
      return { ...base, action: { type: 'sleep' }, enabled: tired, reason: tired ? undefined : 'not_tired' };
    }
  }
}

// Verb 'buy' gives a buy option for every item in stock. Any other verb (like 'give' at the
// recycling bins) gives a sell option for everything the store takes back that you carry.
function storeOptions(state: GameState, storeId: string, verb: string): ActionOption[] {
  const store = findStore(storeId);
  if (store === undefined) return [];
  const open = store.hours.includes(state.phase);
  const options: ActionOption[] = [];
  if (verb !== 'buy') return sellOptions(state, store, open);
  for (const line of store.stock) {
    const affordable = line.price <= state.stats.money;
    options.push({
      action: { type: 'buy', store: storeId, item: line.itemId },
      label: findItem(line.itemId)?.name ?? line.itemId,
      verb,
      enabled: open && affordable,
      reason: !open ? 'closed' : affordable ? undefined : 'no_money',
    });
  }
  return options;
}

function sellOptions(state: GameState, store: Store, open: boolean): ActionOption[] {
  const options: ActionOption[] = [];
  for (const line of store.buys ?? []) {
    const count = itemCount(state, line.itemId);
    if (count === 0) continue;
    options.push({
      action: { type: 'sell', store: store.id, item: line.itemId, n: count },
      label: findItem(line.itemId)?.name ?? line.itemId,
      verb: 'sell',
      enabled: open,
      reason: open ? undefined : 'closed',
    });
  }
  return options;
}
