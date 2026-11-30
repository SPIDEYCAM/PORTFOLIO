# Prompt: portfolio upgrade (sound, scramble intro, smart nav, micrographics, recruiter review)

You're working on my personal portfolio in this folder. It's plain HTML/CSS/JS with no build step:
- `index.html` is the real site. `01-identity.html` … `08-closing.html` are study pages that each show one section, and each has its own copy of the markup.
- `css/styles.css` holds the design tokens in `:root`, then one block per section.
- `js/main.js` is one IIFE made of independent numbered blocks.

**Before you change anything, read all of `index.html`, `css/styles.css` and `js/main.js`.** Match the existing style: the Archivo, Instrument Serif and IBM Plex Mono fonts, the warm neutral palette, calm motion, and the `prefers-reduced-motion` handling. Don't add frameworks or libraries. Make every change in `index.html`, and copy it to the matching study page(s) so they stay in sync.

---

## 1. Intro sound + scramble effect on my name

- Sound file: `assets/sounds/WhatsApp Video 2026-11-30 at 3.32.23 AM.mp3`. It's short, about 2–3 s. Rename it to `assets/sounds/intro.mp3` and update the references.
- When the page loads, the hero name **"Vedant Bajpai"** (`h1.hero__name[data-split]`) should form through a **text scramble over 2 seconds**. Each letter cycles through random glyphs and settles on its real character, left to right. Run it at the **same moment** the intro sound plays, so the two are in sync.
- **Keep the existing hover effect**, where each letter turns italic on hover. Build the scramble on the existing `.word` / `.ch` spans and don't replace them. Make sure the italic hover still works during and after the scramble.
- **Autoplay limitation, handle it smartly:** browsers block audio until the user interacts with the page. So:
  - Try `audio.play()` on load. If it works, start the scramble at the same instant.
  - If it's blocked (the promise rejects), still run the scramble on load, but make it silent. Then play the intro sound once on the first user gesture (pointerdown, keydown or touchstart) if they're still near the top. Never play it twice.
  - Don't show an "enter site" gate.
- With `prefers-reduced-motion`, skip the scramble and show the name straight away.

## 2. Background music on scroll + player control

- Sound file: `assets/sounds/Pebble Beach_spotdown.org.mp3`. Rename it to `assets/sounds/ambient.mp3`. It's 5 MB, so use `preload="none"` or load it lazily.
- When the user **scrolls down a little** (past about 15% of the hero height), start this track as quiet, looping background music. Fade it in to about 0.35 volume over about 1.5 s.
- Add a small, minimal **play/pause control fixed at the bottom of the page**. Use the existing `.cap` pill style, or a tiny animated equaliser icon plus the word "Sound on/off" in IBM Plex Mono. It needs:
  - an `aria-label` and `aria-pressed`, and it must work from the keyboard
  - smooth fades when pausing and resuming, with no hard cuts
  - to remember the user's choice in `localStorage` (wrap it in try/catch). If they muted it, never auto-start it again.
  - to respect a blocked autoplay: if `play()` rejects, show the control in a "Tap for sound" state instead of failing silently.
- Make sure the intro sound and the background track don't clash. The background track should only start after the intro has finished.

## 3. Smart navigation bar

At the moment `.nav` sits inside the hero and scrolls away with it. Change it so:
- It's **fixed** at the top.
- **Scrolling down hides it** (it slides up). **Scrolling up shows it** (it slides back down). Use a small threshold (about 8px) so it doesn't jitter, and throttle with `requestAnimationFrame`.
- **At the top of the page (inside section 1, the hero)** it looks exactly as it does now: transparent over the gradient, with light text.
- **Once the user has scrolled past the hero**, the visible nav gets a **dark** treatment so it reads on the light page. Use a dark translucent background (`#1e1e1e` at about 85% opacity) with `backdrop-filter: blur`, light text, and a subtle bottom hairline.
- Use an IntersectionObserver on the hero to switch states, not scroll math. Animate with `transform` and `opacity` only.
- Keep it working on phones.

## 4. Foresee Consulting: use the real screenshot

- The screenshot is `assets/forseeconsulting.png` (the filename has a typo; rename it to `assets/foresee.png`).
- In the `.work--foresee` card, replace `assets/plates/foresee.svg` with this image. Fix the `aspect-ratio` to match the real image, and write proper alt text describing what's on the site.

## 5. Micrographics under my name: show the full range

Below the hero role line (`.hero__role`), or as a new band right after the hero, add a row of **small, original, inline-SVG micrographics**, one for each area I work in:

**AI engineering · Machine learning · Deep learning · Computer vision · LLMs · RAG · Agentic AI**

Design them like a designer would, not as clip-art icons:
- Thin strokes (1–1.25px, `vector-effect: non-scaling-stroke`) using `currentColor`, so they work in all three hero scenes.
- Each one is a tiny diagram of the idea itself. For example:
  - computer vision: a bounding box locking onto a shape
  - deep learning: stacked layers with connections
  - RAG: a query, then retrieved documents, then an answer
  - agentic AI: a loop of plan → act → observe
  - LLMs: tokens streaming in
  - ML: a scatter plot with a decision boundary
  - AI engineering: a model inside a service box
- Each one has a **subtle looping micro-animation** (CSS or SMIL), staggered so they don't move in unison, and turned off under reduced motion.
- Each one has a small IBM Plex Mono caption.
- On phones the row wraps neatly into a grid.

Then make the page clearly show that I can **take a product end to end**:
1. Understand the problem
2. Design the solution
3. Build the AI/ML component
4. Develop the frontend and backend
5. Integrate everything into a usable product
6. Deploy and maintain it

The `#process` section currently has 4 steps (Understand / Prototype / Build & design / Ship & measure). Rework it into these **6 stages**. Give each stage its own micrographic in the same visual language, and connect them visually, for example with a thin line that draws itself as you scroll. Keep the copy short, specific and in my voice. Where you can, tie each stage to a real project on the page (MetaP, DatewiseNZ, Foresee, the proctoring work).

## 6. Recruiter review (use a subagent)

After the build is done, **spawn a separate subagent with zero context about me or this conversation**. Prompt it to:

> Act as a senior software engineer / hiring manager who is deciding whether to interview this candidate for an ML engineer or full-stack role. You've never heard of them. Read `index.html` (plus the CSS/JS and assets as needed) the way a busy reviewer would. Give honest, specific feedback: your first impression in the first 10 seconds, what makes you want to interview them, what makes you hesitate, what's missing (links, proof, metrics, code), any claims that feel weak or unverifiable, UX or performance annoyances (including the sound), and the top 5 changes that would most improve their chances. Be blunt. These are notes for the candidate to read.

**Don't apply the reviewer's suggestions.** Just give me its notes, unedited, at the end of your reply. Put them in a file too: `REVIEW-NOTES.md`.

---

## Finish

- Test it in the browser with `npx serve .`: load, the scramble and sound together, scrolling, the nav hiding and showing, the dark nav state, the music control, mobile width, and reduced motion. Check the console for errors.
- Update `README.md` so the file list and easter eggs reflect the new features.
- Give me a short summary of what changed and anything you couldn't do.
