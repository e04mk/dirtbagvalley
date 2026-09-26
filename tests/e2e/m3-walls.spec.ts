// M3: big walls (contracts M3 / TASK.md 3.9-3.10):
// Camp 4 goal board, picking a goal, starting Washington Column, climbing normal and crux pitches,
// bivy, and bailing.
import { expect, test } from '@playwright/test';
import {
  chooseFromList, dvState, openGame, saveScreen, tap, view, waitForModal, walkToFocus, watchForErrors,
} from './game-page';

test('the Camp 4 goal board lets the player inspect walls and set a goal', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });

  // Walk left to the bulletin board in Camp 4
  await walkToFocus(page, 'Bulletin board', 'ArrowLeft');
  await tap(page, 'e');
  await waitForModal(page, 'menu');
  await chooseFromList(page, 'goals');
  await waitForModal(page, 'goals');

  // Goals scene is open
  const goalsView = await view(page);
  expect(goalsView.modal).toBe('goals');
  expect(goalsView.list?.title).toBe('CHOOSE YOUR WALL');
  expect(goalsView.list?.items).toContain('Washington Column: South Face');

  await saveScreen(page, 'm3-goal-board.png');

  // Select Washington Column and set as goal with E
  await tap(page, 'e');
  const state = await dvState(page);
  expect(state.climb.goalRouteId).toBe('column');

  // Close with Escape
  await tap(page, 'Escape');
  await waitForModal(page, null);

  // Status bar shows goal
  expect((await view(page)).hint).toContain('GOAL: COLUMN');

  expect(errors).toEqual([]);
});

test('climbing a big wall: normal pitch, crux mini-game, and bailing', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });

  // Setup state for Washington Column
  await page.evaluate(() => {
    const dv = window.__dv!;
    dv.setStat('skill', 50);
    dv.setStat('karma', 15);
    // Give all required gear and supplies for Washington Column
    dv.give('rope', 2);
    dv.give('small_rack', 1);
    dv.give('cams', 1);
    dv.give('aiders', 2);
    dv.give('ascenders', 2);
    dv.give('backpack', 1);
    dv.give('wall_food', 4);
    dv.give('water_jug', 4);
    dv.give('granola_bar', 1); // for Lasse's fika demand
    // Hire Lasse
    dv.act({ type: 'hire_partner', npc: 'lasse' });
    dv.goto('washington_column');
  });

  // Start the wall
  await page.evaluate(() => window.__dv!.act({ type: 'start_wall', wall: 'column' }));
  await waitForModal(page, 'wall');

  const onWallView = await page.evaluate(() => (window.__dv!.view() as any).wall);
  expect(onWallView).not.toBeNull();
  expect(onWallView.wallId).toBe('column');
  expect(onWallView.pitch).toBe(0);

  await page.evaluate(() => window.__dv!.clearFlash());
  await saveScreen(page, 'm3-wall-topo.png');

  // Climb pitch 1 (normal pitch)
  await tap(page, 'e');
  const afterPitch1 = await dvState(page);
  // Either success or gear dropped / phase cost, but wall is running
  expect(afterPitch1.wall).not.toBeNull();

  // If still on pitch 0, retry until on pitch 1
  for (let retry = 0; retry < 5 && (await dvState(page)).wall?.pitch === 0; retry++) {
    await tap(page, 'e');
  }

  // Next is pitch 1 (Kor Roof - crux)
  if ((await dvState(page)).wall?.pitch === 1) {
    await tap(page, 'e');
    await waitForModal(page, 'crux');
    await page.evaluate(() => window.__dv!.clearFlash());
    await saveScreen(page, 'm3-crux.png');

    // Skip/solve crux via debug hook
    await page.evaluate(() => window.__dv!.skipCrux(true, 3));
    await waitForModal(page, 'wall');

    const afterCrux = await dvState(page);
    expect(afterCrux.wall?.pitch).toBe(2);
  }

  // Test bail confirmation: press Escape
  await tap(page, 'Escape');
  // Confirm bail: press E
  await tap(page, 'e');
  await waitForModal(page, null);

  const afterBail = await dvState(page);
  expect(afterBail.wall).toBeNull();
  expect(afterBail.tally['bails']).toBe(1);

  expect(errors).toEqual([]);
});
