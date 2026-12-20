# Drawing the evidence · v0.5

## From the Iris to a security question

The [Home renderer](../src/scripts/geometry.ts) draws four original illustrations at a common scale. The [story controller](../src/scripts/story.ts) reads native scroll position. A moving diamond follows the identified route and crosses a moving seam during the handover. Clipping the two drawings keeps their labels separate. This replaces the former continuous interpolation between unrelated surfaces.

One visible canvas and at most two cached drawings share the same raster width, 708, 960 or 1200 pixels. Resizing within a tier preserves the cache. Moving well outside the stage or leaving the page releases its buffers. The same drawing code produces the [static figures](../scripts/illustrate.mjs). In short windows or with reduced motion, each chapter owns its own figure. The accessible description appears once per chapter in either mode.

## The sphere and the hand

The [original v0.5 hand](../studies/hand.png) stays still. The [lighting](../src/components/Boundary.astro) follows the shell opening. A highlight over the thumb and fingers softens, two smaller reflections spread to the sides, and the wrist fades earlier into the background. These are layered CSS masks over the image.

The [Canvas 2D renderer](../src/scripts/surface.ts) projects an uneven shell sampled at golden-angle intervals. Small offsets break up the grid. Perspective, depth and two shallow ridges affect the projected radii and brightness. Rounded samples are batched into ten tones. Only brighter grains get a soft outer edge. On canvases under 380 CSS pixels or devices reporting at most two logical processors, use 2,450 samples and at most 640 pixels per side. Otherwise use 4,000 and at most 896 pixels.

Open the sphere to compare four readings of an unfamiliar sign-in. Three observations converge on a record. A fork represents competing explanations. An independent record can corroborate the first. The final gate separates a permitted action from one requiring further authority. Select a numbered diagram directly or use its native button. The selected path draws once, with shape, size, contrast, text and pressed state identifying the selection.

The [controller](../src/scripts/boundary.ts) separates sideways drag from a tap and preserves native vertical scrolling and pinch zoom. Arrow keys and rotation buttons provide alternatives. Local displacement, opening scatter and momentum settle. Motion stops when covered by the menu, hidden or offscreen. Reduced motion snaps to the selected state. Static artwork and text remain available without a render context.

## Earlier WebGL 2 study

The comparison below concerns the [previous renderer](https://github.com/T-rex-G/nebulavisory-website/tree/1eeed946d7fc0e1d810718b394677fcbe6d0fc91). Its timings apply to the old square samples and discs. Reproduce them at that revision. The new paths and round profiles work within the current browser drawing and input model. See [current measurements](Checks.md) for the costs of this choice. There was no new GPU trial.

Run `node scripts/graphics.mjs --images ../sphere-review` with Playwright Chromium installed. The [study](../scripts/graphics.mjs) presents each renderer directly to its own visible canvas. Original GLSL computes particle positions from vertex IDs and draws points in one call. Both paths receive the same 96-frame sequence of rotation, tilt, separation, scatter and selection. Screen captures and pixel reads occur outside the timed loop.

Chromium 156.0.8078.79 on Linux ran Canvas, WebGL, WebGL, Canvas at each size. Ranges span two trials per row. Task share divides Chromium task time by elapsed time. Intervals measure animation callbacks. Submission excludes any asynchronous completion.

| Side | Path | Setup through first submission | Task share | p95 submission | p95 interval |
| --- | --- | ---: | ---: | ---: | ---: |
| 640 px | Canvas | 12.7–16.7 ms | 28.6–29.5% | 1.0–1.1 ms | 16.7 ms |
| 640 px | WebGL 2 | 10.2–14.5 ms | 19.2–23.7% | 0.1 ms | 16.7–16.8 ms |
| 896 px | Canvas | 17.4–23.0 ms | 44.1–44.2% | 0.8–1.0 ms | 16.7 ms |
| 896 px | WebGL 2 | 6.7–12.4 ms | 35.4–40.3% | 0.1–0.2 ms | 16.8 ms |

No sampled interval exceeded 50 ms. In all four WebGL trials, forced context loss suspended drawing. Rebuilding the program restored matching lit-pixel counts across the left, center and right regions. All eight trials released their canvases.

**Limits.** The shader uses simpler point-sampled discs, so visual workload differs. ANGLE reported SwiftShader software rendering. Physical GPU time, display latency, energy use and iPhone thermals remain unknown. Revisit the shader if a version with equally legible layers shows a meaningful device benefit. The shader stays outside the visitor build. See [page-level measurements](Checks.md) and the [React comparison](React.md).
