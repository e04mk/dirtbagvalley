// M2 wave 2 (contracts section 15 / TASK.md 9-10): a dawn ranger sweep answered by keyboard, a
// night raid on food left out at the camp strip, and borrowing gear from an NPC. Screenshots go
// to docs/qa/screens/m2w2-*.png.
import { expect, test, type Page } from '@playwright/test';
import {
  chooseFromList, dvState, openGame, saveScreen, tap, view, waitForModal, walkToFocus, watchForErrors,
} from './game-page';

// Seed 3 rolls an unsettled first night at Camp 4 where a chipmunk raids the food left out AND,
// the same dawn, wins the ranger sweep chance (heat rises from the unsettled night). Found by
// brute-forcing seeds against the pure sim (newRun -> debug_give -> wait to night -> sleep) so
// both cases below are reproducible instead of retrying a probabilistic roll.
const RAID_AND_SWEEP_SEED = 3;

// A reseed via __dv.seed() starts a fresh run, which reopens the wake-up monologue - a tick
// after the reseed call, not on it - so wait a moment before reading it away, the way openGame's
// own skipIntro does after its own load wait.
async function skipAnyDialogue(page: Page): Promise<void> {
  await page.waitForTimeout(200);
  for (let step = 0; step < 10 && (await view(page)).modal === 'dialogue'; step++) await tap(page, 'e');
}

// Passes phases with the sim's own wait action (via __dv, not a player choice) until night.
async function advanceToNight(page: Page): Promise<void> {
  for (let step = 0; step < 6 && (await dvState(page)).phase !== 'night'; step++) {
    await page.evaluate(() => window.__dv!.act({ type: 'wait' }));
  }
  expect((await dvState(page)).phase).toBe('night');
}

// Walks down into the camp strip, to the sleeping spot, and goes to bed - all by keyboard.
async function walkToBedAndSleep(page: Page): Promise<void> {
  await tap(page, 'ArrowDown');
  await page.waitForFunction(() => window.__dv!.view().climber.place === 'strip');
  await walkToFocus(page, 'Your sleeping spot', 'ArrowLeft');
  await tap(page, 'e');
  await page.waitForTimeout(150);
  if ((await view(page)).modal === 'menu') await chooseFromList(page, 'bed');
  await waitForModal(page, 'sleep');
}

test('a raid eats food left out at the camp strip overnight', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  await page.evaluate((seed) => window.__dv!.seed(seed), RAID_AND_SWEEP_SEED);
  await skipAnyDialogue(page);
  await page.evaluate(() => window.__dv!.give('top_ramen', 3));
  await advanceToNight(page);
  await saveScreen(page, 'm2w2-strip-night.png');
  const before = await dvState(page);

  await walkToBedAndSleep(page);
  // The sleep fade plays out in real time; this seed also rolls a dawn ranger sweep the same
  // night, so the modal after 'sleep' may be 'chase' rather than null - either way it isn't
  // 'sleep' any more once the raid (and the sweep, if any) have resolved.
  await page.waitForFunction(() => window.__dv!.view().modal !== 'sleep', undefined, { timeout: 15_000 });
  const after = await dvState(page);
  expect(after.tally['raided_by_chipmunk'] ?? 0).toBeGreaterThan(before.tally['raided_by_chipmunk'] ?? 0);
  expect(after.items['top_ramen'] ?? 0).toBeLessThan(before.items['top_ramen'] ?? 0);

  // This seed's dawn sweep is played out for real in the next test; here just clear it so the
  // run ends in a clean state.
  if ((await view(page)).modal === 'chase') await page.evaluate(() => window.__dv!.skipChase(true));
  expect(errors).toEqual([]);
});

test('a dawn ranger sweep leads to a chase, run away with the keyboard', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  await page.evaluate((seed) => window.__dv!.seed(seed), RAID_AND_SWEEP_SEED);
  await skipAnyDialogue(page);
  await page.evaluate(() => window.__dv!.give('top_ramen', 3));
  await advanceToNight(page);
  const before = await dvState(page);

  await walkToBedAndSleep(page);
  await waitForModal(page, 'chase', 15_000);
  expect((await dvState(page)).chase?.threat).toBe('ranger');

  // Run with the arrow keys (hint_chase: up/space jumps, down slides, F drops food).
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(500);
  await saveScreen(page, 'm2w2-chase-ranger.png');
  await tap(page, 'ArrowUp'); // jump an obstacle along the way, still holding right
  await page.waitForTimeout(500);
  await page.keyboard.up('ArrowRight');
  // A sensible outcome (escape into the talus) settles the rest, the way m1-slice's bear chase
  // does, instead of racing the mini-game's exact timing.
  await page.evaluate(() => window.__dv!.skipChase(true));
  await waitForModal(page, null, 10_000);

  const after = await dvState(page);
  expect(after.chase).toBeNull();
  // escapeEffect for the ranger (src/data/threats.ts): dirtbag +3, heat +3.
  expect(after.stats.dirtbag).toBeGreaterThan(before.stats.dirtbag);
  expect(errors).toEqual([]);
});

test('borrowing gear from an NPC, by keyboard', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  // Lasse lends his harness from karma 8 (src/data/npcs/lasse.ts, camp4 x 470, no phase gate);
  // give the run enough karma so the option is unlocked.
  await page.evaluate(() => window.__dv!.setStat('karma', 8));
  const startX = (await view(page)).x;

  await walkToFocus(page, 'Lasse', startX < 470 ? 'ArrowRight' : 'ArrowLeft');
  const before = await dvState(page);
  expect(before.items['harness'] ?? 0).toBe(0);

  await tap(page, 'e');
  await waitForModal(page, 'menu');
  await saveScreen(page, 'm2w2-borrow-menu.png');
  await chooseFromList(page, 'Harness');
  await waitForModal(page, null);

  const after = await dvState(page);
  expect(after.items['harness'] ?? 0).toBe(1);
  const loan = after.loans.find((candidate) => candidate.npc === 'lasse' && candidate.item === 'harness');
  expect(loan, `no loan recorded: ${JSON.stringify(after.loans)}`).toBeTruthy();
  expect(loan!.dueDay).toBeGreaterThan(after.day);
  expect(errors).toEqual([]);
});

test('Nigel is accessible in front of YOSAR, Big Walt and Dee can be met', async ({ page }) => {
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });

  const talkToNpc = async () => {
    await tap(page, 'e');
    await page.waitForTimeout(100);
    if ((await view(page)).modal === 'menu') {
      await chooseFromList(page, 'Talk');
    }
    await waitForModal(page, 'dialogue');
  };

  const dismissDialogue = async () => {
    for (let i = 0; i < 6 && (await view(page)).modal === 'dialogue'; i++) {
      await tap(page, 'e');
      await page.waitForTimeout(150);
    }
    await waitForModal(page, null);
  };

  // 1. Walk right towards Nigel at Camp 4 (x: 530).
  await walkToFocus(page, 'Nigel', 'ArrowRight');
  expect((await view(page)).focus).toBe('Nigel');
  await saveScreen(page, 'qa-nigel-standing.png');
  await talkToNpc();
  await saveScreen(page, 'qa-nigel-dialogue.png');
  await dismissDialogue();

  // 2. YOSAR site is reachable just east of Nigel (x: 546-584).
  await walkToFocus(page, 'YOSAR site', 'ArrowRight');
  expect((await view(page)).focus).toBe('YOSAR site');

  // 3. Big Walt is at Camp 4 screen 1 (x: 610).
  await walkToFocus(page, 'Big Walt', 'ArrowRight');
  expect((await view(page)).focus).toBe('Big Walt');
  await saveScreen(page, 'qa-big-walt-standing.png');
  await talkToNpc();
  await saveScreen(page, 'qa-big-walt-dialogue.png');
  await dismissDialogue();

  // 4. Dee at Swan Slab (morning/afternoon at x: 250).
  await page.evaluate(() => window.__dv!.goto('swan_slab'));
  await page.waitForTimeout(200);
  await walkToFocus(page, 'Dee', 'ArrowRight');
  expect((await view(page)).focus).toBe('Dee');
  await saveScreen(page, 'qa-dee-standing.png');
  await talkToNpc();
  await saveScreen(page, 'qa-dee-dialogue.png');
  await dismissDialogue();

  expect(errors).toEqual([]);
});

test('overnight sleep updates NPC locations between Camp 4 and Swan Slab', async ({ page }) => {
  test.setTimeout(60_000);
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });

  // 1. Advance to night at Camp 4
  await advanceToNight(page);
  await page.waitForTimeout(200);
  const nightPeople = await page.evaluate(() => window.__dv!.people().map(p => p.id));
  expect(nightPeople).toContain('dee');
  expect(nightPeople).not.toContain('nigel');

  // 2. Sleep overnight in the camp strip
  await walkToBedAndSleep(page);
  await page.waitForFunction(() => window.__dv!.view().modal !== 'sleep');
  await page.waitForFunction(() => window.__dv!.state().day >= 2 && window.__dv!.state().phase === 'morning');

  // 3. Hop back up to Camp 4 world view
  await tap(page, 'ArrowUp');
  await page.waitForFunction(() => window.__dv!.view().climber.place === 'world');
  await page.waitForTimeout(100);

  // 4. Day 2 Morning at Camp 4: Nigel is back, Dee has left for Swan Slab!
  await walkToFocus(page, 'Nigel', 'ArrowRight');
  expect((await view(page)).focus).toBe('Nigel');
  const camp4Morning = await page.evaluate(() => window.__dv!.people().map(p => p.id));
  expect(camp4Morning).toContain('nigel');
  expect(camp4Morning).not.toContain('dee');

  // 5. Day 2 Morning at Swan Slab: Dee is here!
  await page.evaluate(() => window.__dv!.goto('swan_slab'));
  await page.waitForTimeout(200);
  await walkToFocus(page, 'Dee', 'ArrowRight');
  expect((await view(page)).focus).toBe('Dee');

  expect(errors).toEqual([]);
});

