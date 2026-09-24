// End-screen texts fit the artist's boxes (contracts section 13, "Text limits per box"). The
// limits come from public/assets/gfx/end-screens.json; the text is reflowed the way the engine's
// EndScene does it: a single '\n' becomes a space, a blank line ('\n\n') forces a break.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadGameData, type Row } from './helpers/game-data';
import { textFitProblems } from './helpers/text-fit';

type BoxLimit = { chars: number; lines: number };
type Limits = Record<string, Record<string, BoxLimit>>;

const data = loadGameData();
const limitsPath = join(import.meta.dirname, '..', 'public', 'assets', 'gfx', 'end-screens.json');
const limits: Limits | null = existsSync(limitsPath) ? JSON.parse(readFileSync(limitsPath, 'utf8')).limits : null;

// The longest values the engine can fill in, so the check holds for every run.
async function longestPlaceholders(): Promise<Record<string, string>> {
  const { swedishNamesMale, swedishNamesFemale } = await import('../src/data');
  const longest = (values: string[]) => values.reduce((best, value) => (value.length > best.length ? value : best), '');
  const wallNames = data.walls.map((wall) => wall.name as string);
  return {
    name: longest([...swedishNamesMale, ...swedishNamesFemale]),
    // No walls in the data before M3; Washington Column is the longest planned name so far.
    wall: longest(wallNames.length > 0 ? wallNames : ['Washington Column']),
    day: '30',
  };
}

function fillIn(text: string, values: Record<string, string>): string {
  return text.replace(/\{(\w+)\}/g, (whole, key: string) => values[key] ?? whole);
}

// Reflows like the engine: paragraphs split on blank lines, single breaks become spaces.
function reflow(text: string): string {
  return text.split('\n\n').map((paragraph) => paragraph.split('\n').join(' ')).join('\n\n');
}

// Which box each field of an ending goes into, and whether the engine reflows it.
const fields: { field: string; box: string; reflows: boolean }[] = [
  { field: 'headlineId', box: 'headline', reflows: true },
  { field: 'textId', box: 'body', reflows: true },
  { field: 'captionId', box: 'caption', reflows: false },
  { field: 'addressId', box: 'address', reflows: false },
];

describe.skipIf(limits === null || data.endings.length === 0)('end screens', () => {
  it('every ending style has limits in end-screens.json', () => {
    const missing = data.endings.filter((ending) => !limits![`end_${ending.style}`]).map((ending) => `${ending.id}: end_${ending.style}`);
    expect(missing).toEqual([]);
  });

  it('headline, body, caption and address fit their boxes with the longest name and wall', async () => {
    const values = await longestPlaceholders();
    const problems: string[] = [];
    for (const ending of data.endings as Row[]) {
      const screen = limits![`end_${ending.style}`] ?? {};
      for (const { field, box, reflows } of fields) {
        const key = ending[field];
        if (key === undefined) continue;
        const limit = screen[box];
        const where = `${ending.id}.${field} (${key})`;
        if (!limit) {
          problems.push(`${where}: no "${box}" box in end_${ending.style}`);
          continue;
        }
        const raw = data.strings[key];
        if (raw === undefined) {
          problems.push(`${where}: not a strings key`);
          continue;
        }
        const text = fillIn(raw, values);
        problems.push(...textFitProblems(reflows ? reflow(text) : text, limit.lines, limit.chars).map((problem) => `${where}: ${problem}`));
      }
    }
    expect(problems).toEqual([]);
  });
});
