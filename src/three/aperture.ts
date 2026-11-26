/**
 * "The Aperture": Census Bold hero scene.
 *
 * Concept: the brand's geometry (concentric half-ovals split by a gap) built
 * as a stepped architectural form. On load the tiers are scattered and out of
 * phase (attention without direction) and pull into alignment. Scrolling
 * opens the two halves like doors and moves the camera toward the gap: the
 * opportunity on the other side.
 *
 * The module owns one WebGL canvas. It pauses when off-screen or when the tab
 * is hidden, caps pixel ratio, and disposes every GPU resource on destroy().
 */
import {
  AmbientLight, BufferGeometry, Color, DirectionalLight, EllipseCurve, ExtrudeGeometry, Fog, Group, Line,
  LineBasicMaterial, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PointLight,
  Scene, Shape, SphereGeometry, SRGBColorSpace, ACESFilmicToneMapping, WebGLRenderer, MathUtils, Vector3,
} from 'three';

export interface ApertureState {
  /** 0 = scattered, 1 = aligned. Tweened by the page on load. */
  intro: number;
  /** 0..1 hero scroll progress. */
  scroll: number;
}

export interface ApertureHandle {
  state: ApertureState;
  destroy(): void;
  /** Render a single frame (used for reduced-motion). */
  renderOnce(): void;
}

const TIERS = [
  { rxO: 2.7, rxI: 2.24, color: 0x9054a8, z: 0.0 },
  { rxO: 2.24, rxI: 1.78, color: 0x542766, z: -0.42 },
  { rxO: 1.78, rxI: 1.26, color: 0x351742, z: -0.84 },
  { rxO: 1.26, rxI: 0.0, color: 0x1c0a26, z: -1.26 },
];
const RY = 0.86; // the emblem is slightly wider than tall
const DEPTH = 0.55;

function halfRing(rxO: number, rxI: number): ExtrudeGeometry {
  const s = new Shape();
  s.moveTo(0, -rxO * RY);
  s.absellipse(0, 0, rxO, rxO * RY, -Math.PI / 2, Math.PI / 2, false, 0);
  if (rxI > 0) {
    s.lineTo(0, rxI * RY);
    s.absellipse(0, 0, rxI, rxI * RY, Math.PI / 2, -Math.PI / 2, true, 0);
  }
  s.closePath();
  const g = new ExtrudeGeometry(s, { depth: DEPTH, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 56 });
  g.translate(0, 0, -DEPTH / 2);
  return g;
}

export function supportsWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

export function createAperture(canvas: HTMLCanvasElement, opts: { reduced: boolean; onReady?: () => void }): ApertureHandle {
  const mobile = matchMedia('(max-width: 820px)').matches;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setClearColor(0x080808, 1);

  const scene = new Scene();
  scene.fog = new Fog(0x080808, 9, 19);
  const camera = new PerspectiveCamera(32, 1, 0.1, 60);

  /* lights */
  const amb = new AmbientLight(0xffffff, 0.5);
  const key = new DirectionalLight(0xffffff, 2.6); key.position.set(-4, 5, 7);
  const rim = new PointLight(0xb98ad0, 60, 30, 1.8); rim.position.set(5, -1.5, 3.5);
  const back = new PointLight(0x9054a8, 40, 20, 2); back.position.set(0, 0, -3);
  scene.add(amb, key, rim, back);

  /* geometry: rig > [left door, right door] > tiers */
  const rig = new Group();
  scene.add(rig);
  const doorL = new Group(), doorR = new Group();
  rig.add(doorL, doorR);

  const disposables: { dispose(): void }[] = [];
  interface Tier { l: Mesh; r: Mesh; z: number; seed: number; }
  const tiers: Tier[] = TIERS.map((t, i) => {
    const geo = halfRing(t.rxO, t.rxI);
    const mat = new MeshStandardMaterial({ color: new Color(t.color), roughness: 0.58, metalness: 0.08 });
    disposables.push(geo, mat);
    const r = new Mesh(geo, mat);
    const l = new Mesh(geo, mat); l.rotation.y = Math.PI;
    doorR.add(r); doorL.add(l);
    return { l, r, z: t.z, seed: i * 1.7 + 0.6 };
  });

  /* light blade seen through the gap */
  const bladeGeo = new PlaneGeometry(0.035, 7.5);
  const bladeMat = new MeshBasicMaterial({ color: 0xc9a2de, transparent: true, opacity: 0.0, fog: false });
  const blade = new Mesh(bladeGeo, bladeMat); blade.position.z = -1.9;
  rig.add(blade); disposables.push(bladeGeo, bladeMat);

  /* orbit lines + signals travelling toward the form */
  const orbitRadii = [3.25, 4.1, 5.3];
  const orbits: { curve: EllipseCurve; z: number }[] = [];
  const orbitGroup = new Group(); rig.add(orbitGroup);
  orbitRadii.forEach((rad, i) => {
    const curve = new EllipseCurve(0, 0, rad, rad * RY, 0, Math.PI * 2, false, 0);
    const pts = curve.getPoints(160).map((p) => new Vector3(p.x, p.y, 0));
    const geo = new BufferGeometry().setFromPoints(pts);
    const mat = new LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: [0.26, 0.15, 0.08][i] });
    const line = new Line(geo, mat); line.position.z = 0.3 - i * 0.25;
    orbitGroup.add(line); disposables.push(geo, mat);
    orbits.push({ curve, z: line.position.z });
  });
  const dotGeo = new SphereGeometry(0.035, 12, 12);
  const dotMat = new MeshBasicMaterial({ color: 0xffffff });
  const dotMatP = new MeshBasicMaterial({ color: 0xb98ad0 });
  disposables.push(dotGeo, dotMat, dotMatP);
  const dots = (mobile ? [0, 1, 2, 1] : [0, 0, 1, 1, 2, 2, 0]).map((o, i) => {
    const m = new Mesh(dotGeo, i % 3 === 1 ? dotMatP : dotMat);
    orbitGroup.add(m);
    return { m, orbit: o, phase: i * 0.37 + 0.11, speed: (0.012 + (i % 3) * 0.006) * (i % 2 ? -1 : 1) };
  });

  /* sizing & composition */
  let w = 0, h = 0, baseX = 0, baseY = 0, baseScale = 1;
  function resize() {
    const r = canvas.parentElement!.getBoundingClientRect();
    w = Math.max(1, r.width); h = Math.max(1, r.height);
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const portrait = w / h < 0.9;
    // desktop: anchored right, cropped by the viewport edge; portrait: upper centre
    const visH = 2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * 10.5;
    const visW = visH * camera.aspect;
    // portrait: smaller and high in the frame, so it sits above the headline
    if (portrait) {
      // Fit the form into the free space between the header and the text block,
      // measured from the page, so it never sits behind the kicker or headline.
      const content = document.querySelector<HTMLElement>('.hero__in');
      const top = content ? content.getBoundingClientRect().top - r.top : h * 0.4;
      const head = 72;
      const free = Math.max(80, top - head);
      const dpx = Math.min(free * 0.92, w * 0.62);
      const unit = visH / h; // world units per pixel at the form's depth
      baseScale = ((dpx / 2) * unit) / 2.45;
      baseY = (h / 2 - (head + free / 2)) * unit;
      baseX = (w * 0.66 - w / 2) * unit;
    }
    // landscape: the form owns the right half of the frame, clear of the headline
    else { baseScale = MathUtils.clamp(visW / 12.4, 0.72, 1.12); baseX = visW * 0.265; baseY = 0.15; }
    if (!running) draw(performance.now());
  }

  /* pointer */
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    ptr.tx = (e.clientX / innerWidth) * 2 - 1;
    ptr.ty = (e.clientY / innerHeight) * 2 - 1;
  };

  const state: ApertureState = { intro: opts.reduced ? 1 : 0, scroll: 0 };
  const ease = (t: number) => 1 - Math.pow(1 - t, 3);

  function draw(now: number) {
    const t = now / 1000;
    ptr.x += (ptr.tx - ptr.x) * 0.05;
    ptr.y += (ptr.ty - ptr.y) * 0.05;
    const s = state.scroll;
    const idle = opts.reduced ? 0 : 1;

    tiers.forEach((tier, i) => {
      // staggered intro: outer tier lands first
      const k = ease(MathUtils.clamp(state.intro * 1.6 - i * 0.2, 0, 1));
      const scatter = 1 - k;
      const breathe = Math.sin(t * 0.35 + tier.seed) * 0.035 * idle;
      const twist = scatter * (i % 2 ? -1 : 1) * (1.1 + i * 0.35) + breathe;
      const depthPar = (i + 1) * 0.045; // deeper tiers shift more with the pointer
      const z = tier.z - scatter * (2.5 + i * 1.4) - s * i * 0.5;
      for (const [mesh, side] of [[tier.r, 1], [tier.l, -1]] as const) {
        mesh.rotation.z = twist * side;
        mesh.position.set(-ptr.x * depthPar, ptr.y * depthPar, z);
        const sc = 1 - scatter * 0.25;
        mesh.scale.setScalar(sc);
      }
    });

    // doors: a hairline gap at rest, opening with scroll
    const gap = 0.085 + s * 1.5 + (1 - ease(state.intro)) * 0.5;
    const swing = s * 0.62;
    doorR.position.x = gap; doorL.position.x = -gap;
    doorR.rotation.y = -swing; doorL.rotation.y = swing;

    // a thin line of light at rest; it widens only slightly as the doors open
    bladeMat.opacity = ease(state.intro) * (0.3 + s * 0.3);
    blade.scale.x = 1 + s * 1.2;
    back.intensity = 40 + s * 160;

    orbitGroup.rotation.z = t * 0.02 * idle;
    orbitGroup.scale.setScalar(0.85 + ease(state.intro) * 0.15 + s * 0.3);
    dots.forEach((d) => {
      const o = orbits[d.orbit];
      const p = o.curve.getPoint((d.phase + t * d.speed * idle + 10) % 1);
      d.m.position.set(p.x, p.y, o.z);
    });

    // on scroll the form opens where it stands, it does not slide across the text
    rig.position.set(baseX - s * baseX * 0.25, baseY + s * 0.2, 0);
    rig.scale.setScalar(baseScale);
    rig.rotation.y = -0.42 + ptr.x * 0.16 + s * 0.42;
    rig.rotation.x = 0.1 + ptr.y * 0.1 - s * 0.1;

    camera.position.set(0, 0, 10.5 - s * 1.8);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }

  /* loop: runs only while visible */
  let raf = 0, running = false, visible = true, first = true;
  const loop = (now: number) => {
    if (!running) return;
    draw(now);
    if (first) { first = false; opts.onReady?.(); }
    raf = requestAnimationFrame(loop);
  };
  const start = () => { if (running || opts.reduced) return; running = true; raf = requestAnimationFrame(loop); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  const sync = () => (visible && !document.hidden ? start() : stop());

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { threshold: 0 });
  io.observe(canvas);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement!);
  document.addEventListener('visibilitychange', sync);
  addEventListener('pointermove', onMove, { passive: true });
  const onLost = (e: Event) => { e.preventDefault(); stop(); canvas.dispatchEvent(new CustomEvent('aperture:lost', { bubbles: true })); };
  canvas.addEventListener('webglcontextlost', onLost);

  resize();
  // the text block moves when the display font loads, so measure again then
  document.fonts?.ready.then(() => resize()).catch(() => {});
  if (opts.reduced) { draw(0); opts.onReady?.(); } else start();

  return {
    state,
    renderOnce: () => draw(performance.now()),
    destroy() {
      stop(); io.disconnect(); ro.disconnect();
      document.removeEventListener('visibilitychange', sync);
      removeEventListener('pointermove', onMove);
      canvas.removeEventListener('webglcontextlost', onLost);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
  };
}
