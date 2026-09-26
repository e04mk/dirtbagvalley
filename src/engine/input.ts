// The keyboard map from TASK.md section 4. Scenes ask about game keys ('left', 'act'),
// never about physical keys, so arrows and WASD (and the debug hook) all work the same way.

export type GameKey =
  | 'left' | 'right' | 'up' | 'down'
  | 'jump' | 'act' | 'pack' | 'map' | 'run' | 'drop' | 'look'
  | 'help' | 'pause' | 'bivy' | 'mute'
  | 'choice1' | 'choice2' | 'choice3' | 'choice4';

// KeyboardEvent.key values, lower-cased for letters. Several keys can mean the same game key.
const KEY_MAP: Record<string, GameKey> = {
  arrowleft: 'left', a: 'left',
  arrowright: 'right', d: 'right',
  arrowup: 'up', w: 'up',
  arrowdown: 'down', s: 'down',
  ' ': 'jump',
  e: 'act', enter: 'act',
  i: 'pack', tab: 'pack',
  m: 'map',
  n: 'mute',
  b: 'bivy',
  shift: 'run',
  f: 'drop',
  l: 'look',
  h: 'help',
  escape: 'pause',
  '1': 'choice1', '2': 'choice2', '3': 'choice3', '4': 'choice4',
};

export const ALL_GAME_KEYS: GameKey[] = [...new Set(Object.values(KEY_MAP))];

export function gameKeyFor(key: string): GameKey | null {
  return KEY_MAP[key.toLowerCase()] ?? null;
}

// Keys held right now, and keys that went down since the previous frame.
const held = new Set<GameKey>();
let pressedWaiting = new Set<GameKey>();
let pressedThisFrame = new Set<GameKey>();
const firstKeyListeners: (() => void)[] = [];
let anyKeySeen = false;

export function isHeld(key: GameKey): boolean {
  return held.has(key);
}

// True for exactly one frame after the key went down.
export function wasPressed(key: GameKey): boolean {
  return pressedThisFrame.has(key);
}

// Forget this frame's presses. Phaser updates the top scene first, so when an overlay
// closes on E, the world below would otherwise see the same E and act again.
export function swallowPresses(): void {
  pressedThisFrame = new Set();
}

// -1 for left, +1 for right, 0 for neither or both.
export function horizontalDirection(): number {
  return (isHeld('right') ? 1 : 0) - (isHeld('left') ? 1 : 0);
}

// Called once per frame by main.ts, before the scenes update.
export function startInputFrame(): void {
  pressedThisFrame = pressedWaiting;
  pressedWaiting = new Set();
}

// Browsers only allow sound after a user gesture, so audio waits for this.
export function onFirstKey(listener: () => void): void {
  if (anyKeySeen) listener();
  else firstKeyListeners.push(listener);
}

function noteAnyKey(): void {
  if (anyKeySeen) return;
  anyKeySeen = true;
  for (const listener of firstKeyListeners) listener();
}

export function pressKey(key: GameKey): void {
  noteAnyKey();
  if (!held.has(key)) pressedWaiting.add(key);
  held.add(key);
}

export function releaseKey(key: GameKey): void {
  held.delete(key);
}

// The debug hook's press(): a tap, or a hold for holdMs (e.g. walking right for a second).
export function tapKey(key: GameKey, holdMs = 0): Promise<void> {
  pressKey(key);
  return new Promise(resolve => {
    // Hold for at least one frame so wasPressed() is seen before the release.
    setTimeout(() => { releaseKey(key); resolve(); }, Math.max(50, holdMs));
  });
}

export function installKeyboard(target: Window): void {
  target.addEventListener('keydown', event => {
    const key = gameKeyFor(event.key);
    if (!key) return;
    event.preventDefault();   // stop arrows and Space from scrolling, Tab from moving focus
    if (event.repeat) return;
    pressKey(key);
  });
  target.addEventListener('keyup', event => {
    const key = gameKeyFor(event.key);
    if (key) releaseKey(key);
  });
  // Letting go of keys while the window is in the background must not leave them stuck.
  target.addEventListener('blur', () => held.clear());
}
