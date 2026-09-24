// Checks the hard rules from CLAUDE.md that can be read straight from the source files.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(import.meta.dirname, '..');

function sourceFiles(folder: string): string[] {
  const path = join(root, folder);
  let names: string[];
  try {
    names = readdirSync(path);
  } catch {
    return []; // the folder does not exist yet
  }
  return names.flatMap((name) => {
    const full = join(path, name);
    if (statSync(full).isDirectory()) return sourceFiles(relative(root, full));
    return /\.tsx?$/.test(name) ? [full] : [];
  });
}

// Strip comments so a comment that mentions Math.random does not count.
function codeOf(file: string): string {
  return readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
}

const gameFiles = sourceFiles('src');
const simFiles = sourceFiles('src/sim').filter((file) => !file.endsWith('.test.ts'));

describe('hard rules', () => {
  it.skipIf(gameFiles.length === 0)('no Math.random() anywhere in the game', () => {
    const offenders = gameFiles.filter((file) => /Math\.random\s*\(/.test(codeOf(file)));
    expect(offenders.map((file) => relative(root, file))).toEqual([]);
  });

  it.skipIf(simFiles.length === 0)('src/sim never imports Phaser or touches the DOM', () => {
    const offenders = simFiles.filter((file) =>
      /from\s+['"]phaser['"]|\b(window|document|localStorage)\./.test(codeOf(file)));
    expect(offenders.map((file) => relative(root, file))).toEqual([]);
  });

  it.skipIf(gameFiles.length === 0)('every source file starts with a comment saying what it is for', () => {
    const missing = gameFiles.filter((file) => !/^\s*(\/\/|\/\*)/.test(readFileSync(file, 'utf8')));
    expect(missing.map((file) => relative(root, file))).toEqual([]);
  });
});
