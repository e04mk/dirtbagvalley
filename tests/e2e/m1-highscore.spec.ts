// M1 high score: a finished run's score survives a reload, and the end screen and initials
// entry still work when localStorage throws (private mode, blocked site data).
import { expect, test, type Page } from '@playwright/test';
import { openGame, saveScreen, tap, waitForModal, watchForErrors } from './game-page';

// Ends the run quickly via __dv (no warmth, one more phase: the clinic), then goes through the
// clipping, the score and the initials with E.
async function finishRunWithInitials(page: Page): Promise<void> {
  await page.evaluate(() => {
    window.__dv!.setStat('warmth', 0);
    window.__dv!.act({ type: 'wait' });
  });
  await waitForModal(page, 'end', 10_000);
  for (let step = 0; step < 3; step++) await tap(page, 'e');
  await page.waitForTimeout(300);
}

test('the high-score table survives a reload', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  await page.evaluate(() => localStorage.removeItem('dv.highscores'));
  await finishRunWithInitials(page);
  await page.reload();
  await page.waitForFunction(() => window.__dv !== undefined);
  const entries = JSON.parse((await page.evaluate(() => localStorage.getItem('dv.highscores'))) ?? '[]');
  expect(entries.length).toBe(1);
  expect(entries[0]).toMatchObject({ endCause: 'clinic', days: expect.any(Number), seed: expect.any(Number) });
  expect(errors).toEqual([]);
});

test('the end screen and initials work with localStorage blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('localStorage is blocked', 'SecurityError');
      },
    });
  });
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  await finishRunWithInitials(page);
  await saveScreen(page, 'm1-highscores-no-storage.png');
  // The table is shown for this session only; E starts a new run.
  await tap(page, 'e');
  await page.waitForFunction(() => window.__dv!.state().over === null, undefined, { timeout: 10_000 });
  expect(errors).toEqual([]);
});
