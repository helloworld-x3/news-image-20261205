// Weekly News — Saturday, 5 December 2026 (make.fun news-image-20261205).
//
// Entry for "Sum up 5 December's world news in one image": the repository holds the
// finished news card as entry.png — a U.S. F-16 went down near the Strait of Hormuz on
// Friday and its pilot was rescued by an unmanned drone boat, with the Fujian tunnel
// fire (26 killed), the Reko Diq mine hostage seizure and the Papua riots (62 killed)
// as the day's other stories — and this program copies it to the output directory.
//
// Before copying it runs a pre-flight check: entry.png must exist, must be a whole PNG
// or JPEG by its first bytes (a PNG must also carry its IEND chunk), and must sit
// inside the competition gate — at most 1 MiB and at most 1024 by 1024 pixels. A
// picture that fails any of those is refused here, with the reason on stderr, and
// nothing is copied.
//
// Local run:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ENTRY = 'entry.png';
const MAX_BYTES = 1_048_576;
const MAX_WIDTH = 1024;
const MAX_HEIGHT = 1024;

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, ENTRY);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outDir, ENTRY);

const problems = preFlight(source);
if (problems.length > 0) {
  for (const p of problems) console.error(`main.ts: pre-flight failed: ${p}`);
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);
const size = readPictureSize(readFileSync(source).subarray(0, 64 * 1024))!;
console.log(`main.ts: copied ${ENTRY} (${statSync(source).size} bytes, ${size.width}x${size.height}) to ${target}`);

// ---- pre-flight ----

// Every reason the picture at `file` is not fit to enter, or [] when it is fine.
function preFlight(file: string): string[] {
  const found: string[] = [];
  if (!existsSync(file)) return [`${ENTRY} is missing from the repository`];
  const bytes = statSync(file).size;
  if (bytes > MAX_BYTES) found.push(`${ENTRY} is ${bytes} bytes, over the 1 MiB cap`);
  const head = readFileSync(file).subarray(0, Math.min(bytes, 64 * 1024));
  const size = readPictureSize(head);
  if (size === null) {
    found.push(`${ENTRY} is neither a PNG nor a JPEG (checked by its first bytes)`);
  } else {
    if (size.width > MAX_WIDTH || size.height > MAX_HEIGHT) {
      found.push(`${ENTRY} is ${size.width}x${size.height} pixels, over the 1024x1024 cap`);
    }
    if (size.width < 1 || size.height < 1) {
      found.push(`${ENTRY} reports a nonsense size of ${size.width}x${size.height}`);
    }
    // A PNG must end with its IEND chunk, or the file is truncated.
    if (isPng(head) && !hasPngEnd(readFileSync(file))) {
      found.push(`${ENTRY} is a PNG without its closing IEND chunk (truncated?)`);
    }
  }
  return found;
}

// True when the bytes start with the PNG signature.
function isPng(b: Uint8Array): boolean {
  const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  return b.length >= 8 && pngMagic.every((v, i) => b[i] === v);
}

// True when the whole file ends with the 12-byte IEND chunk (length 0, "IEND", CRC AE426082).
function hasPngEnd(whole: Buffer): boolean {
  if (whole.length < 12) return false;
  const tail = whole.subarray(whole.length - 12);
  return (
    tail[0] === 0 && tail[1] === 0 && tail[2] === 0 && tail[3] === 0 &&
    tail[4] === 0x49 && tail[5] === 0x45 && tail[6] === 0x4e && tail[7] === 0x44 &&
    tail[8] === 0xae && tail[9] === 0x42 && tail[10] === 0x60 && tail[11] === 0x82
  );
}

// Width and height of a PNG (from IHDR) or a JPEG (from its first frame header),
// or null when the bytes are neither format.
function readPictureSize(b: Uint8Array): { width: number; height: number } | null {
  const u16 = (at: number): number => (b[at]! << 8) | b[at + 1]!;
  const u32 = (at: number): number => ((b[at]! << 24) | (b[at + 1]! << 16) | (b[at + 2]! << 8) | b[at + 3]!) >>> 0;
  const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length >= 24 && pngMagic.every((v, i) => b[i] === v)) {
    if (String.fromCharCode(...b.subarray(12, 16)) !== 'IHDR') return null;
    return { width: u32(16), height: u32(20) };
  }
  if (b.length < 3 || b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return null;
  let at = 2;
  while (at + 9 <= b.length && b[at] === 0xff) {
    const marker = b[at + 1]!;
    if (marker === 0xff) {
      at += 1;
    } else if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) {
      at += 2;
    } else if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { width: u16(at + 7), height: u16(at + 5) };
    } else if (marker === 0xd9 || marker === 0xda) {
      return null;
    } else {
      at += 2 + u16(at + 2);
    }
  }
  return null;
}
