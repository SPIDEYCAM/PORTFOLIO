# Vedant Bajpai, portfolio

Plain HTML, CSS and JS. No build step, no npm. GSAP, ScrollTrigger and Lenis load from jsDelivr with pinned versions.
Preview: `npx serve .`

## Pages
| Page | What it is | Files |
|---|---|---|
| `index.html` | Tap loader, hero, selected work, proof, designer side, toolkit, footer | `css/styles.css`, `js/main.js` |
| `about.html` | Portrait scan, facts, process line, results | + `css/pages.css`, `js/about.js`, `js/face.js` |
| `projects.html` | Index, then five stacking sheets with a demo each | + `css/pages.css`, `js/projects.js`, `js/nz-days.js`, `js/face.js` |
| `design.html` | Kerning game, spacing unit, easing editor, colour scenes | + `css/pages.css`, `js/design.js` |
| `01-identity.html` … `08-closing.html` | Old one-section study copies, not linked from the site. Not kept in sync since the About page was split out | |

Nav, menu, floating dock (`.tabbar`, holds the sound button) and footer are copied into all four real pages. Change one, change all four.

## Rules
- The project cards on the home page stay as they are (WINDOW-DECK pattern, see `WINDOW-DECK.md`). Vedant asked for this.
- Tokens live in `:root` in `styles.css`. Three typefaces: Instrument Serif (display), Archivo wide (labels, numerals), IBM Plex Mono (body).
- Every motion needs a `prefers-reduced-motion` path. In `pages.css` the default styles are the static layout; `.is-live` is added by JS.
- Animate transform, opacity, clip-path. Canvas loops run only while on screen (`whileVisible` in `projects.js`).
- Demos must be honest: real model output is labelled as real, synthetic signal is labelled synthetic.
- Project facts come from the résumé PDF and the EEG paper in `assets/`. Do not invent metrics.

## How the non-obvious parts work
- **Loader**: an inline script in the `index.html` head adds `.is-returning` (already entered this visit, or a deep link), which skips the loader and the intro sound. A reload always shows it again.
- **Music**: only a fresh home visit starts it. `sessionStorage["vb-music"]` carries the position to the next page.
- **Page transitions**: cross-document View Transitions, CSS only, in `styles.css`. Browsers without support just navigate.
- **Nav colours**: `.nav--ink` on ivory pages; `[data-nav-top]` marks the block after which the bar turns dark.
- **Portrait lens** (About): one screen, no scroll effects; Vedant rejected a pinned scroll scene here. `js/face.js` is MediaPipe output for `assets/about/portrait.webp`. A new photo needs new landmarks, a new cut-out and a new person box (`BOX` in `about.js`).
- **Toolkit** (home): `data-used` on a tool lists the projects it lights up for. Keep it true to the résumé.
- **Sticky sheets**: link to the `.sheet-anchor` spans, never to the sheets, because a stuck element reports the wrong position.

## Checks
`node js/nz-days.js` tests the working-day maths. Its Matariki table ends in 2032.
