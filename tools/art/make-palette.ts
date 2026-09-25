// Writes art/palette.json: the 256-colour Mac 8-bit system palette in its original order,
// plus the night remap and the colour-cycling ranges. Run by `npm run art` before anything else.
import { writeFileSync } from 'node:fs';

// The Mac palette counts down from white: a 6×6×6 colour cube (without black),
// then ten-step ramps of red, green, blue and grey, and black last.
const CUBE_LEVELS = [0xff, 0xcc, 0x99, 0x66, 0x33, 0x00];
const RAMP_LEVELS = [0xee, 0xdd, 0xbb, 0xaa, 0x88, 0x77, 0x55, 0x44, 0x22, 0x11];

function hex(red: number, green: number, blue: number): string {
  return '#' + [red, green, blue].map((value) => value.toString(16).padStart(2, '0')).join('').toUpperCase();
}

function macColours(): string[] {
  const colours: string[] = [];
  for (const red of CUBE_LEVELS) {
    for (const green of CUBE_LEVELS) {
      for (const blue of CUBE_LEVELS) {
        if (red === 0 && green === 0 && blue === 0) continue; // black comes last
        colours.push(hex(red, green, blue));
      }
    }
  }
  for (const level of RAMP_LEVELS) colours.push(hex(level, 0, 0));
  for (const level of RAMP_LEVELS) colours.push(hex(0, level, 0));
  for (const level of RAMP_LEVELS) colours.push(hex(0, 0, level));
  for (const level of RAMP_LEVELS) colours.push(hex(level, level, level));
  colours.push('#000000');
  return colours;
}

// Colours that are only ever used by colour-cycling effects. Day art must not use them for
// anything else, or it would flicker too. The pipeline checks this.
const CYCLES = [
  { name: 'water', colours: ['#99FFFF', '#66CCFF', '#3399CC'], speedMs: 140 },
  { name: 'stars', colours: ['#AAAAAA', '#777777', '#444444'], speedMs: 450 },
  { name: 'glow', colours: ['#FF9933', '#FFCC66', '#FF9900'], speedMs: 160 },
];

// Sprites need one see-through colour. This near-black blue is never drawn.
const TRANSPARENT = '#000011';

// Hand-picked night colours (from the approved style demo): sky, granite, whites.
const NIGHT_FIXED: Record<string, string> = {
  '#CCFFFF': '#000033', '#DDDDDD': '#666699', '#EEEEEE': '#666699', '#BBBBBB': '#333366',
  '#CCCCCC': '#333366', '#999999': '#333366', '#888888': '#333366', '#FFFFFF': '#9999CC',
  '#FFFFCC': '#666699', '#CCCCFF': '#333366', '#9999CC': '#666699', // distant ridges
  '#99CCFF': '#FFCC66', // window panes glow warm at night
};

// Light sources keep their colour at night.
const EMISSIVE = ['#FF6600', '#FFCC00', '#FF3300', '#FFFF66'];

function snapToCube(value: number): number {
  let best = 0;
  for (const level of CUBE_LEVELS) if (Math.abs(level - value) < Math.abs(best - value)) best = level;
  return best;
}

// Everything else gets darker and bluer: the same drawing under moonlight.
function nightColour(colour: string): string {
  if (NIGHT_FIXED[colour]) return NIGHT_FIXED[colour];
  if (EMISSIVE.includes(colour) || colour === TRANSPARENT) return colour;
  if (CYCLES.some((cycle) => cycle.colours.includes(colour))) return colour;
  const red = parseInt(colour.slice(1, 3), 16);
  const green = parseInt(colour.slice(3, 5), 16);
  const blue = parseInt(colour.slice(5, 7), 16);
  return hex(snapToCube(red * 0.35), snapToCube(green * 0.4), snapToCube(blue * 0.5 + 40));
}

// Storm light: a sky darker than the rock, wet dark granite, darker dirt and greens, all
// hand-picked so hues stay true. Other colours go a step darker. Lights keep their colour.
const STORM_FIXED: Record<string, string> = {
  '#CCFFFF': '#888888', '#CCCCFF': '#999999', '#9999CC': '#666699', // sky and far ridges
  '#EEEEEE': '#CCCCCC', '#DDDDDD': '#BBBBBB', '#BBBBBB': '#999999', '#CCCCCC': '#999999', '#999999': '#888888', // granite
  '#CC9966': '#996633', '#996633': '#663300', '#CCCC99': '#999966', // dirt and paths
  '#99CC66': '#669933', '#66CC33': '#339900', '#339900': '#336600', '#669933': '#336600', // greens
  '#FFFFFF': '#DDDDDD', '#FFFFCC': '#CCCC99',
};

function stormColour(colour: string): string {
  if (STORM_FIXED[colour]) return STORM_FIXED[colour];
  if (EMISSIVE.includes(colour) || colour === TRANSPARENT) return colour;
  if (CYCLES.some((cycle) => cycle.colours.includes(colour))) return colour;
  const [red, green, blue] = [1, 3, 5].map((start) => snapToCube(parseInt(colour.slice(start, start + 2), 16) * 0.8));
  return hex(red, green, blue);
}

// A cold snap: a hard, pale, darker sky and frosted greens; everything else stays as it is.
const COLD_SNAP: Record<string, string> = {
  '#CCFFFF': '#99CCCC', '#CCCCFF': '#9999CC', '#9999CC': '#666699', // the sky and far ridges
  '#FFFFFF': '#EEEEEE', // snow-light whites
  '#99CC66': '#99CC99', '#66CC33': '#669966', '#339900': '#336633', // frosted meadow and grass
};

export function buildPalette() {
  const colours = macColours();
  const indexOf = (colour: string) => {
    const index = colours.indexOf(colour);
    if (index < 0) throw new Error(`${colour} is not in the Mac palette`);
    return index;
  };
  const night: Record<string, number> = {};
  const storm: Record<string, number> = {};
  const coldSnap: Record<string, number> = {};
  for (const [from, to] of Object.entries(COLD_SNAP)) coldSnap[indexOf(from)] = indexOf(to);
  colours.forEach((colour, index) => {
    const target = indexOf(nightColour(colour));
    if (target !== index) night[index] = target;
    const stormTarget = indexOf(stormColour(colour));
    if (stormTarget !== index) storm[index] = stormTarget;
  });
  return {
    comment: 'Mac 8-bit system palette in original order. night, storm and coldSnap: index -> index remaps (storm and coldSnap are daytime weather). cycle: rotate the colours of these indices every speedMs. transparentIndex is never drawn.',
    colors: colours,
    transparentIndex: indexOf(TRANSPARENT),
    night,
    storm,
    coldSnap,
    emissive: EMISSIVE.map(indexOf),
    cycle: CYCLES.map((cycle) => ({ name: cycle.name, indices: cycle.colours.map(indexOf), speedMs: cycle.speedMs })),
  };
}

export function writePalette(path: string): void {
  const palette = buildPalette();
  if (palette.colors.length !== 256) throw new Error('palette must have 256 colours');
  writeFileSync(path, JSON.stringify(palette, null, 1) + '\n');
}

// Allows `tsx tools/art/make-palette.ts` on its own.
if (process.argv[1]?.endsWith('make-palette.ts')) writePalette('art/palette.json');
