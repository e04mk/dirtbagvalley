// M0 world checks (started by engine, kept by QA): only palette colours reach the screen by day,
// at night, in the camp strip and on the help screen; screen cuts, the strip hop, and goto.
import { expect, test, type Page } from '@playwright/test';
import { openGame, saveScreen, screenshotReady, watchForErrors } from './game-page';

async function expectOnlyPaletteColours(page: Page): Promise<void> {
  const report = await page.evaluate(() => window.__dv!.paletteReport());
  expect(report.pixels).toBe(320 * 240);
  expect(report.offPaletteColors).toEqual([]);
  expect(report.offPalettePixels).toBe(0);
}

test('canvas is 320x240 pixels inside, scaled by a whole number', async ({ page }) => {
  await openGame(page, { skipIntro: true });
  const box = await page.evaluate(() => {
    const canvas = document.querySelector('canvas')!;
    const rect = canvas.getBoundingClientRect();
    return { width: canvas.width, height: canvas.height, cssWidth: rect.width, cssHeight: rect.height };
  });
  expect(box.width).toBe(320);
  expect(box.height).toBe(240);
  expect(box.cssWidth % 320).toBe(0);
  expect(box.cssWidth / 320).toBe(box.cssHeight / 240);
});

test('Camp 4 by day and at night uses only palette colours', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  await expectOnlyPaletteColours(page);
  await saveScreen(page, 'm0-camp4-day.png');

  // Morning -> afternoon -> evening -> night.
  for (let step = 0; step < 3; step++) {
    await page.evaluate(() => window.__dv!.act({ type: 'wait' }));
  }
  await screenshotReady(page);
  expect(await page.evaluate(() => window.__dv!.state().phase)).toBe('night');
  await expectOnlyPaletteColours(page);
  await saveScreen(page, 'm0-camp4-night.png');
  expect(errors).toEqual([]);
});

test('screen cut, camp strip hop and back', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });

  // Run right past x = 320 into the second Camp 4 screen.
  await page.keyboard.down('Shift');
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(() => window.__dv!.view().climber.x > 340);
  await page.keyboard.up('ArrowRight');
  await page.keyboard.up('Shift');
  await saveScreen(page, 'm0-camp4-screen1.png');

  // Down hops into the camp strip, up hops back to the world.
  await page.keyboard.press('ArrowDown');
  await page.waitForFunction(() => window.__dv!.view().climber.place === 'strip');
  await page.evaluate(() => window.__dv!.press('left', 400));
  await expectOnlyPaletteColours(page);
  await saveScreen(page, 'm0-camp-strip.png');
  await page.keyboard.press('ArrowUp');
  await page.waitForFunction(() => window.__dv!.view().climber.place === 'world');
  expect(errors).toEqual([]);
});

test('help opens with H and closes with Esc', async ({ page }) => {
  await openGame(page, { skipIntro: true });
  await page.keyboard.press('h');
  await page.waitForFunction(() => window.__dv!.view().modal === 'help');
  await expectOnlyPaletteColours(page);
  await saveScreen(page, 'm0-help.png');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => window.__dv!.view().modal === null);
});

test('goto moves to Swan Slab', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  await page.evaluate(() => window.__dv!.goto('swan_slab'));
  expect(await page.evaluate(() => window.__dv!.state().location)).toBe('swan_slab');
  await expectOnlyPaletteColours(page);
  await saveScreen(page, 'm0-swan-slab.png');
  expect(errors).toEqual([]);
});

test('the climber is drawn as a man and as a woman', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  for (const gender of ['m', 'f'] as const) {
    // The gender is random per seed, so try seeds until one gives this gender.
    const seed = await page.evaluate((wanted) => {
      for (let candidate = 1; candidate < 100; candidate++) {
        window.__dv!.seed(candidate);
        if (window.__dv!.state().player.gender === wanted) return candidate;
      }
      return -1;
    }, gender);
    expect(seed, `no seed below 100 gives gender ${gender}`).toBeGreaterThan(0);
    await page.evaluate(() => window.__dv!.press('right', 300));
    await expectOnlyPaletteColours(page);
    await saveScreen(page, `m0-climber-${gender}.png`);
  }
  expect(errors).toEqual([]);
});
