/* ==========================================================
   Projects page: stacking sheets and one working demo per project.
   Each block is independent.
   ========================================================== */
(() => {
  const { gsap, ScrollTrigger, FACE, NZDays } = window;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // Run a drawing loop only while its element is on screen
  const whileVisible = (el, frame) => {
    let raf = 0;
    const loop = (t) => { frame(t); raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(loop);
    }).observe(el);
  };
  // Keep a canvas sharp at its CSS size; returns a getter for [ctx, width, height]
  const sharp = (canvas) => {
    const ctx = canvas.getContext('2d');
    new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }).observe(canvas);
    return () => [ctx, canvas.clientWidth, canvas.clientHeight];
  };

  /* ---------- 1. Sheets: stick, then sink back as the next one covers them ---------- */
  if (!reduceMotion) {
    const sheets = [...document.querySelectorAll('.sheet')];
    const stick = () => sheets.forEach((s) => {
      s.style.top = `${Math.min(0, window.innerHeight - s.offsetHeight)}px`;   // taller than the screen: scroll to its end first
    });
    stick();
    new ResizeObserver(stick).observe(document.querySelector('.sheets'));
    window.addEventListener('resize', stick);
    if (gsap && ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      sheets.slice(0, -1).forEach((s, i) => {
        // the anchor before the next sheet never sticks, so it is a stable trigger
        gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sheets[i + 1].previousElementSibling, start: 'top bottom', end: 'top top', scrub: true } })
          .to(s.querySelector('.sheet__in'), { scale: .92 }, 0)
          .to(s, { '--dim': .6 }, 0);
      });
      gsap.from('.index__list li > a', { yPercent: 105, duration: 1.2, ease: 'expo.out', stagger: .07, delay: .2 });
    }
    // The image slots open once, top to bottom, to show there are pictures in the rows (touch keeps them open)
    const hover = window.matchMedia('(hover: hover)').matches;
    document.querySelectorAll('.index .slot').forEach((slot, i) => {
      setTimeout(() => slot.classList.add('is-open'), 900 + i * 130);
      if (hover) setTimeout(() => slot.classList.remove('is-open'), 2200 + i * 130);
    });
  }

  /* ---------- 2. DatewiseNZ: working-day counter ---------- */
  const days = document.querySelector('[data-days]');
  if (days && NZDays) {
    const range = days.querySelector('[data-days-range]');
    const strip = days.querySelector('[data-days-strip]');
    const why = days.querySelector('[data-days-why]');
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-NZ', { timeZone: 'Pacific/Auckland', year: 'numeric', month: 'numeric', day: 'numeric' })
      .formatToParts(new Date()).map((p) => [p.type, Number(p.value)]));
    const today = NZDays.utc(parts.year, parts.month, parts.day);
    const long = new Intl.DateTimeFormat('en-NZ', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const month = new Intl.DateTimeFormat('en-NZ', { timeZone: 'UTC', month: 'short' });
    const span = (NZDays.addWorkingDays(today, Number(range.max)) - today) / 864e5;
    const cells = Array.from({ length: span + 1 }, (_, i) => {
      const date = NZDays.add(today, i), n = date.getUTCDate();
      const el = document.createElement('li');
      el.innerHTML = `<b>${n}</b>${i === 0 || n === 1 ? `<i>${month.format(date)}</i>` : ''}`;
      if (i && !NZDays.isWorking(date)) el.className = NZDays.holiday(date) ? 'is-holiday' : 'is-off';
      strip.append(el);
      return { el, date };
    });
    const update = () => {
      const n = Number(range.value), end = NZDays.addWorkingDays(today, n);
      days.querySelector('[data-days-n]').textContent = n;
      days.querySelector('[data-days-out]').textContent = long.format(end);
      let weekend = 0;
      const names = [];
      cells.forEach(({ el, date }) => {
        el.classList.toggle('is-in', date <= end);
        el.classList.toggle('is-end', +date === +end);
        if (date <= today || date > end || NZDays.isWorking(date)) return;
        if (NZDays.holiday(date)) names.push(NZDays.holiday(date)); else weekend++;
      });
      why.textContent = `Skipped ${weekend} weekend day${weekend === 1 ? '' : 's'}${names.length ? `, plus ${names.join(', ')}` : ''}.`;
      range.style.setProperty('--fill', `${(n - 1) / (range.max - 1) * 100}%`);
    };
    range.addEventListener('input', update);
    update();
  }

  /* ---------- 3. Foresee: the film plays on screen, and the ball can be hit ---------- */
  const film = document.querySelector('[data-film]');
  if (film && reduceMotion) { film.src = film.dataset.src; film.controls = true; }
  else if (film) {
    new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) { film.pause(); return; }
      if (!film.src) film.src = film.dataset.src;
      film.play().catch((err) => { if (err.name === 'NotAllowedError') film.controls = true; });
    }, { threshold: .25 }).observe(film);
  }
  const court = document.querySelector('[data-court]');
  const ball = document.querySelector('[data-ball]');
  if (court && ball && !reduceMotion) {
    const b = { x: 0, y: 0, vx: 0, vy: 0, spin: 0, r: 0, placed: false };
    const last = { x: 0, y: 0, t: 0 };
    court.addEventListener('pointermove', (e) => {
      const r = court.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const gap = e.timeStamp - last.t, dt = Math.max(8, gap), vx = (x - last.x) / dt * 16, vy = (y - last.y) / dt * 16;
      Object.assign(last, { x, y, t: e.timeStamp });
      const dx = b.x - x, dy = b.y - y, dist = Math.hypot(dx, dy) || 1;
      if (gap > 120 || dist > b.r + 14) return;
      const hit = clamp(Math.hypot(vx, vy), 4, 34);            // pushed away from the pointer, as hard as it was moving
      b.vx = clamp(dx / dist * hit * .6 + vx * .5, -45, 45);
      b.vy = clamp(dy / dist * hit * .6 + vy * .5, -45, 45);
    });
    ball.addEventListener('pointerdown', (e) => {                // touch: tap the ball to serve it
      if (e.pointerType !== 'mouse') { b.vx = (Math.random() - .5) * 30; b.vy = 20; }
    });
    whileVisible(court, () => {
      const W = court.clientWidth, H = court.clientHeight;
      b.r = ball.offsetWidth / 2;
      if (!b.placed) { b.x = W * .6; b.y = window.innerHeight * .2; b.placed = true; }
      b.x += b.vx; b.y += b.vy;
      b.vx *= .985; b.vy *= .985;
      if (b.x < b.r || b.x > W - b.r) { b.vx *= -.82; b.x = clamp(b.x, b.r, W - b.r); }
      if (b.y < b.r || b.y > H - b.r) { b.vy *= -.82; b.y = clamp(b.y, b.r, H - b.r); }
      b.spin += b.vx * 1.6;
      ball.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px)`;
      ball.style.setProperty('--spin', `${b.spin}deg`);
      ball.style.setProperty('--lift', `${8 + Math.hypot(b.vx, b.vy)}px`);
    });
  }

  /* ---------- 4. MetaP: drag between the frame and its matte ---------- */
  const matte = document.querySelector('[data-matte]');
  matte?.querySelector('[data-matte-range]').addEventListener('input', (e) => matte.style.setProperty('--cut', `${e.target.value}%`));

  /* ---------- 5. Proctoring: the face turns towards the pointer, and is flagged when it looks away ---------- */
  const gaze = document.querySelector('[data-gaze]');
  if (gaze && FACE) {
    const [faceCanvas, traceCanvas] = gaze.querySelectorAll('canvas');
    const view = sharp(faceCanvas), trace = sharp(traceCanvas);
    const label = gaze.querySelector('[data-gaze-state]'), nums = gaze.querySelector('[data-gaze-num]');
    // Centre the landmarks, undo the head tilt in the photo (line between the outer eye corners), scale to ±1
    const P = FACE.pts, mean = [0, 1, 2].map((k) => P.reduce((s, p) => s + p[k], 0) / P.length);
    const roll = Math.atan2(P[263][1] - P[33][1], P[263][0] - P[33][0]), c = Math.cos(-roll), s = Math.sin(-roll);
    const size = Math.max(...P.map((p) => Math.abs(p[1] - mean[1])));
    const pts = P.map(([x, y, z]) => {
      const a = (x - mean[0]) / size, b = (y - mean[1]) / size;
      return [a * c - b * s, a * s + b * c, (z - mean[2]) / size];
    });
    const LIMIT = 24 * Math.PI / 180;
    const look = { yaw: 0, pitch: 0, ty: 0, tp: 0, seen: -1e9 };
    const history = new Array(160).fill(0);
    window.addEventListener('pointermove', (e) => {
      const r = faceCanvas.getBoundingClientRect();
      look.ty = clamp((e.clientX - r.left - r.width / 2) / (r.width * .75), -1, 1) * .72;
      look.tp = clamp((e.clientY - r.top - r.height / 2) / (r.height * .75), -1, 1) * .5;
      look.seen = performance.now();
    }, { passive: true });
    const features = Object.values(FACE.feat).flat();
    let n = 0;
    whileVisible(gaze, (t) => {
      if (!reduceMotion && performance.now() - look.seen > 4000) {       // nobody there: glance around
        look.ty = Math.sin(t / 1700) * .5; look.tp = Math.sin(t / 2300) * .18;
      }
      look.yaw += (look.ty - look.yaw) * .09;
      look.pitch += (look.tp - look.pitch) * .09;
      const away = Math.hypot(look.yaw, look.pitch) > LIMIT;
      gaze.classList.toggle('is-away', away);
      const [ctx, W, H] = view(), S = Math.min(W, H) * .42, colour = getComputedStyle(gaze).color;
      const cy = Math.cos(look.yaw), sy = Math.sin(look.yaw), cp = Math.cos(look.pitch), sp = Math.sin(look.pitch);
      const q = pts.map(([x, y, z]) => {
        const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
        const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp, k = 3.4 / (3.4 + z2);
        return [W / 2 + x1 * S * k, H / 2 + y2 * S * k];
      });
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = colour;
      const stroke = (list, width, alpha) => {
        ctx.lineWidth = width; ctx.globalAlpha = alpha; ctx.beginPath();
        list.forEach(([a, b]) => { ctx.moveTo(q[a][0], q[a][1]); ctx.lineTo(q[b][0], q[b][1]); });
        ctx.stroke();
      };
      stroke(FACE.tess, .7, .4);
      stroke(features, 1.6, 1);
      if (n++ % 3) return;                                               // the readout runs at a third of the frame rate
      const deg = (v) => Math.round(v * 180 / Math.PI);
      const state = away ? 'Looking away' : 'Attentive';
      if (label.textContent !== state) label.textContent = state;
      nums.textContent = `yaw ${deg(look.yaw)}° pitch ${deg(-look.pitch)}°`;
      history.push(Math.hypot(look.yaw, look.pitch)); history.shift();
      const [g, w, h] = trace(), yAt = (v) => h - 2 - v / .9 * (h - 4);
      g.clearRect(0, 0, w, h);
      g.strokeStyle = colour; g.lineWidth = 1; g.globalAlpha = .45; g.setLineDash([3, 4]);
      g.beginPath(); g.moveTo(0, yAt(LIMIT)); g.lineTo(w, yAt(LIMIT)); g.stroke();
      g.globalAlpha = 1; g.setLineDash([]); g.lineWidth = 1.5; g.beginPath();
      history.forEach((v, i) => g.lineTo(i / (history.length - 1) * w, yAt(v)));
      g.stroke();
    });
  }

  /* ---------- 6. EEG: synthetic channels that ease between four moods ---------- */
  const eeg = document.querySelector('[data-eeg]');
  if (eeg) {
    const box = eeg.querySelector('.eeg');
    const view = sharp(box.querySelector('canvas'));
    const HZ = [2.2, 6.5, 15, 31];                                       // slow, alpha, beta and gamma-like bands
    const MOODS = { happy: [.35, .5, .55, .3], sad: [.95, .35, .12, .05], angry: [.3, .12, .8, .85], relaxed: [.3, 1, .08, .03] };
    let goal = MOODS.happy, phase = 0, before = 0, px = -1;
    const mix = [...goal];
    const buttons = [...eeg.querySelectorAll('[data-mood]')];
    buttons.forEach((btn) => btn.addEventListener('click', () => {
      buttons.forEach((o) => o.setAttribute('aria-pressed', String(o === btn)));
      goal = MOODS[btn.dataset.mood];
    }));
    box.addEventListener('pointermove', (e) => { const r = box.getBoundingClientRect(); px = (e.clientX - r.left) / r.width; });
    box.addEventListener('pointerleave', () => { px = -1; });
    whileVisible(box, (t) => {
      if (!reduceMotion) phase += Math.min(50, t - before) / 1000 * .22;   // reduced motion: waves stand still, only the mood changes them
      before = t;
      mix.forEach((v, i) => { mix[i] = v + (goal[i] - v) * .05; });
      const [ctx, W, H] = view(), rows = 10, gap = H / (rows + 1);
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1.25; ctx.lineJoin = 'round'; ctx.strokeStyle = getComputedStyle(eeg).color;
      for (let r = 0; r < rows; r++) {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 2) {
          const u = x / Math.max(W, 700) * 1.6 + phase;
          const near = px < 0 ? 0 : Math.exp(-(((x / W - px) / .07) ** 2));   // the signal swells under the pointer
          let v = 0;
          for (let k = 0; k < 4; k++) {
            const env = .55 + .45 * Math.sin(u * (3.1 + k) * (1 + r * .11) + r * 4.7 + k * 2);
            v += mix[k] * env * Math.sin(u * HZ[k] * 6.283 * (1 + (r * 7 % 10) * .021) + r * 2.4 + k) / (1 + k * .2);
          }
          ctx.lineTo(x, gap * (r + 1) + v * gap * (.85 + near * 1.3));
        }
        ctx.stroke();
      }
    });
  }
})();
