// Snacks in the backpack on the Pack screen, the found-loot pop-up with its icon, and the one
// end tip on the score page. Screens: m4-pack-snacks.png, m4-found.png, m4-end-tip.png.
import { expect, test } from '@playwright/test';
import { dvState, openGame, saveScreen, tap, view, waitForModal, watchForErrors } from './game-page';

test('a snack packed at camp shows in its own row of the pack', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  await page.evaluate(() => { window.__dv!.give('backpack'); window.__dv!.give('granola_bar', 2); });
  await tap(page, 'i');
  await waitForModal(page, 'pack');
  const names = (await view(page)).list!.items;
  const granola = names.indexOf('Granola bar');
  for (let step = 0; step < names.length && (await view(page)).list!.selected !== granola; step++) await tap(page, 'ArrowRight');
  await tap(page, 'e');
  // Use or pack: a small choice list; the second line packs it.
  expect((await view(page)).list!.items.length).toBe(2);
  await tap(page, 'ArrowDown');
  await tap(page, 'e');
  await page.waitForTimeout(100);
  expect((await dvState(page)).packed['granola_bar']).toBe(1);
  expect((await view(page)).list!.items).toContain('Granola bar (packed)');
  await page.evaluate(() => window.__dv!.clearFlash());
  await saveScreen(page, 'm4-pack-snacks.png');
  expect(errors).toEqual([]);
});

test('found loot pops up with the thing it found', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  await page.evaluate(() => window.__dv!.clearFlash());
  await page.evaluate(() => window.__dv!.showEvents([{ type: 'found', item: 'energy_bar', textId: 'loot_trail_energy_bar' }]));
  await page.waitForTimeout(100);
  expect((await view(page)).flash).toContain('energy bar');
  await saveScreen(page, 'm4-found.png');
  expect(errors).toEqual([]);
});

test('the score page names why the run ended and gives one tip', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  await page.evaluate(() => {
    window.__dv!.setStat('warmth', 0);
    window.__dv!.act({ type: 'wait' });
  });
  await waitForModal(page, 'end', 10_000);
  await tap(page, 'e');
  await page.waitForFunction(() => window.__dv!.view().endStep === 'score');
  await saveScreen(page, 'm4-end-tip.png');
  expect(errors).toEqual([]);
});
