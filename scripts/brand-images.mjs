// Generates favicons, the schema logo and the Open Graph image from the
// official brand artwork. Run: node scripts/brand-images.mjs
import sharp from 'sharp';
import path from 'node:path';
import { readFile } from 'node:fs/promises';

const root = path.resolve(import.meta.dirname, '..');
const p = (...a) => path.join(root, ...a);

// official full emblem (white background) -> transparent background
const src = sharp(p('brand-originals', 'Census Bold WHITE.png')).ensureAlpha();
const { data, info } = await src.raw().toBuffer({ resolveWithObject: true });
for (let i = 0; i < data.length; i += 4) {
  if (data[i] > 244 && data[i + 1] > 244 && data[i + 2] > 244) data[i + 3] = 0;
}
const emblem = await sharp(data, { raw: info }).trim().png().toBuffer();

async function icon(size, file, pad = 0.16) {
  const inner = Math.round(size * (1 - pad * 2));
  const art = await sharp(emblem).resize({ width: inner, height: inner, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: '#080808' } })
    .composite([{ input: art, gravity: 'centre' }]).png().toFile(p('public', file));
}
await icon(48, 'favicon-48.png', 0.1);
await icon(192, 'favicon-192.png', 0.14);
await icon(180, 'apple-touch-icon.png', 0.16);
await icon(512, 'logo.png', 0.16);

// Open Graph image: 1200x630, black, official logo + tagline set in Anton
const anton = (await readFile(p('node_modules/@fontsource/anton/files/anton-latin-400-normal.woff'))).toString('base64');
const logo = await sharp(p('src/assets/brand/logo-on-dark.png')).resize({ width: 300 }).toBuffer();
// left part of the emblem, cropped so it fits inside the 1200x630 canvas
const arcsFull = await sharp(emblem).resize({ height: 620 }).modulate({ brightness: 0.75 }).png().toBuffer();
const arcs = await sharp(arcsFull).extract({ left: 0, top: 0, width: 470, height: 620 }).toBuffer();
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <style>@font-face{font-family:A;src:url(data:font/woff;base64,${anton}) format('woff');}
  .h{font-family:A,Impact,sans-serif;font-size:118px;fill:#fff;letter-spacing:.5px}
  .m{font-family:Consolas,monospace;font-size:19px;fill:#c3a0d6;letter-spacing:3px}</style>
  <text x="70" y="330" class="h">MARKETING SMARTER.</text>
  <text x="70" y="448" class="h" fill="#9054a8" style="fill:#9054a8">GROWING FASTER.</text>
  <rect x="70" y="500" width="150" height="3" fill="#9054a8"/>
  <text x="70" y="556" class="m">DIGITAL MARKETING / CREATIVE / GROWTH SYSTEMS</text>
</svg>`;
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#080808' } })
  .composite([
    { input: arcs, left: 730, top: 5, blend: 'over' },
    { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g" x1="0" x2="1"><stop offset=".45" stop-color="#080808"/><stop offset="1" stop-color="#080808" stop-opacity=".35"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/></svg>`), left: 0, top: 0 },
    { input: logo, left: 70, top: 70 },
    { input: Buffer.from(svg), left: 0, top: 0 },
  ]).png({ compressionLevel: 9 }).toFile(p('public', 'og.png'));
console.log('brand images written');
