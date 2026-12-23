# From observation to action · v0.5

## Home · following a change

The first frame is the original local Iris with HTML copy and links. A finite GSAP sequence animates the optics. Focus reveals warm inner fibers inside a mask. Scrolling draws a narrow bundle across the lens and into a larger field. This is a matched cut. No camera, biometric input or tracking is involved.

The [renderer](../scripts/illustrate.mjs) samples deterministic strands with variable winding, depth, junctions and light. It produces a 1440 × 1200 and 744 × 620 exposure for each reading. The [path function](../src/scripts/geometry.ts) also drives the live inspection light. In the first scene one tested route crosses otherwise unresolved branches. In the second, an exceptional request ends at a decoy. The third shows a change held at the permission surface while a read passes. A dashed trace preserves the earlier result as the final path detours around a changed dependency. The [closing print](../src/components/Detail.astro) brings the visitor back to the opening lens.

Each exposure is a responsive image, composited below a transparent Canvas 2D layer. Only the light, transition filaments and small path details need new strokes as the page moves. The image layer takes care of scale and crossfade. An unresolved image leaves a drawn filament in place. The [scroll measurements](Checks.md) include both the task cost and extra bytes of reaching these scenes.

[Scroll position](../src/scripts/story.ts) sets the scene, direction, brief hold and focus, so reverse travel does not depend on playback history. The stage enters on demand and releases its drawing surface when distant. Short or motion-free screens use static figures. Each chapter has the same description in the animated and inline versions. The story can be skipped. Text and links work without script.

## Technology and Research

[Seeded line studies](../scripts/filaments.mjs) retain texture without a per-frame simulation. Three native choices in the same dependency example draw a path over a shared exposure. Possible paths are dashed, one tested path is continuous and a crossbar shows a restriction. [A second illustration](../src/components/Decision.astro) separates availability from evidence that access controls work. The research index uses small crops. The full-size figure and its caption sit beside or below the text.

## Company · from observation to action

The [hand master](../studies/hand.png) remains the still v0.5 illustration. The thumb and finger joints, taper, nail edges and wrist fade survived inspection at the [rendered size](../src/components/Boundary.astro). A broad reflection on the thumb and fingers divides into two weaker highlights when the shell opens. Reviewing the no-script crop caught a rectangular edge over the thumb. Clipping the screen-blended fallback outside the sphere removes it. No camera, rig or tracking is involved.

The [previous cutaway](https://github.com/T-rex-G/nebulavisory-website/tree/0f905e19c28a80a73379c8856c8e0f88d22b46c0) switched to small diagrams on opening. Here the shell parts along a fixed seam. The two halves turn to reveal one column. Strands gather into a record, two possible explanations diverge, rings compare independent evidence and a narrow outlet stands for permission. This is a teaching example about a sign-in. The text carries the meaning because a silhouette alone cannot explain authorization. Selecting a layer expands its cross-section, sweeps light through it once and marks the corresponding named button.

The [controller](../src/scripts/boundary.ts) supports direct taps, horizontal drag with bounded momentum, arrows, keyboard, reassembly and reset. Vertical scrolling and pinch zoom stay native. Hidden, covered, settled and offscreen states cancel motion. Reduced motion snaps to the pose. Page exit releases the canvas and buffers. A restored context reconstructs the pose. With no canvas or script, the still and a disclosure retain the example. Regenerate the still with `node scripts/sphere.mjs --sphere-only`.

## Choosing the renderer

Both paths project the [same deterministic cloud](../src/scripts/surface.ts) with persistent identities, shallow ridges, directional light, depth-dependent scale, edge highlights, scatter and local displacement. At widths below 380 CSS pixels or two or fewer reported logical processors the backing square is capped at 640 px with 7,350 shell grains and 4,900 interior grains. Otherwise the caps are 896 px and 12,000 + 8,000 grains.

- **Canvas 2D** uses a reusable atlas of soft discs at quarter-pixel offsets, keeps the strongest exposure per pixel and submits one image. The image and exposure arrays need 1.95 or 3.83 MiB before browser backing stores. No readbacks in the animation.
- **WebGL 2** uses one streamed point draw, original vertex and fragment shaders and a 512-entry color texture. The same pose stream costs at most 196,000 or 320,000 bytes per upload. GPU-side color channels use maximum blending, so overlaps can differ slightly. The comparison isolates rasterization. A fully GPU-resident simulation could change the outcome.
- In the [new lab](../scripts/graphics.mjs) each path draws directly into a fresh visible canvas. No React reconciliation or scene graph is needed for one draw surface with native controls. The lab shader stays out of the public build.

### Reproduction

Run `node scripts/graphics.mjs --images ../sphere-review` with Playwright Chromium. [Raw measurements](graphics.json) include source gzip estimates, initialization through first submission, synthetic click through two animation callbacks, 96 frames per trial with rotation, tilt, scatter, separation, selection, traveling light and pointer displacement, then 400 ms without draws. Canvas, WebGL, WebGL, Canvas run in that order at each size. Captures and readbacks occur outside those windows. Compare the closed, partly open and fully open images on black over the union of visible pixels. The lab fails a mean absolute channel difference of four or more on a 0–255 scale.

Chromium 156.0.8078.79 on Linux reported ANGLE SwiftShader software rendering. Ranges below span the two trials. Task share is Chromium task duration divided by wall time. Milliseconds measure callbacks and submissions, including outstanding work only where it blocks the next callback.

| Side | Surface | Init + submit | Click to second callback | Task share | p95 submit | p95 interval |
|---|---|---:|---:|---:|---:|---:|
| 640 | Canvas | 88.6–93 ms | 49.9–50.1 ms | 17.0–20.5% | 3.4–6.4 ms | 16.7–16.8 ms |
| 640 | WebGL 2 | 31.9–72.5 ms | 32.4–54 ms | 61.4–71.1% | 0.6–0.7 ms | 16.8 ms |
| 896 | Canvas | 79.7–84.9 ms | 57–69 ms | 26.3–27.5% | 6.8–8.7 ms | 16.7–16.8 ms |
| 896 | WebGL 2 | 36–69 ms | 57.3–90.4 ms | 97.0–97.7% | 0.9–1.2 ms | 50 ms |

**Selection.** The WebGL path submitted commands quickly but had higher task time and less consistent large-surface intervals on this software renderer. Keep the Canvas version for now. The raw visible-pixel difference on black was 0–0.0502 per channel, with zero differences in the closed trial. All four forced WebGL losses suspended submission and restored the sampled counts. All eight trials released their drawing surfaces. The site also exercises a simulated 2D context loss and restoration on Company and Home.

Startup costs include generation of the common point set. Task time is browser work, callback gaps are opportunities to animate and heap estimates exclude graphics memory. These tests do not measure a phone GPU, actual display latency, energy or warmth. A fully resident particle system on real hardware may behave differently. See [page profiles and constraints](Checks.md), [React assessment](React.md) and the [prior square-sample comparison](https://github.com/T-rex-G/nebulavisory-website/blob/0f905e19c28a80a73379c8856c8e0f88d22b46c0/docs/Graphics.md).
