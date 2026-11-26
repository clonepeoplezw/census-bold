// Browser QA against a running preview server (npm run preview).
//   node scripts/qa.mjs audit                 all pages x 7 viewports: console errors, failed requests, overflow, headings
//   node scripts/qa.mjs shots <name> <path> <width> <height> <scrollY,scrollY,...>
import { chromium } from 'playwright-core';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';

const BASE = process.env.QA_BASE || 'http://localhost:4321';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const out = path.resolve(import.meta.dirname, '..', 'qa');
await mkdir(out, { recursive: true });

const VIEWPORTS = [[1920, 1080], [1440, 900], [1024, 768], [768, 1024], [430, 932], [390, 844], [375, 667]];

async function pages() {
  const xml = await readFile(path.resolve(out, '..', 'dist', 'sitemap-0.xml'), 'utf8');
  return [...xml.matchAll(/<loc>https:\/\/censusbold\.co\.zw([^<]*)<\/loc>/g)].map((m) => m[1]).concat('/404.html');
}

const browser = await chromium.launch({ executablePath: CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const mode = process.argv[2];

async function open(ctx, url) {
  const page = await ctx.newPage();
  const issues = { console: [], failed: [] };
  // Not from the site: an ad-blocker on this machine injects requests to
  // adblock360.com into every page, and the software GL renderer logs driver notes.
  const NOISE = /adblock360|ERR_CERT_AUTHORITY_INVALID|GL Driver Message/;
  page.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !NOISE.test(m.text())) issues.console.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => issues.console.push(`pageerror: ${e.message}`));
  page.on('response', (r) => { if (r.status() >= 400 && !NOISE.test(r.url())) issues.failed.push(`${r.status()} ${r.url()}`); });
  page.on('requestfailed', (r) => { if (!/\.mp4/.test(r.url()) && !NOISE.test(r.url())) issues.failed.push(`FAILED ${r.url()} ${r.failure()?.errorText}`); });
  await page.goto(BASE + url, { waitUntil: 'load' });
  await page.waitForTimeout(1600);
  return { page, issues };
}

async function scrollThrough(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const vh = page.viewportSize().height;
  for (let y = 0; y < h; y += Math.round(vh * 0.8)) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(140); }
  await settle(page);
}

// Wait until reveal animations have finished (max 20 s) before measuring. The
// test browser renders WebGL in software, so timing varies from run to run; an
// element that never appears still fails once the time is up.
async function settle(page, max = 20000) {
  await page.waitForTimeout(1500);
  const t0 = Date.now();
  while (Date.now() - t0 < max) {
    const busy = await page.evaluate(() => {
      const hidden = [...document.querySelectorAll('[data-reveal],[data-clip],[data-split]')].some((el) => {
        const s = getComputedStyle(el);
        return s.opacity !== '1' || s.visibility === 'hidden' || (el.hasAttribute('data-clip') && s.clipPath !== 'none' && !/inset\(0(px)?( 0(px)?){0,3}\)/.test(s.clipPath));
      });
      return hidden || document.getAnimations().some((a) => a instanceof CSSTransition && a.playState === 'running');
    });
    if (!busy) return;
    await page.waitForTimeout(400);
  }
}

if (mode === 'audit') {
  const list = await pages();
  const report = [];
  for (const [w, h] of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: w < 800, isMobile: w < 800 });
    // four pages at a time per viewport, so the full run finishes in minutes
    const queue = [...list];
    const worker = async () => { for (let url; (url = queue.shift()); ) {
      const { page, issues } = await open(ctx, url);
      await scrollThrough(page);
      const dom = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const clipped = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p); if (o.overflowX !== 'visible' || o.clipPath !== 'none') return true; } return false; };
        const over = [];
        for (const el of document.querySelectorAll('body *')) {
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          if ((r.right > vw + 1.5 || r.left < -1.5) && !clipped(el) && !el.closest('.grain,.curtain,.menu,.hp,.skip,.sr-only')) over.push(`${el.tagName.toLowerCase()}.${String(el.className.baseVal ?? el.className).split(' ')[0]} [${Math.round(r.left)},${Math.round(r.right)}]`);
        }
        const hidden = [...document.querySelectorAll('[data-reveal],[data-clip],[data-split]')].filter((el) => { const s = getComputedStyle(el); return s.opacity === '0' || s.visibility === 'hidden' || (s.clipPath !== 'none' && !/inset\(0(px)?\)|inset\(0px 0px 0px 0px\)/.test(s.clipPath) && el.hasAttribute('data-clip')); }).length;
        const brokenImg = [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src);
        return {
          scrollW: document.documentElement.scrollWidth, vw, over: over.slice(0, 6), hidden, brokenImg,
          h1: document.querySelectorAll('h1').length, title: document.title.length, desc: document.querySelector('meta[name=description]')?.content.length ?? 0,
          webgl: document.querySelector('.hero')?.classList.contains('is-webgl') ?? null,
        };
      });
      const bad = issues.console.length || issues.failed.length || dom.over.length || dom.scrollW > dom.vw + 1 || dom.hidden || dom.brokenImg.length || dom.h1 !== 1;
      report.push({ vp: `${w}x${h}`, url, ...issues, ...dom, bad: !!bad });
      await page.close();
    } };
    await Promise.all(Array.from({ length: 4 }, worker));
    await ctx.close();
    console.log(`viewport ${w}x${h} done`);
  }
  await writeFile(path.join(out, 'audit.json'), JSON.stringify(report, null, 1));
  const bad = report.filter((r) => r.bad);
  console.log(`checked ${report.length} page/viewport combinations, ${bad.length} with findings`);
  const seen = new Set();
  for (const r of bad) {
    const key = JSON.stringify([r.url, r.console, r.failed, r.over, r.hidden, r.brokenImg, r.h1, r.scrollW > r.vw + 1]);
    if (seen.has(key)) { console.log(`  (same at ${r.vp} ${r.url})`); continue; }
    seen.add(key);
    console.log(`\n${r.vp} ${r.url}`);
    if (r.console.length) console.log('  console:', [...new Set(r.console)].slice(0, 5));
    if (r.failed.length) console.log('  failed:', [...new Set(r.failed)].slice(0, 5));
    if (r.over.length || r.scrollW > r.vw + 1) console.log('  overflow:', r.scrollW, '>', r.vw, r.over);
    if (r.hidden) console.log('  still-hidden reveal elements:', r.hidden);
    if (r.brokenImg.length) console.log('  broken images:', r.brokenImg);
    if (r.h1 !== 1) console.log('  h1 count:', r.h1);
  }
  const home = report.filter((r) => r.url === '/');
  console.log('\nwebgl hero active:', home.map((r) => `${r.vp}=${r.webgl}`).join(' '));
  const meta = report.filter((r) => r.vp === '1440x900').map((r) => `${r.url} title=${r.title} desc=${r.desc}`);
  console.log('\nmeta lengths:\n' + meta.join('\n'));
} else if (mode === 'hidden') {
  // node scripts/qa.mjs hidden <path> <width> <height> : list reveal elements that never became visible
  const [, , , url, w, h] = process.argv;
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, hasTouch: +w < 800, isMobile: +w < 800 });
  const { page } = await open(ctx, url);
  await scrollThrough(page);
  console.log(url, `${w}x${h}`, await page.evaluate(() => [...document.querySelectorAll('[data-reveal],[data-clip],[data-split]')].filter((el) => {
    const s = getComputedStyle(el);
    return s.opacity === '0' || s.visibility === 'hidden' || (el.hasAttribute('data-clip') && s.clipPath !== 'none' && !/inset\(0(px)?\)/.test(s.clipPath));
  }).map((el) => {
    const s = getComputedStyle(el); const r = el.getBoundingClientRect();
    return `${el.tagName.toLowerCase()}.${el.className} | attrs=${[...el.attributes].map((a) => a.name).filter((n) => n.startsWith('data-')).join(',')} | opacity=${s.opacity} vis=${s.visibility} clip=${s.clipPath} | top=${Math.round(r.top + scrollY)} h=${Math.round(r.height)} docH=${document.documentElement.scrollHeight} | "${(el.textContent || '').trim().slice(0, 40)}"`;
  })));
} else if (mode === 'shots') {
  const [, , , name, url, w, h, ys = '0'] = process.argv;
  const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, hasTouch: +w < 800, isMobile: +w < 800 });
  const { page, issues } = await open(ctx, url);
  await page.waitForTimeout(2600);
  for (const y of ys.split(',')) {
    // a position can be a pixel offset, "end", or "#id" / "#id+300" (top of that element, plus an offset)
    let target;
    if (y === 'end') target = await page.evaluate(() => document.documentElement.scrollHeight);
    else if (y.startsWith('#')) {
      const [sel, off = '0'] = y.split('+');
      target = await page.evaluate((s) => document.querySelector(s).getBoundingClientRect().top + scrollY, sel) + +off - 70;
    } else target = +y;
    // step towards the target so scroll-driven animation plays as it would for a visitor
    const cur = await page.evaluate(() => scrollY);
    for (let i = 1; i <= 6; i++) { await page.evaluate((v) => scrollTo(0, v), cur + ((target - cur) * i) / 6); await page.waitForTimeout(120); }
    await page.waitForTimeout(1500);
    if (process.env.QA_HOVER) { await page.hover(process.env.QA_HOVER).catch(() => {}); await page.waitForTimeout(1800); }
    await page.screenshot({ path: path.join(out, `${name}-${w}-${y.replace(/[#+]/g, '_')}.png`) });
  }
  console.log('height', await page.evaluate(() => document.documentElement.scrollHeight), issues);
}
await browser.close();
