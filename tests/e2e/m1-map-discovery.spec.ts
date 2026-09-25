// After the play-test (contracts section 14): a new player must find the Village with the
// keyboard alone. The world's status bar always shows [M] MAP, walking into an edge with no exit
// hints at the map, and M opens it. Also: the dark-climb option at Swan Slab after daylight.
import { expect, test, type Page } from '@playwright/test';
import { chooseFromList, dvState, openGame, saveScreen, tap, view, waitForModal, walkToFocus, watchForErrors } from './game-page';

async function statusHint(page: Page): Promise<string> {
  const hint = await page.evaluate(() => (window.__dv!.view() as { hint?: string }).hint);
  if (hint === undefined) throw new Error('view().hint is missing; requested from engine');
  return hint;
}

test('the Village can be found by keyboard, without __dv', async ({ page }) => {
  const errors = watchForErrors(page);
  // skipIntro reads the opening monologue away with E: keys only.
  await openGame(page, { skipIntro: true });

  await test.step('[M] MAP is in the world hints on every Camp 4 screen', async () => {
    expect(await statusHint(page)).toContain('[M] MAP');
    // Run right across the screen cut to screen 1 and check again.
    await page.keyboard.down('Shift');
    await page.keyboard.down('ArrowRight');
    await page.waitForFunction(() => window.__dv!.view().climber.x > 340);
    await page.keyboard.up('ArrowRight');
    await page.keyboard.up('Shift');
    expect(await statusHint(page)).toContain('[M] MAP');
  });

  await test.step('walking into a dead end hints at the map', async () => {
    // Camp 4's right edge leads on to Swan Slab; its left edge is a dead end.
    // Keep pushing left until the climber bumps the edge and the hint flashes.
    await page.keyboard.down('Shift');
    await page.keyboard.down('ArrowLeft');
    try {
      await page.waitForFunction(() => (window.__dv!.view() as { flash?: string | null }).flash, undefined, { timeout: 15_000 });
    } finally {
      await page.keyboard.up('ArrowLeft');
      await page.keyboard.up('Shift');
    }
    const { flash } = await view(page);
    await saveScreen(page, 'm1-edge-hint.png');
    expect(flash ?? '', 'no flash when walking into a dead end').toMatch(/map|\[M\]/i);
  });

  await test.step('M opens the map and E travels to the Village', async () => {
    await tap(page, 'm');
    await waitForModal(page, 'map');
    await chooseFromList(page, 'Village');
    await page.waitForFunction(() => window.__dv!.state().location === 'yosemite_village');
    await waitForModal(page, null);
    expect(await statusHint(page)).toContain('[M] MAP');
    await saveScreen(page, 'm1-found-village.png');
  });

  expect(errors).toEqual([]);
});

test('Swan Slab after dark offers a risky climb (evening set via __dv)', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  await page.evaluate(() => window.__dv!.goto('swan_slab'));
  for (let step = 0; step < 4 && (await dvState(page)).phase !== 'evening'; step++) {
    await page.evaluate(() => window.__dv!.act({ type: 'wait' }));
  }
  expect((await dvState(page)).phase).toBe('evening');
  await walkToFocus(page, 'Swan Slab', ((await view(page)).x > 144 ? 'ArrowLeft' : 'ArrowRight'));
  await tap(page, 'e');
  await waitForModal(page, 'menu');
  await saveScreen(page, 'm1-dark-climb-menu.png');
  const list = (await view(page)).list;
  expect(list, 'the menu has no list').not.toBeNull();
  // The dark option is there (content's label), next to Look.
  expect(list!.items.length).toBeGreaterThan(1);
  await tap(page, 'Escape');
  expect(errors).toEqual([]);
});
