# v0.5 refinement · qualification

[Source tested](https://github.com/T-rex-G/nebulavisory-website/tree/9b9ec9db5b206950a72c09eb1de1a455f3babde3) · [Reviewed v0.5](https://github.com/T-rex-G/nebulavisory-website/tree/1eeed946d7fc0e1d810718b394677fcbe6d0fc91) · [Raw observations](measurements.json) · [Review index](../README.md)

Local Linux checks on 19–20 December 2026. The two revisions identify visitor source. Later changes cover evidence and test configuration. The visitor build is byte-identical. All phone results are browser simulations.

## Acceptance

- **117/117 Playwright cases passed**, one worker, no retries or skips. The original 108 cases remain. Each of Chromium, Firefox and WebKit added three checks covering the twelve directed map links and focus, direct selection of all four cutaway diagrams after resizing, and equivalent single descriptions with and without motion.
- **352/352 Chromium layouts passed** across eight documents and 44 sizes. Reviewed actual frames including 320 × 568, 390 × 844, 768 × 1024, 844 × 390, 1440 × 900 and 2200 × 1220. The separate scale sweep reaches 3840 × 2160. See [findings](Findings.md).
- Tests cover native history, fragments and 404, keyboard, enlarged text, menus, reduced motion, no script, fast reversal, page lifecycle, missing Canvas and simulated context loss and recovery. Chromium input emulation also exercised horizontal drag, a vertical swipe and a separate two-finger zoom. Zoom grew from 1× to 1.56× closed and 1.40× open without toggling the sphere.
- Automated axe WCAG A/AA checks at 390 and 1440 px passed across the routes and selected interactions in all three engines. Signal orange on ink measures 6.47:1. Shapes, labels, pressed states and text supplement color. Automated checks cannot establish conformance or human comprehension.
- Node 26.15.1 and npm 11.21.3. Locked installation with scripts disabled, Final Astro diagnostics on 63 files with zero errors, warnings or hints, strict TypeScript and static output checks passed. A second installation and build reproduced all 46 output files by SHA-256. [Dependency check](Stack.md) reported zero known advisories at review time.
- Registration fixtures passed in all three engines. The separate publication build exercised schema validation, draft exclusion and a synthetic entry. The visitor build contains seven pages and a 404 with no registration, tracking, third-party requests or publications. CSP, permissions restrictions, noindex, robots exclusion and launch flags remain in place. No optional tracking requires a consent banner in this build. [Release gates](Launch.md) remain closed.

## Hosted rendering discrepancy

The [first public push](https://github.com/T-rex-G/nebulavisory-website/actions/runs/50614673968) passed 116 of 117 tests. Chromium reported RGB (2, 9, 32) at (62, 28) on the white wordmark in the 390 px screenshot. Registration and publication checks therefore did not run on that push.

Chrome Headless Shell 161.0.8219.4 with RGB font smoothing reproduced the exact coordinate and color locally. LCD text rendering places colored fringes around glyphs to suit a specific display. The [Chromium test project](../playwright.config.ts) now uses grayscale text smoothing. The [test](../tests/prototype.spec.ts) lets responsive images choose their new sources before decoding, retaining the same full-page scan, image checks and color thresholds. In a separate local negative control, an actual 2 × 2 patch of the reported color at the same location still failed the color predicate at both widths. The page CSS, image assets, workflow and launch flags were unchanged.

The original local suite with Chromium 156 passed. The local rerun used the hosted Chromium revision and RGB font configuration, plus Playwright Firefox and WebKit. Both used the same 117 cases. The hosted result must be read against the new push.

## Paired performance

Fresh Chromium 156.0.8078.79 contexts over loopback, 390 × 844 at 2× and 1440 × 900 at 1×. No CPU or network throttling and no response compression. Alternating build order. Captures and other browser suites ran outside the paired windows. These small samples describe this host.

**Home.** Three six-second traversals per build and size reached all four chapters. All twelve runs recorded p95 frame intervals of 16.7–16.8 ms, no intervals over 50 ms and zero page callbacks in a settled 1.6-second window. The median share of Chromium task time fell from 15.49% to 14.33% on phone and 23.05% to 17.70% on desktop. The two drawings on either side of a transition are cached. Phone reading space increased, so distances differ, 1,501 → 1,756 px on phone and 2,427 → 2,320 px on desktop. These are matched journeys, not identical pixel workloads.

**Company.** Two rounds. Ready and first animation callback are navigation-relative. Task time covers the entire page during 3.35 seconds of introduction and a click plus 1.85 seconds. Values in milliseconds. Click to callback excludes display completion.

| View | Ready | First frame | Intro task | Open task | Click to callback |
| --- | ---: | ---: | ---: | ---: | ---: |
| Phone reviewed | 131–211 | 143–222 | 385–422 | 326–329 | 12.3–12.8 |
| Phone refined | 193–204 | 195–225 | 597–802 | 515–612 | 13.0–14.9 |
| Desktop reviewed | 194–207 | 195–218 | 661–673 | 481–517 | 14.3–14.6 |
| Desktop refined | 176–237 | 234–252 | 983–1,216 | 796–882 | 14.9–15.6 |

Round grains, selective soft edges and a moving path cost substantially more active time than the square samples. Phone p95 stayed at 16.8 ms with a worst gap of 83.3 ms. One refined desktop opening reached 33.3 ms p95. Other desktop p95 readings stayed within 16.7–16.8 ms. Treat this as a real trade-off and check the [renderer](Graphics.md) on hardware before approval.

All eight Company visits recorded zero page animation callbacks at rest (600 ms) and offscreen (1 s). A separate check found zero layer paints and unchanged animation positions in four 1.8 s windows. Refined JS heap after forced collection was 2.13–2.15 MiB, excluding graphics memory. No power, GPU or battery measurements were made.

## Delivery size and Home loading

Encoded bodies in KiB. Home uses the paired measurements. Other routes use fresh contexts after fonts plus 800 ms. All requests stayed on loopback. Home growth remained below 5%. Text pages stayed within 150 KiB and illustrated secondary pages within 250 KiB on phone and 520 KiB on desktop.

| Page | Phone | Desktop |
| --- | ---: | ---: |
| Home | 336 → 342 | 559 → 564 |
| Technology | 205 → 212 | 328 → 335 |
| Research | 130 → 133 | 130 → 133 |
| Company | 221 → 227 | 260 → 266 |
| Trust | 102 | 102 |
| Contact | 221 | 373 |
| Early access | 97 | 97 |
| 404 | 99 | 99 |

Local Home LCP ranged from 188–264 → 192–232 ms phone and 252–288 → 328–376 ms desktop. Desktop was slower in both samples. One Lighthouse 13.8.0 run per preset scored **97 mobile** (2.55 s LCP, 16.5 ms blocking, 0.001 CLS) and **100 desktop** (0.74 s LCP, zero blocking, 0.001 CLS). The prior reported mobile result was 98 and 2.40 s. Accessibility and best practices scored 100. SEO scored 58 with deliberate noindex and Lighthouse’s robots fetch blocked by CSP. Direct retrieval matched the exclusion file. Agentic browsing scored 50 with no discovery manifests. These runs do not predict field performance.

## Capture integrity

The [index](../README.md) covers 85 preview stills, 18 before/after pairs, four H.264 recordings and eight animated WebPs. Both 25 fps tours follow real navigation through seven successful loads and an HTTP 404. The phone tour runs 88.88 s and the desktop tour 87.04 s. The 12.5 s chapter clip comes from the phone tour. The separate Company clips include direct selection and reassembly. All motion files were decoded through the last frame and all stills opened. Physical playback remains unverified.

## Reproduce

Follow the [local setup](../README.md) and install the Playwright browsers and their operating system libraries. Local recording and profiling used system Chromium. The follow-up suite used the locked browser revisions. Local Playwright host dependency preflight was skipped. The [hosted job](../.github/workflows/review.yml) installs its own browser revisions and dependencies. The hosted result belongs to the exact final push, separately from these local measurements.

Use the review server for the scale, pinch, size, idle and capture commands. Build the reviewed v0.5 separately in a sibling directory named reviewed. Run the paired trials alone. Install FFmpeg and ffprobe for recording.

```sh
npm test -- --workers=1 --forbid-only
npm run test:fixtures
node scripts/scales.mjs
node scripts/pinch.mjs
node scripts/sizes.mjs
node scripts/pair.mjs ../reviewed/dist dist
node scripts/scroll-profile.mjs ../reviewed/dist dist
node scripts/idle.mjs
node scripts/capture.mjs
node scripts/capture-company.mjs
node scripts/comparisons.mjs ../reviewed/dist dist --clip
```

## Physical iPhone acceptance

1. On Safari with normal and enlarged text, check the first frame, portrait, short landscape, safe areas, browser chrome, zoom and Back after a deep link.
2. Slowly turn the sphere with one finger. Swipe vertically across it and pinch. Try a fast reversal, rotation of the device, immediate retap, suspension and return.
3. Inspect all four readings, reassemble, then repeat with Reduce Motion. Check that the company introduction stays available.
4. With VoiceOver, verify names, selected states, reading announcements, disclosure order, menu dismissal and return of focus. Confirm the same meaning with JavaScript disabled.
5. Check loading on a constrained connection. Repeat the tour after warming the device. Inspect frame pacing, memory, idle activity and energy in device tools. Confirm both video formats and GitHub navigation separately.
