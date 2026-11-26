// Shared helpers for the e2e specs: load the game, wait until it is drawn, take screenshots.
import { expect, type Page } from '@playwright/test';
import { join } from 'node:path';
// Brings in the Window.__dv type declaration.
import type {} from '../../src/engine/debugHook';

export const screensFolder = join(import.meta.dirname, '..', '..', 'docs', 'qa', 'screens');

// Collects uncaught page errors and console errors so a spec can assert there were none.
export function watchForErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  return errors;
}

// Opens the game and waits for the debug hook (contracts section 5) to say the frame is drawn.
// A new run opens with the intro monologue; `skipIntro` reads it away with E so the world is free.
// path lets a test add a query, e.g. '/?touch=1' for the phone controls.
export async function openGame(page: Page, options: { skipIntro?: boolean; path?: string } = {}): Promise<void> {
  await page.goto(options.path ?? '/');
  await page.waitForFunction(() => '__dv' in window, undefined, { timeout: 15_000 });
  await screenshotReady(page);
  if (options.skipIntro) {
    for (let step = 0; step < 10; step++) {
      const modal = await page.evaluate(() => (window.__dv!.view() as { modal: string | null }).modal);
      if (modal !== 'dialogue') break;
      await page.keyboard.press('e');
      await page.waitForTimeout(80);
    }
  }
}

export async function screenshotReady(page: Page): Promise<void> {
  await page.evaluate(() => window.__dv!.screenshotReady());
}

// Engine extras on the debug hook: where the climber is, and the palette render test.
export async function climberView(page: Page): Promise<{ x: number; facing: number; jumping: boolean; modal: string | null }> {
  return page.evaluate(() => {
    const view = window.__dv!.view();
    return { x: view.climber.x, facing: view.climber.facing, jumping: view.climber.jump !== null, modal: view.modal };
  });
}

export async function offPaletteColors(page: Page): Promise<string[]> {
  return page.evaluate(() => window.__dv!.paletteReport().offPaletteColors);
}

// Screenshots only the game canvas, so the picture is the game at its integer scale.
export async function saveScreen(page: Page, fileName: string): Promise<Buffer> {
  await screenshotReady(page);
  const canvas = page.locator('canvas').first();
  await expect(canvas).toBeVisible();
  return canvas.screenshot({ path: join(screensFolder, fileName) });
}

// Holds a key down for a while, the way a player walks.
export async function holdKey(page: Page, key: string, milliseconds: number): Promise<void> {
  await page.keyboard.down(key);
  await page.waitForTimeout(milliseconds);
  await page.keyboard.up(key);
}

// Presentation state from view(). `list` is requested from engine for menus, the map, stores,
// the pack and dialogue choices; until it exists, list-driven steps fail with a clear message.
export type View = {
  x: number;
  place: string;
  modal: string | null;
  focus: string | null;
  flash: string | null;
  list: { title: string; items: string[]; selected: number } | null;
  hint: string;
};

export async function view(page: Page): Promise<View> {
  return page.evaluate(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const raw = window.__dv!.view() as any;
    return { x: raw.climber.x, place: raw.climber.place, modal: raw.modal ?? null, focus: raw.focus ?? null, flash: raw.flash ?? null, list: raw.list ?? null, hint: raw.hint ?? '' };
  });
}

// One key press, then a pause, because several presses inside one frame count as one.
export async function tap(page: Page, key: string): Promise<void> {
  await page.keyboard.press(key);
  await page.waitForTimeout(80);
}

export async function waitForModal(page: Page, modal: string | null, timeout = 5_000): Promise<void> {
  await page.waitForFunction((wanted) => (window.__dv!.view() as { modal: string | null }).modal === wanted, modal, { timeout });
}

// Walks left or right until the highlighted hotspot has this name.
export async function walkToFocus(page: Page, name: string, key: 'ArrowLeft' | 'ArrowRight', timeout = 15_000): Promise<void> {
  await page.keyboard.down(key);
  try {
    await page.waitForFunction((wanted) => (window.__dv!.view() as { focus?: string | null }).focus === wanted, name, { timeout });
  } finally {
    await page.keyboard.up(key);
  }
  await page.waitForTimeout(80);
}

// Moves the highlight in the open list to the item whose label contains `label`, then presses Enter.
export async function chooseFromList(page: Page, label: string): Promise<void> {
  const current = await view(page);
  if (!current.list) throw new Error(`no list open (modal ${current.modal}); needs view().list from engine`);
  const index = current.list.items.findIndex((item) => item.includes(label));
  if (index < 0) throw new Error(`"${label}" is not in the list: ${JSON.stringify(current.list.items)}`);
  for (let step = 0; step < current.list.items.length && (await view(page)).list!.selected !== index; step++) {
    await tap(page, 'ArrowDown');
  }
  expect((await view(page)).list!.selected).toBe(index);
  await tap(page, 'Enter');
}

export async function dvState(page: Page) {
  return page.evaluate(() => window.__dv!.state());
}
