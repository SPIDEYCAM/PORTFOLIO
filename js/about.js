/* ==========================================================
   About page: portrait lens + the process line.
   The lens works everywhere. Without GSAP or with reduced motion the process stays a plain grid (css/pages.css).
   ========================================================== */
(() => {
  const { gsap, ScrollTrigger, FACE } = window;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Portrait lens: shows the photo the way the models see it, wherever you point ---------- */
  const stage = document.querySelector('[data-lens-stage]');
  if (stage && FACE) {
    const lens = stage.querySelector('[data-lens]');
    const canvas = lens.querySelector('canvas');
    const toggle = stage.querySelector('[data-lens-toggle]');
    const P = FACE.pts;
    const BOX = { x: 22, y: 347, w: 657, h: 583 };           // EfficientDet's person box for this photo

    const drawScan = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2), ctx = canvas.getContext('2d');
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      const k = canvas.width / FACE.w, px = dpr / k;          // k: canvas px per photo px, px: one CSS px in photo units
      ctx.setTransform(k, 0, 0, k, 0, 0);
      const lines = (list, width, alpha) => {
        ctx.lineWidth = width * px;
        ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
        ctx.beginPath();
        list.forEach(([a, b]) => { ctx.moveTo(P[a][0], P[a][1]); ctx.lineTo(P[b][0], P[b][1]); });
        ctx.stroke();
      };
      lines(FACE.tess, .7, .55);
      lines(Object.values(FACE.feat).flat(), 1.6, 1);
      const { x, y, w, h } = BOX, l = 34;
      ctx.lineWidth = 2 * px;
      ctx.beginPath();
      [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(([cx, cy, sx, sy]) => {
        ctx.moveTo(cx + l * sx, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + l * sy);
      });
      ctx.stroke();
      ctx.font = `${13 * px}px "IBM Plex Mono", monospace`;
      ctx.fillStyle = '#fff';
      if (canvas.clientWidth < stage.clientWidth) ctx.fillText('person 0.76', x, y - 12 * px);   // off screen on phones
    };
    new ResizeObserver(drawScan).observe(canvas);

    // Everything below is in stage pixels. The lens rests on the face and drifts until someone moves it.
    const now = { x: 0, y: 0, r: 0 }, aim = { x: 0, y: 0 };
    let full = false, touched = 0, raf = 0, opened = reduceMotion;
    const face = () => {
      const s = stage.getBoundingClientRect(), c = canvas.getBoundingClientRect();
      return [c.left - s.left + c.width * .46, c.top - s.top + c.height * .575];
    };
    [now.x, now.y] = face();
    const frame = (t) => {
      const W = stage.clientWidth, H = stage.clientHeight;
      if (t - touched > 3500 || !touched) {
        const [fx, fy] = face(), sway = reduceMotion ? 0 : Math.min(W, H) * .1;
        aim.x = fx + Math.sin(t / 1500) * sway;
        aim.y = fy + Math.sin(t / 2100) * sway * .7;
      }
      const r = full ? Math.hypot(W, H) : opened ? Math.min(W * .3, H * .2) : 0;
      const ease = reduceMotion ? 1 : .12;
      now.x += (aim.x - now.x) * ease;
      now.y += (aim.y - now.y) * ease;
      now.r += (r - now.r) * (reduceMotion ? 1 : .07);
      lens.style.clipPath = `circle(${now.r.toFixed(1)}px at ${now.x.toFixed(1)}px ${now.y.toFixed(1)}px)`;
      raf = requestAnimationFrame(frame);
    };
    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(frame);
    }).observe(stage);
    setTimeout(() => { opened = true; }, 1300);               // after the portrait has arrived

    const point = (e) => {
      const s = stage.getBoundingClientRect();
      aim.x = e.clientX - s.left; aim.y = e.clientY - s.top;
      touched = performance.now();
    };
    stage.addEventListener('pointermove', point);
    stage.addEventListener('pointerdown', point);
    toggle.addEventListener('click', () => {
      full = !full;
      stage.classList.toggle('is-full', full);
      toggle.setAttribute('aria-pressed', String(full));
      toggle.textContent = full ? 'Back to the photo' : 'Show the whole scan';
    });
  }
  if (!gsap || !ScrollTrigger || reduceMotion) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.scan__line > span', { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: .12, delay: .25 });
  gsap.from('.scan__fig--photo', { yPercent: 60, duration: 1.5, ease: 'expo.out', delay: .15 });

  /* ---------- 2. Process: one line, from tangle to arrow ---------- */
  const clamp = gsap.utils.clamp(0, 1);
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
    way.style.height = `${(W - vw) * .55 + vh}px`;             // .55: moves sideways faster than you scroll, so it never drags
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
