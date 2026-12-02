# Leon Vasari — Filmography

A self-contained static recreation of the **Leon Vasari** cinematic filmography page (a Frontend Frames design; visual inspiration credited to [MotionSites AI](https://motionsites.ai/)).

Twelve fictional films, 1958–1989, presented as a worn VHS shelf on a warm paper artboard: a continuous physics loop scrolls the tapes, and each tape morphs in 3D from its spine to its front cover as it reaches the centre. Decade filters jump to the first film of each era, and every tape opens a detail view with an original synopsis and its archive streaming state.

## Running

No build step, no framework — plain HTML, CSS, and vanilla JavaScript.

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Or deploy the folder as-is to any static host (Vercel config included, `framework: null`).

## Files

- `index.html` — semantic page shell (header/nav/main/footer + detail view)
- `styles.css` — the full visual system (paper grain, 3D tape faces, caption, detail view, custom cursor)
- `app.js` — the film data, original inline-SVG cover artwork, the physics frame loop, and all interactions

## Interactions

- Click a tape to bring it to the centre (click the centred tape, or the circular play button, to inspect it)
- Prev/next arrows step through all twelve films, wrapping at the ends
- Decade filter jumps to the first film of the decade; the sliding indicator follows the featured film
- Drag or scroll-wheel to browse the shelf with damped, physics-style motion
- Keyboard: `←` / `→` step films, `Enter` inspects, `Escape` closes
- A custom cursor expands into an "OPEN / 開く" badge over the centred cover (fine pointers only)
- `prefers-reduced-motion` is respected throughout

All artwork is original inline SVG drawn for this page; the only external assets are the Google Fonts (Newsreader, Inter Tight, Noto Serif SC, Noto Sans JP).
