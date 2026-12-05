/* ==========================================================
   Vedant Bajpai — Portfolio · interactions
   Plain JS, no build step. Each block is independent.
   ========================================================== */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.hero');
  const returning = document.documentElement.classList.contains('is-returning'); // set in index.html <head>

  // localStorage can throw (private mode, blocked storage) — never let it break the page
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
  };
  // Same, but only for this visit: carries "already entered" and the music position between pages
  const visit = {
    get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { /* ignore */ } },
  };

  /* ---------- 0. Smooth wheel scrolling (Lenis, native scroll underneath) ---------- */
  const lenis = window.Lenis && !reduceMotion ? new window.Lenis({ autoRaf: true, anchors: true, lerp: 0.11 }) : null;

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
        const raw = el.dataset.count;
        const target = Number(raw);
        const decimals = (raw.split('.')[1] || '').length;
        const suffix = el.dataset.suffix !== undefined ? el.dataset.suffix : '%';
        const start = performance.now();
        const dur = 1400;
        const tick = (t) => {
          const p = Math.min((t - start) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 4);
          el.textContent = (target * eased).toFixed(decimals) + suffix;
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
    { label: 'Software Intern at', name: 'Skilofessional Pvt Ltd' },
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
    const navTop = hero || document.querySelector('[data-nav-top]');
    if (navTop && 'IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        nav.classList.toggle('is-solid', !entry.isIntersecting);
      }, { rootMargin: `-${Math.round(nav.offsetHeight)}px 0px 0px 0px` }).observe(navTop);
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
  if (hero && !returning && 'scrollRestoration' in history) { history.scrollRestoration = 'manual'; window.scrollTo(0, 0); }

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
      ambient.currentTime = Number(visit.get('vb-music')) || 0;   // pick up where the last page left off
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
    if (!intro || returning || muted()) { hideTap(); go(); return; }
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
    const minLoader = loader && !reduceMotion && !returning ? new Promise((r) => setTimeout(r, 950)) : Promise.resolve();

    let entered = false;
    const enterSite = () => {
      if (entered) return;
      entered = true;
      visit.set('vb-in', '1');
      if (loader && returning) loader.remove();
      else if (loader) {
        loader.classList.add('is-done');
        loader.addEventListener('transitionend', () => loader.remove(), { once: true });
      }
      scrambleStart();
      introThenSettle();
      if (ambientState === 'blocked') playAmbient();
    };

    Promise.all([
      Promise.race([fontsReady, new Promise((r) => setTimeout(r, 600))]),
      Promise.race([pageReady, new Promise((r) => setTimeout(r, returning ? 0 : 2000))]),
      minLoader
    ]).then(() => {
      if (!loader || reduceMotion || returning) {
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
    if (!soundBtn || scrolled || window.scrollY < 4) return;
    scrolled = true;
    soundBtn.classList.add('is-shown');
    if (hero && !returning) playAmbient();    // only a fresh visit to the home page starts music; other pages continue it
  };
  if (visit.get('vb-music') && soundBtn) {
    soundBtn.classList.add('is-shown');
    playAmbient();
  }
  window.addEventListener('pagehide', () => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'auto';   // so Back returns to the same spot
    visit.set('vb-music', ambientState === 'playing' ? String(ambient.currentTime) : '');
    ambient?.pause();
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && ambientState === 'playing') ambient.play().catch(() => setBtn('blocked'));
  });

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
      if (open) lenis?.stop(); else lenis?.start();
      if (open) menuEl.querySelector('a')?.focus({ preventScroll: true });
    };
    menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
    menuEl.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuEl.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
    });
  }
  /* ---------- 14. WINDOW-DECK — Centralized Controller (GSAP + Media Lifecycle) ---------- */
  const customCursor = document.querySelector('.cursor');
  const deckStages = [...document.querySelectorAll('[data-datewise-stage], [data-window-deck]')];
  if (deckStages.length) {
    const hasGSAP = typeof window.gsap !== 'undefined';
    const isTouchQuery = window.matchMedia('(max-width: 800px), (hover: none), (pointer: coarse)');
    let isTouch = isTouchQuery.matches;
    let activeDeck = null;
    let tickerRunning = false;
    let scrollRaf = 0;

    const safeLoadVideo = (video) => {
      if (!video) return;
      if (!video.src && video.dataset.src) {
        video.src = video.dataset.src;
        video.preload = 'auto';
        video.load();
      }
    };

    const safePlayVideo = (deck) => {
      const { video } = deck;
      if (!video || reduceMotion) return;
      safeLoadVideo(video);
      video.playbackRate = 1.25;
      deck.wantPlay = true;
      if (deck.playPromise) return;
      const attempt = video.play();
      if (attempt && typeof attempt.then === 'function') {
        deck.playPromise = attempt.then(() => {
          deck.playPromise = null;
          if (!deck.wantPlay && !video.paused) video.pause();
        }).catch((err) => {
          deck.playPromise = null;
          if (err && err.name !== 'AbortError') {
            console.warn('[WindowDeck] Video playback failed:', err.name, err.message);
          }
        });
      }
    };

    const safePauseVideo = (deck) => {
      const { video } = deck;
      if (!video) return;
      deck.wantPlay = false;
      if (deck.playPromise) return; // resolved handler above will pause cleanly
      if (!video.paused) video.pause();
    };

    const decks = deckStages.map((stage) => {
      const canvas = stage.querySelector('[data-datewise-canvas]');
      const floatWin = stage.querySelector('[data-datewise-float]');
      const slides = floatWin ? [...floatWin.querySelectorAll('img')] : [];
      const video = floatWin ? floatWin.querySelector('video') : null;
      if (!canvas || !floatWin || (!slides.length && !video)) return null;

      if (video) {
        video.muted = true;
        video.playsInline = true;
        video.addEventListener('error', () => {
          console.warn('[WindowDeck] Video media error:', video.error?.message || 'Unknown error');
        });
      }

      return {
        stage,
        canvas,
        floatWin,
        slides,
        video,
        visible: false,
        nearViewport: false,
        hovering: false,
        wantPlay: false,
        playPromise: null,
        slideIdx: 0,
        slideTimer: null,
        metrics: { left: 0, top: 0, width: 1, height: 1, cw: 1, ch: 1, fw: 0, fh: 0 },
        tx: 0, ty: 0,
        cx: 0, cy: 0,
        lastX: 0, lastY: 0,
      };
    }).filter(Boolean);

    const measureDeck = (deck) => {
      const rect = deck.canvas.getBoundingClientRect();
      deck.metrics.left = rect.left;
      deck.metrics.top = rect.top;
      deck.metrics.width = rect.width || 1;
      deck.metrics.height = rect.height || 1;
      deck.metrics.cw = deck.canvas.clientWidth || 1;
      deck.metrics.ch = deck.canvas.clientHeight || 1;
      deck.metrics.fw = deck.floatWin.offsetWidth;
      deck.metrics.fh = deck.floatWin.offsetHeight;
    };

    const showSlide = (deck, next) => {
      const prevEl = deck.slides[deck.slideIdx];
      const nextEl = deck.slides[next];
      if (!prevEl || !nextEl || prevEl === nextEl) return;
      deck.slideIdx = next;
      if (hasGSAP && !reduceMotion) {
        window.gsap.to(prevEl, { opacity: 0, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
        window.gsap.to(nextEl, { opacity: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
      } else {
        prevEl.classList.remove('is-active');
        nextEl.classList.add('is-active');
      }
    };

    const startDeckMedia = (deck) => {
      if (deck.video && (deck.hovering || isTouch) && deck.visible) safePlayVideo(deck);
      if (deck.slideTimer || reduceMotion || deck.slides.length < 2) return;
      deck.slideTimer = setInterval(() => {
        if (deck.visible && (deck.hovering || isTouch)) {
          showSlide(deck, (deck.slideIdx + 1) % deck.slides.length);
        }
      }, 1050);
    };

    const stopDeckMedia = (deck) => {
      safePauseVideo(deck);
      clearInterval(deck.slideTimer);
      deck.slideTimer = null;
    };

    const tickAll = () => {
      let anyActive = false;
      for (let i = 0; i < decks.length; i++) {
        const d = decks[i];
        if (!d.visible) continue;
        const dx = d.tx - d.cx;
        const dy = d.ty - d.cy;
        const settled = Math.abs(dx) < 0.15 && Math.abs(dy) < 0.15;
        if (!d.hovering && settled) continue;
        anyActive = true;
        d.cx += dx * 0.14;
        d.cy += dy * 0.14;
        if (hasGSAP) {
          window.gsap.set(d.floatWin, { x: d.cx, y: d.cy });
        } else {
          d.floatWin.style.transform = `translate3d(${d.cx}px, ${d.cy}px, 0)`;
        }
      }
      if (!anyActive) {
        tickerRunning = false;
        if (hasGSAP) window.gsap.ticker.remove(tickAll);
      } else if (!hasGSAP) {
        requestAnimationFrame(tickAll);
      }
    };

    const ensureTicker = () => {
      if (tickerRunning || isTouch || reduceMotion) return;
      tickerRunning = true;
      if (hasGSAP) window.gsap.ticker.add(tickAll);
      else requestAnimationFrame(tickAll);
    };

    const updateTargetFromCache = (deck, clientX, clientY) => {
      deck.lastX = clientX;
      deck.lastY = clientY;
      const m = deck.metrics;
      const nx = (clientX - m.left) / m.width;
      const ny = (clientY - m.top) / m.height;
      deck.tx = nx * m.cw - m.fw * 0.5;
      deck.ty = ny * m.ch - m.fh * 0.5;
    };

    const deactivateDeck = (deck) => {
      if (!deck || !deck.hovering) return;
      deck.hovering = false;
      if (activeDeck === deck) activeDeck = null;
      customCursor?.classList.remove('is-hidden');
      safePauseVideo(deck);
      if (hasGSAP) {
        window.gsap.to(deck.floatWin, { opacity: 0, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
        window.gsap.to(deck.canvas, { scale: 1, duration: 0.75, ease: 'power3.out', overwrite: 'auto' });
      } else {
        deck.floatWin.style.opacity = '0';
        deck.canvas.style.transition = 'transform .75s cubic-bezier(.23,1,.32,1)';
        deck.canvas.style.transform = 'scale(1)';
      }
      ensureTicker();
    };

    const activateDeck = (deck, clientX, clientY) => {
      if (activeDeck && activeDeck !== deck) deactivateDeck(activeDeck);
      activeDeck = deck;
      deck.hovering = true;
      customCursor?.classList.add('is-hidden');
      measureDeck(deck);
      updateTargetFromCache(deck, clientX, clientY);
      deck.cx = deck.tx;
      deck.cy = deck.ty;
      if (deck.video && !reduceMotion) safePlayVideo(deck);
      const targetScale = window.innerWidth <= 1000 ? 1.025 : 1.045;
      if (hasGSAP) {
        window.gsap.set(deck.floatWin, { x: deck.cx, y: deck.cy });
        window.gsap.to(deck.floatWin, { opacity: 1, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
        window.gsap.to(deck.canvas, { scale: targetScale, duration: 0.65, ease: 'power3.out', overwrite: 'auto' });
      } else {
        deck.floatWin.style.transform = `translate3d(${deck.cx}px, ${deck.cy}px, 0)`;
        deck.floatWin.style.opacity = '1';
        deck.canvas.style.transition = 'transform .65s cubic-bezier(.23,1,.32,1)';
        deck.canvas.style.transform = `scale(${targetScale})`;
      }
      ensureTicker();
    };

    // Single shared preload observer (loads video only when near viewport)
    if ('IntersectionObserver' in window) {
      const preloadIO = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const deck = decks.find((d) => d.stage === entry.target);
          if (deck && entry.isIntersecting && !deck.nearViewport) {
            deck.nearViewport = true;
            safeLoadVideo(deck.video);
            preloadIO.unobserve(entry.target);
          }
        });
      }, { rootMargin: '250px 0px' });

      const visIO = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const deck = decks.find((d) => d.stage === entry.target);
          if (!deck) return;
          deck.visible = entry.isIntersecting;
          if (deck.visible) {
            startDeckMedia(deck);
          } else {
            stopDeckMedia(deck);
            if (deck.hovering) deactivateDeck(deck);
          }
        });
      }, { threshold: 0.05 });

      decks.forEach((d) => {
        preloadIO.observe(d.stage);
        visIO.observe(d.stage);
      });
    } else {
      decks.forEach((d) => {
        d.visible = true;
        safeLoadVideo(d.video);
        startDeckMedia(d);
      });
    }

    decks.forEach((deck) => {
      deck.stage.addEventListener('pointerenter', (e) => {
        if (isTouch || reduceMotion) return;
        activateDeck(deck, e.clientX, e.clientY);
      });
      deck.stage.addEventListener('pointermove', (e) => {
        if (isTouch || reduceMotion || !deck.hovering || !deck.visible) return;
        updateTargetFromCache(deck, e.clientX, e.clientY);
        ensureTicker();
      });
      deck.stage.addEventListener('pointerleave', () => {
        if (isTouch || reduceMotion) return;
        deactivateDeck(deck);
      });
    });

    // Single rAF-coalesced scroll & resize handler for the active deck
    window.addEventListener('scroll', () => {
      if (!activeDeck || !activeDeck.hovering || scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        const deck = activeDeck;
        if (!deck || !deck.hovering) return;
        measureDeck(deck);
        const m = deck.metrics;
        const inside = deck.lastX >= m.left && deck.lastX <= m.left + m.width &&
                       deck.lastY >= m.top && deck.lastY <= m.top + m.height;
        if (!inside) {
          deactivateDeck(deck);
          return;
        }
        updateTargetFromCache(deck, deck.lastX, deck.lastY);
        ensureTicker();
      });
    }, { passive: true });

    window.addEventListener('resize', () => {
      isTouch = isTouchQuery.matches;
      if (activeDeck) {
        if (isTouch) deactivateDeck(activeDeck);
        else measureDeck(activeDeck);
      }
    }, { passive: true });

    // Pause active deck video when browser tab goes hidden
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        decks.forEach((d) => safePauseVideo(d));
      } else if (isTouch) {
        decks.forEach((d) => { if (d.visible && d.video) safePlayVideo(d); });
      } else if (activeDeck?.hovering && activeDeck.video) {
        safePlayVideo(activeDeck);
      }
    });
  }

  /* ---------- 15. Toolkit: choose a project, its tools light up (choose it again to clear) ---------- */
  const kit = document.querySelector('[data-kit]');
  if (kit) {
    const picks = [...kit.querySelectorAll('[data-pick]')];
    const tools = [...kit.querySelectorAll('[data-used]')];
    const said = kit.querySelector('[data-kit-said]');
    picks.forEach((btn) => btn.addEventListener('click', () => {
      const on = btn.getAttribute('aria-pressed') !== 'true';
      picks.forEach((o) => o.setAttribute('aria-pressed', String(on && o === btn)));
      kit.classList.toggle('is-picked', on);
      const used = tools.filter((t) => {
        const hit = on && t.dataset.used.split(' ').includes(btn.dataset.pick);
        t.classList.toggle('is-used', hit);
        return hit;
      });
      said.textContent = on ? `${btn.textContent}: ${used.map((t) => t.textContent).join(', ')}.` : '';
    }));
  }
})();
