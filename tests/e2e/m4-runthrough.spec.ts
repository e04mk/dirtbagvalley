// M4: the full Playwright run-through (TASK.md section 8 M4). Plays a whole run with real
// keyboard input where practical: the raven/granola intro, walking and E on hotspots, the goal
// board, hiring a partner for real (walk up, E, pick "Climb today"), real map travel to
// Washington Column, starting the wall, climbing a pitch, bailing, the end screen's score
// breakdown, entering high-score initials, and the table. __dv is only used to set up state
// (skill, karma, gear) and to fast-forward time at the very end, never to teleport.
import { expect, test, type Page } from '@playwright/test';
import { locations } from '../../src/data';
import {
  chooseFromList, dvState, openGame, saveScreen, tap, view, waitForModal, walkToFocus, watchForErrors,
} from './game-page';

// Walks to a hotspot from src/data, in whichever direction it lies (same recipe as m1-slice).
async function walkTo(page: Page, locationId: string, hotspotId: string): Promise<void> {
  const hotspot = locations.find((location) => location.id === locationId)?.hotspots.find((spot) => spot.id === hotspotId);
  if (!hotspot) throw new Error(`no hotspot ${locationId}/${hotspotId} in src/data`);
  const { x } = await view(page);
  const key = hotspot.x + hotspot.w / 2 < x ? 'ArrowLeft' : 'ArrowRight';
  await walkToFocus(page, hotspot.name, key, 20_000);
}

// Walks toward an approximate x (for an NPC, who isn't in a location's hotspot list).
async function walkToward(page: Page, approxX: number, focusName: string): Promise<void> {
  const { x } = await view(page);
  const key = approxX < x ? 'ArrowLeft' : 'ArrowRight';
  await walkToFocus(page, focusName, key, 20_000);
}

// Presses E until no dialogue is open (one-node looks and monologues).
async function readDialogue(page: Page): Promise<void> {
  for (let step = 0; step < 10 && (await view(page)).modal === 'dialogue'; step++) await tap(page, 'e');
  expect((await view(page)).modal).not.toBe('dialogue');
}

async function travelByMap(page: Page, mapName: string, locationId: string): Promise<void> {
  await tap(page, 'm');
  await waitForModal(page, 'map');
  await chooseFromList(page, mapName);
  await page.waitForFunction((id) => window.__dv!.state().location === id, locationId);
  await waitForModal(page, null);
}

test('the M4 run-through: raven to a Washington Column attempt, end screen and high score', async ({ page }) => {
  test.setTimeout(180_000);
  const errors = watchForErrors(page);
  await openGame(page);

  await test.step('intro: the opening monologue and the raven takes the granola', async () => {
    await saveScreen(page, 'm4-run-intro.png');
    await readDialogue(page);
    await walkTo(page, 'camp4', 'intro_raven_table');
    await tap(page, 'e');
    await readDialogue(page);
    expect((await dvState(page)).flags['intro_raven_fled']).toBe(true);
    await walkTo(page, 'camp4', 'intro_raven_bearbox');
    await tap(page, 'e');
    await waitForModal(page, 'dialogue');
    await tap(page, '1'); // "Grab it back. My granola, bird."
    await readDialogue(page);
    expect((await dvState(page)).flags['intro_done']).toBe(true);
  });

  await test.step('the Camp 4 goal board: set Washington Column as the goal', async () => {
    await walkTo(page, 'camp4', 'camp4_board');
    await tap(page, 'e');
    await waitForModal(page, 'menu');
    await chooseFromList(page, 'goals');
    await waitForModal(page, 'goals');
    const goalsView = await view(page);
    expect(goalsView.list?.items).toContain('Washington Column: South Face');
    await tap(page, 'e'); // Column is first on the board and already highlighted.
    expect((await dvState(page)).climb.goalRouteId).toBe('column');
    await tap(page, 'Escape');
    await waitForModal(page, null);
  });

  await test.step('set up gear, skill and karma for the wall (via __dv, no teleport)', async () => {
    await page.evaluate(() => {
      const dv = window.__dv!;
      dv.setStat('skill', 50);
      dv.setStat('karma', 15); // Lasse's partner unlock needs 10+
      dv.give('rope', 2);
      dv.give('small_rack', 1);
      dv.give('cams', 1);
      dv.give('aiders', 2);
      dv.give('ascenders', 2);
      dv.give('backpack', 1);
      dv.give('wall_food', 4);
      dv.give('water_jug', 4);
      dv.give('granola_bar', 1); // Lasse's fika demand
    });
  });

  await test.step('hire Lasse for real: walk up, E, "Climb today"', async () => {
    await walkToward(page, 470, 'Lasse');
    await tap(page, 'e');
    await waitForModal(page, 'menu');
    await saveScreen(page, 'm4-run-hire.png');
    await chooseFromList(page, 'Climb today');
    await waitForModal(page, null);
    expect((await dvState(page)).partnerToday).toBe('lasse');
  });

  await test.step('real map travel to Washington Column', async () => {
    await travelByMap(page, 'Wash. Column', 'washington_column');
  });

  await test.step('start the wall with a partner', async () => {
    await walkToFocus(page, 'South Face (5.8 C1)', 'ArrowLeft');
    await tap(page, 'e');
    await waitForModal(page, 'menu');
    await chooseFromList(page, 'Start up the South Face');
    await waitForModal(page, 'wall');
    const onWall = await page.evaluate(() => (window.__dv!.view() as { wall: { wallId: string; pitch: number } | null }).wall);
    expect(onWall?.wallId).toBe('column');
    await page.evaluate(() => window.__dv!.clearFlash());
    await saveScreen(page, 'm4-run-wall.png');
  });

  await test.step('climb at least one pitch, then bail', async () => {
    for (let retry = 0; retry < 5 && (await dvState(page)).wall?.pitch === 0; retry++) {
      await tap(page, 'e');
    }
    expect((await dvState(page)).wall?.pitch).toBeGreaterThan(0);

    await tap(page, 'Escape'); // bail confirmation
    await tap(page, 'e'); // confirm
    await waitForModal(page, null);
    const afterBail = await dvState(page);
    expect(afterBail.wall).toBeNull();
    expect(afterBail.tally['bails']).toBe(1);
  });

  await test.step('end the run (via __dv, fast-forwarding time) and read the score', async () => {
    await page.evaluate(() => {
      window.__dv!.setStat('warmth', 0);
      window.__dv!.act({ type: 'wait' });
    });
    await waitForModal(page, 'end', 10_000);
    await tap(page, 'e'); // past the "paper" step
    await saveScreen(page, 'm4-run-end.png'); // score breakdown
    await tap(page, 'e');
    await saveScreen(page, 'm4-run-initials.png');
  });

  await test.step('enter high-score initials and see the table', async () => {
    await tap(page, 'ArrowUp');
    await tap(page, 'ArrowRight');
    await tap(page, 'ArrowUp');
    await tap(page, 'e');
    await page.waitForTimeout(300);
    await saveScreen(page, 'm4-run-highscores.png');
    const table = await page.evaluate(() => localStorage.getItem('dv.highscores'));
    expect(table, 'the high-score table was not saved').not.toBeNull();
    const entries = JSON.parse(table!);
    expect(entries.length).toBeGreaterThan(0);
  });

  expect(errors).toEqual([]);
});
