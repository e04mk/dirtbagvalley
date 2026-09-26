// availableActions: turns what the player is facing into a ready-made menu, so the engine never
// has to evaluate conditions. Each option carries the exact Action to send to apply().

import type { ActionContext, ActionOption, GameState } from './types';
import type { HotspotAction, Store } from '../data/schema';
import { checkCondition } from './effects';
import { findCrag, findHotspot, findItem, findStore, findWall } from './lookup';
import { whyCantStartWall } from './wallRules';
import { npcOptions } from './npcOptions';
import { soldSinceRestock } from './shops';
import { cragOpen, meetsRequirement } from './crags';
import { itemCount } from './inventory';
import { canSleep } from './actions';
import { snackOptions } from './snackPack';

// Facing an NPC: talk, hire, borrow, return. With a hotspot: its actions whose `when` holds.
// Otherwise: wait, sleep and the backpack snacks (pack/unpack at camp, eat away from it).
export function availableActions(state: GameState, context: ActionContext): ActionOption[] {
  // On a wall the engine's WallScene has its own keys; nothing on the ground can be used.
  if (state.over !== null || state.chase !== null || state.wall !== null) return [];
  if (context.npcId !== undefined) return npcOptions(state, context.npcId);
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
    ...snackOptions(state),
  ];
}

// One hotspot action becomes one option, or several for a store (one per item).
function optionsFor(state: GameState, hotspotAction: HotspotAction): ActionOption[] {
  const verb = hotspotAction.verb;
  if (hotspotAction.crag !== undefined) {
    const crag = findCrag(hotspotAction.crag);
    const here = crag !== undefined && crag.locationId === state.location;
    const geared = crag !== undefined && crag.needs.every((need) => meetsRequirement(state, need));
    const stormy = state.weather.today === 'storm';
    const skilled = crag === undefined || crag.minSkill === undefined || state.stats.skill >= crag.minSkill;
    const ready = here && geared && !stormy && skilled;
    // A closed crag is still offered, as a risky climb in the dark.
    const dark = here && !cragOpen(state, crag);
    const option: ActionOption = {
      action: { type: 'climb_crag', crag: hotspotAction.crag, effect: hotspotAction.effect },
      label: hotspotAction.label,
      verb,
      enabled: ready,
      reason: ready ? undefined : !here ? 'not_here' : !skilled ? 'too_hard' : stormy ? 'storm' : 'missing_gear',
    };
    if (dark) {
      option.action = { type: 'climb_crag', crag: hotspotAction.crag, effect: hotspotAction.effect, inDark: true };
      option.risky = true;
    }
    return [option];
  }
  if (hotspotAction.wall !== undefined) return [wallOption(state, hotspotAction, hotspotAction.wall)];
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

// The foot of a wall: start it, or see why not yet.
function wallOption(state: GameState, hotspotAction: HotspotAction, wallId: string): ActionOption {
  const wall = findWall(wallId);
  const reason = wall === undefined ? 'no_wall' : whyCantStartWall(state, wall);
  return {
    action: { type: 'start_wall', wall: wallId },
    label: hotspotAction.label,
    verb: hotspotAction.verb,
    enabled: reason === null,
    reason: reason ?? undefined,
  };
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
    const inStock = line.limit === undefined || soldSinceRestock(state, storeId, line.itemId) < line.limit;
    let reason: string | undefined;
    if (!open) reason = 'closed';
    else if (!inStock) reason = 'out_of_stock';
    else if (!affordable) reason = 'no_money';
    options.push({
      action: { type: 'buy', store: storeId, item: line.itemId },
      label: findItem(line.itemId)?.name ?? line.itemId,
      verb,
      enabled: reason === undefined,
      reason,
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
