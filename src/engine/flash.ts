// Short messages that pop up over the world for a moment ("+1 TOP RAMEN", "NOT ENOUGH MONEY.").
// They queue up and show one at a time; they never take the keyboard.

const SECONDS_PER_MESSAGE = 2.2;
const SECONDS_PER_EXTRA_LINE = 1.2;   // longer messages stay up a little longer

// icon: an optional GfxId drawn beside the text, like the thing you just found.
type Message = { text: string; icon: string | null };

const waiting: Message[] = [];
let current: { text: string; icon: string | null; secondsLeft: number } | null = null;

export function flash(text: string, icon: string | null = null): void {
  if (text === '') return;
  // The same message twice in a row is just noise.
  if (waiting[waiting.length - 1]?.text === text || (waiting.length === 0 && current?.text === text)) return;
  waiting.push({ text, icon });
}

// Called every frame by the scene that draws it; returns the message to show, if any.
export function updateFlash(dt: number): string | null {
  if (current) {
    current.secondsLeft -= dt;
    if (current.secondsLeft <= 0) current = null;
  }
  if (!current && waiting.length > 0) {
    const { text, icon } = waiting.shift()!;
    const extraLines = text.split('\n').length - 1;
    current = { text, icon, secondsLeft: SECONDS_PER_MESSAGE + extraLines * SECONDS_PER_EXTRA_LINE };
  }
  return current ? current.text : null;
}

export function clearFlash(): void {
  waiting.length = 0;
  current = null;
}

export function currentFlash(): string | null {
  return current ? current.text : null;
}

export function currentFlashIcon(): string | null {
  return current ? current.icon : null;
}
