// Builds one frame of a person in the remake's manner: profile view, big head, protruding nose,
// dot eye, visible ear, and every body part cut out with its own 1 px black outline.
import { Layer, outlinedPart } from '../layer';
import type { ArmPose, Pose } from './poses';
import { decorateShirt, drawBackpack, drawCamcorder, drawBinoculars, drawCrashPad, drawMap, drawGlasses, drawMug, drawFaceExtras, type Extras } from './extras';

export type Look = Extras & {
  skin: string;
  top: string;
  sleeve?: string;
  shortSleeves?: boolean;
  pants: string;
  shorts?: boolean;
  socks?: boolean; // white socks, the more visible with sandals
  sandals?: boolean;
  patch?: string; // a knee patch on the front leg
  shoes: string;
  hair: string;
  hairStyle: 'short' | 'braid' | 'long' | 'bald' | 'perm' | 'dreads';
  hat?: { kind: 'beanie' | 'cap' | 'ranger' | 'bucket' | 'visor'; colour: string; band?: string };
  beard?: string;
  chalkBag?: boolean;
  rope?: boolean;
  body?: 'normal' | 'fat' | 'tall' | 'slim';
};

// Working canvas; the finished frame is cropped from `frameTop` down to the soles.
const CANVAS_WIDTH = 24;
const CANVAS_HEIGHT = 48;
const FEET = 46; // bottom row of the shoes
const CENTRE = 11;

// The head shape, row by row: [first column, last column]. Column 9 is the tip of the nose.
const HEAD_ROWS: [number, number][] = [[2, 6], [1, 7], [0, 8], [0, 8], [0, 8], [0, 9], [0, 9], [0, 8], [1, 8], [2, 7]];

function part(draw: (layer: Layer) => void): Layer {
  return outlinedPart(CANVAS_WIDTH, CANVAS_HEIGHT, draw);
}

/** A limb as a thick line: `width` pixels wide at every step from (x0, y0) to (x1, y1). */
function limb(layer: Layer, x0: number, y0: number, x1: number, y1: number, width: number, colour: string): void {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++) {
    layer.rect(Math.round(x0 + ((x1 - x0) * i) / steps), Math.round(y0 + ((y1 - y0) * i) / steps), width, 1, colour);
  }
}

type Body = { legTop: number; legLength: number; torsoTop: number; headTop: number; torsoWidth: number; torsoHeight: number; legWidth: number; armWidth: number; lean: number };

/**
 * One leg from the hip (hipX) to the foot (footX). With a knee bend the leg goes hip → knee → foot,
 * with the knee pushed forward; `lift` raises the foot off the ground.
 */
function drawLeg(look: Look, body: Body, hipX: number, footX: number, lift: number, knee: number, front: boolean, sit: boolean): Layer {
  return part((layer) => {
    if (sit) {
      // Sitting: the thigh straight forward, the shin straight down to the shoe.
      const kneeX = hipX + 8;
      layer.rect(hipX, body.legTop, 9, body.legWidth, look.pants);
      layer.rect(kneeX, body.legTop, body.legWidth, FEET - 1 - body.legTop, look.shorts ? look.skin : look.pants);
      if (look.socks) layer.rect(kneeX, FEET - 3, body.legWidth, 2, '#FFFFFF');
      layer.rect(kneeX, FEET - 1, body.legWidth + 2, 2, look.shoes);
      return;
    }
    const footY = FEET - lift;
    const span = Math.max(1, footY - 2 - body.legTop);
    const kneeY = body.legTop + span * 0.5;
    const kneeX = (hipX + footX) / 2 + knee;
    const xAt = (y: number): number => {
      let x: number;
      if (knee === 0) x = hipX + ((footX - hipX) * (y - body.legTop)) / span;
      else if (y < kneeY) x = hipX + ((kneeX - hipX) * (y - body.legTop)) / (kneeY - body.legTop);
      else x = kneeX + ((footX - kneeX) * (y - kneeY)) / (footY - 2 - kneeY);
      return Math.round(x) + (lift === 2 && y > footY - 5 ? 1 : 0); // a lifted foot swings forward a touch
    };
    for (let y = body.legTop; y < footY - 1; y++) {
      let colour = look.pants;
      if (look.shorts && y >= body.legTop + Math.round(body.legLength * 0.45)) colour = look.skin;
      if (look.socks && y >= footY - 4) colour = '#FFFFFF';
      layer.rect(xAt(y), y, body.legWidth, 1, colour);
    }
    if (look.patch && front) layer.rect(xAt(body.legTop + 5), body.legTop + 5, body.legWidth - 1, 2, look.patch);
    const shoeX = xAt(footY - 2);
    if (look.sandals) layer.rect(shoeX, footY, body.legWidth + 2, 1, look.shoes); // just a sole and a strap
    else layer.rect(shoeX, footY - 1, body.legWidth + 2, 2, look.shoes);
    if (look.sandals) layer.px(shoeX + 1, footY - 1, look.shoes);
  });
}

/** An arm in one of the arm poses. `swing` moves a hanging arm forward (+) or back (−). */
function drawArm(look: Look, body: Body, arm: ArmPose, swing: number): Layer {
  const sleeve = look.sleeve ?? look.top;
  const shoulderX = CENTRE + body.lean;
  const top = body.torsoTop;
  const width = body.armWidth;
  return part((layer) => {
    if (arm === 'up') {
      limb(layer, shoulderX, top + 1, shoulderX + 2, body.headTop - 5, width, sleeve);
      layer.rect(shoulderX + 2, body.headTop - 7, width, 2, look.skin);
    } else if (arm === 'back') {
      limb(layer, shoulderX - 1, top + 1, shoulderX - 5, top + body.torsoHeight - 3, width, sleeve);
      layer.rect(shoulderX - 6, top + body.torsoHeight - 2, width, 2, look.skin);
    } else if (arm === 'reachHigh') {
      limb(layer, shoulderX, top + 1, shoulderX + 4, body.headTop - 3, width, sleeve);
      layer.rect(shoulderX + 4, body.headTop - 5, width, 2, look.skin);
    } else if (arm === 'reachLow') {
      limb(layer, shoulderX, top + 1, shoulderX + 5, top - 2, width, sleeve);
      layer.rect(shoulderX + 5, top - 4, width, 2, look.skin);
    } else if (arm === 'rest') {
      // Upper arm down, forearm forward along the thigh, hand on the knee.
      layer.rect(shoulderX, top + 1, width, 5, sleeve);
      layer.rect(shoulderX + width, top + 4, 4, 2, sleeve);
      layer.rect(shoulderX + width + 4, top + 4, 2, 2, look.skin);
    } else if (look.camcorder || look.binoculars) {
      // Elbow out, hand up at the face holding the camcorder or binoculars.
      layer.rect(shoulderX, top + 1, width, 3, sleeve);
      layer.rect(shoulderX + width, top + 1, 4, 2, sleeve);
      layer.rect(shoulderX + width + 3, top - 1, 2, 2, look.skin);
    } else {
      const length = body.torsoHeight - 1;
      const x = shoulderX - 1 + swing;
      layer.rect(x, top + 1, width, length, sleeve);
      if (look.shortSleeves) layer.rect(x, top + 1 + Math.round(length / 2), width, length - Math.round(length / 2), look.skin);
      if (look.stripes) for (let y = top + 2; y < top + 1 + length; y += 2) layer.rect(x, y, width, 1, look.stripes);
      layer.rect(x, top + length + 1, width, 2, look.skin);
    }
  });
}

function drawTorso(look: Look, body: Body): Layer {
  const left = Math.round(CENTRE - body.torsoWidth / 2) + body.lean;
  return part((layer) => {
    layer.rect(left, body.torsoTop, body.torsoWidth, body.torsoHeight, look.top);
    layer.clear(left, body.torsoTop); // rounded shoulders
    layer.clear(left + body.torsoWidth - 1, body.torsoTop);
    if (look.body === 'fat') {
      // The belly out front and a round behind.
      layer.ellipse(left + body.torsoWidth - 2, body.torsoTop + Math.round(body.torsoHeight * 0.6), 5, Math.round(body.torsoHeight * 0.42), look.top);
      layer.ellipse(left + 1, body.torsoTop + Math.round(body.torsoHeight * 0.7), 2, Math.round(body.torsoHeight * 0.3), look.top);
    }
    decorateShirt(layer, look, left, body.torsoTop, body.torsoWidth, body.torsoHeight);
  });
}

function drawHair(layer: Layer, look: Look, left: number, top: number): void {
  const hair = look.hair;
  if (look.hairStyle === 'short') {
    layer.rect(left + 1, top, 7, 2, hair);
    layer.rect(left, top + 2, 2, 4, hair);
  } else if (look.hairStyle === 'braid') {
    layer.rect(left + 1, top, 7, 2, hair);
    layer.rect(left, top + 2, 2, 5, hair);
    layer.rect(left - 1, top + 6, 2, 11, hair);
    layer.px(left - 1, top + 17, '#FFCC00'); // hair tie
  } else if (look.hairStyle === 'long') {
    layer.rect(left + 1, top, 7, 2, hair);
    layer.rect(left - 1, top + 2, 3, 11, hair);
  } else if (look.hairStyle === 'dreads') {
    layer.rect(left + 1, top, 7, 2, hair);
    layer.rect(left - 1, top + 2, 3, 11, hair);
    for (let y = top + 4; y < top + 13; y += 2) layer.px(left - 1, y, '#663300'); // the ropes of the dreads
  } else if (look.hairStyle === 'perm') {
    // A big 1994 perm: a checkered cloud round the back of the head.
    for (let y = top - 3; y < top + 8; y++) {
      for (let x = left - 2; x < left + (y < top + 1 ? 10 : 3); x++) layer.px(x, y, hair);
    }
  } else {
    layer.rect(left, top + 3, 2, 3, hair);
  }
}

function drawHead(look: Look, body: Body): Layer {
  const left = CENTRE - 4 + body.lean;
  const top = body.headTop;
  return part((layer) => {
    HEAD_ROWS.forEach(([first, last], row) => layer.rect(left + first, top + row, last - first + 1, 1, look.skin));
    if (look.body === 'fat') { // double chin
      layer.rect(left + 1, top + 10, 8, 1, look.skin);
      layer.rect(left + 2, top + 11, 6, 1, look.skin);
    }
    drawHair(layer, look, left, top);
    const hat = look.hat;
    if (hat?.kind === 'beanie') {
      layer.rect(left, top - 3, 9, 4, hat.colour);
      layer.rect(left, top + 1, 9, 1, hat.band ?? hat.colour);
      layer.px(left + 3, top - 4, '#FFFFFF'); // pompom
      layer.px(left + 4, top - 4, '#FFFFFF');
      layer.clear(left, top - 3);
      layer.clear(left + 8, top - 3);
    } else if (hat?.kind === 'cap') {
      layer.rect(left + 1, top - 2, 7, 3, hat.colour);
      layer.rect(left + 7, top, 5, 1, hat.colour);
    } else if (hat?.kind === 'ranger') {
      layer.rect(left + 1, top - 4, 7, 4, hat.colour);
      layer.rect(left - 3, top, 15, 1, hat.colour);
    } else if (hat?.kind === 'bucket') {
      layer.rect(left + 1, top - 3, 7, 3, hat.colour);
      layer.rect(left - 1, top, 11, 2, hat.colour);
    } else if (hat?.kind === 'visor') {
      layer.rect(left + 1, top, 11, 1, hat.colour);
    }
  });
}

/** Eye, mouth, ear, beard and glasses go on after outlining, so they sit inside the head. */
function drawFace(frame: Layer, look: Look, body: Body): void {
  const left = CENTRE - 4 + body.lean;
  const top = body.headTop;
  frame.px(left + 6, top + 4, '#000000');
  frame.px(left + 7, top + 8, '#993333');
  frame.px(left + 3, top + 5, '#CC9966');
  frame.px(left + 3, top + 6, '#CC9966');
  if (look.cheeks) frame.px(left + 6, top + 6, '#FF9999');
  if (look.beard) {
    const black = frame.get(left + 6, top + 4);
    for (let y = top + 6; y < top + 10; y++) {
      for (let x = left + 3; x <= left + 8; x++) {
        const isMouth = x === left + 7 && y === top + 8;
        if (frame.isSet(x, y) && frame.get(x, y) !== black && !isMouth) frame.px(x, y, look.beard);
      }
    }
  }
  if (look.glasses) drawGlasses(frame, left, top);
  drawFaceExtras(frame, look, left, top);
}

/** Where the head's top-left corner lands in a finished frame, for overlays like the headlamp. */
export function headPosition(look: Look, pose: Pose, frameTop: number): { left: number; top: number } {
  const legLength = look.body === 'tall' ? 16 : look.body === 'fat' ? 9 : 11;
  const torsoHeight = look.body === 'tall' || look.body === 'fat' ? 12 : 10;
  const torsoTop = FEET - 1 - legLength + pose.bob + pose.crouch + (pose.sit ? legLength - 3 : 0) - torsoHeight + 1;
  return { left: CENTRE - 4 + pose.lean, top: torsoTop - 11 - frameTop };
}

/** One frame. The frame is cropped from canvas row `frameTop` down to the soles (row 46). */
export function drawPerson(look: Look, pose: Pose, frameTop: number): Layer {
  const legLength = look.body === 'tall' ? 16 : look.body === 'fat' ? 9 : 11;
  const torsoHeight = look.body === 'tall' || look.body === 'fat' ? 12 : 10;
  // Sitting lowers the hips to knee height.
  const legTop = FEET - 1 - legLength + pose.bob + pose.crouch + (pose.sit ? legLength - 3 : 0);
  const torsoTop = legTop - torsoHeight + 1;
  const body: Body = {
    legTop, legLength, torsoTop, headTop: torsoTop - 11, torsoHeight, lean: pose.lean,
    torsoWidth: look.body === 'fat' ? 12 : look.body === 'slim' ? 5 : 6,
    legWidth: look.body === 'fat' ? 4 : 3,
    armWidth: look.body === 'fat' ? 3 : 2,
  };
  const torsoLeft = Math.round(CENTRE - body.torsoWidth / 2) + body.lean;
  const frame = new Layer(CANVAS_WIDTH, CANVAS_HEIGHT);
  if (pose.backArm) frame.blit(drawArm(look, body, pose.backArm, 0), 0, 0);
  const backHip = CENTRE - 2 - (look.body === 'fat' ? 1 : 0);
  const frontHip = CENTRE - 1 + (look.body === 'fat' ? 1 : 0);
  frame.blit(drawLeg(look, body, backHip, backHip - pose.stride, pose.liftBack, pose.kneeBack, false, pose.sit), 0, 0);
  frame.blit(drawLeg(look, body, frontHip, frontHip + pose.stride, pose.liftFront, pose.kneeFront, true, pose.sit), 0, 0);
  if (look.backpack) frame.blit(part((layer) => drawBackpack(layer, look, torsoLeft, torsoTop, torsoHeight)), 0, 0);
  if (look.crashPad) {
    const pad = look.crashPad;
    frame.blit(part((layer) => drawCrashPad(layer, pad, torsoLeft, torsoTop)), 0, 0);
  }
  frame.blit(drawTorso(look, body), 0, 0);
  if (look.apron) {
    // The apron hangs from the waist over the thighs, in front of the arm swing's reach.
    const apron = look.apron;
    frame.blit(part((layer) => layer.rect(torsoLeft + 1, torsoTop + 5, body.torsoWidth, torsoHeight - 5 + 5, apron)), 0, 0);
  }

  if (look.chalkBag) frame.blit(part((layer) => layer.rect(torsoLeft - 1, legTop - 1, 3, 3, '#FFCC33')), 0, 0);
  if (look.rope) {
    // A thick coiled rope worn bandolier-style, shoulder to hip, in a strong gold so it reads at
    // 1x against the red shirt: a 3 px band with dark wrap ticks, and a coil hank at the hip end.
    frame.blit(part((layer) => {
      const x0 = torsoLeft;
      const y0 = torsoTop + 1;
      const x1 = torsoLeft + body.torsoWidth - 1;
      const y1 = torsoTop + torsoHeight - 3;
      for (let thickness = 0; thickness < 3; thickness++) layer.line(x0, y0 + thickness, x1, y1 + thickness, '#FFCC00');
      for (let t = 0.15; t < 1; t += 0.3) {
        layer.px(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t), '#CC9900');
      }
      layer.ellipse(x1, y1 + 2, 2, 2, '#FFCC00'); // the coil hank bunched at the hip
      layer.ellipse(x1, y1 + 2, 1, 1, '#CC9900');
    }), 0, 0);
  }
  // A hanging arm swings against the front leg, but never more than 3 px, or it leaves the body.
  const swing = Math.max(-3, Math.min(3, Math.round(-pose.stride * 0.6) + pose.armSwing));
  frame.blit(drawArm(look, body, pose.frontArm, swing), 0, 0);
  const handsFree = pose.frontArm === 'swing';
  if (look.camcorder && handsFree) frame.blit(part((layer) => drawCamcorder(layer, CENTRE + body.lean, body.headTop)), 0, 0);
  if (look.binoculars && handsFree) frame.blit(part((layer) => drawBinoculars(layer, CENTRE + body.lean, body.headTop)), 0, 0);
  if (look.map && handsFree) frame.blit(part((layer) => drawMap(layer, CENTRE + 1 + swing, torsoTop + torsoHeight - 4)), 0, 0);
  if (look.mug && handsFree) frame.blit(part((layer) => drawMug(layer, CENTRE - 1 + swing, torsoTop + torsoHeight)), 0, 0);
  frame.blit(drawHead(look, body), 0, 0);
  drawFace(frame, look, body);

  // Crop to the finished frame: the bottom row is the shoe soles, the foot anchor.
  const height = FEET - frameTop + 1;
  const cropped = new Layer(CANVAS_WIDTH, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < CANVAS_WIDTH; x++) {
      const value = frame.get(x, y + frameTop);
      if (value >= 0) cropped.px(x, y, value);
    }
  }
  return cropped;
}
