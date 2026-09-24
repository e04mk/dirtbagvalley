// Keyboard handling shared by every list: up/down moves the selection (wrapping around),
// E/Enter picks, Esc backs out. Number keys 1-4 pick directly.

import { wasPressed } from './input';
import type { GameKey } from './input';

export type ListChoice = { kind: 'none' } | { kind: 'picked'; index: number } | { kind: 'cancel' };

const NUMBER_KEYS: GameKey[] = ['choice1', 'choice2', 'choice3', 'choice4'];

export function moveSelection(index: number, count: number): number {
  if (count === 0) return 0;
  if (wasPressed('up')) return (index - 1 + count) % count;
  if (wasPressed('down')) return (index + 1) % count;
  return index;
}

export function readListChoice(index: number, count: number): ListChoice {
  for (let i = 0; i < Math.min(count, NUMBER_KEYS.length); i++) {
    if (wasPressed(NUMBER_KEYS[i])) return { kind: 'picked', index: i };
  }
  if (wasPressed('act')) return { kind: 'picked', index };
  if (wasPressed('pause')) return { kind: 'cancel' };
  return { kind: 'none' };
}
