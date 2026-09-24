// The classic Mac 8-bit system palette, generated from its rules. The engine uses it as a stub
// until the artist's art/palette.json exists, and tests compare the two.

const CUBE_STEPS = [0xff, 0xcc, 0x99, 0x66, 0x33, 0x00];
const RAMP_STEPS = [0xee, 0xdd, 0xbb, 0xaa, 0x88, 0x77, 0x55, 0x44, 0x22, 0x11];

// Colours are stored as 0xRRGGBB numbers throughout the engine.
export function rgbToNumber(red: number, green: number, blue: number): number {
  return (red << 16) | (green << 8) | blue;
}

export function macSystemPalette(): number[] {
  const colors: number[] = [];
  // 0-214: the 6x6x6 colour cube from white down, without black (black is last).
  for (const red of CUBE_STEPS) {
    for (const green of CUBE_STEPS) {
      for (const blue of CUBE_STEPS) {
        if (red === 0 && green === 0 && blue === 0) continue;
        colors.push(rgbToNumber(red, green, blue));
      }
    }
  }
  // 215-254: ramps of pure red, green, blue and grey that fill the gaps in the cube.
  for (const step of RAMP_STEPS) colors.push(rgbToNumber(step, 0, 0));
  for (const step of RAMP_STEPS) colors.push(rgbToNumber(0, step, 0));
  for (const step of RAMP_STEPS) colors.push(rgbToNumber(0, 0, step));
  for (const step of RAMP_STEPS) colors.push(rgbToNumber(step, step, step));
  // 255: black.
  colors.push(0x000000);
  return colors;
}
