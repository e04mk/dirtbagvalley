// `npm run art`: rebuilds every generated graphic in public/assets/gfx/ from the sources in art/,
// plus SFX and voice lines (tools/audio/) into public/assets/sfx/ and public/assets/voice/.
// `npm run art -- --sheet` also writes a contact sheet (art/contact-sheet*.png) and Camp 4 mockups (art/mockup-*.png).
// `npm run art -- --compare` writes docs/qa/screens/m0-art-vs-reference.png (Camp 4 next to the remake).
import { rmSync } from 'node:fs';
import { buildSfx } from '../audio/sfx';
import { buildVoices } from '../audio/build-voices';
import { writePalette } from './make-palette';
import { reloadPalette } from './palette';
import { buildBackgrounds } from './backgrounds';
import { buildSigns } from './signs';
import { buildFont } from './fonts';
import { buildSprites } from './sprites';
import { buildStrip } from './strip';
import { buildChase } from './chase';
import { buildChaseThemes } from './chase-themes';
import { buildMap } from './map';
import { buildEndScreens } from './end-screens';
import { buildClimbFx } from './climb-fx';
import { buildWallTopos } from './topos';
import { writeManifest, GFX_DIR } from './output';
import { writeContactSheet } from './contact-sheet';
import { writeMockup } from './mockup';
import { writeReferenceComparison } from './compare-reference';

async function main(): Promise<void> {
  const wantSheet = process.argv.includes('--sheet');
  const wantCompare = process.argv.includes('--compare');

  writePalette('art/palette.json');
  reloadPalette();
  // Start clean so a renamed or deleted source never leaves a stale PNG behind.
  rmSync(GFX_DIR, { recursive: true, force: true });

  console.log('backgrounds');
  await buildBackgrounds();
  console.log('signs, font, sprites, camp strip, chase');
  buildSigns();
  buildFont();
  buildSprites();
  buildStrip();
  buildChase();
  buildChaseThemes();
  buildMap();
  buildEndScreens();
  buildClimbFx();
  buildWallTopos();
  writeManifest();

  if (wantSheet) {
    writeContactSheet('art/contact-sheet');
    // Full-screen mockups of Camp 4 (both screens, day and night) at 3×.
    writeMockup('art/mockup-camp4-0.png', 0, false, 3);
    writeMockup('art/mockup-camp4-1.png', 1, false, 3);
    writeMockup('art/mockup-camp4-0-night.png', 0, true, 3);
  }
  if (wantCompare) writeReferenceComparison('docs/qa/screens/m0-art-vs-reference.png');
  console.log(`done: ${GFX_DIR}/manifest.json`);

  console.log('sfx');
  buildSfx();
  console.log('voices (Piper; skips lines whose text+voice have not changed)');
  const { entries, skipped } = buildVoices();
  console.log(`voices done: ${entries.length} lines, ${skipped.length} skipped`);
  if (skipped.length) {
    console.log('  skipped (see docs/status/artist.md for Piper setup):');
    for (const s of skipped.slice(0, 20)) console.log(`  - ${s.id}: ${s.reason}`);
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
