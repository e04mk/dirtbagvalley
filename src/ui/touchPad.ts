// The slide pad of the phone controls. Where the thumb lands becomes the centre; sliding holds the
// arrow keys (and Run when slid far sideways) until the thumb moves back or lifts.

import { pressKey, releaseKey, type GameKey } from '../engine/input';
import { padKeys, PAD_RUN_DISTANCE } from '../engine/touchPadKeys';

const KNOB_REACH = PAD_RUN_DISTANCE + 12;   // the knob stops a little past the run distance

export function createTouchPad(area: HTMLElement, allowRun: () => boolean): void {
  const ring = document.createElement('div');
  ring.className = 'dv-touch-ring';
  const knob = document.createElement('div');
  knob.className = 'dv-touch-knob';
  ring.appendChild(knob);
  area.appendChild(ring);

  let pointerId: number | null = null;
  let startX = 0;
  let startY = 0;
  let held: GameKey[] = [];

  // Press the keys that are new and release the ones that stopped, so wasPressed() fires only
  // when a direction starts (one step in a menu per slide).
  const holdOnly = (keys: GameKey[]) => {
    for (const key of held) if (!keys.includes(key)) releaseKey(key);
    for (const key of keys) if (!held.includes(key)) pressKey(key);
    held = keys;
    ring.classList.toggle('dv-running', keys.includes('run'));
  };

  const moveKnob = (dx: number, dy: number) => {
    const distance = Math.hypot(dx, dy);
    const shrink = distance > KNOB_REACH ? KNOB_REACH / distance : 1;
    knob.style.transform = `translate(${Math.round(dx * shrink)}px, ${Math.round(dy * shrink)}px)`;
  };

  area.addEventListener('pointerdown', (event) => {
    if (pointerId !== null) return;   // a second thumb on the pad is ignored
    event.preventDefault();
    pointerId = event.pointerId;
    area.setPointerCapture(event.pointerId);
    startX = event.clientX;
    startY = event.clientY;
    const areaBox = area.getBoundingClientRect();
    ring.style.left = `${startX - areaBox.left}px`;
    ring.style.top = `${startY - areaBox.top}px`;
    ring.classList.add('dv-active');
    moveKnob(0, 0);
  });

  area.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointerId) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    moveKnob(dx, dy);
    holdOnly(padKeys(dx, dy, allowRun()));
  });

  const end = (event: PointerEvent) => {
    if (event.pointerId !== pointerId) return;
    pointerId = null;
    holdOnly([]);
    moveKnob(0, 0);
    // Back to the resting spot in the middle of the pad, as a hint of where to put the thumb.
    ring.classList.remove('dv-active');
    ring.style.left = '';
    ring.style.top = '';
  };
  area.addEventListener('pointerup', end);
  area.addEventListener('pointercancel', end);
}
