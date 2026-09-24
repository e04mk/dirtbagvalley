// Writes palette-indexed PNG files (colour type 3). pngjs can only write RGB(A),
// so this small encoder builds the PNG chunks directly with node:zlib.
import { deflateSync, crc32 } from 'node:zlib';
import { writeFileSync } from 'node:fs';

function chunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(typeAndData));
  return Buffer.concat([length, typeAndData, checksum]);
}

/**
 * pixels: one palette index (0–255) per pixel, row by row.
 * colours: the 256 palette colours as '#RRGGBB'.
 * transparentIndex: this index is written as fully see-through (for sprites), or null.
 */
export function encodeIndexedPng(
  width: number,
  height: number,
  pixels: Uint8Array,
  colours: string[],
  transparentIndex: number | null,
): Buffer {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // bits per index
  header[9] = 3; // colour type: indexed
  header[10] = 0; // compression
  header[11] = 0; // filter method
  header[12] = 0; // no interlace

  const paletteBytes = Buffer.alloc(colours.length * 3);
  colours.forEach((colour, index) => {
    paletteBytes[index * 3] = parseInt(colour.slice(1, 3), 16);
    paletteBytes[index * 3 + 1] = parseInt(colour.slice(3, 5), 16);
    paletteBytes[index * 3 + 2] = parseInt(colour.slice(5, 7), 16);
  });

  // Each row starts with a filter byte (0 = none).
  const raw = Buffer.alloc((width + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width + 1)] = 0;
    for (let x = 0; x < width; x++) raw[y * (width + 1) + 1 + x] = pixels[y * width + x];
  }

  const parts = [
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('PLTE', paletteBytes),
  ];
  if (transparentIndex !== null) {
    // tRNS lists alpha per index up to the last one we need; all others stay opaque.
    const alpha = Buffer.alloc(transparentIndex + 1, 255);
    alpha[transparentIndex] = 0;
    parts.push(chunk('tRNS', alpha));
  }
  parts.push(chunk('IDAT', deflateSync(raw, { level: 9 })));
  parts.push(chunk('IEND', Buffer.alloc(0)));
  return Buffer.concat(parts);
}

export function writeIndexedPng(
  path: string,
  width: number,
  height: number,
  pixels: Uint8Array,
  colours: string[],
  transparentIndex: number | null,
): void {
  writeFileSync(path, encodeIndexedPng(width, height, pixels, colours, transparentIndex));
}
