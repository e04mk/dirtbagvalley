// One-off helper: draws the people with the cut-out generator and writes them as .px text sprites
// in art/sprites/. The .px files are the source after that; rerunning this OVERWRITES hand edits.
// Usage: npx tsx tools/art/gen-people.ts
import { writeFileSync } from 'node:fs';
import { Layer, outlinedPart, EMPTY } from './layer';
import { drawPerson, headPosition, type Look } from './people/person';
import { drawHuddle } from './people/huddle';
import { IDLE, WALK, RUN, JUMP, CLIMB, SIT } from './people/poses';
import { formatPx } from './px';
import { palette, nightIndex } from './palette';

// One letter per colour, so the .px files are easy to read and touch up.
const LEGEND: Record<string, string> = {
  '#000000': 'k', '#FFCC99': 's', '#CC3333': 'r', '#990000': 'p', '#6699CC': 'j', '#CC6633': 'o',
  '#663300': 'b', '#996633': 'h', '#339933': 'g', '#006633': 'G', '#FFFFFF': 'w', '#CC9966': 'e',
  '#993333': 'm', '#FFCC33': 'y', '#00CCCC': 'c', '#FFCC00': 't',
};

// The climber's frames start at canvas row 5 (42 px tall); tall people need the whole canvas.
const CLIMBER_FRAME_TOP = 5;

// The rope is not baked in here any more: it is its own overlay (writeGearOverlay below), drawn
// only when the player owns it, same as the backpack. Chalk bag stays part of the body — it is in
// the start kit, so every climber always has one.
const CLIMBER_CLOTHES = {
  skin: '#FFCC99', top: '#CC3333', plaid: '#990000', pants: '#6699CC', patch: '#CC6633', shoes: '#663300',
  hair: '#996633', hat: { kind: 'beanie', colour: '#339933', band: '#006633' }, chalkBag: true,
} as const;

// The gear worn as overlays: a backpack (behind the shoulders, reusing the same look field the
// tourists' packs use) and a coiled rope (across the chest). Olive, not the shirt's red or the
// jeans' blue, so the pack reads as its own shape against the body at 1x.
const CLIMBER_BACKPACK = { colour: '#666633', flap: '#333300' };

const CLIMBER_MAN: Look = { ...CLIMBER_CLOTHES, hat: { ...CLIMBER_CLOTHES.hat }, hairStyle: 'short', beard: '#663300' };
const CLIMBER_WOMAN: Look = { ...CLIMBER_CLOTHES, hat: { ...CLIMBER_CLOTHES.hat }, hairStyle: 'braid' };

function writeClimber(id: string, look: Look, description: string): void {
  const poses = [...IDLE, ...WALK, ...RUN, ...JUMP, ...CLIMB];
  const frames = poses.map((pose) => drawPerson(look, pose, CLIMBER_FRAME_TOP));
  const anims = {
    idle: { fps: 2, frames: [0, 1] },
    walk: { fps: 9, frames: [2, 3, 4, 5, 6, 7] },
    run: { fps: 14, frames: [8, 9, 10, 11, 12, 13] },
    jump: { fps: 8, frames: [14, 15, 16, 17] },
    jump_crouch: { fps: 1, frames: [14] },
    jump_rise: { fps: 1, frames: [15] },
    jump_tuck: { fps: 1, frames: [16] },
    jump_fall: { fps: 1, frames: [17] },
    climb: { fps: 6, frames: [18, 19, 20, 21] },
  };
  const comments = [
    `${id}: ${description}. Faces right; the bottom row is the shoe soles (foot anchor, bottom centre).`,
    'Frames: 0-1 idle, 2-7 walk, 8-13 run, 14-17 jump (crouch, rise, tuck, fall), 18-21 climb.',
    'Started by tools/art/gen-people.ts; hand edits welcome (rerunning that script overwrites them).',
  ];
  writeFileSync(`art/sprites/${id}.px`, formatPx(frames, LEGEND, anims, comments, palette().colors));
  console.log(`wrote art/sprites/${id}.px (${frames.length} frames)`);
}

const LASSE: Look = {
  skin: '#FFCC99', top: '#CCCC99', yoke: '#996633', pants: '#3366CC', shoes: '#663300', hair: '#FFFF99', hairStyle: 'short',
  hat: { kind: 'beanie', colour: '#0066CC', band: '#FFCC00' }, beard: '#FFFF99',
};

// A fat American tourist: Hawaiian shirt, shorts with white socks, cap, camcorder, fanny pack.
const TOURIST_US: Look = {
  body: 'fat', skin: '#FFCC99', cheeks: true, top: '#33CCCC', flowers: ['#FFFF66', '#FF6633', '#FFFFFF'], shortSleeves: true,
  pants: '#CCCC99', shorts: true, socks: true, shoes: '#FFFFFF', hat: { kind: 'cap', colour: '#CC0000' },
  hairStyle: 'bald', hair: '#996633', camcorder: true, fannyPack: '#FF3399', seed: 7,
};

// A tall thin German tourist: bucket hat, glasses, fleece, shorts, socks in sandals, backpack, map.
const TOURIST_DE: Look = {
  body: 'tall', skin: '#FFCCCC', top: '#009966', zip: '#006633', pants: '#996633', shorts: true, socks: true, sandals: true,
  shoes: '#663300', hat: { kind: 'bucket', colour: '#CCCC99' }, glasses: true, hair: '#CCCC99', hairStyle: 'short',
  backpack: { colour: '#CC6633', flap: '#993300' }, map: true,
};

// His wife: perm, pink visor, pink top with a white yoke, white slacks, turquoise fanny pack.
const TOURIST_US_WIFE: Look = {
  body: 'fat', skin: '#FFCC99', cheeks: true, top: '#FF99CC', yoke: '#FFFFFF', pants: '#FFFFFF', shoes: '#FFFFFF',
  hairStyle: 'perm', hair: '#CC9933', hat: { kind: 'visor', colour: '#FF3399' }, fannyPack: '#33CCCC',
};

/** A supermarket cart piled with groceries: wire basket, handle, wheels. Handle on the left. */
function shoppingCart(): Layer {
  const cart = new Layer(24, 22);
  cart.blit(outlinedPart(24, 22, (part) => {
    part.rect(2, 3, 3, 12, '#CC0000'); // cereal box
    part.rect(6, 1, 5, 14, '#FFCC00'); // a 24-pack standing on end
    part.rect(12, 4, 7, 11, '#CC9966'); // paper grocery bag
    part.rect(13, 2, 2, 2, '#339900'); // celery out of the bag
  }), 0, 0);
  // The wire basket: grey frame and grid over the bottom of the load.
  cart.rect(1, 9, 21, 1, '#888888');
  cart.rect(2, 16, 19, 1, '#888888');
  for (let x = 2; x < 22; x += 3) cart.rect(x, 10, 1, 6, '#888888');
  cart.line(1, 9, 3, 16, '#888888');
  cart.line(22, 9, 20, 16, '#888888');
  cart.rect(0, 6, 1, 4, '#888888'); // the handle
  cart.rect(0, 6, 3, 1, '#CC0000');
  cart.rect(3, 17, 17, 1, '#888888'); // the bottom rack
  for (const x of [3, 18]) cart.rect(x, 20, 2, 2, '#000000'); // wheels
  cart.line(4, 17, 4, 19, '#888888');
  cart.line(19, 17, 19, 19, '#888888');
  return cart;
}

/** The El Cap Meadow tourists, 64×42: he peers up at El Cap through big binoculars, she points up at the climbers. */
function writeBinocularTourists(): void {
  const husband: Look = { ...TOURIST_US, camcorder: false, binoculars: true };
  const frames = [0, 1].map((index) => {
    const frame = new Layer(64, 42);
    // She alternates between pointing up at the wall and standing with her arm down.
    const wifePose = index === 0 ? { ...IDLE[0], frontArm: 'up' as const } : IDLE[1];
    frame.blit(drawPerson(TOURIST_US_WIFE, wifePose, CLIMBER_FRAME_TOP), 30, 0);
    frame.blit(drawPerson(husband, IDLE[index], CLIMBER_FRAME_TOP), 4, 0);
    return frame;
  });
  const comments = [
    'npc_tourist_binoculars: the tourist couple in El Cap Meadow, facing right toward El Cap.',
    'He looks up through binoculars; she points up at the climbers. Frames 0-1 idle. Started by tools/art/gen-people.ts.',
  ];
  writeFileSync('art/sprites/npc_tourist_binoculars.px', formatPx(frames, LEGEND, { idle: { fps: 1, frames: [0, 1] } }, comments, palette().colors));
  console.log('wrote art/sprites/npc_tourist_binoculars.px (2 frames)');
}

// The Ahwahnee's guests: a silver-haired man in a blazer, his wife with a blonde perm and a fuchsia coat.
const GUEST_HIM: Look = {
  skin: '#FFCC99', top: '#333366', pants: '#CCCC99', shoes: '#663300', hair: '#CCCCCC', hairStyle: 'short', glasses: true,
};
const GUEST_HER: Look = {
  skin: '#FFCCCC', cheeks: true, top: '#990066', pants: '#000000', shoes: '#000000', hair: '#FFFFCC', hairStyle: 'perm',
};

/** A leather suitcase standing on its end, with a handle and brass corners. */
function suitcase(colour: string): Layer {
  const layer = new Layer(12, 12);
  layer.blit(outlinedPart(12, 12, (part) => { part.rect(1, 3, 10, 8, colour); part.rect(4, 1, 4, 2, '#663300'); }), 0, 0);
  layer.px(2, 4, '#FFCC00');
  layer.px(9, 4, '#FFCC00');
  return layer;
}

/** The Ahwahnee guests with their luggage, 60×42: waiting for someone to carry it in. */
function writeAhwahneeGuests(): void {
  const frames = [0, 1].map((index) => {
    const frame = new Layer(60, 42);
    frame.blit(drawPerson(GUEST_HER, IDLE[1 - index], CLIMBER_FRAME_TOP), 34, 0, true);
    frame.blit(drawPerson(GUEST_HIM, IDLE[index], CLIMBER_FRAME_TOP), 0, 0);
    frame.blit(suitcase('#663300'), 20, 30);
    frame.blit(suitcase('#663399'), 28, 30);
    return frame;
  });
  const comments = [
    'npc_ahwahnee_guests: a rich couple with their suitcases, waiting for someone to carry them in.',
    'One prop, feet on the bottom row. Frames 0-1 idle. Started by tools/art/gen-people.ts.',
  ];
  writeFileSync('art/sprites/npc_ahwahnee_guests.px', formatPx(frames, LEGEND, { idle: { fps: 1, frames: [0, 1] } }, comments, palette().colors));
  console.log('wrote art/sprites/npc_ahwahnee_guests.px (2 frames)');
}

/** The tourist couple with their shopping cart, a single 56×42 prop with a 2-frame idle. */
function writeCartCouple(): void {
  const husband: Look = { ...TOURIST_US, camcorder: false };
  const frames = IDLE.map((pose, index) => {
    const frame = new Layer(56, 42);
    // She stands behind the cart, facing him; he pushes from the left.
    frame.blit(drawPerson(TOURIST_US_WIFE, IDLE[1 - index], CLIMBER_FRAME_TOP), 32, 0, true);
    frame.blit(shoppingCart(), 20, 20);
    frame.blit(drawPerson(husband, pose, CLIMBER_FRAME_TOP), 0, 0);
    return frame;
  });
  const comments = [
    'npc_tourist_cart: the American couple with a loaded shopping cart (Village Store, screen 0).',
    'One prop, feet on the bottom row. Frames 0-1 idle. Started by tools/art/gen-people.ts.',
  ];
  writeFileSync('art/sprites/npc_tourist_cart.px', formatPx(frames, LEGEND, { idle: { fps: 2, frames: [0, 1] } }, comments, palette().colors));
  console.log('wrote art/sprites/npc_tourist_cart.px (2 frames)');
}

/**
 * The headlamp overlay: one frame for each climber frame (both variants share the body), with just
 * the elastic band, the lamp on the forehead and the flat battery at the back. The engine draws it
 * over the climber in the evening and at night.
 */
function writeHeadlampOverlay(): void {
  const poses = [...IDLE, ...WALK, ...RUN, ...JUMP, ...CLIMB];
  const frames = poses.map((pose) => {
    const frame = drawPerson(CLIMBER_MAN, pose, CLIMBER_FRAME_TOP);
    const overlay = new Layer(frame.width, frame.height);
    const { left, top } = headPosition(CLIMBER_MAN, pose, CLIMBER_FRAME_TOP);
    overlay.rect(left, top + 1, 8, 1, '#333333'); // the elastic band over the beanie
    overlay.rect(left + 8, top, 3, 4, '#000000'); // lamp housing
    overlay.rect(left + 8, top + 1, 1, 2, '#888888');
    overlay.rect(left + 9, top + 1, 1, 2, '#FFFF66'); // the lit lens (stays bright at night)
    overlay.rect(left - 2, top + 1, 3, 4, '#000000'); // the flat 4.5 V battery at the back
    overlay.rect(left - 1, top + 2, 1, 2, '#CC6633');
    return overlay;
  });
  const comments = [
    'climber_headlamp: overlay for climber_m and climber_f, frame for frame (same size, same frame numbers).',
    'Only the band, the lamp and the battery; everything else is transparent. Started by tools/art/gen-people.ts.',
  ];
  writeFileSync('art/sprites/climber_headlamp.px', formatPx(frames, LEGEND, {}, comments, palette().colors));
  console.log(`wrote art/sprites/climber_headlamp.px (${frames.length} frames)`);
}

// Same 22 poses, same order, as writeClimber: 0-1 idle, 2-7 walk, 8-13 run, 14-17 jump, 18-21 climb.
const GEAR_POSES = [...IDLE, ...WALK, ...RUN, ...JUMP, ...CLIMB];

/**
 * Renders `withLook` and `withoutLook` (otherwise identical) for every pose and keeps only the
 * pixels that differ. Anything that legitimately draws over the gear in the normal pipeline (an
 * arm swinging back over the pack, say) ends up identical in both renders and drops out of the
 * diff on its own, so the overlay can just be drawn on top of the plain climber sprite and still
 * come out in the right order — no separate coordinate math to keep in sync with drawPerson.
 */
function diffOverlay(withLook: Look, withoutLook: Look, frameTop: number): Layer[] {
  return GEAR_POSES.map((pose) => {
    const withFrame = drawPerson(withLook, pose, frameTop);
    const withoutFrame = drawPerson(withoutLook, pose, frameTop);
    const overlay = new Layer(withFrame.width, withFrame.height);
    for (let y = 0; y < withFrame.height; y++) {
      for (let x = 0; x < withFrame.width; x++) {
        const value = withFrame.get(x, y);
        if (value !== EMPTY && value !== withoutFrame.get(x, y)) overlay.px(x, y, value);
      }
    }
    return overlay;
  });
}

/**
 * A gear overlay for one climber (backpack or rope): same size and frame numbers as climber_m/
 * climber_f, so the engine can draw it over the base sprite only while the player owns that item.
 */
function writeGearOverlay(id: string, baseLook: Look, gear: Partial<Look>, description: string): void {
  const frames = diffOverlay({ ...baseLook, ...gear }, baseLook, CLIMBER_FRAME_TOP);
  const comments = [
    `${id}: overlay for the matching climber, frame for frame (same size, same frame numbers) — ${description}.`,
    'Frames: 0-1 idle, 2-7 walk, 8-13 run, 14-17 jump (crouch, rise, tuck, fall), 18-21 climb.',
    'Built by diffing the climber with and without this gear, so anything that already covers it (an arm swinging',
    'back, say) is cut out. Draw it over the plain climber_m/climber_f frame. Started by tools/art/gen-people.ts.',
  ];
  writeFileSync(`art/sprites/${id}.px`, formatPx(frames, LEGEND, {}, comments, palette().colors));
  console.log(`wrote art/sprites/${id}.px (${frames.length} frames)`);
}

/** Benighted on the slab: the climber huddled on a ledge, 2 frames. Always shown at night, so night-remapped here. */
function writeBenighted(): void {
  const frames = [drawHuddle(false), drawHuddle(true)].map((day) => {
    const night = new Layer(day.width, day.height);
    // Outlines stay pure black: it is a focal moment on its own and must read clearly.
    const black = palette().colors.indexOf('#000000');
    day.forEachFilled((x, y, value) => night.px(x, y, value === black ? black : nightIndex(value)));
    return night;
  });
  const comments = [
    'fx_benighted: the climber huddled on a granite ledge at night, no headlamp, in night colours with black outlines. Shown on the benighted event.',
    'Frames: 0 still with a breath cloud, 1 shivering. The ledge is the bottom 6 rows. Started by tools/art/gen-people.ts.',
  ];
  writeFileSync('art/sprites/fx_benighted.px', formatPx(frames, LEGEND, { shiver: { fps: 5, frames: [0, 1, 0, 0, 1, 1] } }, comments, palette().colors));
  console.log('wrote art/sprites/fx_benighted.px (2 frames)');
}

/**
 * NPCs get idle (2 frames) and walk (6 frames). Extras, appended in this order when asked for:
 * run (6 frames, for chasers like the ranger) and sit (2 frames, for partners by the fire).
 */
function writeNpc(id: string, look: Look, frameTop: number, description: string, extras: { run?: boolean; sit?: boolean } = {}): void {
  const poses = [...IDLE, ...WALK];
  const anims: Record<string, { fps: number; frames: number[] }> = { idle: { fps: 2, frames: [0, 1] }, walk: { fps: 8, frames: [2, 3, 4, 5, 6, 7] } };
  if (extras.run) {
    anims.run = { fps: 14, frames: [poses.length, poses.length + 1, poses.length + 2, poses.length + 3, poses.length + 4, poses.length + 5] };
    poses.push(...RUN);
  }
  if (extras.sit) {
    anims.sit = { fps: 1, frames: [poses.length, poses.length, poses.length, poses.length + 1] };
    poses.push(...SIT);
  }
  const frames = poses.map((pose) => drawPerson(look, pose, frameTop));
  const comments = [
    `${id}: ${description}. Faces right; the bottom row is the shoe soles (foot anchor, bottom centre).`,
    `Frames: 0-1 idle, 2-7 walk${extras.run ? ', then 6 run' : ''}${extras.sit ? ', then 2 sit' : ''}. Started by tools/art/gen-people.ts.`,
  ];
  writeFileSync(`art/sprites/${id}.px`, formatPx(frames, LEGEND, anims, comments, palette().colors));
  console.log(`wrote art/sprites/${id}.px (${frames.length} frames)`);
}

// Nigel: pale, ginger and English, in a purple jumper, never without his mug of tea.
const NIGEL: Look = {
  skin: '#FFCCCC', cheeks: true, top: '#663399', pants: '#555555', shoes: '#333333', hair: '#CC6633', hairStyle: 'short', mug: true,
};
// Skye: a stoned Californian: tie-dye, board shorts, sandals, dreads and shades.
// (As approved in the style demo, plus the crash pad he boulders with.)
const SKYE: Look = {
  body: 'slim', skin: '#FFCC99', top: '#FF66CC', tieDye: ['#FFFF33', '#33CCFF', '#FF66CC'], shortSleeves: true, pants: '#CC9966', shorts: true,
  shoes: '#996633', sandals: true, hair: '#996633', hairStyle: 'dreads', shades: true, crashPad: '#3366CC', seed: 9,
};
// The Mountain Room Bar's bartender: an American woman in her forties, auburn perm, bar apron.
const BARTENDER: Look = {
  skin: '#FFCC99', top: '#CC3333', sleeve: '#CC3333', apron: '#FFFFFF', pants: '#333333', shoes: '#000000', hair: '#993300', hairStyle: 'perm',
  cheeks: true,
};
// The Mountain Shop clerk: a French climber with a moustache, in a Chamonix T-shirt.
const CLERK: Look = {
  skin: '#FFCC99', top: '#3366CC', logo: '#FFFFFF', shortSleeves: true, pants: '#996633', shoes: '#663300', hair: '#333333', hairStyle: 'short',
  mustache: '#333333',
};
// A park ranger: the flat hat, a grey shirt with a gold badge, green trousers, a belt.
const RANGER: Look = {
  skin: '#FFCC99', top: '#CCCCCC', pants: '#336633', shoes: '#333333', hair: '#663300', hairStyle: 'short',
  hat: { kind: 'ranger', colour: '#996633' }, badge: true, belt: '#663300',
};

// Ahwahnee security: a navy blazer with a badge, grey trousers, a stern moustache.
const SECURITY: Look = {
  skin: '#FFCC99', top: '#003366', pants: '#666666', shoes: '#000000', hair: '#333333', hairStyle: 'short',
  mustache: '#333333', badge: true,
};
// The YOSAR captain: red rescue jacket, white helmet, the rope coil, a beard.
const YOSAR_CAPTAIN: Look = {
  skin: '#FFCC99', top: '#CC0000', zip: '#990000', pants: '#333333', shoes: '#663300', hair: '#996633', hairStyle: 'short',
  hat: { kind: 'cap', colour: '#FFFFFF' }, beard: '#996633', rope: true,
};

// Big Walt: veteran big-wall rat, grizzled beard, plaid flannel, beanie, heavy boots, rope.
const BIG_WALT: Look = {
  body: 'fat', skin: '#FFCC99', cheeks: true, top: '#993333', plaid: '#663300', pants: '#666666', patch: '#996633',
  shoes: '#333333', hair: '#CCCCCC', hairStyle: 'short', beard: '#CCCCCC',
  hat: { kind: 'beanie', colour: '#336633', band: '#003300' }, rope: true,
};

// Dee: athletic speed climber from Bishop, cyan tank top, shorts, braid, climbing shoes, chalk bag.
const DEE: Look = {
  body: 'slim', skin: '#FFCC99', cheeks: true, top: '#00CCCC', shortSleeves: true,
  pants: '#333333', shorts: true, socks: true, shoes: '#CC3333',
  hair: '#663300', hairStyle: 'braid', chalkBag: true,
};

writeNpc('npc_security', SECURITY, CLIMBER_FRAME_TOP, 'Ahwahnee security: navy blazer with a badge, grey trousers, a moustache');
writeNpc('npc_yosar_captain', YOSAR_CAPTAIN, CLIMBER_FRAME_TOP, 'the YOSAR captain: red rescue jacket, white helmet, rope coil, beard');
writeNpc('npc_big_walt', BIG_WALT, CLIMBER_FRAME_TOP, 'Big Walt: veteran El Cap aid climber, husky, grizzled beard, plaid flannel, beanie', { sit: true });
writeNpc('npc_dee', DEE, CLIMBER_FRAME_TOP, 'Dee: fast athletic speed climber from Bishop, tank top, shorts, braid, chalk bag', { sit: true });
writeNpc('npc_nigel', NIGEL, CLIMBER_FRAME_TOP, 'Nigel from Sheffield: pale, ginger, purple jumper, a mug of tea', { sit: true });
writeNpc('npc_skye', SKYE, CLIMBER_FRAME_TOP, 'Skye from California: tie-dye, board shorts, sandals, dreads, shades, crash pad', { sit: true });
writeNpc('npc_bartender', BARTENDER, CLIMBER_FRAME_TOP, 'the Mountain Room Bar bartender: a woman in her forties, auburn perm, red shirt, white apron');
writeNpc('npc_shop_clerk', CLERK, CLIMBER_FRAME_TOP, 'the Mountain Shop clerk: a French climber, moustache, blue Chamonix T-shirt');
writeNpc('npc_ranger', RANGER, CLIMBER_FRAME_TOP, 'a park ranger: flat hat, grey shirt with badge, green trousers', { run: true });
writeNpc('npc_lasse', LASSE, CLIMBER_FRAME_TOP, 'Lasse from Göteborg: blond beard, blue and yellow beanie, sweater with a yoke', { sit: true });
writeNpc('npc_tourist_us', TOURIST_US, CLIMBER_FRAME_TOP, 'American tourist: Hawaiian shirt, camcorder, fanny pack, socks');
writeNpc('npc_tourist_de', TOURIST_DE, 0, 'German tourist: bucket hat, glasses, socks in sandals, backpack, map');
writeCartCouple();
writeAhwahneeGuests();
writeBinocularTourists();
writeHeadlampOverlay();
writeBenighted();
writeClimber('climber_m', CLIMBER_MAN, 'the climber, man: beard, beanie, flannel, patched jeans, chalk bag');
writeClimber('climber_f', CLIMBER_WOMAN, 'the climber, woman: braid, beanie, flannel, patched jeans, chalk bag');
writeGearOverlay('climber_m_backpack', CLIMBER_MAN, { backpack: CLIMBER_BACKPACK }, 'a backpack worn on the back');
writeGearOverlay('climber_f_backpack', CLIMBER_WOMAN, { backpack: CLIMBER_BACKPACK }, 'a backpack worn on the back');
writeGearOverlay('climber_m_rope', CLIMBER_MAN, { rope: true }, 'a coiled rope worn across the chest');
writeGearOverlay('climber_f_rope', CLIMBER_WOMAN, { rope: true }, 'a coiled rope worn across the chest');
