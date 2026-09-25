// Every text key the engine looks up with t('...') must exist in src/data/strings.ts. A missing key
// shows up on screen as the raw key. Template keys like t(`chase_start_${threat}`) are expanded
// from the values they can take; a template with a prefix this test doesn't know fails, so a new
// one can't slip through unchecked.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { campStrip } from '../src/data/campStrip';
import { strings } from '../src/data/strings';
import { conditionsAndEffects, loadGameData } from './helpers/game-data';

const root = join(import.meta.dirname, '..');
const data = loadGameData();

function filesUnder(folder: string): string[] {
  const path = join(root, folder);
  let names: string[];
  try {
    names = readdirSync(path);
  } catch {
    return [];
  }
  return names.flatMap((name) => {
    const full = join(path, name);
    if (statSync(full).isDirectory()) return filesUnder(relative(root, full));
    return /\.ts$/.test(name) && !name.endsWith('.test.ts') ? [full] : [];
  });
}

const simSource = filesUnder('src/sim').map((file) => readFileSync(file, 'utf8')).join('\n');

// The quoted members of a union type in src/sim/types.ts, e.g. EndCause.
function unionMembers(typeName: string): string[] {
  const match = simSource.match(new RegExp(`export type ${typeName} =([^;]+);`));
  return match ? [...match[1].matchAll(/'([a-z_]+)'/g)].map((member) => member[1]) : [];
}

const threatIds = data.threats.map((threat) => threat.id as string);
const itemsOfKind = (kind: string) => data.items.filter((item) => item.kind === kind).map((item) => item.id as string);
// M1 raids: chipmunks and bears. Ravens raid from M2 (content), so they are not required yet.
const raidersInM1 = unionMembers('RaiderId').filter((raider) => raider !== 'raven');

// Every tally id the game can produce: each one becomes a "story_<id>" line on the end screen.
function tallyIds(): string[] {
  const fromData = conditionsAndEffects(data).map(({ effect }) => effect?.tally).filter((tally): tally is string => typeof tally === 'string');
  const literal = [...simSource.matchAll(/addTally\(draft, '([a-z_]+)'/g)].map((match) => match[1]);
  return [
    ...fromData, ...literal,
    ...threatIds.flatMap((threat) => [`escaped_${threat}`, `caught_by_${threat}`]),
    ...raidersInM1.map((raider) => `raided_by_${raider}`),
    ...itemsOfKind('food').map((item) => `eaten_${item}`),
    ...itemsOfKind('booze').map((item) => `drunk_${item}`),
    ...data.stores.flatMap((store) => (store.buys ?? []).map((entry: { itemId: string }) => `sold_${entry.itemId}`)),
    ...data.crags.map((crag) => `sends_${crag.id}`),
  ];
}

// Every camp you can sleep at: the area's campground plus each camp an effect can move you to.
function campIds(): string[] {
  const moved = conditionsAndEffects(data).map(({ effect }) => effect?.setCamp).filter((camp): camp is string => typeof camp === 'string');
  return [...new Set([...data.areas.map((area) => area.campLocation as string), ...moved])];
}

function verbsInData(): string[] {
  const world = data.locations.flatMap((location) => (location.hotspots ?? []).flatMap((hotspot: { actions: { verb: string }[] }) =>
    hotspot.actions.map((action) => action.verb)));
  const strip = campStrip.hotspots.flatMap((hotspot) => hotspot.actions.map((action) => action.verb));
  return [...new Set([...world, ...strip, 'menu'])];
}

// The values each known template prefix can be filled with.
const templateValues: Record<string, () => string[]> = {
  phase_: () => ['morning', 'afternoon', 'evening', 'night'],
  flash_raid_: () => raidersInM1,
  chase_start_: () => threatIds,
  end_cause_: () => unionMembers('EndCause'),
  reason_: () => [...new Set([...simSource.matchAll(/reason: '([a-z_]+)'/g)].map((match) => match[1])), 'not_now'],
  story_: tallyIds,
  // Menu verbs: every HotspotAction.verb in the data (world and camp strip), plus the generic 'menu'.
  verb_: verbsInData,
  weather_: () => unionMembers('Weather'),
  forecast_: () => unionMembers('Weather'),
  flash_camp_: campIds,
};

// Finds t('key') calls (also both sides of t(a ? 'x' : 'y')), and expands t(`prefix${...}`)
// templates by their prefix.
function keysUsedIn(file: string): { keys: string[]; unknownTemplates: string[] } {
  const code = readFileSync(file, 'utf8');
  const keys = [...code.matchAll(/\bt\(\s*['"]([^'"]+)['"]/g)].map((match) => match[1]);
  // t(condition ? 'key_a' : 'key_b'): both branches are keys.
  for (const match of code.matchAll(/\bt\(\s*[^?(),]+\?\s*['"]([^'"]+)['"]\s*:\s*['"]([^'"]+)['"]/g)) {
    keys.push(match[1], match[2]);
  }
  const unknownTemplates: string[] = [];
  for (const match of code.matchAll(/\bt\(\s*`([^`$]*)\$\{[^}]*\}([^`]*)`/g)) {
    const [, prefix, suffix] = match;
    const values = templateValues[prefix];
    if (!values) unknownTemplates.push(`${prefix}\${...}${suffix}`);
    else keys.push(...values().map((value) => prefix + value + suffix));
  }
  return { keys, unknownTemplates };
}

const presentationFiles = [...filesUnder('src/scenes'), ...filesUnder('src/ui'), ...filesUnder('src/engine')];

describe('strings used by the engine', () => {
  it.skipIf(presentationFiles.length === 0)('all exist in src/data/strings.ts, template keys included', () => {
    const missing: string[] = [];
    const unknown: string[] = [];
    for (const file of presentationFiles) {
      const found = keysUsedIn(file);
      for (const key of found.keys) if (!(key in strings)) missing.push(`${relative(root, file)}: "${key}"`);
      unknown.push(...found.unknownTemplates.map((template) => `${relative(root, file)}: t(\`${template}\`)`));
    }
    expect([...new Set(missing)]).toEqual([]);
    expect(unknown, 'template keys with a prefix this test cannot expand: add it to templateValues').toEqual([]);
  });
});
