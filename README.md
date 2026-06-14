# @your_average_camera_wala — Photography Portfolio

Dark, cinematic, mobile-first single-page portfolio. React + Vite. Images are
pulled **live** from a shared OneDrive folder — upload a photo there and it
appears on the next page load. No rebuild, no Azure app, no secrets.

## Run locally

```bash
npm install
npm run dev          # http://localhost:5173  (/api/* served by a Vite dev plugin)
npm run build        # -> dist/
npm run preview      # serve the built dist/  (note: /api needs a host, see below)
```

`npm run dev` works fully — a dev middleware (in `vite.config.js`) runs the
`api/` functions locally, so the gallery loads real OneDrive images.

## How the OneDrive integration works

```
browser ── GET /api/photos ──▶ serverless fn ──▶ SharePoint REST (anon cookie)
browser ── /api/photo?f=… ──▶ serverless fn ──▶ getpreview.ashx / download.aspx
```

- The folder is shared as **"anyone with the link."** Hitting that link issues
  an anonymous cookie that can list + download. The functions cache it (~20 min).
- The browser never talks to sharepoint.com (CORS + no cookie). It only hits
  our own `/api`, which proxies bytes. Thumbnails ≈1024px, lightbox ≈2560px
  (via the `resolution` enum) — not the multi-MB originals.

Config lives in **`.env`** (copy from `.env.example`):

```
SHARE_URL="https://…sharepoint.com/:f:/g/personal/…"
```

To point at a different folder, just change `SHARE_URL` — the folder path is
auto-discovered from the share redirect.

## Caption naming (filename → hover title)

Rename files in OneDrive to control captions:

| Filename                    | Title        | Location | Category |
| --------------------------- | ------------ | -------- | -------- |
| `wet-neon__mg-road.jpg`     | Wet Neon     | Mg Road  | —        |
| `spark__brigade__street.jpg`| Spark        | Brigade  | street   |
| `sodium-hour.jpg`           | Sodium Hour  | —        | —        |
| `20260508_114155.jpg`       | 08 May 2026  | —        | — (date fallback) |
| `IMG_2418.jpg`              | Untitled     | —        | —        |

Rule: `__` splits **title / location / category**; `-` and `_` become spaces,
Title-Cased. Camera-default names fall back to a parsed date.

## Deploy

### Vercel (recommended — works as-is)

1. Push to GitHub, import in Vercel (it detects Vite).
2. Add env var **`SHARE_URL`** (Project → Settings → Environment Variables).
3. Deploy. `api/photos.js` and `api/photo.js` become functions automatically;
   `vercel.json` wires caching + SPA fallback.

### Netlify

Functions use a different signature. Move `api/*.js` to `netlify/functions/`
and wrap each handler:

```js
// netlify/functions/photos.js
import handler from "../../api/photos.js";
export default (req, ctx) => handler(req, ctx); // Netlify Edge: req/Response style
```

(Ask if you want these wrappers generated — Vercel is the smoother path.)

### GitHub Pages

Static only — **no serverless**, so the live OneDrive proxy won't run. The
gallery would fall back to the bundled Unsplash set. Use Vercel/Netlify for the
dynamic feature.

## Swap before going live

- `index.html` — `og:image`, `<link rel="canonical">`, hero `preload` href.
- `src/config/theme.js` — `email`, `instagram`, `city`.
- `src/utils/analytics.js` — wire your gtag / Plausible / PostHog id.
- (Optional) Hero uses an Unsplash frame for instant LCP. To use a OneDrive
  shot, set `HERO_IMAGE.src` in `src/config/images.js` to
  `/api/photo?f=<filename>&size=full`.

## A11y / perf

- `prefers-reduced-motion` kills all motion globally.
- Lightbox is a focus-trapped `role="dialog"`, keyboard + swipe nav.
- Lazy load via IntersectionObserver + shimmer skeletons.
- Lightbox code-split (`React.lazy`). Off-white on near-black ≈ 15:1 contrast.
