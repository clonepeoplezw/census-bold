/** Homepage choreography. Shared instances come from motion.ts. */
import { gsap, ScrollTrigger, SplitText, ready, reduced, finePointer } from './motion';
import { track } from './track';

/* ---------------- hero: lazy WebGL scene ---------------- */
async function initHero() {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const canvas = document.querySelector<HTMLCanvasElement>('[data-hero-canvas]');
  if (!hero || !canvas) return;

  // typography drifts apart as the form opens
  if (!reduced) {
    gsap.utils.toArray<HTMLElement>('[data-hero-line]').forEach((line) => {
      const dir = parseFloat(line.dataset.heroLine || '1');
      gsap.to(line, { xPercent: dir * 7, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    });
  }

  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (conn?.saveData) return; // keep the static fallback on data-saver

  try {
    const { createAperture, supportsWebGL } = await import('../three/aperture');
    if (!supportsWebGL()) return;
    const scene = createAperture(canvas, { reduced, onReady: () => hero.classList.add('is-webgl') });
    canvas.addEventListener('aperture:lost', () => hero.classList.remove('is-webgl'));
    if (reduced) return;
    gsap.to(scene.state, { intro: 1, duration: 2.8, ease: 'power2.out', delay: 0.15 });
    ScrollTrigger.create({
      trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6,
      onUpdate: (self) => { scene.state.scroll = self.progress; },
    });
    addEventListener('pagehide', () => scene.destroy(), { once: true });
  } catch (err) {
    console.warn('[census-bold] 3D hero unavailable, using static fallback.', err);
  }
}

/* ---------------- central idea: words light up with scroll ---------------- */
function initIdea() {
  const el = document.querySelector<HTMLElement>('[data-idea]');
  if (!el || reduced) return;
  SplitText.create(el, {
    type: 'words', autoSplit: true,
    onSplit(self) {
      // Words start as a readable grey (3.7:1 on black, enough for text this
      // size) and light up to white, or to purple for the turn of the sentence.
      return gsap.fromTo(self.words, { color: '#6b6b6b' }, {
        color: (_i: number, w: Element) => (w.closest('.idea__turn') ? '#9054a8' : '#ffffff'), ease: 'none', stagger: 0.08,
        scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 48%', scrub: 0.4 },
      });
    },
  });
}

/* ---------------- interactive services ---------------- */
function initServices() {
  const root = document.querySelector<HTMLElement>('[data-svc]');
  if (!root) return;
  const items = [...root.querySelectorAll<HTMLElement>('[data-svc-item]')];
  const desktop = matchMedia('(min-width: 1000px)');

  const activate = (item: HTMLElement | null) => {
    items.forEach((it) => {
      const on = it === item;
      if (it.classList.contains('is-active') === on) return;
      it.classList.toggle('is-active', on);
      it.querySelector('[data-svc-head]')?.setAttribute('aria-expanded', String(on));
      if (on) track('service_interaction', { service: it.querySelector('.svc__name')?.textContent || '' });
    });
  };

  items.forEach((item) => {
    const head = item.querySelector<HTMLButtonElement>('[data-svc-head]')!;
    // click / tap / keyboard: desktop always keeps one open; mobile toggles
    head.addEventListener('click', () => {
      if (desktop.matches) activate(item);
      else activate(item.classList.contains('is-active') ? null : item);
    });
    if (finePointer) head.addEventListener('pointerenter', () => { if (desktop.matches) activate(item); });
    head.addEventListener('focus', () => { if (desktop.matches) activate(item); });
  });
  desktop.addEventListener('change', (e) => { if (e.matches && !root.querySelector('.is-active')) activate(items[0]); });

  // visuals only animate once the section is on screen
  const first = items[0];
  if (!reduced && first.classList.contains('is-active')) {
    first.classList.remove('is-active');
    ScrollTrigger.create({ trigger: root, start: 'top 75%', once: true, onEnter: () => { if (!root.querySelector('.is-active')) first.classList.add('is-active'); } });
  }
}

/* ---------------- selected work: pinned horizontal gallery ---------------- */
function initWork() {
  const section = document.querySelector<HTMLElement>('[data-work]');
  const pin = document.querySelector<HTMLElement>('[data-work-pin]');
  const track_ = document.querySelector<HTMLElement>('[data-work-track]');
  const scroller = document.querySelector<HTMLElement>('[data-work-scroller]');
  const bar = document.querySelector<HTMLElement>('[data-work-progress]');
  if (!section || !pin || !track_ || !scroller) return;

  const mm = gsap.matchMedia();
  mm.add('(min-width: 1000px) and (prefers-reduced-motion: no-preference)', () => {
    scroller.removeAttribute('tabindex');
    const dist = () => Math.max(0, track_.scrollWidth - innerWidth);
    const tween = gsap.to(track_, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: pin, pin: true, start: 'top top', end: () => `+=${dist()}`, scrub: 0.5, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: (self) => { if (bar) bar.style.transform = `scaleX(${Math.max(0.04, self.progress)})`; },
      },
    });
    // keyboard users: when a card receives focus, scroll the page to bring it in
    const onFocus = (e: FocusEvent) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>('.wcard');
      const st = tween.scrollTrigger;
      if (!card || !st) return;
      const p = gsap.utils.clamp(0, 1, (card.offsetLeft - innerWidth * 0.1) / (dist() || 1));
      scrollTo({ top: st.start + (st.end - st.start) * p });
    };
    track_.addEventListener('focusin', onFocus);
    return () => { track_.removeEventListener('focusin', onFocus); scroller.setAttribute('tabindex', '0'); gsap.set(track_, { clearProps: 'x' }); };
  });

  // mobile / reduced motion: native swipe, progress from scrollLeft
  scroller.addEventListener('scroll', () => {
    if (!bar) return;
    const max = scroller.scrollWidth - scroller.clientWidth;
    if (max > 0) bar.style.transform = `scaleX(${Math.max(0.04, scroller.scrollLeft / max)})`;
  }, { passive: true });
}

/* ---------------- approach: connected line fills as stages arrive ---------------- */
function initFlow() {
  const flow = document.querySelector<HTMLElement>('[data-flow]');
  const line = document.querySelector<HTMLElement>('[data-flow-line]');
  if (!flow || !line) return;
  const steps = gsap.utils.toArray<HTMLElement>('[data-flow-step]');
  if (reduced) { steps.forEach((s) => s.classList.add('is-on')); return; }

  const horizontal = () => matchMedia('(min-width: 1000px)').matches;
  ScrollTrigger.create({
    trigger: flow, start: 'top 72%', end: 'bottom 62%', scrub: 0.5,
    onUpdate(self) {
      const p = self.progress;
      line.style.transform = horizontal() ? `scaleX(${p})` : `scaleY(${p})`;
      steps.forEach((s, i) => s.classList.toggle('is-on', p >= i / steps.length + 0.02));
    },
  });
}

initHero();
initServices();
ready.then(() => {
  initIdea();
  initWork();
  initFlow();
  ScrollTrigger.refresh();
});
