// Camp 4 details: gear you get later shows in the camp item list (the pack), and people who
// leave for the evening walk off the screen edge instead of vanishing. Screens: m4-camp-*.png.
import { expect, test } from '@playwright/test';
import { dvState, openGame, saveScreen, tap, view, waitForModal, walkToFocus, watchForErrors } from './game-page';

test('gear you get after the start kit shows in the camp item list', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  await page.evaluate(() => window.__dv!.give('small_rack'));
  await page.evaluate(() => window.__dv!.give('haul_bag'));
  await tap(page, 'ArrowDown');
  await page.waitForFunction(() => window.__dv!.view().climber.place === 'strip');
  await tap(page, 'i');
  await waitForModal(page, 'pack');
  const items = (await view(page)).list?.items ?? [];
  expect(items).toContain('Small rack');
  expect(items).toContain('Haul bag');
  expect(items).toContain('Worn-out climbing shoes');
  await saveScreen(page, 'm4-camp-items.png');
  // The gear pile in the strip grows too (a rack and a haul bag, without a rope yet).
  await tap(page, 'Escape');
  await waitForModal(page, null);
  await saveScreen(page, 'm4-camp-gear-pile.png');
  expect(errors).toEqual([]);
});

test('the ranger walks off the edge when evening comes', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  const peopleIds = () => page.evaluate(() => window.__dv!.people().map(person => person.id));
  expect(await peopleIds()).toContain('ranger');
  // Wait until the patrolling ranger is on the first screen, where the climber stands.
  await page.waitForFunction(() => {
    const ranger = window.__dv!.people().find(person => person.id === 'ranger');
    return ranger !== undefined && ranger.x > 150 && ranger.x < 290;
  }, undefined, { timeout: 20_000 });
  for (let step = 0; step < 4 && (await dvState(page)).phase !== 'evening'; step++) {
    await page.evaluate(() => window.__dv!.act({ type: 'wait' }));
  }
  expect((await dvState(page)).phase).toBe('evening');
  // Straight away the ranger is no longer someone to talk to, but is still on the way out.
  await page.waitForTimeout(400);
  expect(await peopleIds()).not.toContain('ranger');
  await saveScreen(page, 'm4-camp-walk-away.png');
  expect(errors).toEqual([]);
});

test("a bark bubble sits above the speaker's name tag", async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  await walkToFocus(page, 'Ranger', 'ArrowRight');
  await page.waitForFunction(() => window.__dv!.view().bubbles.some(bubble => bubble.speaker === 'ranger'), undefined, { timeout: 20_000 });
  expect((await view(page)).focus).toBe('Ranger');
  await saveScreen(page, 'm4-camp-bark-over-tag.png');
  expect(errors).toEqual([]);
});
