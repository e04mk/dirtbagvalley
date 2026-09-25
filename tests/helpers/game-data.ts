// Loads every module in src/data and sorts the records by their shape (location, item, npc ...).
// Sorting by shape means the test does not care which file or export name content chose.

// Data rows are checked field by field at runtime, so the test treats them loosely.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Row = { [field: string]: any };

export type GameData = {
  locations: Row[];
  items: Row[];
  npcs: Row[];
  animals: Row[];
  dialogues: Row[];
  crags: Row[];
  walls: Row[];
  stores: Row[];
  voices: Row[];
  areas: Row[];
  threats: Row[];
  endings: Row[];
  conversations: Row[];
  strings: Record<string, string>;
  fileNames: string[];
};

// Vite's import.meta.glob loads all matching files at once. Tests and the schema are not data.
const modules: Record<string, Record<string, unknown>> = import.meta.glob(
  ['../../src/data/**/*.ts', '!../../src/data/**/*.test.ts', '!../../src/data/schema.ts'],
  { eager: true },
);

function isRow(value: unknown): value is Row {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// A record kind is recognised by fields that only that kind has (see docs/contracts.md section 2).
function kindOf(row: Row): keyof GameData | null {
  if (typeof row.id !== 'string') return null;
  if ('seasonDays' in row && 'startLocation' in row) return 'areas';
  if ('screens' in row && 'exits' in row) return 'locations';
  if ('barks' in row && 'voice' in row) return 'npcs';
  if ('hearRange' in row) return 'animals';
  if ('nodes' in row) return 'dialogues';
  if ('pitches' in row) return 'walls';
  if ('skillCap' in row) return 'crags';
  if ('stock' in row && 'locationId' in row) return 'stores';
  if ('piper' in row) return 'voices';
  if ('kind' in row && 'weight' in row) return 'items';
  if ('difficulty' in row && 'length' in row) return 'threats';
  if ('lines' in row && 'a' in row && 'b' in row) return 'conversations';
  if ('cause' in row && ('textId' in row || 'text' in row || 'headline' in row)) return 'endings';
  return null;
}

// An export can be one record, an array of records, or a Record<id, record>.
function rowsIn(value: unknown): Row[] {
  if (Array.isArray(value)) return value.filter(isRow);
  if (!isRow(value)) return [];
  if (kindOf(value) !== null) return [value];
  return Object.values(value).filter(isRow);
}

// The UI strings table is the one export whose values are all strings.
function isStringTable(value: unknown): value is Record<string, string> {
  if (!isRow(value)) return false;
  const values = Object.values(value);
  return values.length > 0 && values.every((entry) => typeof entry === 'string');
}

export function loadGameData(): GameData {
  const data: GameData = {
    locations: [], items: [], npcs: [], animals: [], dialogues: [],
    crags: [], walls: [], stores: [], voices: [], areas: [], threats: [], endings: [], conversations: [], strings: {}, fileNames: [],
  };
  const seen = new Set<Row>();
  for (const [fileName, moduleExports] of Object.entries(modules)) {
    data.fileNames.push(fileName);
    for (const exported of Object.values(moduleExports)) {
      if (isStringTable(exported)) {
        Object.assign(data.strings, exported);
        continue;
      }
      for (const row of rowsIn(exported)) {
        const kind = kindOf(row);
        // The same record can be exported twice (for example from an index file); count it once.
        if (kind === null || kind === 'strings' || kind === 'fileNames' || seen.has(row)) continue;
        seen.add(row);
        data[kind].push(row);
      }
    }
  }
  return data;
}

export type Found = { where: string; condition?: Row; effect?: Row };

// An effect can hold more effects inside `chance`; this lists them all, nested ones included.
function withNestedEffects(found: Found): Found[] {
  const nested = (found.effect?.chance ?? []).flatMap((entry: Row, index: number) =>
    withNestedEffects({ where: `${found.where} chance[${index}]`, effect: entry.effect }));
  return [found, ...nested];
}

// Every condition and effect in the data, with a label saying where it was found.
export function conditionsAndEffects(data: GameData): Found[] {
  const found: Found[] = [];
  for (const location of data.locations) {
    for (const hotspot of location.hotspots ?? []) {
      const where = `${location.id}/${hotspot.id}`;
      found.push({ where, condition: hotspot.when });
      for (const action of hotspot.actions ?? []) {
        found.push(...withNestedEffects({ where: `${where}/${action.verb}`, condition: action.when, effect: action.effect }));
      }
    }
  }
  for (const dialogue of data.dialogues) {
    for (const [nodeId, node] of Object.entries<Row>(dialogue.nodes)) {
      for (const choice of node.choices ?? []) {
        found.push(...withNestedEffects({ where: `${dialogue.id}/${nodeId}`, condition: choice.when, effect: choice.effect }));
      }
    }
  }
  return found;
}
