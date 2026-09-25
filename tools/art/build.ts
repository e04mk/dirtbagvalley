// `npm run art`: rebuilds every generated graphic in public/assets/gfx/ from the sources in art/.
// `npm run art -- --sheet` also writes a contact sheet (art/contact-sheet*.png) and Camp 4 mockups (art/mockup-*.png).
// `npm run art -- --compare` writes docs/qa/screens/m0-art-vs-reference.png (Camp 4 next to the remake).
import { rmSync } from 'node:fs';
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
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
