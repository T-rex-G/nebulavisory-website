# v0.5 qualification

Linux, 19 December 2026. [Raw measurements](measurements.json) · [Findings](Findings.md) · [Rendering comparison](Graphics.md) · [Review index](../README.md). The results concern the static candidate. No physical iPhone, hardware GPU counters, screen reader session, external deployment or production security assessment was available.

## Local acceptance

- Node 26.15.1 and npm 11.21.3 with the locked packages. Astro checked 58 files with zero errors, warnings or hints. Strict TypeScript no-emit passed. The static build and output scanner accepted eight HTML documents. [Stack and dependency review](Stack.md).
- **108 of 108 Playwright cases passed on the final build, with three workers, no skips and no retries.** Across Chromium, Firefox and WebKit, the suite covers the official identity, navigation, fragment links, history, keyboard focus, enlarged reading text, disabled scripts, reduced motion, rapid reversal, restoration, menu coverage and missing Canvas. The new layer tests cover separate selection and reassembly, mouse drag, keyboard rotation, touch controls and simulated loss and restoration of the 2D context. CDP drag and vertical swipe use Chromium only.
- The earlier v0.4 Firefox timeout remains documented in [Findings](Findings.md). The original isolated sweep passed in 9.0 s. The revised harness reads layout in batches across the same 14 viewports. An intermediate pass ran 106 checks with two CDP-only skips. Adding touch-button coverage for the other engines brought the next pass to 108/108.
- The separate scale sweep passed **352 route and viewport combinations** in Chromium. It checks layout and control geometry, the two-line Home headline and clearance above the hand. Open-state inspection prompted changes for narrow and short screens.
- axe checks for WCAG A and AA use the 2.0, 2.1 and 2.2 AA tags in all three engines at 390 and 1440 px, including selected controls and disclosures. Signal orange #FF5427 against #020202 measures 6.47:1 by sRGB relative luminance. Automated coverage cannot establish conformance. Layer state uses text, a raised edge, selection semantics and size in addition to color.
- Synthetic registration fixtures passed in three engines. The isolated publication test accepted the approved synthetic example and excluded drafts. There are no visitor registration controls, publications, loaded third-party services, tracking cookies or analytics. The preview retains CSP restrictions, denied camera and microphone access, noindex/nofollow, the X-Robots-Tag header and the robots exclusion. The test server checks direct routes and error status. Robots directives provide no access control. No consent banner is needed for optional tracking in this build. Controller, legal basis, transfers and any future data collection remain [release gates](Launch.md).

## Capture integrity

The [index](../README.md) references all 85 WebP stills and all nine motion files. Both H.264 tours decoded at 25 fps, 87.2 s on phone and 86.2 s on desktop. Each reaches seven successful page loads and a deliberately missing URL. All seven animated WebP files decoded through their last frame, including both tours and the 11.25 s reduced-motion example. The first full-height mobile layer captures placed the fixed skip link over an earlier section. Retaking the stills from the document origin fixed this capture artifact without altering the live link or the recorded interactions. These checks concern file integrity and content. They cannot establish playback in an iPhone app.

## Paired measurements

Two alternating rounds, [v0.4](https://github.com/T-rex-G/nebulavisory-website/tree/b62fa1a998b88383191146c33206f13cdad7027e) then [candidate source](https://github.com/T-rex-G/nebulavisory-website/tree/fef292ec4243374c0751219ce57295a2fc4d08b1), reversed on round two. Fresh Chromium 156.0.8078.79 contexts, 390 × 844 at 2× and 1440 × 900 at 1×. Loopback without compression, CPU or network throttling. Builds, captures, GPU comparisons and browser suites ran outside these paired trials. Times below are the two observations or their range, in milliseconds. The sample is too small to establish a general speedup.

| Company | Body KiB | Control ready | First RAF after ready | Intro task time | Open task time | Click to next RAF | JS heap MiB |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Phone v0.4 | 170 | 111–206 | 153–241 | 446–458 | 329–348 | 13.6–14.9 | 2.08 |
| Phone v0.5 | 221 | 152–153 | 158–171 | 343–391 | 254–283 | 14.4–14.6 | 2.14 |
| Desktop v0.4 | 218 | 163–166 | 173–184 | 743–759 | 549–557 | 15.3–16.5 | 2.09 |
| Desktop v0.5 | 260 | 163–167 | 171–176 | 594–598 | 377–420 | 15.1–15.3 | 2.11–2.15 |

Ready and first frame are navigation-relative. A requestAnimationFrame callback represents an opportunity to draw. Click latency excludes display completion. CDP task duration covers the entire page over 3.35 seconds of introduction and a click plus 1.85 seconds. The new controller settles sooner. Observed p95 intervals were 16.7–16.8 ms in both versions, with individual gaps up to 33.4 ms. Heap follows forced GC and excludes external graphics memory.

All eight Company visits recorded **zero page frame callbacks** in both the 600 ms idle and 1 s offscreen windows. Separate 1.8 s LayerTree samples showed zero paints and unchanged CSS timeline positions in both stationary and offscreen views. This does not establish battery use. The [WebGL 2 comparison](Graphics.md) sustained a separate 96-frame sequence.

## Transfer and loading

Encoded bodies in KiB. Home and Company use the paired trials. Other routes use one fresh context per size after fonts plus 800 ms, measuring payload only. Budget is ≤5% growth on Home, ≤150 KiB for text-led pages and ≤250/520 KiB for illustrated phone/desktop routes.

| Route | Phone | Desktop | Reason |
| --- | ---: | ---: | --- |
| Home | 336 | 559 | Previously 334/557. Preload only the matching Iris size. |
| Technology | 205 | 328 | One woven surface with SVG overlays |
| Research | 130 | 130 | Inline topic illustrations |
| Company | 221 | 260 | New static sphere adds about 47 KiB. The smaller hand files offset part of that cost. |
| Trust | 102 | 102 | Inline illustration |
| Contact | 221 | 373 | One local engraved plate |
| Early access | 97 | 97 | Inline horizon |
| 404 | 99 | 99 | Inline broken path |

Home local LCP ranges were 180–212 → 168–244 ms phone and 212–360 → 224–300 ms desktop. These overlap. One Lighthouse 13.8.0 run per preset reported phone **98 performance, 2.40 s LCP, 30 ms blocking, 0.0014 CLS** and desktop **100 performance, 0.71 s LCP, 0 ms blocking, 0.0016 CLS**. The previous reported phone result was 96 and 2.63 s. The priority hint brings image discovery into the head, but these runs cannot attribute the difference to a single change. Accessibility and best practices were 100 for both presets. SEO was 58 with intentional noindex and a CSP-blocked Lighthouse robots fetch. Direct access returned the expected disallow rule. Agentic browsing scored 50 for absent discovery files. These are deliberate preview limits.

## Recheck

Use [local setup](../README.md) and the Playwright browser versions from the lockfile. Install the browser runtime dependencies on a suitable test machine. Local Linux used system Chromium with the matching host libraries for the other engines. Playwright host dependency preflight was skipped locally. The review workflow uses Playwright’s own browser install.

```sh
npm test -- --reporter=line
npm run test:fixtures
node scripts/scales.mjs
node scripts/pair.mjs ../corporate-v04/dist dist
node scripts/graphics.mjs --images ../sphere-review
node scripts/idle.mjs
node scripts/capture.mjs
node scripts/capture-company.mjs
node scripts/anatomy.mjs
```

The pair command needs the original v0.4 build beside this checkout. The anatomy comparison needs its Git object. The scale, idle and recording scripts need the local review server. Recording requires FFmpeg and ffprobe. Use the default mobile and desktop presets in Lighthouse on the root URL. Run performance comparisons without other heavy jobs. Hosted Actions status must be checked against the pushed commit separately.

## Physical iPhone acceptance

1. On Safari with normal and enlarged text, check the first frame, portrait, short landscape, safe areas, browser chrome, zoom and Back after a deep link.
2. Slowly turn the sphere with one finger. Swipe vertically across it and pinch. Try a fast reversal, rotation of the device, immediate retap, suspension and return.
3. Inspect all four readings, reassemble, then repeat with Reduce Motion. Check that the company introduction stays available.
4. With VoiceOver, verify names, selected states, reading announcements, disclosure order, menu dismissal and return of focus. Confirm the same meaning with JavaScript disabled.
5. Check loading on a constrained connection. Repeat the tour after warming the device. Inspect frame pacing, memory, idle activity and energy in device tools. Confirm both video formats and GitHub navigation separately.
