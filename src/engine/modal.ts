// Which overlay (help, a menu, a dialogue, the pack...) currently takes the keyboard, and what
// its key hint is. While one is open, the world and the camp strip ignore walking and jumping.

export type ModalName =
  | 'help' | 'pause' | 'menu' | 'dialogue' | 'pack' | 'store' | 'map'
  | 'chase' | 'sleep' | 'end' | 'benighted' | 'climb' | 'goals' | 'wall' | 'crux';

import { swallowPresses } from './input';

type OpenModal = { name: ModalName; hint: string };

// A stack, so an overlay can open on top of another (a look from inside the pack).
const stack: OpenModal[] = [];

export function openModal(name: ModalName, hint = ''): void {
  stack.push({ name, hint });
}

// Closes the topmost overlay with this name (and anything opened on top of it). The key that
// closed it is used up, so it doesn't also act on whatever is underneath.
export function closeModal(name: ModalName): void {
  for (let i = stack.length - 1; i >= 0; i--) {
    if (stack[i].name === name) {
      stack.splice(i);
      swallowPresses();
      return;
    }
  }
}

export function setModalHint(name: ModalName, hint: string): void {
  const entry = [...stack].reverse().find(open => open.name === name);
  if (entry) entry.hint = hint;
}

export function currentModal(): ModalName | null {
  return stack.length > 0 ? stack[stack.length - 1].name : null;
}

export function currentModalHint(): string {
  return stack.length > 0 ? stack[stack.length - 1].hint : '';
}

export function isModalOpen(): boolean {
  return stack.length > 0;
}

export function closeAllModals(): void {
  stack.length = 0;
}
