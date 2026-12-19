# v0.4 qualification · 18–19 December 2026

Local review on Linux. See the [raw samples](measurements.json), [findings](Findings.md), [stack decisions](Stack.md) and [visual index](../README.md). These checks do not certify conformance or production security.

## Verified behavior

- **95 passed and one timed out** in the final 96-case Playwright run, 32 per engine. The Firefox Home reflow check reached its 30 s limit reading layout during a concurrent clean build. It passed twice in isolation in 17.1 s total with unchanged assertions and timeout. All three new module-delay checks passed. The earlier 93-case run passed in full after correcting the map names. System Chromium 156.0.8078.79, Playwright Firefox 162.0.1 and WebKit 27.2. The [Home suite](../tests/prototype.spec.ts) covers optical control, visibility, live motion preferences, alignment, image selection, palette, route metadata, short screens and scroll reversal. The [route suite](../tests/routes.spec.ts) includes keyboard and touch controls, history, route fragments, native menus, external request detection, no script, missing Canvas, simulated page restoration, orientation changes, rapid reversal and focus return.
- **352/352 Chromium layout checks** across eight documents at 44 viewport sizes, from 320 × 568 to 3840 × 2160, including 568 × 320 and 3440 × 1440. Checked horizontal bounds, navigation spacing, tagline wrap, controls, hand and optical clearance. Separately doubled paragraph sizes at 320 px. Reviewed phone, tablet and desktop renders, open states and sampled recording frames. The initial resize decode race and visual corrections are in [Findings](Findings.md).
- **Axe** found zero violations in the final selected A and AA rule sets at 390 and 1440 px across all routes, including the open sphere, menu, active map, decision, research example and Home narrative. The first pass failed all six axe tests on map naming. Native text now supplies number and label together. Orange on ink is about 6.47 to 1. State is also communicated with shape, text and button semantics. Static illustrations have adjacent explanations. No human assistive-technology assessment.
- **Build and dependencies.** A clean offline install from the committed lock and a fresh source archive reproduced all 50 output SHA-256 values. Strict Astro diagnostics and TypeScript no-emit passed. npm audit returned zero known vulnerabilities at review. The [separate publication test](../review/publication.mjs) validates malformed, future and unapproved cases, then compiles an approved report alongside a draft in a temporary project. It found only the eligible marker in that output. The [registration fixtures](../review/test.mjs) passed in all three engines, including consent, validation, cancellation, duplicate, confirmation, withdrawal, failure and recovery.
- **Visitor isolation.** Eight allowed documents, no external page requests, signup controls, cookies or browser storage. CSP denies network connections, forms and framing. The local review server returned 308 for unslashed routes, 404 for unknown and fixture paths, 405 for POST. The build failed as intended on injected input, signup confirmation and both publication marker strings in disposable output copies. The [inactive settings](../review/launch.json) do not ship. Indexing stays disabled. No optional tracking means no cookie prompt in this implementation.

## Opening and scroll

Two visits per width in fresh Chromium contexts, alternating v0.3 and v0.4 order. Phone 390 × 844 at 2× and desktop 1440 × 900 at 1×. Loopback, no CPU or network throttling, no compression. Encoded body sizes include local fonts and one responsive iris. LCP is a local lab observation. Task share divides DevTools main-thread task duration by elapsed time in the first eight seconds after fonts. It does not measure processor utilization, displayed FPS or energy.

| Home | KiB | LCP ms | Task share % | CLS |
| --- | ---: | --- | --- | --- |
| v0.3 phone | 331 | 392, 232 | 11.17, 8.40 | 0, 0 |
| v0.4 phone | 334 | 272, 208 | 8.92, 9.00 | 0, 0 |
| v0.3 desktop | 554 | 560, 360 | 8.08, 7.94 | .0011, .0017 |
| v0.4 desktop | 557 | 356, 264 | 7.38, 7.73 | .0017, .0017 |

The paired trials preceded final copy tightening below the Home chapters and secondary-page refinements. The final opening transfer was rechecked at 334/557 KiB. Both widths met the 5% growth budget. The extended visit had zero animation callbacks and zero main-element attribute changes between 15.5 and 18.5 seconds and during a two-second offscreen sample after replay and navigation.

The scroll driver traverses the complete narrative in six seconds. Each width had three pairs in alternating order. Distances changed with the new introduction. Timing ranges overlap on desktop. All 12 trials reached chapters 01–04, had p95 driver intervals of 16.7–16.8 ms, none above 50 ms and zero callbacks in the 1.6-second quiet window. One desktop pair cost more in v0.4.

| Layout | v0.3 task share % | v0.4 task share % | Median | Distance px |
| --- | --- | --- | --- | --- |
| Phone | 18.22, 16.27, 17.24 | 15.89, 15.40, 14.87 | 17.24 → 15.40 | 1300 → 1433 |
| Desktop | 23.04, 21.83, 18.52 | 20.47, 17.81, 19.97 | 21.83 → 19.97 | 2353 → 2394 |

## Company and Technology

Company starts with a short turn and responds to pointer, touch and keyboard. The [profile](../scripts/profile-company.mjs) uses a 3.5 s introduction, 2 s rest, opening input plus 1.8 s, a reversed close, an interruption by the phone menu and 2 s offscreen. The first candidate phone introduction overlapped the end of screenshot capture. A second candidate run was isolated. These are observations from the same host, with limited sample size.

| Profile | v0.3 intro / open % | v0.4 intro / open % | v0.4 isolated intro / open % |
| --- | --- | --- | --- |
| Phone | 22.6 / 30.15 | 25.08 / 24.85 | 17.82 / 21.87 |
| Desktop | 38.87 / 50.06 | 26.76 / 35.49 | 23.82 / 29.2 |

Stationary, covered and offscreen phases showed zero JavaScript frame callbacks. Company reported six CSS animations in the running state, all tied to view progress. [Layer inspection](../scripts/idle.mjs) found no change in those timelines and zero layer paints in each 1.8 s stationary and offscreen window. The [WebGL comparison](Graphics.md) covers software rendering, initialization, source cost, context loss and recovery.

Six rapid interactions per control measured from click event timestamp to the second animation frame callback. Map feedback took 46–80 ms phone and 29–30 ms desktop. Sphere feedback took 37–43 ms phone and 22–30 ms desktop. These include scheduling and exclude hardware input, scan-out and full transition duration. They are not field INP.

## Secondary route budgets and Lighthouse

Two visits per size. Larger body size per route, max observed layout shift across both sizes. Target ≤150 KiB for text-led pages and ≤250/520 KiB for illustrated phone/desktop routes. The profiler reads 404 as a file. HTTP semantics are checked on the review server.

| Route | Phone KiB | Desktop KiB | Max CLS |
| --- | ---: | ---: | ---: |
| /404.html | 100 | 100 | 0.0012 |
| /company/ | 170 | 218 | 0.0008 |
| /contact/ | 221 | 373 | 0.0012 |
| /early-access/ | 167 | 245 | 0.0017 |
| /research/ | 235 | 390 | 0.0018 |
| /technology/ | 203 | 326 | 0.0024 |
| /trust/ | 110 | 110 | 0.0025 |

One first-pass desktop Technology visit reached **0.3175 CLS**. A delayed module exposed the shift. The six unenhanced descriptions centered the map in a tall row before collapsing to one reading position. The illustration now starts at the top of its own column. Initial and enhanced text offsets depend on column width. With module delivery delayed 700 ms the wheel and first explanation stayed fixed relative to the map at 390, 900, 1024, 1440 and 1920 px. A separate automated regression delays JS by 1.1 s across all three engines. The table uses four new Technology samples. Both sets remain in the measurements file. The tour videos predate that initial alignment correction. Updated Technology stills show the final spacing.

**Lighthouse 13.8.0** · one simulated run per preset on the final loopback Home. Indexing is deliberately blocked. SEO scores do not measure production visibility. The lab browser also used the no-sandbox flag for this local run.

| Preset | Performance | Accessibility | Best practices | SEO | LCP ms | Blocking ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| mobile | 96 | 100 | 100 | 58 | 2630 | 52 |
| desktop | 100 | 100 | 100 | 58 | 741 | 0 |

v0.3 previously reported 98 mobile and 100 desktop performance. Mobile is two points lower here. The simulated mobile LCP of about 2.6 s merits follow-up on real connections. The older Lighthouse scores were recorded separately. Use the paired opening samples for comparisons on this host. The preview deliberately serves disallow-all robots and noindex, and connect-src restricts fetches. No attempt was made to improve crawler scores by changing those controls.

## Reproduce

Use the [pinned runtime](Stack.md), FFmpeg and FFprobe. Install the Playwright browsers and their OS prerequisites on a suitable test host. Use CHROMIUM_PATH to specify the lab browser or omit it for bundled Chromium. Run against build output. For paired tests put a clean build of [c04ead9](https://github.com/T-rex-G/nebulavisory-website/commit/c04ead981f46e96d4ded205d955dc32a3a7a4ef1) in a sibling corporate-v03 directory using that checkout’s own pinned runtime and lock.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run check
npx --no-install tsc --noEmit
npm run build
npm audit
npm run test:fixtures
npm run review
```

In another terminal, run separately for timing work. The Chromium-based graphics lab needs a WebGL 2 context for its hybrid trials. Lighthouse 13.8.0 is external test tooling.

```sh
npm test
node scripts/scales.mjs
node scripts/profile.mjs --home ../corporate-v03/dist dist
node scripts/scroll-profile.mjs ../corporate-v03/dist dist
node scripts/profile.mjs --routes dist
node scripts/profile.mjs --routes --technology dist
node scripts/profile-company.mjs
node scripts/interaction.mjs
node scripts/idle.mjs
node scripts/graphics.mjs
node scripts/capture.mjs
node scripts/capture-company.mjs
lighthouse http://127.0.0.1:4326/ --quiet --chrome-flags="--headless --disable-dev-shm-usage" --output=json --output-path=/tmp/phone.json
lighthouse http://127.0.0.1:4326/ --quiet --chrome-flags="--headless --disable-dev-shm-usage" --preset=desktop --output=json --output-path=/tmp/desktop.json
```

## Manual acceptance on iPhone · outstanding

1. Open the approved local review build in Safari. Check first paint, larger text, portrait and short landscape. Expand and dismiss browser chrome while scrolling.
2. Tap Focus, reverse halfway and try each motion setting. Toggle Reduce Motion while the site is open. Check that the four chapters stay reachable with VoiceOver and without motion.
3. Use the menu and Back. Select all six map points and listen for one coherent explanation at a time. Check the research deep links and expand an example.
4. Open and close the sphere rapidly, rotate, switch apps and return. Look for drift, dropped frames, heating and unnecessary activity at rest. Inspect Contact without sending mail. Verify early access has no data entry.

No physical Safari, VoiceOver, battery, GPU power, thermal or production host validation was performed.
