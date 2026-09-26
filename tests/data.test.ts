// Validates everything in src/data against docs/contracts.md: ids, references, coordinates and text fit.
// Kinds of data that do not exist yet are reported as skipped, never as passed.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { conditionsAndEffects, loadGameData, type Row } from './helpers/game-data';
import { barkMaxChars, charsPerLine, textFitProblems } from './helpers/text-fit';

const data = loadGameData();
const snakeCase = /^[a-z][a-z0-9]*(_[a-z0-9]+)*$/;
const worldHeight = 168;
const screenWidth = 320;
const phases = ['morning', 'afternoon', 'evening', 'night'];
const itemKinds = ['food', 'water', 'gear', 'booze', 'junk', 'container'];
const ledges = ['none', 'small', 'bivy'];

const locationIds = new Set(data.locations.map((location) => location.id));
const itemIds = new Set(data.items.map((item) => item.id));
const dialogueIds = new Set(data.dialogues.map((dialogue) => dialogue.id));
const voiceIds = new Set(data.voices.map((voice) => voice.id));

// The artist's sprite list (contracts section 3), or empty before `npm run art` has run.
const manifestPath = join(import.meta.dirname, '..', 'public', 'assets', 'gfx', 'manifest.json');
const gfxManifest: Row[] = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : [];

describe('data files', () => {
  it('src/data has modules to validate', () => {
    expect(data.fileNames.length, 'no files found in src/data').toBeGreaterThan(0);
  });
});

describe('ids', () => {
  const kinds = ['locations', 'items', 'npcs', 'animals', 'dialogues', 'crags', 'walls', 'stores', 'voices'] as const;
  for (const kind of kinds) {
    it.skipIf(data[kind].length === 0)(`${kind}: ids are unique snake_case`, () => {
      const ids = data[kind].map((row) => row.id);
      expect(ids.filter((id) => !snakeCase.test(id))).toEqual([]);
      expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
    });
  }
});

describe.skipIf(data.locations.length === 0)('locations', () => {
  it('has one day and one night background per screen, named by the id pattern', () => {
    const problems: string[] = [];
    for (const location of data.locations) {
      for (let screen = 0; screen < location.screens; screen++) {
        const day = `bg_${location.id}_${screen}`;
        if (location.bg?.[screen] !== day) problems.push(`${location.id}: bg[${screen}] should be ${day}`);
        if (location.bgNight?.[screen] !== `${day}_night`) problems.push(`${location.id}: bgNight[${screen}] should be ${day}_night`);
      }
      if (location.bg?.length !== location.screens) problems.push(`${location.id}: bg length != screens`);
      if (location.bgNight?.length !== location.screens) problems.push(`${location.id}: bgNight length != screens`);
    }
    expect(problems).toEqual([]);
  });

  it('keeps the ground line and hotspots inside the world view', () => {
    const problems: string[] = [];
    for (const location of data.locations) {
      const width = location.screens * screenWidth;
      if (!(location.groundY > 0 && location.groundY <= worldHeight)) problems.push(`${location.id}: groundY ${location.groundY}`);
      for (const hotspot of location.hotspots ?? []) {
        const where = `${location.id}/${hotspot.id}`;
        if (!snakeCase.test(hotspot.id)) problems.push(`${where}: id is not snake_case`);
        if (hotspot.x < 0 || hotspot.x + hotspot.w > width) problems.push(`${where}: x outside 0..${width}`);
        if (hotspot.y < 0 || hotspot.y + hotspot.h > worldHeight) problems.push(`${where}: y outside 0..${worldHeight}`);
        if (!(hotspot.actions?.length > 0)) problems.push(`${where}: has no actions`);
      }
      const hotspotIds = (location.hotspots ?? []).map((hotspot: Row) => hotspot.id);
      const duplicates = hotspotIds.filter((id: string, index: number) => hotspotIds.indexOf(id) !== index);
      if (duplicates.length > 0) problems.push(`${location.id}: duplicate hotspots ${duplicates}`);
    }
    expect(problems).toEqual([]);
  });

  it('has props inside the world view whose animation exists once the sprite is drawn', () => {
    const problems: string[] = [];
    for (const location of data.locations) {
      for (const prop of location.props ?? []) {
        const where = `${location.id} prop ${prop.gfx}`;
        const sprite = gfxManifest.find((entry) => entry.id === prop.gfx);
        const width = sprite?.frameW ?? sprite?.w ?? 0;
        if (prop.x < 0 || prop.x + width > location.screens * screenWidth) problems.push(`${where}: x outside the location`);
        if (prop.y < 0 || prop.y + (sprite?.h ?? 0) > worldHeight) problems.push(`${where}: y outside 0..${worldHeight}`);
        // A sprite not drawn yet is fine (the engine shows a placeholder), a missing animation is not.
        if (sprite && prop.anim && !(prop.anim in (sprite.anims ?? {}))) problems.push(`${where}: no anim "${prop.anim}"`);
      }
    }
    expect(problems).toEqual([]);
  });

  it('Camp 4 stands on groundY 150 (contracts section 7)', () => {
    const camp4 = data.locations.find((location) => location.id === 'camp4');
    expect(camp4, 'no location with id camp4').toBeDefined();
    expect(camp4?.groundY).toBe(150);
  });

  it('has exits that lead to real locations and screens', () => {
    const problems: string[] = [];
    for (const location of data.locations) {
      for (const exit of location.exits ?? []) {
        const where = `${location.id} exit ${exit.side}`;
        const target = data.locations.find((other) => other.id === exit.to);
        if (!['left', 'right', 'up', 'down'].includes(exit.side)) problems.push(`${where}: bad side`);
        if (!target) {
          problems.push(`${where}: unknown location "${exit.to}"`);
          continue;
        }
        if (exit.toScreen !== undefined && !(exit.toScreen >= 0 && exit.toScreen < target.screens)) {
          problems.push(`${where}: toScreen ${exit.toScreen} but ${target.id} has ${target.screens} screens`);
        }
        // ▲ and ▼ markers stand at a location x, inside the location.
        if (exit.side === 'up' || exit.side === 'down') {
          if (typeof exit.x !== 'number') problems.push(`${where}: '${exit.side}' exit needs x`);
          else if (!(exit.x >= 0 && exit.x < location.screens * screenWidth)) problems.push(`${where}: marker x ${exit.x} off the location`);
        }
      }
    }
    expect(problems).toEqual([]);
  });
});

describe.skipIf(data.items.length === 0)('items', () => {
  it('have a valid kind and an icon named icon_<id>', () => {
    const problems = data.items.flatMap((item) => [
      ...(itemKinds.includes(item.kind) ? [] : [`${item.id}: kind "${item.kind}"`]),
      ...(item.icon === `icon_${item.id}` ? [] : [`${item.id}: icon should be icon_${item.id}, is ${item.icon}`]),
      ...(Number.isInteger(item.value) ? [] : [`${item.id}: value must be whole cents`]),
    ]);
    expect(problems).toEqual([]);
  });

  // The artist draws icon_<id>.png for every item (npm run art writes it to public/assets/gfx);
  // a data change that adds an item before its art lands should fail here, not show up as a
  // blank slot in the pack in a screenshot.
  it('has an icon PNG generated for every item', () => {
    const gfxDir = join(import.meta.dirname, '..', 'public', 'assets', 'gfx');
    const missing = data.items.filter((item) => !existsSync(join(gfxDir, `${item.icon}.png`))).map((item) => item.id);
    expect(missing, `missing public/assets/gfx/icon_<id>.png for: ${missing.join(', ')}`).toEqual([]);
  });
});

describe.skipIf(data.npcs.length === 0)('npcs', () => {
  it('use npc_<id> sprites and resolve their dialogue and voice', () => {
    const problems: string[] = [];
    for (const npc of data.npcs) {
      if (npc.sprite !== `npc_${npc.id}`) problems.push(`${npc.id}: sprite should be npc_${npc.id}`);
      if (!dialogueIds.has(npc.dialogue)) problems.push(`${npc.id}: unknown dialogue "${npc.dialogue}"`);
      if (voiceIds.size > 0 && !voiceIds.has(npc.voice)) problems.push(`${npc.id}: unknown voice "${npc.voice}"`);
    }
    expect(problems).toEqual([]);
  });

  it(`have barks of at most ${barkMaxChars} characters with a spoken line`, () => {
    const problems: string[] = [];
    for (const npc of data.npcs) {
      for (const bark of npc.barks ?? []) {
        const where = `${npc.id}/${bark.id}`;
        if (!snakeCase.test(bark.id ?? '')) problems.push(`${where}: id is not snake_case`);
        if (bark.text.length > barkMaxChars) problems.push(`${where}: ${bark.text.length} chars: "${bark.text}"`);
        if (!(typeof bark.say === 'string' && bark.say.length > 0)) problems.push(`${where}: missing say`);
        problems.push(...textFitProblems(bark.text, 1).map((problem) => `${where}: ${problem}`));
      }
    }
    expect(problems).toEqual([]);
  });
});

describe.skipIf(data.animals.length === 0)('animals', () => {
  it('use animal_<id> sprites', () => {
    const wrong = data.animals.filter((animal) => animal.sprite !== `animal_${animal.id}`).map((animal) => animal.id);
    expect(wrong).toEqual([]);
  });
});

describe.skipIf(data.dialogues.length === 0)('dialogues', () => {
  it('have choices that lead to existing nodes (or "end")', () => {
    const problems: string[] = [];
    for (const dialogue of data.dialogues) {
      const nodeIds = Object.keys(dialogue.nodes);
      for (const [nodeId, node] of Object.entries<Row>(dialogue.nodes)) {
        for (const choice of node.choices ?? []) {
          const next = choice.next;
          if (next !== undefined && next !== null && next !== 'end' && !nodeIds.includes(next)) {
            problems.push(`${dialogue.id}/${nodeId}: next "${next}" does not exist`);
          }
        }
      }
    }
    expect(problems).toEqual([]);
  });

  it(`fit in one box (${charsPerLine} chars x 4 lines), choices on one line`, () => {
    const problems: string[] = [];
    for (const dialogue of data.dialogues) {
      for (const [nodeId, node] of Object.entries<Row>(dialogue.nodes)) {
        const where = `${dialogue.id}/${nodeId}`;
        problems.push(...textFitProblems(node.text).map((problem) => `${where}: ${problem}`));
        for (const choice of node.choices ?? []) {
          problems.push(...textFitProblems(choice.text, 1).map((problem) => `${where} choice: ${problem}`));
        }
      }
    }
    expect(problems).toEqual([]);
  });
});

describe('references and text', () => {
  it('conditions and effects only name items that exist', () => {
    const problems: string[] = [];
    for (const { where, condition, effect } of conditionsAndEffects(data)) {
      if (condition?.hasItem && !itemIds.has(condition.hasItem)) problems.push(`${where}: hasItem "${condition.hasItem}"`);
      if (condition?.phase?.some((phase: string) => !phases.includes(phase))) problems.push(`${where}: bad phase`);
      for (const entry of [...(effect?.give ?? []), ...(effect?.take ?? [])]) {
        if (!itemIds.has(entry.item)) problems.push(`${where}: effect names unknown item "${entry.item}"`);
      }
    }
    expect(problems).toEqual([]);
  });

  it('hotspot actions name dialogues that exist, and all names and labels fit on one line', () => {
    const problems: string[] = [];
    for (const location of data.locations) {
      problems.push(...textFitProblems(location.name, 1).map((problem) => `${location.id} name: ${problem}`));
      for (const hotspot of location.hotspots ?? []) {
        const where = `${location.id}/${hotspot.id}`;
        problems.push(...textFitProblems(hotspot.name, 1).map((problem) => `${where} name: ${problem}`));
        for (const action of hotspot.actions ?? []) {
          if (action.dialogue && !dialogueIds.has(action.dialogue)) problems.push(`${where}: unknown dialogue "${action.dialogue}"`);
          problems.push(...textFitProblems(action.label, 1).map((problem) => `${where} ${action.verb}: ${problem}`));
        }
      }
    }
    for (const item of data.items) {
      problems.push(...textFitProblems(item.name, 1).map((problem) => `${item.id} name: ${problem}`));
    }
    expect(problems).toEqual([]);
  });

  it.skipIf(Object.keys(data.strings).length === 0)('UI strings fit in one box (end-screen texts: see data-endings.test.ts)', () => {
    // End-screen texts are checked against their own boxes in data-endings.test.ts.
    const endingKeys = new Set(data.endings.flatMap((ending) =>
      ['headlineId', 'textId', 'captionId', 'addressId'].map((field) => ending[field]).filter(Boolean)));
    const problems = Object.entries(data.strings).filter(([key]) => !endingKeys.has(key)).flatMap(([key, text]) =>
      textFitProblems(text).map((problem) => `strings.${key}: ${problem}`));
    expect(problems).toEqual([]);
  });
});

describe.skipIf(data.stores.length === 0)('stores', () => {
  it('stand in real locations, sell real items and open in real phases', () => {
    const problems: string[] = [];
    for (const store of data.stores) {
      if (!locationIds.has(store.locationId)) problems.push(`${store.id}: unknown location "${store.locationId}"`);
      for (const entry of store.stock ?? []) {
        if (!itemIds.has(entry.itemId)) problems.push(`${store.id}: unknown item "${entry.itemId}"`);
        if (!(Number.isInteger(entry.price) && entry.price > 0)) problems.push(`${store.id}: ${entry.itemId} price must be whole cents`);
      }
      for (const phase of store.hours ?? []) {
        if (!phases.includes(phase)) problems.push(`${store.id}: bad phase "${phase}"`);
      }
    }
    expect(problems).toEqual([]);
  });
});

describe.skipIf(data.walls.length === 0)('walls', () => {
  it('number their pitches 1..n with a valid ledge', () => {
    const problems: string[] = [];
    for (const wall of data.walls) {
      wall.pitches.forEach((pitch: Row, index: number) => {
        if (pitch.n !== index + 1) problems.push(`${wall.id}: pitch ${index} has n=${pitch.n}`);
        if (!ledges.includes(pitch.ledge)) problems.push(`${wall.id} pitch ${pitch.n}: ledge "${pitch.ledge}"`);
      });
    }
    expect(problems).toEqual([]);
  });

  // Needs the Requirement vocabulary from systems (M3): every need must be buyable, borrowable or findable.
  it.todo('every wall requirement can be obtained somewhere in the game');
});
