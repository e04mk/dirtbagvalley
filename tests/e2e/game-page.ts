// Shared helpers for the e2e specs: load the game, wait until it is drawn, take screenshots.
import { expect, type Page } from '@playwright/test';
import { join } from 'node:path';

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
export async function openGame(page: Page): Promise<void> {
  await page.goto('/');
  await page.waitForFunction(() => '__dv' in window, undefined, { timeout: 15_000 });
  await screenshotReady(page);
}

export async function screenshotReady(page: Page): Promise<void> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await page.evaluate(() => (window as any).__dv.screenshotReady());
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
