# Leon Vasari — Filmography

A self-contained static recreation of the **Leon Vasari** cinematic filmography page (a Frontend Frames design; visual inspiration credited to [MotionSites AI](https://motionsites.ai/)).

Twelve fictional films, 1958–1989, presented as a worn VHS shelf on a warm paper artboard: a featured tape stands in front of the shelf showing its front cover, decade filters jump to the first film of each era, and every tape opens a detail view with an original synopsis and its archive streaming state.

## Running

No build step, no framework — plain HTML, CSS, and vanilla JavaScript.

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Or deploy the folder as-is to any static host (Vercel config included, `framework: null`).

## Files

- `index.html` — semantic page shell (header/nav/main/footer + detail `<dialog>`)
- `styles.css` — the full visual system (paper grain, shelf, spines, featured cover, caption, dialog)
- `app.js` — the film data, original inline-SVG cover artwork, and all interactions

## Interactions

- Click a spine to feature it (click again, or press the circular **Open** button, to inspect)
- Prev/next arrows step through all twelve films, wrapping at the ends
- Decade filter jumps to the first film of the decade; the active pill follows the featured film
- Drag or scroll-wheel to browse the shelf; the featured tape stays centered
- Keyboard: `←` / `→` step films, `Enter` inspects, `Escape` closes
- `prefers-reduced-motion` is respected throughout

All artwork is original inline SVG drawn for this page; the only external asset is the Playfair Display webfont.
