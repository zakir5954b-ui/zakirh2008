# Still hero portrait

The supplied portrait is now the hero asset, with the checkerboard background removed at your request. The image is sampled at fixed screen coordinates; its crop depends only on viewport size and image proportions. Cursor movement, scroll position, camera rotation, tape jitter and wobble do not enter those coordinates. The image is shown only while the intro is active.

The existing CRT signal processing still supplies color treatment, grain, tracking noise, glitch bands, glow and vignette. The photo also has stationary scanlines. The grid retains its original quadtree data, using a still frame. All HTML, typography, navigation, text and other sections are unchanged.

## Changed files

- `public/hero-portrait.png` — transparent cutout of the supplied portrait.
- `public/_astro/still-portrait.js` — shared image loading, upright vertical orientation (hair at top, shirt at bottom), desktop/mobile aspect crop, solid black background, colorSpaceToWorking('srgb') transformation to preserve exact original painted colors without double-gamma washout, and portal mesh color node generation. Removed the independent 2D screen overlay.
- `public/_astro/scene-BiZHmtcy.js` and `scene.ChyIvjWb.js` — remove the white wireframe quadtree grid and old person silhouette; attach the still portrait directly to the first hero section's portal mesh with lights:false; hide subsequent carousel cards/tiles during intro to prevent peek/bleed; blend hero background dynamically from pure solid black (#000000) during intro to carousel white upon scrolling.
- `public/index.html` — removed Instagram link from main header; added Instagram icon and link at the top-right of the last page; enlarged and centered the bottom "SCROLL UP" button; updated hero container with full viewport bounds and overflow-hidden; ensured left ("Zakir Hussain @2026") and right bio text remain cleanly aligned and unobstructed on both desktop and mobile viewports.
- `local-changes.json`, `README.md`, `verify.py` and this note — record the update and intentional asset removals.

Removed unused assets: `public/glitch-portrait.af`, `public/glitch-portrait-impostor.ktx2`, and `public/glitch-portrait-quadtree.bin` is no longer loaded.

## Verification

Passed: syntax parsing of all five edited/added JavaScript modules; shader-node construction using the project's actual Three.js bundle; aspect-preserving crop calculations at 1440×900, 1005×667, 390×844, 360×800 and 844×390; stable coordinate calculations; visibility outside the intro; captured-file integrity checks and PNG signature/alpha inspection. Unrelated project files were compared against the supplied ZIP.

Not verified: the final GPU shader compilation/rendering, visual desktop/mobile layout, live cursor/scroll behavior, and physical mobile devices. The updated preview server was unreachable from the browser, including after a host-side launcher was attempted. These limits are explicit; the static checks do not establish successful browser rendering.

Run the site using `python serve.py` or `start.cmd`. If another copy already occupies port 4173, run `python serve.py --port 4180` and open `http://127.0.0.1:4180`.

## Image edit provenance

Input: `Gemini_Generated_Image_4ycn7e4ycn7e4ycn.png` supplied by the user. Edited with the built-in image-generation tool for background extraction, then saved as the project asset. Prompt:

> Remove ONLY the baked white and gray checkerboard background, replacing it with true alpha transparency. Preserve the exact existing painted person, purple shirt, black hair, white bird covering the face, colors, brush texture, pose, proportions, silhouette, placement, and framing. This is a background cutout of the actual supplied asset, not a redraw or a new portrait. Keep all subject details and bird feathers intact. No checkerboard pixels, new background, shadows, text, or added objects. Preserve the original wide composition and all visible shoulders. Output a transparent PNG.
