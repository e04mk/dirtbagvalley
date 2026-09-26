// Keyboard handling shared by every list: up/down moves the selection (wrapping around),
// E/Enter picks, Esc backs out. Number keys 1-4 pick directly.

import { wasPressed } from './input';
import type { GameKey } from './input';
import { playSfx } from './audio/sfx';

export type ListChoice = { kind: 'none' } | { kind: 'picked'; index: number } | { kind: 'cancel' };

const NUMBER_KEYS: GameKey[] = ['choice1', 'choice2', 'choice3', 'choice4'];

export function moveSelection(index: number, count: number): number {
  if (count === 0) return 0;
  const step = wasPressed('up') ? -1 : wasPressed('down') ? 1 : 0;
  if (step !== 0 && count > 1) playSfx('menu_move');
  return (index + step + count) % count;
}

export function readListChoice(index: number, count: number): ListChoice {
  for (let i = 0; i < Math.min(count, NUMBER_KEYS.length); i++) {
    if (wasPressed(NUMBER_KEYS[i])) {
      playSfx('menu_select');
      return { kind: 'picked', index: i };
    }
  }
  if (wasPressed('act')) {
    playSfx('menu_select');
    return { kind: 'picked', index };
  }
  if (wasPressed('pause')) {
    playSfx('menu_back');
    return { kind: 'cancel' };
  }
  return { kind: 'none' };
}
