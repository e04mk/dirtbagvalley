// Phone touch controls (opened with ?touch=1): the slide pad walks and, slid far, runs; the buttons
// press the same game keys as the keyboard; the picture stays inside the screen next to the controls.
import { expect, test, type Page } from '@playwright/test';
import { join } from 'node:path';
import { openGame, watchForErrors } from './game-page';

const screensFolder = join(import.meta.dirname, '../../docs/qa/screens');

async function climber(page: Page): Promise<{ x: number; running: boolean; place: string; modal: string | null }> {
  return page.evaluate(() => {
    const view = window.__dv!.view();
    return { x: view.climber.x, running: view.climber.running, place: view.climber.place, modal: view.modal };
  });
}

// Puts a thumb on the middle of the pad and slides it dx pixels sideways (and dy down).
async function slidePad(page: Page, dx: number, dy = 0): Promise<void> {
  const box = (await page.locator('.dv-touch-pad').boundingBox())!;
  const startX = box.x + box.width / 2;
  const startY = box.y + box.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + dx, startY + dy, { steps: 5 });
}

test.describe('sideways phone', () => {
  test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, deviceScaleFactor: 2 });

  test('slide pad walks, runs and goes down to the camp; buttons press keys', async ({ page }) => {
    const errors = watchForErrors(page);
    await openGame(page, { skipIntro: true, path: '/?touch=1' });
    await expect(page.locator('.dv-touch-pad')).toBeVisible();

    // The picture sits between the pad and the buttons, inside the window.
    const canvas = (await page.locator('canvas').first().boundingBox())!;
    const pad = (await page.locator('.dv-touch-pad').boundingBox())!;
    expect(canvas.x).toBeGreaterThanOrEqual(pad.x + pad.width - 1);
    expect(canvas.y + canvas.height).toBeLessThanOrEqual(390);

    // A short slide walks right.
    const startX = (await climber(page)).x;
    await slidePad(page, 30);
    await page.waitForFunction((from) => window.__dv!.view().climber.x > from + 10, startX);
    expect((await climber(page)).running).toBe(false);
    // Sliding further runs.
    await page.mouse.move(pad.x + pad.width / 2 + 80, pad.y + pad.height / 2, { steps: 3 });
    await page.waitForFunction(() => window.__dv!.view().climber.running);
    await page.screenshot({ path: join(screensFolder, 'm5-touch-sideways.png') });
    await page.mouse.up();

    // Sliding down at Camp 4 climbs down to the camp strip.
    await slidePad(page, 0, 40);
    await page.waitForFunction(() => window.__dv!.view().climber.place === 'strip');
    await page.mouse.up();

    // I opens the pack, ESC closes it.
    await page.locator('.dv-touch-button', { hasText: /^I$/ }).click();
    await page.waitForFunction(() => window.__dv!.view().modal === 'pack');
    await page.locator('.dv-touch-button', { hasText: 'ESC' }).click();
    await page.waitForFunction(() => window.__dv!.view().modal !== 'pack');

    // SHIFT (rest) is only for the crux, so it is hidden here.
    await expect(page.locator('.dv-touch-button', { hasText: 'SHIFT' })).toBeHidden();
    expect(errors).toEqual([]);
  });
});

test.describe('upright phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 });

  test('picture on top, controls below', async ({ page }) => {
    await openGame(page, { skipIntro: true, path: '/?touch=1' });
    const canvas = (await page.locator('canvas').first().boundingBox())!;
    const pad = (await page.locator('.dv-touch-pad').boundingBox())!;
    expect(canvas.y).toBe(0);
    expect(pad.y).toBeGreaterThan(canvas.y + canvas.height);
    await page.screenshot({ path: join(screensFolder, 'm5-touch-upright.png') });
  });
});

test('desktop shows no touch controls', async ({ page }) => {
  await openGame(page);
  await expect(page.locator('.dv-touch-pad')).toHaveCount(0);
});
