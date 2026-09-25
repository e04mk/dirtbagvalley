// The key-hint line the status bar is showing right now, for the debug hook (tests check that
// "[M] MAP" is always there in the world).

let hintLine = '';

export function setShownHint(text: string): void {
  hintLine = text;
}

export function shownHint(): string {
  return hintLine;
}
