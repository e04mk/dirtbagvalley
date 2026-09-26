// M1 vertical slice, played with the keyboard like a first-time player (TASK.md section 8):
// intro raven → walk → map to the Village → dive → can returns → buy Top Ramen → eat from the pack
// → climb Swan Slab → bear chase → sleep in the camp strip → end the run → high score.
// Steps that use window.__dv instead of keys say so in their name ("via __dv").
import { expect, test, type Page } from '@playwright/test';
import { locations } from '../../src/data';
import {
  chooseFromList, dvState, openGame, saveScreen, tap, view, waitForModal, walkToFocus, watchForErrors,
} from './game-page';

// Walks to a hotspot from src/data, in whichever direction it lies.
async function walkTo(page: Page, locationId: string, hotspotId: string): Promise<void> {
  const hotspot = locations.find((location) => location.id === locationId)?.hotspots.find((spot) => spot.id === hotspotId);
  if (!hotspot) throw new Error(`no hotspot ${locationId}/${hotspotId} in src/data`);
  const { x } = await view(page);
  const key = hotspot.x + hotspot.w / 2 < x ? 'ArrowLeft' : 'ArrowRight';
  await walkToFocus(page, hotspot.name, key);
}

// Presses E at the highlighted hotspot. With several options a menu opens and `option` is
// picked from it; with one option it runs straight away.
async function useHotspot(page: Page, option: string, menuShot?: string): Promise<void> {
  await tap(page, 'e');
  await page.waitForTimeout(150);
  if ((await view(page)).modal === 'menu') {
    if (menuShot) await saveScreen(page, menuShot);
    await chooseFromList(page, option);
  }
}

// Presses E until no dialogue is open (one-node looks and monologues).
async function readDialogue(page: Page): Promise<void> {
  for (let step = 0; step < 10 && (await view(page)).modal === 'dialogue'; step++) await tap(page, 'e');
  expect((await view(page)).modal).not.toBe('dialogue');
}

async function travelByMap(page: Page, mapName: string, locationId: string, shot?: string): Promise<void> {
  await tap(page, 'm');
  await waitForModal(page, 'map');
  if (shot) await saveScreen(page, shot);
  await chooseFromList(page, mapName);
  await page.waitForFunction((id) => window.__dv!.state().location === id, locationId);
  await waitForModal(page, null);
}

// Passes phases with the sim's own wait action (via __dv) until the clock shows `phase`.
async function waitUntilPhase(page: Page, phase: string): Promise<void> {
  for (let step = 0; step < 4 && (await dvState(page)).phase !== phase; step++) {
    await page.evaluate(() => window.__dv!.act({ type: 'wait' }));
  }
  expect((await dvState(page)).phase).toBe(phase);
}

test('the M1 slice, keyboard first', async ({ page }) => {
  test.setTimeout(180_000);
  const errors = watchForErrors(page);
  await openGame(page);

  await test.step('intro: the opening monologue and the raven', async () => {
    await saveScreen(page, 'm1-intro.png');
    await readDialogue(page);
    await walkTo(page, 'camp4', 'intro_raven_table');
    await saveScreen(page, 'm1-raven.png');
    await tap(page, 'e');
    await readDialogue(page);
    expect((await dvState(page)).flags['intro_raven_fled']).toBe(true);
    await walkTo(page, 'camp4', 'intro_raven_bearbox');
    await tap(page, 'e');
    await waitForModal(page, 'dialogue');
    await saveScreen(page, 'm1-raven-standoff.png');
    await tap(page, '1');
    await readDialogue(page);
  });

  await test.step('map to Yosemite Village', async () => {
    await travelByMap(page, 'Village', 'yosemite_village', 'm1-map.png');
    await saveScreen(page, 'm1-village.png');
  });

  await test.step('dive the dumpster', async () => {
    await waitUntilPhase(page, 'afternoon');
    const before = await dvState(page);
    await walkTo(page, 'yosemite_village', 'degnans_dumpster');
    await useHotspot(page, 'Dive', 'm1-menu.png');
    await readDialogue(page);
    const after = await dvState(page);
    expect(after.tally['dumpster_dives'] ?? 0).toBe((before.tally['dumpster_dives'] ?? 0) + 1);
  });

  await test.step('return cans at the recycling bins', async () => {
    // The dive only finds cans 70% of the time; top up via __dv so the step always has cans.
    if (((await dvState(page)).items['empty_can'] ?? 0) === 0) await page.evaluate(() => window.__dv!.give('empty_can', 5));
    const before = await dvState(page);
    await walkTo(page, 'yosemite_village', 'village_recycling');
    await useHotspot(page, 'Return cans');
    await waitForModal(page, 'store');
    await saveScreen(page, 'm1-store-cans.png');
    await chooseFromList(page, 'can');
    await tap(page, 'Escape');
    await waitForModal(page, null);
    const after = await dvState(page);
    expect(after.items['empty_can'] ?? 0).toBeLessThan(before.items['empty_can']);
    expect(after.stats.money).toBeGreaterThan(before.stats.money);
  });

  await test.step('buy Top Ramen at the Village Store', async () => {
    await walkTo(page, 'yosemite_village', 'village_store_door');
    await useHotspot(page, 'shopping');
    await waitForModal(page, 'store');
    await saveScreen(page, 'm1-store.png');
    await chooseFromList(page, 'Ramen');
    await tap(page, 'Escape');
    await waitForModal(page, null);
    expect((await dvState(page)).items['top_ramen'] ?? 0).toBeGreaterThan(0);
  });

  await test.step('eat the ramen from the pack', async () => {
    // Your own food only works at camp now (the snack-pack rule): ramen has warmth, so it can't
    // be packed as a snack for eat_carried on the road either — it has to be eaten at camp.
    await travelByMap(page, 'Camp 4', 'camp4');
    await page.evaluate(() => window.__dv!.setStat('hunger', 80));
    await tap(page, 'i');
    await waitForModal(page, 'pack');
    await saveScreen(page, 'm1-pack.png');
    await chooseFromList(page, 'Ramen');
    const state = await dvState(page);
    expect(state.stats.hunger).toBeLessThan(80);
    await tap(page, 'Escape');
    await waitForModal(page, null);
  });

  await test.step('climb Swan Slab', async () => {
    await travelByMap(page, 'Swan Slab', 'swan_slab');
    await waitUntilPhase(page, 'morning');
    const before = await dvState(page);
    await walkTo(page, 'swan_slab', 'swan_slab_rock');
    await useHotspot(page, 'Toprope');
    await readDialogue(page);
    // A send opens its own 'climb' modal (the up/top/lower animation, plus a raid animation if a
    // chipmunk or raven took some loot) — readDialogue only waits out 'dialogue', so dismiss this
    // one too, or it's still open for the next step to trip over.
    if ((await view(page)).modal === 'climb') {
      await tap(page, 'e');
      await waitForModal(page, null, 10_000);
    }
    await saveScreen(page, 'm1-swan-slab.png');
    expect((await dvState(page)).stats.skill).toBeGreaterThan(before.stats.skill);
  });

  await test.step('bear chase (started via __dv, run with the arrow keys)', async () => {
    await page.evaluate(() => window.__dv!.act({ type: 'effect', effect: { event: 'chase_bear' } }));
    await waitForModal(page, 'chase');
    await page.keyboard.down('ArrowRight');
    await page.waitForTimeout(600);
    await saveScreen(page, 'm1-chase.png');
    await page.keyboard.up('ArrowRight');
    await page.evaluate(() => window.__dv!.skipChase(true));
    await waitForModal(page, null, 10_000);
    expect((await dvState(page)).chase).toBeNull();
  });

  await test.step('sleep in the camp strip', async () => {
    await travelByMap(page, 'Camp 4', 'camp4');
    await waitUntilPhase(page, 'evening');
    await tap(page, 'ArrowDown');
    await page.waitForFunction(() => window.__dv!.view().climber.place === 'strip');
    await walkToFocus(page, 'Your sleeping spot', 'ArrowLeft');
    await saveScreen(page, 'm1-strip-evening.png');
    // A hungry climber collapses overnight and loses a day; this step tests sleeping, so the
    // climber goes to bed fed (via __dv).
    await page.evaluate(() => window.__dv!.setStat('hunger', 10));
    const { day, collapses } = await dvState(page);
    await useHotspot(page, 'bed');
    await waitForModal(page, 'sleep');
    await saveScreen(page, 'm1-sleep.png');
    await waitForModal(page, null, 15_000);
    const after = await dvState(page);
    expect(after.collapses).toBe(collapses);
    expect(after.day).toBe(day + 1);
  });

  await test.step('end the run (via __dv) and enter initials', async () => {
    await page.evaluate(() => {
      window.__dv!.setStat('warmth', 0);
      window.__dv!.act({ type: 'wait' });
    });
    await waitForModal(page, 'end', 10_000);
    await saveScreen(page, 'm1-end-paper.png');
    await tap(page, 'e');
    await saveScreen(page, 'm1-end-score.png');
    await tap(page, 'e');
    await saveScreen(page, 'm1-initials.png');
    await tap(page, 'ArrowUp');
    await tap(page, 'ArrowRight');
    await tap(page, 'ArrowUp');
    await tap(page, 'e');
    await page.waitForTimeout(300);
    await saveScreen(page, 'm1-highscores.png');
    const table = await page.evaluate(() => localStorage.getItem('dv.highscores'));
    expect(table, 'the high-score table was not saved').not.toBeNull();
    const entries = JSON.parse(table!);
    expect(entries.length).toBeGreaterThan(0);
    expect(entries[0]).toMatchObject({ endCause: 'clinic' });
  });

  expect(errors).toEqual([]);
});
