# WINDOW-DECK — Reusable Project Showcase Pattern

Say **"use WINDOW-DECK for [project]"** anytime you want this interactive desktop window showcase on a project card.

## What `WINDOW-DECK` Does
1. **Permanent Home Screen (`.dw-main`):**
   - Image 1 stays fixed and completely still (no movement, no parallax, no slideshow swap).
   - Borderless: no browser frame, no title bar, no outline, no heavy shadow, no rounded card container.
2. **Hover-Only Floating Slideshow (`.dw-float`):**
   - Hidden (`opacity: 0`) until the mouse hovers over the project showcase.
   - Fixed aspect ratio (`16 / 10`) and compact proportional width (`34%` of parent) with `object-fit: cover; object-position: top center`.
   - Cycles rapidly (`1050ms` interval, `0.35s` GSAP crossfade) through images `2..N`.
   - Follows the mouse smoothly with GSAP lerp (`0.14`) and passes freely past the borders (no edge sticking), clipped cleanly to the parent window (`overflow: hidden` on `.dw-canvas`).
3. **Clean Cursor & Scale:**
   - Hides the floating `.cursor` dot (`.is-hidden`) while hovering the showcase.
   - No `"Visit ↗"` cursor label (`data-cursor` omitted on the card).
   - Gently scales the showcase window (`1.045` desktop / `1.025` tablet) on hover using GSAP `power3.out`.
4. **Mobile / Touch & Performance:**
   - On touch devices (`<= 800px` or `pointer: coarse`), mouse tracking and scaling are disabled, and `.dw-float` stays anchored cleanly in the bottom-right inside `.dw-canvas`.
   - `IntersectionObserver` pauses the slideshow and GSAP ticker when off-screen.

## Reusable HTML Snippet
```html
<a class="work work--<slug> reveal" href="<url>" target="_blank" rel="noopener">
  <div class="dw-stage" data-window-deck style="aspect-ratio: 16 / 9">
    <div class="dw-canvas" data-datewise-canvas>
      <div class="dw-main" data-datewise-main>
        <img src="assets/<folder>/1.png" alt="<Project> home interface">
      </div>
      <div class="dw-float" data-datewise-float aria-hidden="true">
        <img class="is-active" src="assets/<folder>/2.png" alt="">
        <img src="assets/<folder>/3.png" loading="lazy" alt="">
        <!-- add more slides as needed -->
      </div>
    </div>
  </div>
  <p class="work__meta"><Year> · <Client/Role></p>
  <div class="work__title"><h3><Title></h3><svg class="ne" viewBox="0 0 40 40" aria-hidden="true"><path d="M10 30 L30 10 M14 10 H30 V26"/></svg></div>
  <p class="work__desc"><Description></p>
</a>
```

## Implementation Files
- Styles: `css/styles.css` (`.dw-stage`, `.dw-canvas`, `.dw-main`, `.dw-float`, `.cursor.is-hidden`)
- Logic: `js/main.js` (Section `14. WINDOW-DECK`)
