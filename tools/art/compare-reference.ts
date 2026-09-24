// Writes the style check image: our Camp 4 mock screen at 3× next to a Dubbelmoral remake
// screenshot (already 3× per art pixel), so the two can be judged side by side.
// Run with `npm run art -- --compare`. Uses pngjs, since the screenshot is not palette-indexed.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { PNG } from 'pngjs';
import { composeMockup } from './mockup';
import { palette } from './palette';

const SCALE = 3;
const REFERENCE = 'docs/reference/Screenshot 2026-09-24 at 10-20-52 Dubbelmoral! – Karnevalsspelet för Lundakarnevalen 2026.png';
// The game area of the screenshot, without the website's side panel.
const REFERENCE_CROP = { left: 390, top: 0, width: 979, height: 699 };
const GAP = 12;

function hexToRgb(colour: string): [number, number, number] {
  return [parseInt(colour.slice(1, 3), 16), parseInt(colour.slice(3, 5), 16), parseInt(colour.slice(5, 7), 16)];
}

export function writeReferenceComparison(path: string): void {
  const mock = composeMockup(0, false);
  const reference = PNG.sync.read(readFileSync(REFERENCE));
  const mockWidth = mock.width * SCALE;
  const mockHeight = mock.height * SCALE;
  const out = new PNG({ width: mockWidth + GAP + REFERENCE_CROP.width, height: Math.max(mockHeight, REFERENCE_CROP.height) });

  const setPixel = (x: number, y: number, red: number, green: number, blue: number) => {
    const i = (y * out.width + x) * 4;
    out.data[i] = red; out.data[i + 1] = green; out.data[i + 2] = blue; out.data[i + 3] = 255;
  };
  // Dark background, so the gap and any leftover space read as a frame.
  for (let y = 0; y < out.height; y++) for (let x = 0; x < out.width; x++) setPixel(x, y, 0x22, 0x22, 0x22);

  const colours = palette().colors.map(hexToRgb);
  for (let y = 0; y < mockHeight; y++) {
    for (let x = 0; x < mockWidth; x++) {
      const [red, green, blue] = colours[Math.max(0, mock.get(Math.floor(x / SCALE), Math.floor(y / SCALE)))];
      setPixel(x, y, red, green, blue);
    }
  }
  for (let y = 0; y < REFERENCE_CROP.height; y++) {
    for (let x = 0; x < REFERENCE_CROP.width; x++) {
      const i = ((REFERENCE_CROP.top + y) * reference.width + REFERENCE_CROP.left + x) * 4;
      setPixel(mockWidth + GAP + x, y, reference.data[i], reference.data[i + 1], reference.data[i + 2]);
    }
  }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, PNG.sync.write(out));
  console.log(`reference comparison: ${path}`);
}
