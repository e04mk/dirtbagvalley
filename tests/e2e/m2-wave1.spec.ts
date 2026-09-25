// M2 wave 1 (contracts section 15): every screen of the new locations, the climbing animation at a
// crag, and an ambient conversation between two NPCs. Screenshots go to docs/qa/screens/m2-*.png.
import { expect, test, type Page } from '@playwright/test';
import { locations } from '../../src/data';
import { dvState, openGame, saveScreen, tap, view, walkToFocus, watchForErrors } from './game-page';

type Extras = { climbAnim?: { crag: string; stage: string } | null; conversation?: string | null; bubbles?: { speaker: string; text: string }[] };

async function extras(page: Page): Promise<Extras> {
  return page.evaluate(() => window.__dv!.view() as unknown as Extras);
}

// Runs to the far side of the current location's screens, taking a screenshot of each.
async function shootEveryScreen(page: Page, locationId: string): Promise<void> {
  const spot = locations.find((candidate) => candidate.id === locationId)!;
  await page.evaluate((id) => window.__dv!.goto(id), locationId);
  await saveScreen(page, `m2-${locationId}-0.png`);
  for (let screen = 1; screen < spot.screens; screen++) {
    const edge = screen * 320 + 40;
    await page.keyboard.down('Shift');
    await page.keyboard.down('ArrowRight');
    await page.waitForFunction((x) => window.__dv!.view().climber.x > x, edge, { timeout: 15_000 });
    await page.keyboard.up('ArrowRight');
    await page.keyboard.up('Shift');
    await saveScreen(page, `m2-${locationId}-${screen}.png`);
  }
  expect(await page.evaluate(() => window.__dv!.paletteReport().offPaletteColors)).toEqual([]);
}

test('every screen of the new locations (goto via __dv)', async ({ page }) => {
  test.setTimeout(120_000);
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  for (const id of ['yosemite_lodge', 'curry_village', 'el_cap_meadow', 'manure_pile', 'cookie_cliff']) {
    await test.step(id, () => shootEveryScreen(page, id));
  }
  expect(errors).toEqual([]);
});

test('the climbing animation plays after a send and E skips it', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  await page.evaluate(() => window.__dv!.goto('swan_slab'));
  await walkToFocus(page, 'Swan Slab', (await view(page)).x > 144 ? 'ArrowLeft' : 'ArrowRight');
  const skillBefore = (await dvState(page)).stats.skill;
  await tap(page, 'e');
  await page.waitForTimeout(150);
  const menu = (await view(page)).list;
  if (menu) {
    const index = menu.items.findIndex((item) => item.startsWith('Toprope'));
    for (let step = 0; step < index; step++) await tap(page, 'ArrowDown');
    await tap(page, 'Enter');
  }
  await page.waitForFunction(() => (window.__dv!.view() as unknown as Extras).climbAnim?.stage === 'up', undefined, { timeout: 5_000 });
  await page.waitForTimeout(700);
  await saveScreen(page, 'm2-climb-up.png');
  await page.waitForFunction(() => (window.__dv!.view() as unknown as Extras).climbAnim?.stage === 'top', undefined, { timeout: 5_000 });
  await saveScreen(page, 'm2-climb-top.png');
  await tap(page, 'e');
  await page.waitForFunction(() => !(window.__dv!.view() as unknown as Extras).climbAnim, undefined, { timeout: 2_000 });
  expect((await dvState(page)).stats.skill).toBeGreaterThan(skillBefore);
  expect(errors).toEqual([]);
});

test('an ambient conversation plays between two NPCs at Swan Slab', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  await page.evaluate(() => window.__dv!.goto('swan_slab'));
  // The two tourists stand at x 248 and 292 by day; stand between them and wait.
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(() => window.__dv!.view().climber.x >= 262, undefined, { timeout: 10_000 });
  await page.keyboard.up('ArrowRight');
  await page.waitForFunction(() => Boolean((window.__dv!.view() as unknown as Extras).conversation), undefined, { timeout: 30_000 });
  await page.waitForTimeout(400);
  const now = await extras(page);
  expect(now.bubbles?.length ?? 0).toBeGreaterThan(0);
  await saveScreen(page, 'm2-conversation.png');
  expect(errors).toEqual([]);
});

// Walks until the climber stands on a marker's x (within a few pixels), from either side.
async function walkToX(page: Page, targetX: number): Promise<void> {
  const key = (await view(page)).x < targetX ? 'ArrowRight' : 'ArrowLeft';
  await page.keyboard.down('Shift');
  await page.keyboard.down(key);
  await page.waitForFunction(([x, right]) => {
    const now = window.__dv!.view().climber.x;
    return right ? now >= x - 2 : now <= x + 2;
  }, [targetX, key === 'ArrowRight'] as [number, boolean], { timeout: 20_000 });
  await page.keyboard.up(key);
  await page.keyboard.up('Shift');
  await page.waitForTimeout(100);
}

test('up to the Manure Pile at a ▲ and back down at a ▼, by keyboard (start via __dv)', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  await page.evaluate(() => window.__dv!.goto('el_cap_meadow'));
  const meadow = locations.find((spot) => spot.id === 'el_cap_meadow')!;
  const up = meadow.exits.find((exit) => exit.side === 'up' && exit.to === 'manure_pile')!;
  await walkToX(page, up.x!);
  expect((await view(page)).hint).toMatch(/\[UP\]/);
  await tap(page, 'ArrowUp');
  await page.waitForFunction(() => window.__dv!.state().location === 'manure_pile', undefined, { timeout: 5_000 });

  const pile = locations.find((spot) => spot.id === 'manure_pile')!;
  const down = pile.exits.find((exit) => exit.side === 'down')!;
  await walkToX(page, down.x!);
  expect((await view(page)).hint).toMatch(/\[DOWN\]/);
  await saveScreen(page, 'm2-down-marker.png');
  await tap(page, 'ArrowDown');
  await page.waitForFunction(() => window.__dv!.state().location === 'el_cap_meadow', undefined, { timeout: 5_000 });
  // Walking between the meadow and its crag spots costs no time.
  expect((await dvState(page)).phase).toBe('morning');
  expect(errors).toEqual([]);
});
