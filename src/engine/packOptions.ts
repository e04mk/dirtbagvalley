// What the Pack screen lists and what E can do with each thing: your own things (use them),
// and the snacks packed in your backpack (take out at camp, eat anywhere else). The snack
// choices come from the sim's availableActions, so the rules stay in src/sim.

import { items } from '../data';
import type { Item } from '../data';
import type { Action, GameState } from '../sim';
import { availableActions } from '../sim';
import { t } from '../ui/strings';

export type PackSlot = { item: Item; count: number; packed: boolean };

export type PackChoice = { label: string; action: Action; enabled: boolean; reason?: string };

// Your things first, then the packed snacks, each in item-list order.
export function packSlots(state: GameState): PackSlot[] {
  const owned = items
    .filter(item => (state.items[item.id] ?? 0) > 0)
    .map(item => ({ item, count: state.items[item.id], packed: false }));
  const packed = items
    .filter(item => (state.packed[item.id] ?? 0) > 0)
    .map(item => ({ item, count: state.packed[item.id], packed: true }));
  return [...owned, ...packed];
}

// The sim's verbs for snacks, as Pack screen labels.
const SNACK_VERB_LABELS: Record<string, string> = {
  pack: 'pack_verb_pack',
  unpack: 'pack_verb_unpack',
  eat: 'pack_verb_eat',
};

function snackChoices(state: GameState, slot: PackSlot): PackChoice[] {
  const wantedType = slot.packed ? ['unpack_snack', 'eat_carried'] : ['pack_snack'];
  const choices: PackChoice[] = [];
  for (const option of availableActions(state, { location: state.location })) {
    const action = option.action;
    if (!wantedType.includes(action.type)) continue;
    if (!('item' in action) || action.item !== slot.item.id) continue;
    choices.push({ label: t(SNACK_VERB_LABELS[option.verb ?? ''] ?? option.label), action, enabled: option.enabled, reason: option.reason });
  }
  return choices;
}

export function packChoices(state: GameState, slot: PackSlot): PackChoice[] {
  if (slot.packed) return snackChoices(state, slot);
  const use: PackChoice = { label: t('pack_verb_use'), action: { type: 'use_item', item: slot.item.id }, enabled: true };
  return [use, ...snackChoices(state, slot)];
}
