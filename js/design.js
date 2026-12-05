/* ==========================================================
   Design page: type, spacing, motion and colour, each one playable.
   Each block is independent.
   ========================================================== */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };

  /* ---------- 1. Kerning: letters start badly spaced, the font's own spacing is the answer ---------- */
  const word = document.querySelector('[data-kern]');
  const score = document.querySelector('[data-kern-score]');
  const setUpKerning = () => {
    const text = word.textContent.trim();
    word.textContent = text;
    // Measure where the font puts each letter, kerning included, in units of 1/1000 em
    const em = parseFloat(getComputedStyle(word).fontSize), node = word.firstChild, left = word.getBoundingClientRect().left;
    const spots = [...text].map((_, i) => {
      const r = document.createRange();
      r.setStart(node, i); r.setEnd(node, i + 1);
      return (r.getBoundingClientRect().left - left) / em * 1000;
    });
    const MESS = [0, 78, 40, 98, 70, 122, 66, 0];        // first letter and full stop stay put
    const off = [...MESS];
    word.textContent = '';
    word.classList.add('is-live');
    const letters = [...text].map((ch, i) => {
      const fixed = i === 0 || i === text.length - 1;
      const el = document.createElement(fixed ? 'span' : 'button');
      if (!fixed) { el.type = 'button'; el.setAttribute('aria-label', `Letter ${i + 1}, ${ch}`); }
      else el.setAttribute('aria-hidden', 'true');
      el.className = 'kern__ch';
      el.textContent = ch;
      const tag = document.createElement('small');
      tag.setAttribute('aria-hidden', 'true');
      if (!fixed) el.append(tag);
      word.append(el);
      return { el, tag, fixed };
    });
    const paint = () => {
      let total = 0;
      letters.forEach(({ el, tag }, i) => {
        el.style.left = `${(spots[i] + off[i]) / 1000}em`;
        if (i) total += Math.abs(off[i] - off[i - 1]);      // what the eye sees is the gap, not the position
        const n = Math.round(off[i]);
        tag.textContent = n > 0 ? `+${n}` : n;
      });
      total = Math.round(total);
      word.classList.toggle('is-good', total <= 60);
      score.textContent = total === 0 ? 'Zero units out. That is how the typeface wants it.'
        : total <= 60 ? `${total} units out. You have the eye.`
          : `${total} units out. Drag the letters until it looks right.`;
    };
    const set = (values) => {
      word.classList.add('is-gliding');
      values.forEach((v, i) => { off[i] = v; });
      paint();
    };
    letters.forEach(({ el, fixed }, i) => {
      if (fixed) return;
      let x0 = null, from = 0;
      el.addEventListener('pointerdown', (e) => {
        x0 = e.clientX; from = off[i];
        el.setPointerCapture(e.pointerId);
        word.classList.remove('is-gliding');
      });
      el.addEventListener('pointermove', (e) => {
        if (x0 === null) return;
        off[i] = clamp(from + (e.clientX - x0) / parseFloat(getComputedStyle(word).fontSize) * 1000, -220, 220);
        paint();
      });
      ['pointerup', 'pointercancel'].forEach((t) => el.addEventListener(t, () => { x0 = null; }));
      el.addEventListener('keydown', (e) => {
        const dir = ARROWS[e.key]?.[0];
        if (!dir) return;
        e.preventDefault();
        off[i] = clamp(off[i] + dir * (e.shiftKey ? 20 : 4), -220, 220);
        paint();
      });
    });
    document.querySelector('[data-kern-fix]').addEventListener('click', () => set(MESS.map(() => 0)));
    document.querySelector('[data-kern-mess]').addEventListener('click', () => set(MESS.map((v) => v && Math.round(Math.random() * 130 - 15))));
    if (reduceMotion) { paint(); return; }
    off.fill(0); paint();                                   // arrive set properly, then slip out of place
    setTimeout(() => set(MESS), 1100);
  };
  // The measurement is only right once Instrument Serif has loaded
  if (word) (document.fonts ? document.fonts.load('100px "Instrument Serif"').catch(() => {}) : Promise.resolve()).then(setUpKerning);

  /* ---------- 2. Spacing: one unit drives every gap ---------- */
  const space = document.querySelector('[data-space]');
  if (space) {
    const range = space.querySelector('[data-space-range]');
    const gaps = [...space.querySelectorAll('.gap')];
    const update = () => {
      const u = Number(range.value);
      space.style.setProperty('--u', `${u}px`);
      space.querySelector('[data-space-out]').textContent = `${u} px`;
      range.style.setProperty('--fill', `${(u - range.min) / (range.max - range.min) * 100}%`);
      gaps.forEach((g) => { g.style.setProperty('--x', g.dataset.x); g.textContent = `${g.dataset.x} × ${u} = ${g.dataset.x * u}`; });
    };
    range.addEventListener('input', update);
    update();
  }

  /* ---------- 3. Motion: a cubic-bezier editor and three lanes ---------- */
  const curve = document.querySelector('[data-curve]');
  if (curve) {
    const edit = curve.querySelector('.curve__edit');
    const knobs = [...curve.querySelectorAll('[data-knob]')];
    const lanes = [...curve.querySelectorAll('[data-ease]')];
    const out = curve.querySelector('[data-curve-out]');
    const p = [[.23, 1], [.32, 1]];                          // --ease-out in css/styles.css
    const VB = { x: -20, y: -50, w: 340, h: 400 };           // the SVG viewBox: 300 units = 1 on both axes
    const bezier = () => `cubic-bezier(${p.flat().map((n) => +n.toFixed(2)).join(', ')})`;
    const draw = () => {
      const q = p.map(([x, y]) => [x * 300, 300 - y * 300]);
      curve.querySelector('[data-line]').setAttribute('d', `M0 300 C${q[0]} ${q[1]} 300 0`);
      curve.querySelector('[data-arm]').setAttribute('d', `M0 300 L${q[0]} M300 0 L${q[1]}`);
      knobs.forEach((k, i) => {
        k.style.left = `${(q[i][0] - VB.x) / VB.w * 100}%`;
        k.style.top = `${(q[i][1] - VB.y) / VB.h * 100}%`;
      });
      out.textContent = bezier();
    };
    const race = () => lanes.forEach((b) => {
      b.getAnimations().forEach((a) => a.cancel());
      const run = b.parentElement.clientWidth - b.offsetWidth;
      b.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${run}px)` }],
        { duration: 1300, fill: 'forwards', easing: b.dataset.ease === 'mine' ? bezier() : b.dataset.ease });
    });
    const move = (i, x, y) => { p[i] = [clamp(x, 0, 1), clamp(y, -.12, 1.15)]; draw(); };
    knobs.forEach((k, i) => {
      let held = false;
      k.addEventListener('pointerdown', (e) => { held = true; k.setPointerCapture(e.pointerId); });
      k.addEventListener('pointermove', (e) => {
        if (!held) return;
        const r = edit.getBoundingClientRect();
        move(i, ((e.clientX - r.left) / r.width * VB.w + VB.x) / 300, 1 - ((e.clientY - r.top) / r.height * VB.h + VB.y) / 300);
      });
      k.addEventListener('pointerup', () => { if (held) race(); held = false; });
      k.addEventListener('pointercancel', () => { held = false; });
      k.addEventListener('keydown', (e) => {
        const d = ARROWS[e.key];
        if (!d) return;
        e.preventDefault();
        move(i, p[i][0] + d[0] * .03, p[i][1] + d[1] * .03);
      });
    });
    curve.querySelector('[data-curve-play]').addEventListener('click', race);
    draw();
    if (!reduceMotion) new IntersectionObserver(([e]) => { if (e.isIntersecting) race(); }, { threshold: .5 }).observe(curve.querySelector('.curve__lanes'));
  }

  /* ---------- 4. Colour: the hero scenes ---------- */
  const mood = document.querySelector('[data-mood]');
  if (mood) {
    const buttons = [...mood.querySelectorAll('button')];
    buttons.forEach((btn, i) => btn.addEventListener('click', () => {
      mood.dataset.scene = i;
      buttons.forEach((o) => o.setAttribute('aria-pressed', String(o === btn)));
    }));
  }
})();
