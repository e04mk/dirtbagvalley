// M4 audio (engine): a walk-by bark resolves to a real voice file from the manifest, the title
// tune is asked for, and N toggles mute. Reads window.__dv.view().audio.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { openGame, watchForErrors, holdKey } from './game-page';

type AudioView = {
  unlocked: boolean;
  muted: boolean;
  last: { voice: string | null; sfx: string | null; call: string | null; tune: string | null };
  recent: { kind: string; id: string }[];
};

const voiceManifest = join(import.meta.dirname, '..', '..', 'public', 'assets', 'voice', 'manifest.json');

async function audioView(page: Page): Promise<AudioView> {
  return page.evaluate(() => (window.__dv!.view() as unknown as { audio: AudioView }).audio);
}

test('a walk-by bark plays a real voice file, and N mutes', async ({ page }) => {
  test.setTimeout(60_000);
  const errors = watchForErrors(page);
  await openGame(page, { skipIntro: true });
  const start = await audioView(page);
  expect(start.unlocked).toBe(true);
  expect(start.last.tune).toBe('title');

  // Walk right past the morning ranger (Camp 4, x 260) until someone barks.
  await holdKey(page, 'ArrowRight', 1200);
  const voiceId = await page.waitForFunction(
    () => (window.__dv!.view() as unknown as { audio: AudioView }).audio.recent.find((sound) => sound.kind === 'voice' && sound.id.includes(':') && !sound.id.startsWith('intro'))?.id ?? null,
    undefined, { timeout: 30_000 },
  ).then((handle) => handle.jsonValue());
  const ids = (JSON.parse(readFileSync(voiceManifest, 'utf8')) as { id: string }[]).map((entry) => entry.id);
  expect(ids).toContain(voiceId);

  await page.keyboard.press('n');
  await expect.poll(async () => (await audioView(page)).muted).toBe(true);
  await page.keyboard.press('n');
  await expect.poll(async () => (await audioView(page)).muted).toBe(false);
  expect(errors).toEqual([]);
});
