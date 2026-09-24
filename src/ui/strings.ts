// Looks up player-facing text from src/data/strings.ts and fills in {placeholders}.
// A missing key shows the key itself, so gaps are visible instead of blank.

import { strings } from '../data';

export function t(key: string, values: Record<string, string | number> = {}): string {
  let text = strings[key] ?? key;
  for (const [name, value] of Object.entries(values)) {
    text = text.split(`{${name}}`).join(String(value));
  }
  return text;
}

// Money is stored in cents: 350 becomes "$3.50".
export function formatMoney(cents: number): string {
  const dollars = Math.floor(cents / 100);
  const rest = String(cents % 100).padStart(2, '0');
  return t('money_format', { dollars, cents: rest });
}
