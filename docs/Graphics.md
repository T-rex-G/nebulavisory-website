# The Company sphere · v0.5

**Keep Canvas 2D for the candidate.** Both paths sustained similar frame intervals on the test host. WebGL 2 used less main-thread time. In the open view, Canvas made the four ideas easier to tell apart. Each disc has a distinct drawing and the chosen one expands, brightens and gains two markers. The shader study gave the shell a softer grain but reduced the center to four faint, similar rings at phone scale.

## What the visitor sees

The [illustration](../src/components/Boundary.astro) follows one unfamiliar sign-in through evidence, inference, independent verification and authority. A conclusion alone cannot authorize action. The company introduction stays visible. The new hand is a static generated image. A localized reflection spreads and softens over the palm as the shell separates. The lighting is art-directed. There is no finger rig or physical light simulation.

The independent [renderer](../src/scripts/surface.ts) samples a sphere in three dimensions at golden-angle intervals. It rotates and projects the samples in perspective, batches them by shade in reusable buffers and draws the cutaway in the same canvas. Small canvases or devices reporting at most two logical processors use 2,450 samples and up to 640 px per side. The higher tier uses 4,000 and up to 896 px.

The [controller](../src/scripts/boundary.ts) separates horizontal drag from activation. Drag displaces nearby points and releases with bounded momentum. A tap briefly scatters the surface as it opens or closes. Native buttons and arrow keys provide alternatives. Reduced motion snaps to the selected state. Frames stop when settled, offscreen, covered by the menu or hidden. The static sphere and text disclosure remain available without a render context.

## Direct WebGL 2 comparison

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
