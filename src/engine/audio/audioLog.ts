// Remembers the last sounds that were asked for, so QA can check audio through window.__dv
// without listening. Sounds are logged even while muted or before audio is unlocked.

export type SoundKind = 'voice' | 'sfx' | 'call' | 'tune';

const KEEP = 30;
const recent: { kind: SoundKind; id: string }[] = [];

export function logSound(kind: SoundKind, id: string): void {
  recent.push({ kind, id });
  if (recent.length > KEEP) recent.shift();
}

export function recentSounds(): { kind: SoundKind; id: string }[] {
  return recent.map(entry => ({ ...entry }));
}

export function lastSound(kind: SoundKind): string | null {
  for (let i = recent.length - 1; i >= 0; i--) {
    if (recent[i].kind === kind) return recent[i].id;
  }
  return null;
}
