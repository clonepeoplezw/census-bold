/**
 * Site-wide motion + interaction system. Loaded on every page.
 *
 *  - Lenis smooth scrolling, driven by the GSAP ticker (one RAF loop)
 *  - header state, fullscreen menu, page curtain transitions
 *  - declarative reveals:   [data-reveal]  fade/translate   (CSS, via IO)
 *                           [data-clip]    clip-path wipe   (CSS, via IO)
 *                           [data-split]   masked line/char typography (GSAP SplitText)
 *                           [data-parallax="0.2"]  scroll parallax
 *                           [data-draw]    SVG stroke draw-on
 *
 * Page-specific choreography lives in its own module (home.ts, ...), and can
 * await `ready` to get the shared gsap/ScrollTrigger/lenis instances.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { initTracking } from './track';

gsap.registerPlugin(ScrollTrigger, SplitText);

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
export let lenis: Lenis | null = null;
export { gsap, ScrollTrigger, SplitText };

const root = document.documentElement;

/* ---------------- smooth scroll ---------------- */
function initScroll() {
  if (reduced) return;
  lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, anchors: { offset: -72 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------------- header ---------------- */
function initHeader() {
  const hdr = document.querySelector<HTMLElement>('[data-header]');
  if (!hdr) return;
  let last = scrollY;
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = scrollY;
    hdr.classList.toggle('is-solid', y > 24);
    const goingDown = y > last + 4;
    const goingUp = y < last - 4;
    if (y > 600 && goingDown) hdr.classList.add('is-hidden');
    else if (goingUp || y <= 600) hdr.classList.remove('is-hidden');
    if (goingDown || goingUp) last = y;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  hdr.addEventListener('focusin', () => hdr.classList.remove('is-hidden'));
  update();
}

/* ---------------- fullscreen menu ---------------- */
function initMenu() {
  const menu = document.querySelector<HTMLElement>('[data-menu]');
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const label = document.querySelector<HTMLElement>('[data-menu-label]');
  if (!menu || !toggle) return;

  const setOpen = (open: boolean) => {
    menu.classList.toggle('is-open', open);
    menu.toggleAttribute('inert', !open);
    toggle.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'Close' : 'Menu';
    root.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) lenis?.stop(); else lenis?.start();
    if (open) menu.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
  };
  const isOpen = () => menu.classList.contains('is-open');

  toggle.addEventListener('click', () => setOpen(!isOpen()));
  menu.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) setOpen(false); });
  addEventListener('keydown', (e) => {
    if (!isOpen()) return;
    if (e.key === 'Escape') { setOpen(false); toggle.focus(); return; }
    if (e.key !== 'Tab') return;
    // focus trap: menu links + the toggle button
    const items = [toggle, ...menu.querySelectorAll<HTMLElement>('a, button')];
    const first = items[0], lastEl = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
  });
  matchMedia('(min-width: 1100px)').addEventListener('change', (e) => { if (e.matches && isOpen()) setOpen(false); });
}

/* ---------------- page transitions ---------------- */
function initTransitions() {
  if (reduced) return;
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname) return; // same page / hash link
    if (/\.[a-z0-9]{2,5}$/i.test(url.pathname)) return; // file download
    e.preventDefault();
    root.classList.add('is-leaving');
    setTimeout(() => { location.href = url.href; }, 480);
  });
}

/* ---------------- declarative reveals ---------------- */
function initReveals() {
  const els = document.querySelectorAll<HTMLElement>('[data-reveal], [data-clip]');
  if (reduced || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      en.target.classList.add('is-in');
      io.unobserve(en.target);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
  const show = (el: Element) => requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-in')));
  // Clip-path wipes hide the element completely, and a fully clipped element
  // never reports as intersecting. Those are revealed from their layout
  // position on scroll instead of by the observer.
  let clipped: HTMLElement[] = [];
  els.forEach((el) => {
    const d = el.dataset.delay;
    if (d) el.style.setProperty('--d', `${d}s`);
    // already on screen at load (hero, page heads): play now, no scrolling needed
    if (el.getBoundingClientRect().top < innerHeight) { show(el); return; }
    if (el.hasAttribute('data-clip')) clipped.push(el);
    else io.observe(el);
  });
  let clipTick = false;
  const checkClipped = () => {
    clipTick = false;
    clipped = clipped.filter((el) => {
      if (el.getBoundingClientRect().top > innerHeight * 0.9) return true;
      el.classList.add('is-in');
      return false;
    });
    if (!clipped.length) removeEventListener('scroll', onClipScroll);
  };
  const onClipScroll = () => { if (!clipTick) { clipTick = true; requestAnimationFrame(checkClipped); } };
  if (clipped.length) addEventListener('scroll', onClipScroll, { passive: true });
  // the last few percent of a page can never cross the observer margin
  const atEnd = () => {
    if (scrollY + innerHeight < document.documentElement.scrollHeight - 8) return;
    els.forEach((el) => el.classList.add('is-in'));
    removeEventListener('scroll', atEnd);
  };
  addEventListener('scroll', atEnd, { passive: true });
}

/**
 * Masked typography. data-split="lines" (default) | "chars" | "words".
 * data-split-now  -> play on load (hero) instead of on scroll.
 * data-split-delay="0.2"
 */
function initSplits() {
  const els = gsap.utils.toArray<HTMLElement>('[data-split]');
  if (!els.length) return;
  if (reduced) { els.forEach((el) => el.classList.add('is-split')); return; }

  const split = (el: HTMLElement) => {
    const mode = el.dataset.split || 'lines';
    const now = el.hasAttribute('data-split-now');
    const delay = parseFloat(el.dataset.splitDelay || '0');
    let played = false;

    // SplitText labels the element with aria-label, which is only valid on
    // headings and other named roles. Plain text (p, span) is left unlabelled;
    // a character split inside a labelled heading is hidden from assistive tech.
    const heading = /^H[1-6]$/.test(el.tagName);
    const aria = heading ? 'auto' : mode === 'chars' ? 'hidden' : 'none';

    SplitText.create(el, {
      aria,
      type: mode === 'chars' ? 'lines,words,chars' : 'lines,words',
      mask: 'lines',
      linesClass: 'split-line',
      autoSplit: true,
      onSplit(self) {
        el.classList.add('is-split');
        const targets = mode === 'chars' ? self.chars : mode === 'words' ? self.words : self.lines;
        if (played) return; // re-split after resize: leave text in place
        const tween = gsap.from(targets, {
          yPercent: 115,
          duration: mode === 'chars' ? 0.9 : 1.15,
          ease: 'expo.out',
          stagger: mode === 'chars' ? 0.018 : mode === 'words' ? 0.03 : 0.09,
          delay,
          paused: !now,
          onComplete: () => { played = true; },
        });
        if (now) return tween;
        ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => tween.play() });
        return tween;
      },
    });
  };

  // Every heading is split at load. Splitting lazily was tried and reverted:
  // unsplit headings stay hidden, which removes them from the accessibility
  // tree until they are scrolled to.
  els.forEach(split);
}

function initParallax() {
  if (reduced) return;
  gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
    const amt = parseFloat(el.dataset.parallax || '0.15');
    gsap.fromTo(el, { yPercent: -amt * 100 }, {
      yPercent: amt * 100, ease: 'none',
      scrollTrigger: { trigger: el.parentElement || el, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

function initDraw() {
  const paths = gsap.utils.toArray<SVGGeometryElement>('[data-draw]');
  paths.forEach((p) => {
    const len = p.getTotalLength();
    if (reduced) return;
    gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(p, {
      strokeDashoffset: 0, duration: 1.8, ease: 'power3.inOut',
      scrollTrigger: { trigger: p.closest('svg') || p, start: 'top 80%', once: true },
    });
  });
}

/* ---------------- lazy video: only load when near viewport ---------------- */
function initLazyVideo() {
  const vids = document.querySelectorAll<HTMLVideoElement>('video[data-lazy]');
  if (!vids.length) return;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      const v = en.target as HTMLVideoElement;
      if (en.isIntersecting) {
        if (!v.src && v.dataset.src) v.src = v.dataset.src;
        if (v.hasAttribute('data-autoplay') && !reduced && !conn?.saveData) v.play().catch(() => {});
      } else if (!v.paused && v.hasAttribute('data-autoplay')) v.pause();
    }
  }, { rootMargin: '200px' });
  vids.forEach((v) => io.observe(v));
}

/* ---------------- hover / focus video previews ---------------- */
function initHoverVideo() {
  document.querySelectorAll<HTMLElement>('[data-hover-video]').forEach((el) => {
    const v = el.querySelector<HTMLVideoElement>('video');
    if (!v || reduced) return;
    const play = () => {
      if (!v.src && v.dataset.src) v.src = v.dataset.src;
      v.play().then(() => el.classList.add('is-playing')).catch(() => {});
    };
    const stop = () => { v.pause(); el.classList.remove('is-playing'); };
    el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') play(); });
    el.addEventListener('pointerleave', stop);
    el.addEventListener('focus', play);
    el.addEventListener('blur', stop);
  });
}

/* ---------------- closing CTA: the form opens as you arrive ---------------- */
function initCta() {
  const cta = document.querySelector<HTMLElement>('[data-cta]');
  if (!cta || reduced) return;
  const st = { trigger: cta, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 };
  gsap.fromTo(cta.querySelector('.aperture__half--l'), { x: 0 }, { x: -46, ease: 'none', scrollTrigger: st });
  gsap.fromTo(cta.querySelector('.aperture__half--r'), { x: 0 }, { x: 46, ease: 'none', scrollTrigger: st });
}

/* ---------------- boot ---------------- */
function boot() {
  window.__cbMotion = true;
  initScroll();
  initHeader();
  initMenu();
  initTransitions();
  initReveals();
  initParallax();
  initDraw();
  initLazyVideo();
  initHoverVideo();
  initCta();
  initTracking();
}
boot();

/** Resolves once fonts are loaded and text splits are measured. */
export const ready: Promise<void> = (document.fonts?.ready ?? Promise.resolve())
  .catch(() => {})
  .then(() => { initSplits(); ScrollTrigger.refresh(); });
