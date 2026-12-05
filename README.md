# Vedant Bajpai — Portfolio

Plain HTML, CSS and JavaScript. No build step, no installs.

## Open in Antigravity
1. Unzip this folder somewhere (e.g. Desktop).
2. Antigravity → **File › Open Folder…** → choose `vedant-portfolio`.
3. Preview: open `index.html` in a browser, or use a live server
   (e.g. run `npx serve .` in the terminal, or the Live Server extension).

## Files
```
index.html            home: hero, selected work, proof, designer side, toolkit, footer
about.html            portrait scan, facts, process, results
projects.html         all projects, one working demo each
design.html           type, spacing, motion and colour, each one playable
css/pages.css         styles for about.html and projects.html
js/about.js           About page scenes
js/projects.js        Projects page demos
js/design.js          Design page demos
js/face.js            face landmarks of the portrait (MediaPipe output)
js/nz-days.js         New Zealand working-day maths (self-check: node js/nz-days.js)
css/styles.css        design tokens at the top (:root), then one block per section
js/main.js            interactions: name scramble, intro + ambient sound, smart nav, scene switch,
                      cursor, reveals, counters, clock
assets/sounds/intro.mp3    plays with the name scramble on load
assets/sounds/ambient.mp3  background music, starts after the first scroll
assets/metap.webp     MetaP screenshot (compressed; .png original kept)
assets/foresee.webp   Foresee Consulting screenshot (compressed; .png original kept)
assets/plates/*.svg   generated artwork for projects without screenshots
assets/Vedant_Bajpai_Resume.pdf
```

## To finish
- [ ] Point the MetaP and proctoring buttons at real repos (they go to the GitHub profile).
- [ ] Add an `og:image` so shared links show a preview.
- [ ] Optional: a real contact form (Formspree / Netlify Forms). For now the footer has a mailto link + Copy button.

## Sound
- Every load starts at the top. The name and the micro-typography under it scramble and settle
  on their own in 1.6 s, at the moment `intro.mp3` starts (never waiting more than ~0.5 s for audio).
- Browsers block sound until the visitor interacts. If that happens the intro still forms silently,
  and the visitor's first tap on an empty part of the hero replays it once with the sound.
- The moment the visitor scrolls, `ambient.mp3` fades in. The pill at the bottom toggles it; a mute is remembered.
  Clicks on links/buttons never start audio.

## Easter eggs
- Hover the letters of the name — they turn italic.
- Press **S** (or the "Change scene" pill) to switch the hero colours.
- Custom cursor turns into "View ↗ / Visit ↗" over projects.

## Deploy
Drag the folder into Netlify or Vercel, or push to GitHub and enable GitHub Pages.
