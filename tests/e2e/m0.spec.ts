// M0 skeleton: the game starts, walks with the arrow keys, jumps with Space, and survives
// without localStorage. Screenshots go to docs/qa/screens/ for the lead to review.
import { expect, test } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { climberView, holdKey, offPaletteColors, openGame, saveScreen, screensFolder, watchForErrors } from './game-page';

test('starts, walks right and left, and jumps', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });

  // The canvas is 320x240 scaled by a whole number.
  const box = await page.locator('canvas').first().boundingBox();
  expect(box).not.toBeNull();
  const scale = box!.width / 320;
  expect(Number.isInteger(scale), `canvas width ${box!.width} is not a whole multiple of 320`).toBe(true);
  expect(box!.height).toBe(240 * scale);

  const start = await saveScreen(page, 'm0-start.png');
  expect(await offPaletteColors(page), 'colours outside the Mac palette').toEqual([]);
  const startView = await climberView(page);

  await holdKey(page, 'ArrowRight', 900);
  const walkedView = await climberView(page);
  expect(walkedView.x, 'ArrowRight should move the climber right').toBeGreaterThan(startView.x);
  expect(walkedView.facing).toBe(1);

  await page.keyboard.press('Space');
  await page.waitForTimeout(150);
  expect((await climberView(page)).jumping, 'Space should start a jump').toBe(true);
  await saveScreen(page, 'm0-jump.png');
  await page.waitForTimeout(800);

  const walked = await saveScreen(page, 'm0-walked.png');
  expect(walked.equals(start), 'walking right should change the picture').toBe(false);

  await holdKey(page, 'ArrowLeft', 900);
  const backView = await climberView(page);
  expect(backView.x, 'ArrowLeft should move the climber left').toBeLessThan(walkedView.x);
  expect(backView.facing).toBe(-1);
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
  await openGame(page, { skipIntro: true });
  const before = await climberView(page);
  await holdKey(page, 'ArrowRight', 400);
  expect((await climberView(page)).x).toBeGreaterThan(before.x);
  await saveScreen(page, 'm0-no-storage.png');
  expect(errors).toEqual([]);
});

test('reference: style demo screenshot', async ({ page }) => {
  const demo = pathToFileURL(join(import.meta.dirname, '..', '..', 'docs', 'reference', 'style-demo.html'));
  await page.goto(demo.href);
  await page.waitForTimeout(1000);
  await page.screenshot({ path: join(screensFolder, 'reference-style-demo.png') });
});
