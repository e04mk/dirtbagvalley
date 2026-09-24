// M0 skeleton: the game starts, walks with the arrow keys, jumps with Space, and survives
// without localStorage. Screenshots go to docs/qa/screens/ for the lead to review.
import { expect, test } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { holdKey, openGame, saveScreen, watchForErrors } from './game-page';

test('starts, walks right and left, and jumps', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page);

  // The canvas is 320x240 scaled by a whole number, with no smoothing.
  const box = await page.locator('canvas').first().boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width / 320).toBe(Math.round(box!.width / 320));
  expect(box!.width / 320).toBe(box!.height / 240);

  const start = await saveScreen(page, 'm0-start.png');

  await holdKey(page, 'ArrowRight', 900);
  await page.keyboard.press('Space');
  await page.waitForTimeout(150);
  await saveScreen(page, 'm0-jump.png');
  await page.waitForTimeout(600);
  const walked = await saveScreen(page, 'm0-walked.png');
  expect(walked.equals(start), 'walking right should change the picture').toBe(false);

  await holdKey(page, 'ArrowLeft', 900);
  await saveScreen(page, 'm0-walked-back.png');

  expect(errors).toEqual([]);
});

test('loads and walks with localStorage blocked', async ({ page }) => {
  // Some browsers throw on any access to localStorage (private mode, blocked site data).
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('localStorage is blocked', 'SecurityError');
      },
    });
  });
  const errors = watchForErrors(page);
  await openGame(page);
  await holdKey(page, 'ArrowRight', 400);
  await saveScreen(page, 'm0-no-storage.png');
  expect(errors).toEqual([]);
});

test('reference: style demo screenshot', async ({ page }) => {
  const demo = pathToFileURL(join(import.meta.dirname, '..', '..', 'docs', 'reference', 'style-demo.html'));
  await page.goto(demo.href);
  await page.waitForTimeout(1000);
  await page.screenshot({ path: join(import.meta.dirname, '..', '..', 'docs', 'qa', 'screens', 'reference-style-demo.png') });
});
