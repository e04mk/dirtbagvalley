// Named colours the engine draws with directly (UI boxes, bars, placeholders).
// Every one must be in the Mac system palette; the palette test checks the screen for strays.

export const COLORS = {
  black: 0x000000,
  white: 0xffffff,
  barGrey: 0xdddddd,
  lightGrey: 0xbbbbbb,
  midGrey: 0x999999,
  darkGrey: 0x555555,
  red: 0xcc0000,
  brightRed: 0xff0000,   // the blinking hotspot outline
  blue: 0x3366cc,
  darkGreen: 0x006600,
  green: 0x339900,
  orange: 0xff6600,
  gold: 0xffcc00,
  yellow: 0xffff66,
  cream: 0xffffcc,
  sky: 0xccffff,
  skyBlue: 0x99ccff,
  lightGreen: 0xccff99,
  palePurple: 0xccccff,   // distant ridges
  darkPine: 0x003300,
  nightSky: 0x000033,
  tan: 0xcc9966,
  brown: 0x996633,
  darkBrown: 0x663300,
  placeholder: 0xffccff,   // pink, so missing art stands out
} as const;

// Phaser Graphics wants numbers; CSS-style code wants "#RRGGBB".
export function colorToHex(color: number): string {
  return '#' + color.toString(16).padStart(6, '0');
}
