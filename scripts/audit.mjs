// Release audit against the built site (dist/) and a running preview server.
//   node scripts/audit.mjs links     broken links, anchors, SEO tags, JSON-LD, alt text (reads dist/)
//   node scripts/audit.mjs form      contact form: validation, success, and every failure path
//   node scripts/audit.mjs misc      mobile menu, keyboard, reduced motion, no JavaScript
//   node scripts/audit.mjs a11y      axe-core (WCAG 2.1 A/AA + best practice) on every page, desktop + mobile
import { chromium } from 'playwright-core';
import { readFile, readdir, mkdir } from 'node:fs/promises';
import { existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const BASE = process.env.QA_BASE || 'http://127.0.0.1:4321';
const root = path.resolve(import.meta.dirname, '..');
const dist = path.join(root, 'dist');
const qa = path.join(root, 'qa');
await mkdir(qa, { recursive: true });
const mode = process.argv[2];
const ORIGIN = 'https://censusbold.co.zw';

async function links() {
  const files = (await readdir(dist, { recursive: true })).filter((f) => f.endsWith('.html'));
  const problems = [], external = new Set();
  let checked = 0;
  const exists = (p) => { const f = path.join(dist, decodeURIComponent(p)); return (existsSync(f) && statSync(f).isFile()) || existsSync(path.join(f, 'index.html')); };
  for (const f of files) {
    const html = await readFile(path.join(dist, f), 'utf8');
    const page = '/' + f.replace(/\\/g, '/').replace(/index\.html$/, '');
    const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    const urls = [...html.matchAll(/\s(?:href|src|poster|data-src|action)="([^"]*)"/g)].map((m) => m[1]);
    for (const m of html.matchAll(/\ssrcset="([^"]*)"/g)) urls.push(...m[1].split(',').map((s) => s.trim().split(/\s+/)[0]));
    for (const m of html.matchAll(/property="og:image" content="([^"]*)"/g)) urls.push(m[1]);
    for (let u of urls) {
      u = u.replace(/&amp;/g, '&').replace(/&#38;/g, '&');
      if (!u || u.startsWith('data:')) continue;
      if (/^(mailto:|tel:)/.test(u)) { external.add(u); continue; }
      if (/^https?:\/\//.test(u)) {
        if (!u.startsWith(ORIGIN)) { external.add(u.split('?')[0]); continue; }
        u = u.slice(ORIGIN.length) || '/';
      }
      if (u.startsWith('#')) { if (u.length > 1 && !ids.has(u.slice(1))) problems.push(`${page}: missing anchor ${u}`); continue; }
      const p = u.split('#')[0].split('?')[0];
      if (p.startsWith('/api/')) continue;
      checked++;
      if (!exists(p)) problems.push(`${page}: broken ${u}`);
      else if (!/\.[a-z0-9]+$/i.test(p) && !p.endsWith('/')) problems.push(`${page}: missing trailing slash ${u}`);
    }
    const need = {
      title: /<title>[^<]{10,}<\/title>/, description: /<meta name="description" content="[^"]{45,}"/,
      canonical: /<link rel="canonical" href="https:\/\/censusbold\.co\.zw\//, 'og:image': /property="og:image"/, h1: /<h1[\s>]/, lang: /<html lang="en"/,
    };
    const noindex = /<meta name="robots" content="noindex"/.test(html);
    for (const [k, re] of Object.entries(need)) if (!re.test(html) && !(noindex && k === 'canonical')) problems.push(`${page}: missing ${k}`);
    for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch { problems.push(`${page}: invalid JSON-LD`); } }
    if (/\[PLACEHOLDER|Lorem ipsum|TODO:/.test(html)) problems.push(`${page}: placeholder text`);
    for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\salt="/.test(m[0])) problems.push(`${page}: img without alt`);
  }
  for (const f of ['robots.txt', 'sitemap-index.xml', 'sitemap-0.xml', 'og.png', 'logo.png', 'favicon-48.png', 'apple-touch-icon.png', '_headers', '_redirects']) if (!existsSync(path.join(dist, f))) problems.push(`missing dist/${f}`);
  console.log(`links: ${files.length} pages, ${checked} internal references checked, ${problems.length} problems`);
  problems.forEach((p) => console.log('  ' + p));
  console.log('external targets:', [...external].sort().join(' | '));
}

const hiddenCount = () => [...document.querySelectorAll('[data-reveal],[data-clip],[data-split]')].filter((el) => {
  const s = getComputedStyle(el);
  return s.opacity === '0' || s.visibility === 'hidden' || (el.hasAttribute('data-clip') && s.clipPath !== 'none' && !/inset\(0(px)?\)/.test(s.clipPath));
}).length;

// Wait until reveal animations have finished (max 20 s) before measuring, so
// text is not judged mid-fade. Content that never appears still fails.
async function settle(page, max = 20000) {
  await page.waitForTimeout(1500);
  const t0 = Date.now();
  while (Date.now() - t0 < max) {
    const busy = await page.evaluate(() => {
      const hidden = [...document.querySelectorAll('[data-reveal],[data-clip],[data-split]')].some((el) => {
        const s = getComputedStyle(el);
        return s.opacity !== '1' || s.visibility === 'hidden';
      });
      return hidden || document.getAnimations().some((a) => a instanceof CSSTransition && a.playState === 'running');
    });
    if (!busy) return;
    await page.waitForTimeout(400);
  }
}

async function form(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const run = async (name, route, fill = true) => {
    const page = await ctx.newPage();
    let posted = 0;
    await page.route('**/api/contact', (r) => { posted++; return route(r); });
    await page.goto(BASE + '/contact/?service=Growth%20Systems', { waitUntil: 'load' });
    await page.waitForTimeout(1200);
    const preselected = await page.inputValue('#projectType');
    if (fill) { await page.fill('#name', 'Test Person'); await page.fill('#email', 'test@example.com'); await page.fill('#message', 'We would like help planning a product launch campaign.'); }
    await page.click('[data-submit]');
    await page.waitForTimeout(1500);
    const st = await page.evaluate(() => {
      const s = document.querySelector('[data-status]');
      return { state: s.className.replace('form__status', '').trim() || 'none', text: s.textContent, nameAfter: document.querySelector('#name').value, fieldErrors: [...document.querySelectorAll('.field__err')].map((e) => e.textContent).filter(Boolean), focus: document.activeElement?.id || document.activeElement?.className };
    });
    console.log(`form/${name}:`, JSON.stringify({ posted, preselected, ...st }));
    await page.close();
  };
  const j = (status, body) => (r) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
  await run('empty submit', j(200, { ok: true }), false);
  await run('server confirms', j(200, { ok: true }));
  await run('server 503', j(503, { ok: false, error: 'The enquiry form is not available right now.' }));
  await run('server 400 with field', j(400, { ok: false, error: 'Please check the highlighted fields.', fields: { email: 'Please enter a valid email address.' } }));
  await run('network failure', (r) => r.abort());
  await run('200 but not JSON', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<html>ok</html>' }));
  await run('preview server (no function)', (r) => r.continue());
  await ctx.close();
}

async function misc(browser) {
  // mobile menu
  let ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  let page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  const menu = () => page.evaluate(() => ({ open: document.querySelector('[data-menu]').classList.contains('is-open'), expanded: document.querySelector('[data-menu-toggle]').getAttribute('aria-expanded'), inert: document.querySelector('[data-menu]').hasAttribute('inert'), focusInMenu: !!document.activeElement?.closest('[data-menu]') }));
  await page.click('[data-menu-toggle]'); await page.waitForTimeout(1300);
  console.log('menu/opened:', JSON.stringify(await menu()));
  await page.screenshot({ path: path.join(qa, 'menu-390.png') });
  await page.keyboard.press('Escape'); await page.waitForTimeout(900);
  console.log('menu/after Escape:', JSON.stringify(await menu()));
  await page.click('[data-menu-toggle]'); await page.waitForTimeout(1200);
  await page.click('.menu__list a[href="/work/"]');
  await page.waitForURL('**/work/', { timeout: 8000 }).then(() => console.log('menu/link navigates: ok ->', page.url())).catch(() => console.log('menu/link navigates: FAILED', page.url()));
  await ctx.close();

  // keyboard: first Tab lands on the skip link
  ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'load' }); await page.waitForTimeout(1200);
  await page.keyboard.press('Tab');
  console.log('keyboard/first tab stop:', await page.evaluate(() => `${document.activeElement.className} "${document.activeElement.textContent.trim()}"`));
  await ctx.close();

  // reduced motion: nothing hidden without scrolling, no smooth scroll, static hero frame
  ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  for (const url of ['/', '/services/digital-marketing/', '/work/census-bold-launch-film/']) {
    page = await ctx.newPage();
    await page.goto(BASE + url, { waitUntil: 'load' }); await page.waitForTimeout(2000);
    const r = await page.evaluate((fn) => ({ motionClass: document.documentElement.classList.contains('motion'), lenis: document.documentElement.classList.contains('lenis'), hidden: new Function(`return (${fn})()`)(), webgl: document.querySelector('.hero')?.classList.contains('is-webgl') ?? null, pinned: !!document.querySelector('.pin-spacer') }), hiddenCount.toString());
    console.log(`reduced-motion ${url}:`, JSON.stringify(r));
    if (url === '/') await page.screenshot({ path: path.join(qa, 'reduced-1440.png') });
    await page.close();
  }
  await ctx.close();

  // no JavaScript: content readable, service panels open
  ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false, isMobile: true });
  page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'load' }); await page.waitForTimeout(800);
  const nojs = await page.evaluate((fn) => ({ hidden: new Function(`return (${fn})()`)(), serviceLinksVisible: [...document.querySelectorAll('.svc__copy .link')].filter((a) => a.getBoundingClientRect().height > 0 && getComputedStyle(a).visibility === 'visible').length, overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 }), hiddenCount.toString());
  console.log('no-js /:', JSON.stringify(nojs));
  await ctx.close();
}

async function a11y(browser) {
  const axe = await readFile(require.resolve('axe-core/axe.min.js'), 'utf8');
  const xml = await readFile(path.join(dist, 'sitemap-0.xml'), 'utf8');
  const pages = [...xml.matchAll(/<loc>https:\/\/censusbold\.co\.zw([^<]*)<\/loc>/g)].map((m) => m[1]).concat('/404.html');
  const agg = {};
  let runs = 0;
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 800, hasTouch: w < 800 });
    const queue = [...pages];
    const worker = async () => {
      for (let url; (url = queue.shift()); ) {
        const page = await ctx.newPage();
        await page.goto(BASE + url, { waitUntil: 'load' });
        await page.waitForTimeout(1500);
        const total = await page.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y < total; y += Math.round(h * 0.8)) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(120); }
        await settle(page);
        await page.addScriptTag({ content: axe });
        const res = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] } }));
        runs++;
        for (const v of res.violations) {
          const k = `[${v.impact}] ${v.id}: ${v.help}`;
          const n = v.nodes[0];
          (agg[k] ??= []).push(`${url}@${w} x${v.nodes.length} ${n.target.join(' ')}${v.id === 'color-contrast' ? ' :: ' + (n.any[0]?.message || '').slice(0, 130) : ''}`);
        }
        await page.close();
      }
    };
    await Promise.all(Array.from({ length: 3 }, worker));
    await ctx.close();
  }
  const keys = Object.keys(agg);
  console.log(`a11y: ${runs} page runs, ${keys.length} distinct rule violations`);
  for (const k of keys) { console.log('\n' + k + `  (${agg[k].length} page runs)`); agg[k].slice(0, 5).forEach((s) => console.log('   ' + s)); }
}

if (mode === 'links') await links();
else {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  if (mode === 'form') await form(browser);
  if (mode === 'misc') await misc(browser);
  if (mode === 'a11y') await a11y(browser);
  await browser.close();
}
