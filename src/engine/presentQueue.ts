// Things the player has to see one after another: a dialogue, then a chase, then the end screen.
// Each waits until no overlay is open, then starts its scene. Scenes never start each other directly.

import type { ModalName } from './modal';
import { openModal, isModalOpen, currentModal } from './modal';

export type Presentation = {
  scene: string;             // Phaser scene key, e.g. 'Dialogue'
  modal: ModalName;          // the overlay it opens (so nothing else starts meanwhile)
  data?: object;             // passed to the scene's create(data)
};

const queue: Presentation[] = [];
let startScene: (key: string, data?: object) => void = () => {};

// main.ts tells us how to start a scene, since this file doesn't know the Phaser game.
export function setSceneStarter(starter: (key: string, data?: object) => void): void {
  startScene = starter;
}

export function present(presentation: Presentation): void {
  queue.push(presentation);
}

// Chases and the end screen jump the queue: they can't wait behind a chat.
export function presentNow(presentation: Presentation): void {
  queue.unshift(presentation);
}

export function clearPresentations(): void {
  queue.length = 0;
}

// Called once per frame by main.ts.
export function startNextPresentation(): void {
  const current = currentModal();
  if ((isModalOpen() && current !== 'wall') || queue.length === 0) return;
  const next = queue.shift()!;
  openModal(next.modal);
  startScene(next.scene, next.data);
}

export function pendingPresentations(): number {
  return queue.length;
}
