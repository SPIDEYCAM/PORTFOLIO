/* ==========================================================
   About page: portrait scan + the process line.
   Without GSAP or with reduced motion, both stay as plain static layouts (css/pages.css).
   ========================================================== */
(() => {
  const { gsap, ScrollTrigger, FACE } = window;
  if (!gsap || !ScrollTrigger || !FACE || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);
  const clamp = gsap.utils.clamp(0, 1);

  /* ---------- 1. Portrait scan ---------- */
  const scan = document.querySelector('[data-scan]');
  const stage = scan.querySelector('.scan__stage');
  const frame = scan.querySelector('[data-frame]');
  const caption = scan.querySelector('[data-scan-caption]');
  const canvas = frame.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const bg = frame.querySelector('.scan__bg');
  scan.classList.add('is-live');

  // Split the paragraph into words. Words inside [data-layer] take more scroll, so each layer has time to draw.
  const words = [];
  const layers = {};
  let total = 0;
  const walker = document.createTreeWalker(scan.querySelector('[data-scan-text]'), NodeFilter.SHOW_TEXT);
  const texts = [];
  while (walker.nextNode()) texts.push(walker.currentNode);
  texts.forEach((node) => {
    const layer = node.parentElement.dataset.layer;
    const parts = node.textContent.split(/(\s+)/).filter(Boolean).map((part) => {
      if (!part.trim()) return document.createTextNode(' ');
      const el = document.createElement('span');
      el.textContent = part;
      const weight = layer ? (layer === 'grid' || layer === 'all' ? 2 : 7) : 1;
      words.push({ el, at: total, weight });
      if (layer) {
        layers[layer] ??= { from: total };
        layers[layer].to = total + weight;
      }
      total += weight;
      return el;
    });
    node.replaceWith(...parts);
  });

  // Mesh edges ordered outwards from the nose tip (landmark 1), so the mesh grows across the face
  const P = FACE.pts;
  const reach = ([a, b]) => Math.hypot((P[a][0] + P[b][0]) / 2 - P[1][0], (P[a][1] + P[b][1]) / 2 - P[1][1]);
  const edges = [...FACE.tess].sort((a, b) => reach(a) - reach(b));
  const features = Object.values(FACE.feat).flat();
  const BOX = { x: 22, y: 347, w: 657, h: 583 };      // EfficientDet's person box for this photo

  let unit = 1; // canvas px per photo px
  const drawScan = ({ box, mesh, grid, soft }) => {
    ctx.setTransform(unit, 0, 0, unit, 0, 0);
    ctx.clearRect(0, 0, FACE.w, FACE.h);
    const px = FACE.w / frame.offsetWidth;             // one CSS pixel, in photo units
    if (grid > 0) {
      const gap = 12, m = 24, cols = 6, w = (FACE.w - 2 * m - gap * (cols - 1)) / cols;
      ctx.fillStyle = `rgba(255,255,255,${.13 * soft})`;
      for (let i = 0; i < cols; i++) {
        const p = clamp(grid * 2 - i / cols);
        ctx.fillRect(m + i * (w + gap), 0, w, FACE.h * p);
      }
      ctx.fillStyle = `rgba(255,255,255,${.28 * soft})`;
      for (let y = 0, i = 0; y < FACE.h; y += 31, i++) ctx.fillRect(0, y, FACE.w * clamp(grid * 3 - 1 - y / FACE.h), px * .6);
    }
    if (mesh > 0) {
      ctx.strokeStyle = `rgba(255,255,255,${.55 * Math.min(1, mesh * 3)})`;
      ctx.lineWidth = px * .6;
      ctx.beginPath();
      for (let i = 0; i < edges.length * mesh; i++) {
        const [a, b] = edges[i];
        ctx.moveTo(P[a][0], P[a][1]); ctx.lineTo(P[b][0], P[b][1]);
      }
      ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${clamp(mesh * 2 - 1)})`;
      ctx.lineWidth = px * 1.3;
      ctx.beginPath();
      features.forEach(([a, b]) => { ctx.moveTo(P[a][0], P[a][1]); ctx.lineTo(P[b][0], P[b][1]); });
      ctx.stroke();
    }
    if (box > 0) {
      const { x, y, w, h } = BOX, l = 34 + (1 - box) * 60, o = (1 - box) * 40;
      ctx.globalAlpha = box;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = px * 2;
      ctx.beginPath();
      [[x - o, y - o, 1, 1], [x + w + o, y - o, -1, 1], [x - o, y + h + o, 1, -1], [x + w + o, y + h + o, -1, -1]].forEach(([cx, cy, sx, sy]) => {
        ctx.moveTo(cx + l * sx, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + l * sy);
      });
      ctx.stroke();
      ctx.font = `${12 * px}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = '#fff';
      ctx.fillText('person 0.76', x, y - 12 * px);
      ctx.globalAlpha = 1;
    }
  };

  const CAPTIONS = {
    none: caption.textContent,
    box: 'Watch: EfficientDet finds a person, 0.76.',
    mesh: 'Track: MediaPipe places 478 landmarks.',
    mask: 'Understand: BiRefNet lifts me off the background.',
    grid: 'Design: six columns and a baseline.',
    all: 'Together. Real model output, on this photo.',
  };
  let shown = 'none';
  const render = (progress) => {
    const lit = progress * total;
    words.forEach((w) => { w.el.style.opacity = (.16 + .84 * clamp((lit - w.at) / w.weight)).toFixed(3); });
    const on = (k) => clamp((lit - layers[k].from) / (layers[k].to - layers[k].from));
    const grid = on('grid'), all = on('all');
    const model = (k) => Math.max(on(k) * (1 - grid), all);       // model layers step back for the grid, then all return
    drawScan({ box: model('box'), mesh: model('mesh'), grid, soft: 1 - all * .55 });
    bg.style.opacity = 1 - model('mask');
    frame.style.setProperty('--plate', lit > 0 ? 1 : 0);
    const now = ['all', 'grid', 'mask', 'mesh', 'box'].find((k) => on(k) > .15) || 'none';
    if (now !== shown) { shown = now; caption.textContent = CAPTIONS[now]; }
  };

  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = frame.offsetWidth * dpr;
    canvas.height = frame.offsetHeight * dpr;
    unit = canvas.width / FACE.w;
  };
  // Opening pose: cut-out centred on the stage, standing on its bottom edge
  const pose = () => {
    const W = stage.clientWidth, H = stage.clientHeight, fw = frame.offsetWidth, fh = frame.offsetHeight;
    const s = Math.min(H * .7 / (fh * .63), W * 1.25 / (fw * .85));
    return { s, x: W / 2 - (frame.offsetLeft + fw / 2) + fw * s * .02, y: H - (frame.offsetTop + fh / 2) - fh * s / 2 + 2 };
  };

  const state = { p: 0 };
  size();
  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: scan, start: 'top top', end: 'bottom bottom', scrub: .6, invalidateOnRefresh: true, onRefresh: () => { size(); render(state.p); } },
  })
    .fromTo(frame, { x: () => pose().x, y: () => pose().y, scale: () => pose().s }, { x: 0, y: 0, scale: 1, duration: 2, ease: 'power2.inOut' }, 0)
    .fromTo('.scan__cut', { filter: 'grayscale(1) contrast(1.08)' }, { filter: 'grayscale(0) contrast(1)', duration: 1, ease: 'power1.in' }, 1)   // colour would tint the blended headline
    .fromTo(frame, { '--shade': 1 }, { '--shade': 0, duration: .8 }, 1)
    .to('.scan__line--a', { xPercent: -115, duration: 1.8, ease: 'power2.in' }, 0)
    .to('.scan__line--b', { xPercent: 115, duration: 1.8, ease: 'power2.in' }, 0)
    .fromTo(bg, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power2.inOut' }, 1.3)
    .fromTo(caption, { autoAlpha: 0 }, { autoAlpha: 1, duration: .3 }, 2.1)
    .fromTo('.scan__copy', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: .7, ease: 'power2.out' }, 1.6)
    .to(state, { p: 1, duration: 7, onUpdate: () => render(state.p) }, 2.3)
    .to({}, { duration: .3 });

  gsap.from('.scan__line > span', { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: .12, delay: .25 });
  gsap.from('.scan__cut', { yPercent: 70, duration: 1.5, ease: 'expo.out', delay: .15 });
  gsap.from(stage, { '--arrive': 0, duration: .8, delay: .8 });

  /* ---------- 2. Process: one line, from tangle to arrow ---------- */
  const way = document.querySelector('[data-way]');
  const track = way.querySelector('[data-way-track]');
  const svg = way.querySelector('.way__line');
  const path = way.querySelector('[data-way-path]');
  const head = way.querySelector('[data-way-head]');
  way.classList.add('is-live');

  const line = { x0: 0, length: 0, cum: [], pts: [] };
  const N = 1800;
  const build = () => {
    const vw = way.clientWidth, vh = way.querySelector('.way__stage').clientHeight, W = track.offsetWidth;
    way.style.height = `${W - vw + vh}px`;
    svg.setAttribute('viewBox', `0 0 ${W} ${vh}`);
    svg.style.width = `${W}px`;
    const x0 = vw * (vw > 800 ? .62 : .4), x1 = W - vw * .08, y0 = vh * .3, amp = Math.min(vh * .21, vw * .32);
    line.pts = []; line.cum = [0];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const a = amp * Math.pow(Math.max(0, 1 - t / .82), 1.5);    // the tangle is gone by step 05
      const phi = Math.PI * 2 * 15 * (1 - Math.pow(1 - t, 2.2));
      const wob = .65 + .35 * Math.sin(phi * .37 + 1);
      line.pts.push([x0 + (x1 - x0) * t + a * wob * 1.25 * Math.cos(phi), y0 + a * Math.sin(phi * 1.07 + .6) * (.75 + .25 * Math.cos(phi * .61))]);
      if (i) line.cum.push(line.cum[i - 1] + Math.hypot(line.pts[i][0] - line.pts[i - 1][0], line.pts[i][1] - line.pts[i - 1][1]));
    }
    line.x0 = x0; line.x1 = x1; line.length = line.cum[N];
    path.setAttribute('d', 'M' + line.pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L'));
    path.style.strokeDasharray = line.length;
  };
  const draw = (p) => {
    const vw = way.clientWidth, run = track.offsetWidth - vw;
    gsap.set(track, { x: -run * p });
    const penX = run * p + vw * (.72 + .28 * p);                  // keeps the pen on screen, finishing at the arrow
    const i = Math.round(clamp((penX - line.x0) / (line.x1 - line.x0)) * N);
    const [x, y] = line.pts[i], [px, py] = line.pts[Math.max(0, i - 4)];
    path.style.strokeDashoffset = line.length - line.cum[i];
    head.setAttribute('transform', `translate(${x} ${y}) rotate(${i ? Math.atan2(y - py, x - px) * 180 / Math.PI : 0})`);
  };
  build();
  const st = ScrollTrigger.create({
    trigger: way, start: 'top top', end: 'bottom bottom', scrub: true,
    onRefreshInit: build, onUpdate: (self) => draw(self.progress), onRefresh: (self) => draw(self.progress),
  });
  draw(st.progress);
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
