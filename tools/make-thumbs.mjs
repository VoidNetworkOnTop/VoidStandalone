// Makes small WebP thumbnails for oversized covers and points gg.js at them.
//
//   npm install --no-save sharp
//   node tools/make-thumbs.mjs
//
// Originals are left alone. Safe to re-run: existing thumbnails are skipped.
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const MIN_BYTES = 60_000; // covers smaller than this are already fine
const WIDTH = 400; // cards are ~200px wide, so this is sharp on 2x screens

const catalogPath = join(ROOT, 'gg.js');
let catalog = readFileSync(catalogPath, 'utf8');
mkdirSync(join(ROOT, 'img/thumbs'), { recursive: true });

const used = [...new Set(catalog.match(/\/img\/gameimg\/[^"']+/g))];
let before = 0;
let after = 0;
let made = 0;

for (const src of used) {
  const file = join(ROOT, src);
  if (!existsSync(file) || statSync(file).size < MIN_BYTES) continue;

  const thumb = `/img/thumbs/${basename(src, extname(src))}.webp`;
  const out = join(ROOT, thumb);
  if (!existsSync(out)) {
    try {
      await sharp(file).resize({ width: WIDTH, withoutEnlargement: true }).webp({ quality: 74 }).toFile(out);
      made++;
    } catch (error) {
      console.warn(`skipped ${src}: ${error.message}`);
      continue;
    }
  }
  before += statSync(file).size;
  after += statSync(out).size;

  // Add `thumb` right after the matching imgSrc, copying its indent and quoting.
  const escaped = src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  catalog = catalog.replace(
    new RegExp(`^([ \\t]*)("?)imgSrc\\2:\\s*"${escaped}",(\\r?\\n)(?!\\s*"?thumb)`, 'gm'),
    (line, indent, quote, eol) => `${line}${indent}${quote}thumb${quote}: "${thumb}",${eol}`,
  );
}

writeFileSync(catalogPath, catalog);
const mb = (bytes) => (bytes / 1e6).toFixed(1);
console.log(`${made} thumbnails made. Heavy covers: ${mb(before)} MB -> ${mb(after)} MB`);
