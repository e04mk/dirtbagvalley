// What each Action does to the state. apply() in index.ts makes the copy and checks the end.

import type { Action, ActionCost, GameState, SimEvent } from './types';
import type { Effect } from './effects';
import { applyEffect } from './effects';
import { passPhases, passUntilMorning } from './time';
import { changeStat, setStat } from './stats';
import { giveItem, takeItem } from './inventory';
import { useItem } from './eating';
import { buy, sell } from './shops';
import { climbCrag, climbCragFromDialogue } from './crags';
import { resolveChase } from './chases';
import { stash, unstash } from './camp';
import { talk } from './talk';
import { nightLimitReached } from './campsite';
import { checkDanger } from './danger';
import { hirePartner } from './partners';
import { borrow, returnItem } from './loans';
import { areNeighbours } from './lookup';
import { tune } from './tuning';
import { bail, setGoal, startWall } from './walls';
import { climbPitch, cruxResult } from './wallPitch';
import { bivy } from './bivy';
import { eatCarried, packSnack, unpackSnack } from './snackPack';
import { lootOnArrival, lootOnTravel } from './loot';

// On a wall only these (and debug tools) are accepted.
const wallActions: string[] = ['climb_pitch', 'crux_result', 'bivy', 'bail'];

// Changes `draft` in place for one action.
export function runAction(draft: GameState, action: Action, events: SimEvent[]): void {
  // While a chase is running, only its result (and debug tools) are accepted.
  if (draft.chase !== null && action.type !== 'chase_result' && !action.type.startsWith('debug_')) {
    events.push({ type: 'rejected', reason: 'in_chase' });
    return;
  }
  if (draft.wall !== null && !wallActions.includes(action.type) && !action.type.startsWith('debug_')) {
    events.push({ type: 'rejected', reason: 'on_wall' });
    return;
  }
  switch (action.type) {
    case 'wait':
      passPhases(draft, 1, events);
      return;
    case 'sleep':
      if (!canSleep(draft)) {
        events.push({ type: 'rejected', reason: 'not_tired' });
        return;
      }
      passUntilMorning(draft, events);
      return;
    case 'travel':
      if (action.to === draft.location) {
        events.push({ type: 'rejected', reason: 'already_here' });
        return;
      }
      moveTo(draft, action.to, events);
      lootOnTravel(draft, action.to, events);
      passPhases(draft, tune(draft).travelPhases, events);
      return;
    case 'walk':
      // Walking to a neighbour (a screen edge or a ▲ path) costs no time; only the map's travel does.
      if (!areNeighbours(draft.location, action.to)) {
        events.push({ type: 'rejected', reason: 'not_neighbour' });
        return;
      }
      moveTo(draft, action.to, events);
      lootOnArrival(draft, action.to, events);
      checkDanger(draft, events);
      return;
    case 'effect':
      runEffectAction(draft, action.effect, action.cost, events);
      return;
    case 'use_item':
      useItem(draft, action.item, events);
      return;
    case 'buy':
      buy(draft, action.store, action.item, events);
      return;
    case 'sell':
      sell(draft, action.store, action.item, action.n, events);
      return;
    case 'climb_crag':
      // A dialogue choice's sim (contracts 16) reuses this action but adds `npc`; the hotspot
      // action never does. See climbCragFromDialogue for why that one fails quietly.
      if (action.npc !== undefined) climbCragFromDialogue(draft, action.crag, events);
      else climbCrag(draft, action.crag, action.effect, action.inDark === true, events);
      return;
    case 'talk':
      talk(draft, action.npc, events);
      return;
    case 'hire_partner':
      hirePartner(draft, action.npc, events);
      return;
    case 'borrow':
      borrow(draft, action.npc, action.item, events);
      return;
    case 'return_item':
      returnItem(draft, action.npc, action.item, events);
      return;
    case 'stash':
      stash(draft, action.item, events);
      return;
    case 'unstash':
      unstash(draft, action.item, events);
      return;
    case 'pack_snack':
      packSnack(draft, action.item, events);
      return;
    case 'unpack_snack':
      unpackSnack(draft, action.item, events);
      return;
    case 'eat_carried':
      eatCarried(draft, action.item, events);
      return;
    case 'chase_result':
      // quality (how cleanly you escaped) is not used yet; it can scale rewards later.
      resolveChase(draft, action.success, action.droppedFood ?? 0, events);
      return;
    case 'set_goal':
      setGoal(draft, action.wall, events);
      return;
    case 'start_wall':
      startWall(draft, action.wall, events);
      return;
    case 'climb_pitch':
      climbPitch(draft, events);
      return;
    case 'crux_result':
      cruxResult(draft, action.success, action.quality, action.placements, events);
      return;
    case 'bivy':
      bivy(draft, events);
      return;
    case 'bail':
      bail(draft, events);
      return;
    case 'debug_set_stat':
      setStat(draft, action.stat, action.value, events);
      return;
    case 'debug_give':
      if (action.n >= 0) giveItem(draft, action.item, action.n, events);
      else takeItem(draft, action.item, -action.n, events);
      return;
    case 'debug_goto':
      moveTo(draft, action.location, events);
      return;
  }
}

function moveTo(draft: GameState, location: string, events: SimEvent[]): void {
  draft.location = location;
  events.push({ type: 'moved', to: location });
}

// You can go to bed in the evening or at night.
export function canSleep(state: GameState): boolean {
  return state.phase === 'evening' || state.phase === 'night';
}

// Pays the cost first (refusing if you can't afford it), then the effect, then the time passes.
function runEffectAction(draft: GameState, effect: Effect, cost: ActionCost | undefined, events: SimEvent[]): void {
  if (effect.paysNight && nightLimitReached(draft)) {
    events.push({ type: 'rejected', reason: 'not_renewed' });
    return;
  }
  const price = cost?.money ?? 0;
  if (price > draft.stats.money) {
    events.push({ type: 'rejected', reason: 'no_money' });
    return;
  }
  if (price > 0) changeStat(draft, 'money', -price, events);
  applyEffect(draft, effect, events);
  passPhases(draft, cost?.phase ?? 0, events);
}
