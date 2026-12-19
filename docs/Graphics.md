# Company sphere renderer decision

Keep the adaptive Canvas 2D renderer. It draws the shell and explanatory paths on one surface, without a GPU requirement. The responsive hand remains a separate image. The hybrid prototype preserved the silhouette and interior but showed harder point edges in a side-by-side open-state inspection. It added a context, a layer copy and shader setup without a clear pacing advantage here.

## Local experiment · 19 December 2026

Run `node scripts/graphics.mjs` with Playwright and optionally `CHROMIUM_PATH`. The [harness](../scripts/graphics.mjs) uses the live surface source in isolated blank pages. The hybrid replaces just the two point passes with original WebGL 2 vertex and fragment shaders, then composites onto the same 2D core. Each sample runs two open/close cycles over 96 animation callbacks. At each resolution the order is Canvas, hybrid, hybrid, Canvas.

| Side · samples | Pass | Init ms | Median submit ms | p95 interval ms | Task / wall ms | Final JS heap KiB |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 640 · 2,900 | canvas | 97.3 | 0.5 | 33.4 | 1217 / 1983 | 1,935 |
| 640 · 2,900 | hybrid | 117.6 | 5.9 | 16.8 | 837 / 1685 | 2,014 |
| 640 · 2,900 | hybrid | 109.1 | 7.9 | 33.4 | 1216 / 1794 | 2,043 |
| 640 · 2,900 | canvas | 16.9 | 0.5 | 50 | 1462 / 2177 | 2,077 |
| 900 · 4,800 | canvas | 183.7 | 0.7 | 66.6 | 2427 / 2697 | 2,355 |
| 900 · 4,800 | hybrid | 719.5 | 30.6 | 233.4 | 6857 / 7052 | 2,094 |
| 900 · 4,800 | hybrid | 272.9 | 49.9 | 150 | 6246 / 6392 | 2,139 |
| 900 · 4,800 | canvas | 29.9 | 0.9 | 49.9 | 1519 / 2015 | 2,309 |

Initialization includes first submission. Submit time covers synchronous drawing calls. Task time is DevTools main-thread work during the cycles, excluding initialization and final readback. Interval is the gap between animation callbacks. Browser qualification ran concurrently. These samples on headless Linux Chromium 156 using ANGLE SwiftShader cannot establish physical GPU performance, displayed frame rate or battery impact. The hybrid also pays for copying a GL layer into Canvas. A fully GPU-native scene would need a separate test.

The hybrid sometimes paced better at 640. At 900, overlapping test activity made all timings noisy, especially the WebGL path. An earlier pass without DevTools task sampling gave 900-side p95 intervals of 16.7 and 16.7 ms for Canvas, 33.4 and 16.7 ms for the hybrid. Its median submit times were 0.7 and 0.7 ms versus 9.7 and 5.5 ms. Rerun alone on target hardware before treating the difference as a speed estimate.

## Cost and recovery

- Gzipping the unminified, type-stripped drawing source gives 2,033 bytes for Canvas and 3,244 for the hybrid. This estimates incremental code only, excluding the hand, host controller and build transforms. No graphics framework ships.
- The reusable point, grain, shade and offset arrays account for about 351 and 581 KiB at 2,900 and 4,800 samples. Both modes keep them for fallback. One extra RGBA8 layer alone costs about 1.56 or 3.09 MiB before driver overhead. DevTools JS heap samples exclude GPU allocations.
- After timed drawing, the harness requires lit pixels on both sides, forces context loss where supported and compares fallback counts with the matching Canvas sample. Both hemispheres matched in all four forced-loss samples. Shipping this variant would add context recovery and disposal responsibilities. The review build keeps the existing static image for unavailable Canvas.
