# Evidence inspector · Native or React?

**Recommend native TypeScript for this interaction.** Keep explanatory content in Astro and defer a local module until the illustration approaches the viewport. React's reducer made UI synchronization easier, especially when changing scope clears both checks. Reconsider one isolated island if more views need shared history or coordinated editing.

The separate experiment used the same prerendered markup, reducer, four inspection steps, independent evidence and permission inputs, SVG, live status and reset. Changing from reading to writing invalidates prior checks. Even with evidence, a read grant cannot authorize a write. All 32 state combinations produced matching captions and diagram states in Chromium. The example performs no real operation.

## Cost of an initially offscreen interaction

Gzip body bytes exclude headers. HTML includes any inline bootstrap. Shared CSS added 497 bytes. Time columns show medians in ms, with ranges in parentheses.

| Astro variant | HTML | External JS initially + later | Wait after reveal | Main thread task time for 60 inputs | p95 frame callback gap |
| --- | ---: | ---: | ---: | ---: | ---: |
| Native observer | 1,051 | 1,258 + 1,090 | 106 (100–156) | 284 (169–522) | 16.7 (16.7–16.8) |
| React client:visible | 3,231 | 0 + 70,119 | 583 (541–809) | 331 (216–832) | 16.8 (16.7–66.6) |
| React client:load | 3,133 | 70,119 + 0 | Already mounted | 329 (229–436) | 16.8 (16.7–16.8) |

Eager React moved work to entry. Its median entry script time was 103 ms, versus 5 ms native. All three measured zero idle script time at measurement precision during 750 ms after the burst. A slow visible-island run had 13 callback gaps above 25 ms. The shared host limits timing comparisons. Transfer and policy differences are more conclusive.

## Policy, access and teardown

- The existing CSP allowed native enhancement. Both Astro island variants needed hashes for two inline scripts and one style per route. The trial used exact build-derived hashes. Without them the examples remained static. No visitor policy or dependencies changed.
- All 45 cases met expectations across Chromium 156, Firefox 162 and WebKit 27.2. Each route exercised keyboard, simulated touch, existing CSP, JavaScript disabled and failed script loading. Static examples explained both scopes. Native listeners disconnected on removal. React cleanup ran after a simulated Astro swap event. This checks lifecycle signals only.
- Twelve Chromium axe 4.14.1 checks at 390 and 1280 px found no violations. SVG text contrast needed review. White on #111 calculates to 18.9 to 1. Physical devices and screen readers remain untested.

## Trial conditions

26 December 2026, Linux x64, shared two-CPU quota, Node 26.15.1, Astro 7.5.3, TypeScript 6.0.3 strict and Playwright 1.66.1. Six rotating cold contexts per method in Chromium 156.0.8078.79, 390 × 844, DPR 1, reduced motion, loopback with 70 ms latency, 200 kB/s down, CPU slowdown 4×. Each run revealed the example after load and a 400 ms pause. Eager hydration finished before that pause. Wait ends at the mount signal. The burst dispatched one synthetic selection per animation callback. Task time uses Chromium Performance metrics. Callback gaps do not measure displayed frames or real input latency.

The independent lock and scripts stay outside the visitor repository. React and React DOM 19.3.1, scheduler 0.28.0 and @astrojs/react 7.1.11 use MIT terms. Preserve their license and copyright notices plus applicable bundled notices if adopted. No trial runtime ships.
