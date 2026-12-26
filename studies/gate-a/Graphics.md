# Horizon · The cost of a change in perspective

**Use WebGL 2 selectively and keep a still.** Moving the viewpoint separates a tested export route from an unresolved preview. The paths share one source and destination. The written example explains both routes and the remaining uncertainty. The diagram makes no claim about a real system.

## Matched 3D trial

Both renderers project the same 39,892 three-dimensional samples, heights, route landmarks and angles. The [WebGL path](field.mjs) uploads a 797,840-byte buffer once per context, tests depth and shades circular points. The Canvas 2D alternative projects on the CPU and uses squares in drawing order. Visual intent and camera timing match, with different occlusion and edge treatment.

Four fresh contexts per method in alternating order on 26 December 2026. Headless Linux Chromium 156.0.8078.79, Playwright 1.66.1, shared two-CPU quota, forced ANGLE Vulkan SwiftShader, loopback. In a 1200 × 840 DPR 1 viewport, mount the isolated 1000 × 568 canvas, draw the initial state, wait 300 ms, then advance positions 0 → 1 → 2 → 1 → 0. Interpolate each leg for 670 ms using smoothstep on animation callbacks and wait for the final callback. The harness exposed the two local drawing functions solely for this comparison. Values are medians with observed ranges.

| Four transitions | WebGL 2 | Canvas 2D, continuous trial |
| --- | ---: | ---: |
| Initial main thread tasks through settle, ms | 96 (82–200) | 89 (56–104) |
| Elapsed, seconds | 2.84 (2.82–2.92) | 5.23 (5.18–7.98) |
| Main thread task time, ms | 108 (89–154) | 1,082 (679–1,144) |
| Scene submissions | 145.5 (102–151) | 14 (11–14) |
| p95 callback gap, ms | 33 (33–83) | 833 (783–1,017) |
| Gaps over 50 ms | 2.5 (0–12) | 10 (8–10) |
| End JS heap for whole page, MB | 6.34 (6.28–6.68) | 6.83 (6.06–7.44) |

Task time is the Chromium DevTools TaskDuration delta. Heap is a snapshot with uncontrolled collection. Concurrent workloads varied. Neither callback timing nor heap measures displayed frames, device GPU load, battery or thermal behavior.

## Why the fallback changed

Even a **single** Canvas redraw could stall subsequent callbacks. Four single updates per size, sampling for at least 950 ms and eight callbacks after each, gave these ranges for the worst gap per update.

| Backing size | Software GL with WebGL withheld from the scene | GPU, WebGL and accelerated Canvas disabled |
| --- | ---: | ---: |
| 571 × 324, emulated phone DPR 3 | 420–1,267 ms | 17–76 ms |
| 743 × 422, desktop DPR 1 | 470–694 ms | 22–35 ms |

The phone drawing call itself returned in 8–47 ms in the first configuration. Timing only that call missed the stall. We dropped the live Canvas fallback. The [offline generator](still.mjs) still uses the same projection. Without WebGL a still accompanies the selected HTML step. No extra renderer dependency or policy exception is needed. SVG fits the smaller diagrams. Three.js, OGL and WebGPU would add another integration or compatibility path for a single draw call with no demonstrated benefit here.

## Recheck after the change

- The adjusted trial module was 5,930 raw bytes or 2,659 gzip before formatting. Chromium deferred its request until the example approached. The browser did preload the lazy still during opening, so include it in the budget. The adjusted 880 × 500 [WebP](field.webp) is 77,858 bytes.
- At 1000 × 568, one WebGL step submitted 18 draws in 705 ms in a separate loaded run. The initial render and a forced context restore each uploaded one buffer. WEBGL_lose_context hid the canvas and restoration redrew successfully. Three 500 ms windows after settling, requesting a change offscreen and disposing each recorded zero further draws. Disposal deleted the live buffer and zeroed the backing size.
- On the actual Horizon page, the adjusted WebGL rendering appeared at 390 × 844 DPR 3 and 1440 × 900 DPR 1. Four more phone runs with WebGL withheld, reduced motion, reported 1 GB memory or JavaScript disabled all kept the still. Reduced motion and no script skipped the field module entirely. No page exceptions in these six runs.
- Retest on real iPhone Safari and a constrained Android device before selecting this treatment. Monitor context pressure, responsiveness during a rapid reversal and overlap with the Company illustration. Keep the still available throughout.
