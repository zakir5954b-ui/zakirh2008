# Zakir Hussain Portfolio — Customized + Grok API Integration

**Live Site:** https://zakirhu2008.web.app/

## Provenance & What I Built

- **Base frontend:** This portfolio's static frontend (`public/_astro/`, `public/models/`, `public/splats/`) was reverse-engineered/adapted from an existing portfolio design (Dominik Fojcik — see attribution below) as a learning and customization exercise.
- **What I added:**
  - Personal content, portrait (`public/hero-portrait.png`), and showcase pages (`/me`, `/fav-anime`, `/my-edits`, `/best-ai-tools`).
  - **Ask Grok Portfolio Q&A (`public/grok-widget.js` + `serve.py` `/api/grok`):** A monochrome CRT-styled Q&A modal triggered from the top-right header (`ASK GROK ≡`) using vanilla JS and a local Python proxy. When `XAI_API_KEY` is set (via environment variable or `.env`), it calls `https://api.x.ai/v1/chat/completions` (`grok-3-mini` by default, configurable with `GROK_MODEL` and `GROK_BASE_URL`) and measures response latency. Without an API key, it runs in `local-fallback` mode so the Q&A modal works cleanly out of the box.

## Run with Grok Integration

Copy `.env.example` to `.env` and add your xAI key (optional — without it, `serve.py` runs in `local-fallback` mode):

```powershell
python serve.py --port 4173
```

Or pass the key directly in PowerShell:

```powershell
$env:XAI_API_KEY = "your-xai-api-key"
python serve.py --port 4173
```

Then open `http://127.0.0.1:4173` and click **ASK GROK** in the top-right header.

---

# Fojcik portfolio: recovered frontend

A local, runnable reconstruction of the public frontend inspected on 17 November 2026. This preserves the delivered graphics code and assets. It is not the author's original Astro source repository.

## Run

Requires Python 3.9 or newer and a modern browser with hardware graphics enabled. No npm installation or build step is needed.

On Windows, double-click `start.cmd`. Then open **http://127.0.0.1:4173**.

Alternatively, run `python serve.py` from this folder. To use another port: `python serve.py --port 4174`.

## Included

- Homepage portrait, scrolling scene, project panels and gallery interactions.
- About, contact, credits, articles, tools and privacy routes.
- Three.js renderer, worker transport, WebGL fallback, shaders, compressed models, textures, fonts and project images.
- `source-manifest.json`: upstream URLs, original byte counts and SHA-256 hashes.
- `local-changes.json`: exact scope of local adaptations.

## Local adaptations

The original renderer checks its hostname. The local copy permits rendering on `localhost` and `127.0.0.1`, while preserving the site's copy-attribution banner. Other host behavior is unchanged.

The Cloudflare analytics beacon is removed. Same-origin connection policy prevents outbound analytics. The contact form displays a local-demo message and does not send data. The local server also rejects POST requests. External article/social links still lead to their original destinations when deliberately opened.

## Code map

| File under `public/_astro` | Responsibility |
|---|---|
| `layout.astro_astro_type_script_index_2_lang.Bus_C_Mv.js` | Main page coordination, Lenis scrolling, DOM panels and input |
| `render-path.CjArXOJJ.js` | Worker selection, main-thread fallback, lifecycle |
| `render-app-BuNcj5sy.js` | Worker graphics runtime and bundled Three.js |
| `render-app.B5TwDRxr.js` | Main-thread graphics runtime |
| `scene-BiZHmtcy.js` | Homepage scene choreography and portrait |
| `scene.ChyIvjWb.js` | Corresponding main-thread scene module |
| `splat-scan-Cn62ffZA.js` | Shared splat and analog effects |
| `screen.BQU6BZA3.js` | ImageBitmap frame transport |
| `stores.Dok4SYXk.js` | State synchronization and effect switches |

HTML and inline styles are in `public/index.html` and each route's `index.html`. The recovered JavaScript is the site's compiled production output; original component names, TypeScript and build configuration cannot be recovered reliably from these files alone.

## Attribution and limits

Original design, content and assets belong to Dominik Fojcik and their respective credited creators: https://www.fojcikdominik.com/credits. Existing credits and third-party license comments are retained. This bundle grants no additional reuse or publication rights.

The contact backend is not included. Physical mobile devices, every graphics fallback, and every accessibility setting have not been tested. Browser graphics capabilities affect the result.

## Still hero portrait update

The hero uses `public/hero-portrait.png`, a transparent cutout of the supplied image.
The background was removed at the user's request. The original moving portrait
and its video/impostor assets are removed. Both rendering paths use the shared
`public/_astro/still-portrait.js` module for stationary screen-space sampling.
The existing CRT color, grain, tracking/glitch, grid, page layout and other sections
are retained. The grid uses the first frame of its existing quadtree data.

The photo has an aspect-preserving centered crop for desktop and mobile, remains
fixed while the intro is active, and disappears when leaving the intro. CRT noise
and light effects can still animate over it. No cursor or scroll values enter its
image coordinates. See `PORTRAIT-CHANGES.md` for changed files and verification limits.
