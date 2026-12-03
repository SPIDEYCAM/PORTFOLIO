/* ==========================================================
   Vedant Bajpai — Portfolio · interactions
   Plain JS, no build step. Each block is independent.
   ========================================================== */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.hero');

  // localStorage can throw (private mode, blocked storage) — never let it break the page
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
  };

  /* ---------- 1. Hero name: split into letters (rise in + italic on hover via CSS) ---------- */
  const name = document.querySelector('[data-split]');
  const letters = [];
  if (name) {
    const text = name.textContent;
    name.setAttribute('aria-label', text);
    name.textContent = '';
    let i = 0;
    text.split(' ').forEach((word, w) => {
      if (w > 0) name.appendChild(document.createTextNode(' ')); // a real space, so the name can wrap on phones
      const wordEl = document.createElement('span');
      wordEl.className = 'word';                                  // keeps each word in one piece
      wordEl.setAttribute('aria-hidden', 'true');
      [...word].forEach((char) => {
        const span = document.createElement('span');
        span.className = 'ch';
        span.textContent = char;
        span.dataset.ch = char;
        span.style.setProperty('--i', i++);
        wordEl.appendChild(span);
        letters.push(span);
      });
      name.appendChild(wordEl);
    });
  }

  /* ---------- 1b. Scramble: name + micro-typography cycle through glyphs, then settle ----------
     scrambleStart() puts every target into a cycling state; scrambleSettle(ms) settles them
     over `ms` (name letters left → right, each micro-typography line a beat later).
     Works on the existing .ch spans, so the italic hover keeps working throughout. */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const LOWER = 'abcdefghijklmnopqrstuvwxyz';
  const rebus = document.querySelector('[data-rebus]');
  const pick = (set) => set[(Math.random() * set.length) | 0];
  // Targets: every name letter + every text bit in the micro-typography
  const targets = [];
  letters.forEach((el, i) => {
    const f = letters.length > 1 ? i / (letters.length - 1) : 1;
    targets.push({ el, final: el.dataset.ch, from: 0.3 + 0.7 * f, to: 0.3 + 0.7 * f, set: GLYPHS, lockWidth: true });
  });
  if (rebus) {
    [...rebus.querySelectorAll('.rb-line')].forEach((line, L) => {
      line.querySelectorAll('[data-scr]').forEach((el) => {
        const from = Math.min(0.12 + L * 0.1, 0.5);
        const serif = el.classList.contains('rb-pill--serif');
        targets.push({ el, final: el.textContent, from, to: Math.min(from + 0.5, 1), set: serif ? LOWER : UPPER, lockWidth: serif });
      });
    });
  }
  const scr = { t0: 0, dur: 0, running: false };
  const scrambleText = (t) => t.final.replace(/[^\s·’'-]/g, () => pick(t.set));
  const scrambleStart = () => {
    name?.classList.add('is-in');
    rebus?.classList.add('is-in');
    if (reduceMotion || !targets.length) return;
    targets.forEach((t) => {
      t.el.textContent = t.final;                                   // measure at final width
      if (t.lockWidth) t.el.style.minWidth = t.el.getBoundingClientRect().width + 'px';
      if (t.el.classList.contains('ch')) t.el.style.width = t.el.style.minWidth;
      t.el.classList.add('is-scrambling');
      t.done = false;
    });
    scr.t0 = 0;
    if (scr.running) return;
    scr.running = true;
    let lastSwap = 0;
    const frame = (now) => {
      const swap = now - lastSwap > 55;
      if (swap) lastSwap = now;
      let left = 0;
      targets.forEach((t) => {
        if (t.done) return;
        // how much of this target has settled (0 → 1)
        let p = 0;
        if (scr.t0) {
          const a = scr.t0 + t.from * scr.dur, b = scr.t0 + t.to * scr.dur;
          p = b > a ? (now - a) / (b - a) : (now >= a ? 1 : 0);
        }
        if (p >= 1) {
          t.el.textContent = t.final;
          t.el.classList.remove('is-scrambling');
          t.el.style.minWidth = ''; t.el.style.width = '';
          t.done = true;
          return;
        }
        left++;
        if (swap) {
          const keep = Math.max(0, Math.floor(p * t.final.length));
          t.el.textContent = t.final.slice(0, keep) + scrambleText(t).slice(keep);
        }
      });
      if (left) requestAnimationFrame(frame);
      else scr.running = false;
    };
    requestAnimationFrame(frame);
  };
  const scrambleSettle = (duration) => {
    if (!scr.running) scrambleStart();
    if (scr.running && !scr.t0) { scr.t0 = performance.now(); scr.dur = duration; }
  };
  const SCRAMBLE_MS = 1600;

  /* ---------- 2. Scene switch (button + "S" key) ---------- */
  const sceneLabel = document.querySelector('[data-scene-label]');
  const scenes = ['Scene 01 — Ember dusk', 'Scene 02 — Signal blue', 'Scene 03 — Lucent ore'];
  const nextScene = () => {
    if (!hero) return;
    const n = (Number(hero.dataset.scene) + 1) % scenes.length;
    hero.dataset.scene = n;
    if (sceneLabel) sceneLabel.textContent = scenes[n];
  };
  document.querySelector('[data-scene-switch]')?.addEventListener('click', nextScene);
  document.addEventListener('keydown', (e) => {
    const typing = /input|textarea|select/i.test(e.target.tagName);
    const heroInView = hero && hero.getBoundingClientRect().bottom > 0; // only where you can see it change
    if (!typing && heroInView && (e.key === 's' || e.key === 'S') && !e.metaKey && !e.ctrlKey && !e.altKey) nextScene();
  });

  /* ---------- 3. Hero colour field follows the pointer (gently) ---------- */
  const field = document.querySelector('.hero__field');
  if (field && !reduceMotion) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      field.style.transform = `translate(${x * -40}px, ${y * -30}px)`;
    });
    hero.addEventListener('pointerleave', () => { field.style.transform = ''; });
  }

  /* ---------- 4. Scroll reveal ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- 5. Count-up numbers ---------- */
  const counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.count);
        const start = performance.now();
        const dur = 1400;
        const tick = (t) => {
          const p = Math.min((t - start) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(target * eased) + '%';
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        co.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => co.observe(el));
  }

  /* ---------- 6. Rotating proof name ---------- */
  const proofs = [
    { label: 'ML Engineer Intern at', name: 'Sketchwave Studio' },
    { label: 'Shipped for', name: 'DatewiseNZ' },
    { label: 'Designed & built for', name: 'Foresee Consulting' },
  ];
  const pLabel = document.querySelector('[data-proof-label]');
  const pName = document.querySelector('[data-proof-name]');
  if (pLabel && pName && !reduceMotion) {
    let i = 0;
    setInterval(() => {
      pName.classList.add('is-out');
      pLabel.classList.add('is-out');
      setTimeout(() => {
        i = (i + 1) % proofs.length;
        pLabel.textContent = proofs[i].label;
        pName.textContent = proofs[i].name;
        pName.classList.remove('is-out');
        pLabel.classList.remove('is-out');
      }, 700);
    }, 3200);
  }

  /* ---------- 7. Custom cursor with "View" label over work ---------- */
  const cursor = document.querySelector('.cursor');
  if (cursor && window.matchMedia('(pointer: fine)').matches) {
    const label = cursor.querySelector('.cursor__label');
    let x = -100, y = -100, cx = x, cy = y, running = false;
    const loop = () => {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      cursor.style.transform = `translate(${cx}px, ${cy}px)`;
      // Stop the frame loop once the dot has caught up; the next pointermove restarts it
      if (Math.abs(x - cx) < 0.1 && Math.abs(y - cy) < 0.1) { running = false; return; }
      requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', (e) => {
      x = e.clientX; y = e.clientY;
      if (!running) { running = true; requestAnimationFrame(loop); }
    });
    document.querySelectorAll('[data-cursor]').forEach((el) => {
      el.addEventListener('pointerenter', () => {
        label.textContent = el.dataset.cursor + ' ↗';
        cursor.classList.add('is-view');
      });
      el.addEventListener('pointerleave', () => cursor.classList.remove('is-view'));
    });
  }

  /* ---------- 8. Live clock + year in the footer ---------- */
  const clock = document.querySelector('[data-clock]');
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false });
    const update = () => { clock.textContent = `${fmt.format(new Date())} IST · UTC+5:30`; };
    update();
    setInterval(update, 30000);
  }

  /* ---------- 9. Smart nav: hide on scroll down, show on scroll up, dark past the hero ---------- */
  const nav = document.querySelector('.nav');
  let lastY = window.scrollY;
  const updateNav = () => {
    if (!nav) return;
    const y = window.scrollY;
    if (y < 40) { nav.classList.remove('is-hidden'); lastY = y; return; }
    const dy = y - lastY;
    if (Math.abs(dy) < 8) return;                         // ignore tiny jitters
    const keep = nav.contains(document.activeElement);    // never hide while a nav link has focus
    nav.classList.toggle('is-hidden', dy > 0 && !keep);
    lastY = y;
  };
  if (nav) {
    nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
    if (hero && 'IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        nav.classList.toggle('is-solid', !entry.isIntersecting);
      }, { rootMargin: `-${Math.round(nav.offsetHeight)}px 0px 0px 0px` }).observe(hero);
    }
  }

  /* ---------- 10. Sound: intro in sync with the scramble + ambient music on first scroll ----------
     Browsers refuse to play audio until the visitor interacts, so every play() may fail.
     The ambient track starts the moment they scroll (or on their first neutral tap if blocked).
     A mute is remembered and always respected. */
  const soundBtn = document.querySelector('[data-sound]');
  const soundText = soundBtn?.querySelector('.sound__text');
  const AMBIENT_VOL = 0.35;
  const muted = () => store.get('vb-sound') === 'off';
  const intro = hero ? new Audio('assets/sounds/intro.mp3') : null;
  let ambient = null;
  let ambientState = 'off';       // off | playing | paused | blocked
  let scrolled = false;
  let pausedByTab = false;
  if (intro) { intro.preload = 'auto'; intro.volume = 0.8; }

  // Every reload starts at the top, so the intro always runs
  if (hero && 'scrollRestoration' in history) { history.scrollRestoration = 'manual'; window.scrollTo(0, 0); }

  const fades = new WeakMap();
  const fade = (audio, to, ms, done) => {
    cancelAnimationFrame(fades.get(audio));
    const from = audio.volume;
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min((t - t0) / ms, 1);
      audio.volume = Math.max(0, Math.min(1, from + (to - from) * p));
      if (p < 1) fades.set(audio, requestAnimationFrame(step));
      else if (done) done();
    };
    fades.set(audio, requestAnimationFrame(step));
  };

  const LABELS = { playing: 'Sound on', paused: 'Sound off', off: 'Sound off', blocked: 'Tap for sound' };
  const setBtn = (state) => {
    if (!soundBtn) return;
    soundBtn.dataset.state = state;
    soundBtn.setAttribute('aria-pressed', String(state === 'playing'));
    soundText.textContent = LABELS[state];
  };

  const playAmbient = () => {
    if (muted()) { ambientState = 'paused'; setBtn('paused'); return; }
    if (ambientState === 'playing') return;
    if (!ambient) {
      ambient = new Audio('assets/sounds/ambient.mp3');
      ambient.loop = true;
      ambient.preload = 'none';
    }
    ambient.volume = 0;
    ambient.play().then(() => {
      ambientState = 'playing';
      setBtn('playing');
      fade(ambient, AMBIENT_VOL, 1500);
    }).catch(() => {
      ambientState = 'blocked';
      setBtn('blocked');
    });
  };
  const pauseAmbient = () => {
    ambientState = 'paused';
    setBtn('paused');
    if (ambient) fade(ambient, 0, 600, () => ambient.pause());
  };

  /* Intro: the name always forms on its own in 1.6 s. The scramble settles the instant the
     sound starts (or after 450 ms if the audio is slow / blocked, so nothing waits on it).
     If the browser blocked the sound, the visitor's first tap on an empty part of the hero
     replays the scramble with the sound — once — so they still get it in sync. */
  const tapHint = document.querySelector('[data-tap]');
  const hideTap = () => tapHint?.classList.add('is-gone');
  let introPlayed = false;
  let introBlocked = false;
  let replayed = false;
  const introThenSettle = () => {
    let fired = false;
    const go = () => { if (!fired) { fired = true; scrambleSettle(SCRAMBLE_MS); } };
    if (!intro || muted()) { hideTap(); go(); return; }
    intro.currentTime = 0;
    intro.play()
      .then(() => { introPlayed = true; hideTap(); go(); })
      .catch((err) => { if (err && err.name === 'NotAllowedError') introBlocked = true; go(); });
    setTimeout(go, 450);
  };

  if (intro) {
    // 1. Wait for fonts/page to finish loading smoothly while smoke flows
    // 2. Show "Tap" on the Ember dusk smoke (nothing else yet)
    // 3. Once tapped, dissolve smoke + play intro.mp3 + scramble name & micrographics ONCE in sync
    const loader = document.querySelector('[data-loader]');
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    const pageReady = document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise((r) => window.addEventListener('load', r, { once: true }));
    const minLoader = loader && !reduceMotion ? new Promise((r) => setTimeout(r, 950)) : Promise.resolve();

    let entered = false;
    const enterSite = () => {
      if (entered) return;
      entered = true;
      if (loader) {
        loader.classList.add('is-done');
        loader.addEventListener('transitionend', () => loader.remove(), { once: true });
      }
      scrambleStart();
      introThenSettle();
      if (ambientState === 'blocked') playAmbient();
    };

    Promise.all([
      Promise.race([fontsReady, new Promise((r) => setTimeout(r, 600))]),
      Promise.race([pageReady, new Promise((r) => setTimeout(r, 2000))]),
      minLoader
    ]).then(() => {
      if (!loader || reduceMotion) {
        enterSite();
        return;
      }
      loader.classList.add('is-ready');
      loader.addEventListener('click', enterSite, { once: true });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') enterSite();
      }, { once: true });
    });

    // Ambient sound fallback if the visitor scrolls or taps later
    const onGesture = (e) => {
      if (!entered) return;
      if (navigator.userActivation && !navigator.userActivation.isActive) return;
      if (soundBtn && soundBtn.contains(e.target)) return;
      const onControl = e.target instanceof Element && e.target.closest('a, button, input, label');
      if (onControl || muted()) return;
      if (ambientState === 'blocked') playAmbient();
    };
    ['pointerdown', 'pointerup', 'mousedown', 'keydown', 'touchend', 'click'].forEach((type) => {
      window.addEventListener(type, onGesture, { passive: true });
    });
  } else {
    scrambleStart();
    scrambleSettle(SCRAMBLE_MS);
  }

  soundBtn?.addEventListener('click', () => {
    if (ambientState === 'playing') {
      store.set('vb-sound', 'off');
      pauseAmbient();
      if (intro && !intro.paused) fade(intro, 0, 300, () => intro.pause());
    } else {
      store.set('vb-sound', 'on');
      playAmbient();
    }
  });

  // Ambient starts the moment the visitor scrolls
  const checkAmbient = () => {
    if (!intro || scrolled || window.scrollY < 4) return;
    scrolled = true;
    soundBtn?.classList.add('is-shown');
    playAmbient();
  };

  // Pause quietly when the tab is hidden, resume when it comes back
  document.addEventListener('visibilitychange', () => {
    if (!ambient) return;
    if (document.hidden && ambientState === 'playing') {
      pausedByTab = true;
      fade(ambient, 0, 300, () => ambient.pause());
    } else if (!document.hidden && pausedByTab) {
      pausedByTab = false;
      if (ambientState === 'playing') ambient.play().then(() => fade(ambient, AMBIENT_VOL, 800)).catch(() => { });
    }
  });

  /* ---------- 11. One throttled scroll loop for nav and sound ---------- */
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      updateNav();
      checkAmbient();
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- 12. Copy email to clipboard (falls back to opening the mail app) ---------- */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = 'Copied';
      } catch (e) {
        window.location.href = 'mailto:' + btn.dataset.copy;
      }
      setTimeout(() => { btn.textContent = 'Copy'; }, 1800);
    });
  });

  /* ---------- 13. Full-screen menu (works on every screen size) ---------- */
  const menuBtn = document.querySelector('.nav__menu');
  const menuEl = document.getElementById('menu');
  if (menuBtn && menuEl) {
    const setMenu = (open) => {
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menuEl.classList.toggle('is-open', open);
      nav?.classList.toggle('is-menu', open);
      if (open) nav?.classList.remove('is-hidden');
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) menuEl.querySelector('a')?.focus({ preventScroll: true });
    };
    menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
    menuEl.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuEl.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
    });
  }
  /* ---------- 14. WINDOW-DECK — Interactive Desktop Window Showcase (GSAP) ---------- */
  const customCursor = document.querySelector('.cursor');
  document.querySelectorAll('[data-datewise-stage], [data-window-deck]').forEach((stage) => {
    const canvas = stage.querySelector('[data-datewise-canvas]');
    const floatWin = stage.querySelector('[data-datewise-float]');
    const slides = floatWin ? [...floatWin.querySelectorAll('img')] : [];
    const video = floatWin ? floatWin.querySelector('video') : null;
    if (!canvas || !floatWin || (!slides.length && !video)) return;
    if (video) video.playbackRate = 1.25;

    const hasGSAP = typeof window.gsap !== 'undefined';
    const isTouch = window.matchMedia('(max-width: 800px), (hover: none), (pointer: coarse)').matches;
    let isVisible = true;
    let hovering = false;
    let slideIdx = 0;
    let slideTimer = null;

    // Crossfade images inside the floating window (permanent home image stays static)
    const showSlide = (next) => {
      const prevEl = slides[slideIdx];
      const nextEl = slides[next];
      if (!prevEl || !nextEl || prevEl === nextEl) return;
      slideIdx = next;
      if (hasGSAP && !reduceMotion) {
        window.gsap.to(prevEl, { opacity: 0, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
        window.gsap.to(nextEl, { opacity: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
      } else {
        prevEl.classList.remove('is-active');
        nextEl.classList.add('is-active');
      }
    };

    const startSlideshow = () => {
      if (video && isTouch && !reduceMotion) video.play().catch(() => { });
      if (slideTimer || reduceMotion || slides.length < 2) return;
      slideTimer = setInterval(() => {
        if (isVisible && (hovering || isTouch)) showSlide((slideIdx + 1) % slides.length);
      }, 1050);
    };

    const stopSlideshow = () => {
      if (video) video.pause();
      clearInterval(slideTimer);
      slideTimer = null;
    };

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) startSlideshow();
        else stopSlideshow();
      }, { threshold: 0.05 }).observe(stage);
    } else {
      startSlideshow();
    }

    if (isTouch || reduceMotion) return;

    let tx = 0, ty = 0;
    let cx = 0, cy = 0;
    let lastX = 0, lastY = 0;
    let tickerActive = false;

    const tick = () => {
      if (!isVisible) { tickerActive = false; if (hasGSAP) window.gsap.ticker.remove(tick); return; }
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;

      if (hasGSAP) {
        window.gsap.set(floatWin, { x: cx, y: cy });
      } else {
        floatWin.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      }

      const settled = Math.abs(tx - cx) < 0.15 && Math.abs(ty - cy) < 0.15;
      if (!hovering && settled) {
        tickerActive = false;
        if (hasGSAP) window.gsap.ticker.remove(tick);
      } else if (!hasGSAP) {
        requestAnimationFrame(tick);
      }
    };

    const ensureTicker = () => {
      if (tickerActive) return;
      tickerActive = true;
      if (hasGSAP) window.gsap.ticker.add(tick);
      else requestAnimationFrame(tick);
    };

    const updateTarget = (clientX, clientY) => {
      lastX = clientX;
      lastY = clientY;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (clientX - rect.left) / rect.width;
      const ny = (clientY - rect.top) / rect.height;
      tx = nx * canvas.clientWidth - floatWin.offsetWidth * 0.5;
      ty = ny * canvas.clientHeight - floatWin.offsetHeight * 0.5;
    };

    const leaveStage = () => {
      if (!hovering) return;
      hovering = false;
      customCursor?.classList.remove('is-hidden');
      if (video) video.pause();
      if (hasGSAP) {
        window.gsap.to(floatWin, { opacity: 0, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
        window.gsap.to(canvas, { scale: 1, duration: 0.75, ease: 'power3.out', overwrite: 'auto' });
      } else {
        floatWin.style.opacity = '0';
        canvas.style.transition = 'transform .75s cubic-bezier(.23,1,.32,1)';
        canvas.style.transform = 'scale(1)';
      }
      ensureTicker();
    };

    stage.addEventListener('pointerenter', (e) => {
      hovering = true;
      customCursor?.classList.add('is-hidden');
      if (video && !reduceMotion) { video.playbackRate = 1.25; video.play().catch(() => { }); }
      updateTarget(e.clientX, e.clientY);
      cx = tx;
      cy = ty;
      const targetScale = window.innerWidth <= 1000 ? 1.025 : 1.045;
      if (hasGSAP) {
        window.gsap.set(floatWin, { x: cx, y: cy });
        window.gsap.to(floatWin, { opacity: 1, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
        window.gsap.to(canvas, { scale: targetScale, duration: 0.65, ease: 'power3.out', overwrite: 'auto' });
      } else {
        floatWin.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
        floatWin.style.opacity = '1';
        canvas.style.transition = 'transform .65s cubic-bezier(.23,1,.32,1)';
        canvas.style.transform = `scale(${targetScale})`;
      }
      ensureTicker();
    });

    stage.addEventListener('pointermove', (e) => {
      if (!hovering || !isVisible) return;
      updateTarget(e.clientX, e.clientY);
      ensureTicker();
    });

    stage.addEventListener('pointerleave', leaveStage);

    window.addEventListener('scroll', () => {
      if (!hovering || !isVisible) return;
      const rect = canvas.getBoundingClientRect();
      const inside = lastX >= rect.left && lastX <= rect.right && lastY >= rect.top && lastY <= rect.bottom;
      if (!inside) {
        leaveStage();
        return;
      }
      updateTarget(lastX, lastY);
      ensureTicker();
    }, { passive: true });
  });
})();
