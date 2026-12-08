import { readdir, stat } from 'node:fs/promises';
import { join, basename, extname } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const sharp = require('sharp');

const ROOT = process.cwd();

async function ensureWebp(srcPath, outPath, width, height, quality) {
  await sharp(srcPath)
    .resize(width, height, { fit: 'cover', position: 'centre' })
    .webp({ quality, effort: 6 })
    .toFile(outPath);
  const s = await stat(outPath);
  return (s.size / 1024).toFixed(1);
}

async function main() {
  // 1. Hero LCP Poster
  const heroSrc = join(ROOT, 'public/assets/photos/lounge/DSC02584.jpg');
  const hero560 = join(ROOT, 'public/assets/photos/lounge/DSC02584-hero-560.webp');
  const hero760 = join(ROOT, 'public/assets/photos/lounge/DSC02584-hero-760.webp');
  const s560 = await ensureWebp(heroSrc, hero560, 560, 420, 66);
  const s760 = await ensureWebp(heroSrc, hero760, 760, 570, 68);
  console.log(`Hero: 560=${s560} KiB, 760=${s760} KiB`);

  // 2. Studio Gallery Photos
  const photoDirs = [
    join(ROOT, 'public/assets/photos/transformer'),
    join(ROOT, 'public/assets/photos/lounge'),
  ];

  let maxThumb = 0;
  for (const dir of photoDirs) {
    const entries = await readdir(dir);
    for (const file of entries.sort()) {
      if (!/^DSC\d+\.jpg$/i.test(file)) continue;
      const srcPath = join(dir, file);
      const base = basename(file, extname(file));
      const thumbSize = await ensureWebp(srcPath, join(dir, `${base}-thumb.webp`), 280, 158, 75);
      const mdSize = await ensureWebp(srcPath, join(dir, `${base}-md.webp`), 800, 450, 80);
      const lgSize = await ensureWebp(srcPath, join(dir, `${base}-lg.webp`), 1440, 810, 82);
      maxThumb = Math.max(maxThumb, parseFloat(thumbSize));
      console.log(`${base}: thumb=${thumbSize} KiB, md=${mdSize} KiB, lg=${lgSize} KiB`);
    }
  }
  console.log(`Max thumb size: ${maxThumb.toFixed(1)} KiB`);

  // 3. Portfolio Case Images
  const casesDir = join(ROOT, 'public/assets/cases');
  for (const name of ['case-vk.png', 'case-rutube.png', 'case-youtube.png']) {
    const srcPath = join(casesDir, name);
    const base = basename(name, extname(name));
    const c640 = await ensureWebp(srcPath, join(casesDir, `${base}-640.webp`), 640, 400, 80);
    const c800 = await ensureWebp(srcPath, join(casesDir, `${base}-800.webp`), 800, 500, 82);
    console.log(`${base}: 640=${c640} KiB, 800=${c800} KiB`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
