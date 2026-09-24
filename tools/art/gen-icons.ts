// One-off helper: draws the 16×16 item icons as outlined cut-outs and writes them as .px files
// (art/sprites/icon_<item>.px). The .px files are the source after that; rerunning this
// OVERWRITES hand edits. Usage: npx tsx tools/art/gen-icons.ts
import { writeFileSync } from 'node:fs';
import { Layer } from './layer';
import { formatPx } from './px';
import { palette } from './palette';

const SIZE = 16;

/** Shapes first (outlined together), then details painted on top without an outline. */
type Icon = { shapes: (layer: Layer) => void; details?: (layer: Layer) => void };

const ICONS: Record<string, Icon> = {
  top_ramen: {
    shapes: (l) => { l.rect(2, 4, 12, 9, '#FFCC00'); },
    details: (l) => { l.rect(2, 4, 12, 2, '#CC0000'); for (let x = 4; x < 12; x += 2) l.px(x, 9, '#CC9933'); l.rect(3, 8, 10, 1, '#CC9933'); l.px(5, 10, '#CC9933'); l.px(9, 11, '#CC9933'); },
  },
  pizza_slice: {
    shapes: (l) => { l.poly([[2, 3], [14, 3], [8, 14]], '#FFCC33'); l.rect(2, 2, 12, 2, '#CC9933'); },
    details: (l) => { l.px(6, 5, '#CC0000'); l.px(10, 6, '#CC0000'); l.px(8, 9, '#CC0000'); l.px(7, 7, '#FFFF99'); },
  },
  day_old_bagel: {
    shapes: (l) => { l.ellipse(8, 8, 6, 5, '#CC9966'); },
    details: (l) => { l.ellipse(8, 8, 1, 1, '#FFFFCC'); l.px(5, 5, '#996633'); l.px(10, 4, '#996633'); l.px(11, 10, '#996633'); l.px(4, 10, '#996633'); },
  },
  canned_beans: {
    shapes: (l) => { l.rect(4, 3, 8, 11, '#CCCCCC'); },
    details: (l) => { l.rect(4, 6, 8, 5, '#CC3300'); l.rect(6, 7, 4, 3, '#FFFFCC'); l.px(7, 8, '#663300'); l.px(8, 8, '#663300'); l.rect(4, 3, 8, 1, '#EEEEEE'); },
  },
  granola_bar: {
    shapes: (l) => { l.rect(1, 6, 14, 5, '#3366CC'); },
    details: (l) => { l.rect(4, 7, 8, 3, '#CC9966'); l.px(5, 8, '#663300'); l.px(8, 8, '#663300'); l.px(10, 9, '#663300'); },
  },
  degnans_sandwich: {
    shapes: (l) => { l.poly([[1, 12], [15, 12], [15, 4]], '#FFCC99'); },
    details: (l) => { l.line(3, 11, 14, 5, '#339900'); l.line(5, 11, 14, 7, '#CC3333'); l.line(1, 12, 15, 4, '#CC9966'); },
  },
  coffee: {
    shapes: (l) => { l.poly([[4, 4], [12, 4], [11, 14], [5, 14]], '#FFFFFF'); l.rect(3, 2, 10, 2, '#FFFFFF'); },
    details: (l) => { l.rect(5, 7, 6, 3, '#996633'); l.px(7, 0, '#BBBBBB'); l.px(9, 1, '#BBBBBB'); },
  },
  empty_can: {
    shapes: (l) => { l.rect(5, 3, 6, 11, '#CCCCCC'); },
    details: (l) => { l.rect(5, 6, 6, 5, '#CC0000'); l.rect(6, 7, 3, 1, '#FFFFFF'); l.rect(5, 3, 6, 1, '#EEEEEE'); l.px(8, 12, '#888888'); },
  },
  beer: {
    shapes: (l) => { l.rect(5, 3, 6, 11, '#CCCCCC'); },
    details: (l) => { l.rect(5, 5, 6, 7, '#FFCC00'); l.rect(6, 7, 4, 2, '#CC0000'); l.rect(5, 3, 6, 1, '#EEEEEE'); },
  },
  water_jug: {
    shapes: (l) => { l.rect(3, 4, 10, 10, '#CCFFFF'); l.rect(6, 2, 4, 2, '#3366CC'); },
    details: (l) => { l.rect(4, 8, 8, 5, '#6699CC'); l.rect(10, 5, 2, 2, '#FFFFFF'); },
  },
  climbing_shoes: {
    shapes: (l) => { l.poly([[1, 12], [3, 6], [9, 6], [15, 11], [15, 13], [1, 13]], '#993399'); },
    details: (l) => { l.rect(1, 12, 15, 2, '#333333'); l.line(5, 7, 9, 9, '#FFCC00'); l.line(4, 9, 8, 11, '#FFCC00'); },
  },
  chalk_bag: {
    shapes: (l) => { l.rect(4, 4, 8, 10, '#FFCC33'); l.rect(3, 2, 10, 2, '#663300'); },
    details: (l) => { l.rect(5, 5, 6, 1, '#FFFFFF'); l.px(12, 9, '#663300'); l.px(13, 9, '#663300'); },
  },
  beanie: {
    shapes: (l) => { l.ellipse(8, 9, 6, 5, '#339933'); l.rect(2, 10, 13, 5, '#006633'); l.rect(7, 2, 2, 2, '#FFFFFF'); },
    details: (l) => { for (let x = 3; x < 14; x += 2) l.px(x, 12, '#339933'); },
  },
  sleeping_bag: {
    // Rolled up and strapped, seen from the side, with the spiral of the roll at one end.
    shapes: (l) => { l.rect(2, 4, 9, 9, '#CC3300'); l.ellipse(11, 8, 3, 4, '#CC3300'); },
    details: (l) => { l.rect(4, 4, 1, 9, '#663300'); l.rect(8, 4, 1, 9, '#663300'); l.ellipse(11, 8, 1, 2, '#993300'); l.px(12, 6, '#993300'); },
  },
  // The Village Store cheapo bag: thinner than the good bag, in a loud 1994 pink with yellow zip.
  cheapo_bag: {
    shapes: (l) => { l.rect(3, 6, 8, 6, '#FF66CC'); l.ellipse(11, 9, 2, 3, '#FF66CC'); },
    details: (l) => { l.rect(3, 9, 9, 1, '#FFFF00'); l.ellipse(11, 9, 0, 1, '#CC3399'); l.px(6, 7, '#FFFFFF'); },
  },
  // A 1994 headlamp: a red elastic band, the round lamp at the front, the flat battery at the back.
  headlamp: {
    shapes: (l) => {
      l.ellipse(8, 9, 6, 3, '#CC0000');
      l.ellipse(8, 9, 4, 1, '#000011'); // the inside of the band (cleared to see-through)
      l.rect(11, 5, 4, 5, '#888888'); // lamp housing
      l.rect(1, 6, 4, 6, '#FF6633'); // flat battery
    },
    details: (l) => { l.rect(14, 6, 1, 3, '#FFFF66'); l.px(12, 6, '#FFFFFF'); l.rect(2, 7, 2, 1, '#FFCC00'); l.rect(2, 10, 2, 1, '#000000'); },
  },
  tent: {
    shapes: (l) => { l.poly([[1, 13], [8, 3], [15, 13]], '#CC6633'); },
    details: (l) => { l.poly([[6, 13], [8, 8], [10, 13]], '#993300'); l.line(8, 3, 8, 7, '#993300'); l.line(4, 9, 7, 5, '#FFFFFF'); },
  },
  carabiner: {
    shapes: (l) => {
      l.ellipse(8, 8, 5, 7, '#CCCCCC');
      l.ellipse(8, 8, 2, 4, '#000011'); // punches the hole (transparent colour, cleared below)
    },
    details: (l) => { l.rect(10, 5, 1, 5, '#888888'); l.px(6, 3, '#FFFFFF'); },
  },
  stopper: {
    shapes: (l) => { l.poly([[5, 6], [11, 6], [10, 13], [6, 13]], '#3366CC'); },
    details: (l) => { l.line(7, 1, 7, 6, '#CCCCCC'); l.line(9, 1, 9, 6, '#CCCCCC'); l.px(8, 0, '#CCCCCC'); l.rect(6, 8, 2, 4, '#6699CC'); },
  },
};

const comments = (item: string) => [`icon_${item}: the ${item.replace(/_/g, ' ')} in the pack. 16×16, from tools/art/gen-icons.ts.`];

for (const [item, icon] of Object.entries(ICONS)) {
  const layer = new Layer(SIZE, SIZE);
  icon.shapes(layer);
  // The carabiner's hole: the transparent colour becomes empty before outlining, so the hole gets an edge.
  const hole = palette().transparentIndex;
  layer.forEachFilled((x, y, value) => { if (value === hole) layer.clear(x, y); });
  layer.outline();
  icon.details?.(layer);
  writeFileSync(`art/sprites/icon_${item}.px`, formatPx([layer], {}, {}, comments(item), palette().colors));
}
console.log(`wrote ${Object.keys(ICONS).length} icons`);
