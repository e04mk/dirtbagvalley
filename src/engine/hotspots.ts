// Things you can press E on: a location's hotspots and the people standing there. Finds the one
// in front of you, and lists what you can do with it (from the sim and src/data).

import type { Hotspot } from '../data';
import type { Action, GameState } from '../sim';
import { availableActions, checkCondition } from '../sim';
import { t } from '../ui/strings';

// Something the player can interact with, as a span of x on the ground line.
export type Target = {
  id: string;
  name: string;
  left: number;       // x range it covers
  right: number;
  top: number;        // y of its top edge, for the outline and the name tag
  bottom: number;
  hotspot?: Hotspot;  // set for hotspots from the location data
  npcId?: string;     // set for people
  dialogue?: string;  // a person's conversation
};

// One line in the context menu.
export type MenuOption = {
  label: string;
  enabled: boolean;
  reason?: string;          // a strings key saying why it's disabled
  action: Action | null;    // what to send to the sim, if anything
  dialogue?: string;        // what to show afterwards (a look, a conversation)
  store?: string;           // opens this store's menu
  opens?: 'pack' | 'forecast' | 'goals'; // a screen to open instead of (or after) a sim action
  warning?: boolean;        // risky, like climbing in the dark: drawn in red
  verb?: string;            // 'look', 'talk', 'buy'...: names the action in a short hint
  storeVerb?: string;       // 'buy' lists the stock, anything else what the store buys back
  hotspotId?: string;       // where the store menu asks the sim for its options
  locationId?: string;
};

const REACH = 18;             // how far in front of you something can be and still count
const BEHIND_PENALTY = 3;     // things behind you only win if they're much closer

// The closest target you're standing in or facing, or null if nothing is within reach.
export function nearestTarget(targets: Target[], x: number, facing: 1 | -1): Target | null {
  let best: Target | null = null;
  let bestDistance = Infinity;
  for (const target of targets) {
    let distance = 0;
    if (x < target.left) distance = target.left - x;
    else if (x > target.right) distance = x - target.right;
    const ahead = (target.left + target.right) / 2 > x ? 1 : -1;
    if (distance > 0 && ahead !== facing) distance *= BEHIND_PENALTY;
    if (distance <= REACH) {
      if (distance < bestDistance) {
        best = target;
        bestDistance = distance;
      } else if (distance === bestDistance && target.npcId !== undefined && best?.npcId === undefined) {
        best = target;
      }
    }
  }
  return best;
}

export function targetFromHotspot(hotspot: Hotspot): Target {
  return {
    id: hotspot.id, name: hotspot.name, hotspot,
    left: hotspot.x, right: hotspot.x + hotspot.w, top: hotspot.y, bottom: hotspot.y + hotspot.h,
  };
}

export function visibleHotspots(state: GameState, hotspots: Hotspot[]): Hotspot[] {
  return hotspots.filter(hotspot => checkCondition(state, hotspot.when));
}

// What you can do with a target, in the data's order. The sim's availableActions supplies each
// option; a store stays one line ("Go shopping") that opens the store menu with its items.
export function optionsFor(state: GameState, target: Target, locationId: string = state.location): MenuOption[] {
  // People: the sim lists what you can do with them (talk, hire as a partner, borrow, give
  // back). Talking answers with a 'dialogue' event, which opens the dialogue box.
  if (target.npcId) {
    const withPerson = availableActions(state, { location: locationId, npcId: target.npcId });
    if (withPerson.length === 0) return [{ label: t('verb_talk'), verb: 'talk', enabled: true, action: { type: 'talk', npc: target.npcId } }];
    return withPerson.map(option => ({
      label: option.label.startsWith('action_') ? t(option.label) : option.label,
      verb: option.verb, enabled: option.enabled, action: option.action, dialogue: option.dialogue,
      reason: option.reason ? `reason_${option.reason}` : undefined,
    }));
  }
  const hotspot = target.hotspot;
  if (!hotspot) return [];
  const fromSim = availableActions(state, { location: locationId, hotspotId: hotspot.id })
    .filter(option => option.action.type !== 'buy' && option.action.type !== 'sell');
  const options: MenuOption[] = [];
  let simIndex = 0;
  for (const hotspotAction of hotspot.actions) {
    if (!checkCondition(state, hotspotAction.when)) continue;
    if (hotspotAction.store) {
      options.push({ label: hotspotAction.label, verb: hotspotAction.verb, enabled: true, action: null, store: hotspotAction.store, storeVerb: hotspotAction.verb, hotspotId: hotspot.id, locationId });
      continue;
    }
    const option = fromSim[simIndex++];
    if (!option) continue;
    // Climbing outside a crag's hours is allowed, but you may spend the night on the rock.
    const risky = option.risky === true;
    options.push({
      label: risky ? `${option.label} ${t('dark_climb_warning')}` : option.label,
      warning: risky,
      verb: option.verb,
      enabled: option.enabled,
      reason: option.reason ? `reason_${option.reason}` : undefined,
      action: option.action, dialogue: option.dialogue, opens: option.opens,
    });
  }
  return options;
}
