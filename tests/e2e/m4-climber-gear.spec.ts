// The climber's gear layers (a backpack and a rope coil once you own them) and the raven flying
// off when the intro shoo sets its flag. Screens: m4-gear-*.png, m4-raven-fly.png.
import { expect, test } from '@playwright/test';
import { openGame, saveScreen, watchForErrors } from './game-page';

test('the backpack and rope show on the climber only once owned', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  await saveScreen(page, 'm4-gear-none.png');
  await page.evaluate(() => { window.__dv!.give('backpack'); window.__dv!.give('rope'); });
  await page.waitForTimeout(100);
  await saveScreen(page, 'm4-gear-pack-rope.png');
  expect(errors).toEqual([]);
});

test('the intro raven flies off when shooed', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  await page.evaluate(() => window.__dv!.act({ type: 'effect', effect: { dirtbag: 0, karma: 0, setFlag: 'intro_raven_fled' } }));
  await page.waitForTimeout(450);
  await saveScreen(page, 'm4-raven-fly.png');
  expect(errors).toEqual([]);
});
