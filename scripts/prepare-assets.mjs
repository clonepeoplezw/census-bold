// One-off asset preparation: reads the ORIGINAL brand files (never modified)
// and writes web-ready derivatives into src/assets and public/.
// Run: node scripts/prepare-assets.mjs
import sharp from 'sharp';
import { mkdir, copyFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const HOME = 'C:/Users/Valentine Bonde';
const SRC = {
  logoDark: `${HOME}/Desktop/ASD/Census Bold/Asserts/Census Bold Logo.png`,
  emblemHalf: `${HOME}/Desktop/ASD/Census Bold/Asserts/Census Bold Logol.png`,
  emblemFull: `${HOME}/Desktop/ASD/Census Bold/Asserts/Census Bold WHITE.png`,
  film: `${HOME}/Desktop/ASD/Census Bold/Videos/Census Bold.mp4`,
  flyerDark: `${HOME}/Desktop/ASD/Census Bold/Fliers/Sept 3.png`,
  flyerLight: `${HOME}/Desktop/ASD/Census Bold/Fliers/sept 3a.png`,
};
const root = path.resolve(import.meta.dirname, '..');
const out = (...p) => path.join(root, ...p);

await mkdir(out('brand-originals'), { recursive: true });
await mkdir(out('src/assets/brand'), { recursive: true });
await mkdir(out('src/assets/work'), { recursive: true });
await mkdir(out('public/media'), { recursive: true });

// keep untouched copies of the originals inside the project
for (const [k, f] of Object.entries(SRC)) {
  if (k === 'film') continue;
  await copyFile(f, out('brand-originals', path.basename(f)));
}

// --- logo: trim to artwork; derive the on-dark version by turning the ink
// wordmark white while leaving the purple emblem untouched (matches the
// official black-background logo).
const INK = [0x22, 0x0b, 0x2c];
async function logo() {
  const trimmed = await sharp(SRC.logoDark).trim({ threshold: 1 }).toBuffer();
  const meta = await sharp(trimmed).metadata();
  console.log('logo trimmed', meta.width, meta.height, 'alpha', meta.hasAlpha);
  await sharp(trimmed).resize({ width: 1200 }).png({ compressionLevel: 9 }).toFile(out('src/assets/brand/logo-on-light.png'));

  const { data, info } = await sharp(trimmed).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let opaque = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] > 250) opaque++;
    const d = Math.abs(data[i] - INK[0]) + Math.abs(data[i + 1] - INK[1]) + Math.abs(data[i + 2] - INK[2]);
    if (d < 24) { data[i] = 255; data[i + 1] = 255; data[i + 2] = 255; }
  }
  console.log('opaque ratio', (opaque / (data.length / 4)).toFixed(3));
  await sharp(data, { raw: info }).resize({ width: 1200 }).png({ compressionLevel: 9 }).toFile(out('src/assets/brand/logo-on-dark.png'));
}

async function emblems() {
  for (const [name, f] of [['emblem-half', SRC.emblemHalf], ['emblem-full', SRC.emblemFull]]) {
    const m = await sharp(f).metadata();
    let img = sharp(f);
    const t = await img.trim({ threshold: 1 }).toBuffer();
    const tm = await sharp(t).metadata();
    console.log(name, 'alpha', m.hasAlpha, tm.width, tm.height);
    await sharp(t).resize({ width: 800 }).png({ compressionLevel: 9 }).toFile(out(`src/assets/brand/${name}.png`));
  }
}

async function flyers() {
  await sharp(SRC.flyerDark).resize({ width: 1400 }).webp({ quality: 86 }).toFile(out('src/assets/work/flyer-dark.webp'));
  await sharp(SRC.flyerLight).resize({ width: 1400 }).webp({ quality: 86 }).toFile(out('src/assets/work/flyer-light.webp'));
}

function film() {
  const ff = (args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' });
  // full film, with sound, for the project page (user-initiated playback)
  ff(['-i', SRC.film, '-vf', 'scale=1280:-2', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', out('public/media/census-bold-film.mp4')]);
  // short silent preview loop for hover / gallery
  ff(['-ss', '10', '-t', '8', '-i', SRC.film, '-an', '-vf', 'scale=960:-2,fps=24', '-c:v', 'libx264', '-preset', 'slow', '-crf', '30',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out('public/media/census-bold-film-preview.mp4')]);
  for (const [t, n] of [['13', 'film-still-1'], ['31', 'film-still-2'], ['44', 'film-still-3'], ['51', 'film-still-4']]) {
    ff(['-ss', t, '-i', SRC.film, '-frames:v', '1', '-vf', 'scale=1600:-2', out(`src/assets/work/${n}.png`)]);
  }
}

await logo();
await emblems();
await flyers();
film();
console.log('done');
