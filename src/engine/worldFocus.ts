// What the climber is standing in front of right now (the highlighted hotspot or person), so
// the status bar can show "[E] Bear box" and the debug hook can report it.

export type Focus = { id: string; name: string };

let focus: Focus | null = null;

export function setWorldFocus(next: Focus | null): void {
  focus = next;
}

export function worldFocus(): Focus | null {
  return focus;
}
