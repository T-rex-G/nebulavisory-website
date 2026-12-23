# v0.5 · verification

[Visitor source](https://github.com/T-rex-G/nebulavisory-website/tree/aca96c790bffc245ce9f9b3b213423bd43ae0cae) · [Raw samples](measurements.json) · [Renderer trials](graphics.json) · [Visual assessment](Findings.md) · [Device review](Phone.md)

23 December 2026 UTC. Comparison builds are [early v0.5](https://github.com/T-rex-G/nebulavisory-website/tree/1eeed946d7fc0e1d810718b394677fcbe6d0fc91), the [reviewed checkpoint](https://github.com/T-rex-G/nebulavisory-website/tree/0f905e19c28a80a73379c8856c8e0f88d22b46c0) and the visitor source linked above. The [SVG dependency correction](https://github.com/T-rex-G/nebulavisory-website/commit/4e71beecb9c66991803c7ad1f37df6d30025a8d2) reproduced the same 58 files. The visitor source, CSS, assets and browser output are identical across those revisions. The build manifest in the raw data identifies the exact visitor output.

## Local gates

- **Builder.** Node 26.15.1, npm 11.21.3. Locked offline install with lifecycle scripts disabled, Astro diagnostics on 67 files with no errors, warnings or hints, strict TypeScript no-emit and the eight-document build scan. [Dependency check](Stack.md) · [Rights and reproduction](Provenance.md).
- **Browser suite.** 135/135 passed. Playwright 1.66.1 with Chromium Headless Shell 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2 on Linux. The latter uses touch emulation. One worker, no skipped tests or retries. The final dependency tree passed the SVG adapter fixture and a fresh npm audit with zero reported vulnerabilities. All three engines passed the isolated registration fixtures. A separate nine-page publication fixture checked schema, draft exclusion and rendering. No fixture or report was added to the eight visitor documents.
- **Coverage.** The 117 previous cases map to the retained route, metadata, navigation, content, menu, optics, drawing, accessibility, disclosure, decision and isolation checks. The retired radial control is now tested through dependency selections, keyboard wrap, a single matching explanation and working links. Tests verify both the moving light and the visible image. Six additions per engine cover keyboard reset, keeping a tablet cutaway in view, the skip and history path, missing graphics, Home context restoration and the phone font swap. The [tests](../tests/) include direct manipulation, direction reversal, reduced motion, interruption, deep links and no-script navigation.
- **Accessibility.** axe WCAG A and AA tags through 2.2 on eight routes at 390 and 1440 pixels in each engine, with additional menu and narrative states. No automated violations in those states. The foreground and fill checks retain the neutral and orange threshold. Focus, selected state and alternatives to dragging are exercised separately. No claim of conformance, human comprehension or assistive-technology validation.
- **Layout.** 352/352 route and size combinations passed in Chromium, including 320 × 568, short landscape and 3840 × 2160. Inspect [phone, tablet and desktop](../README.md#opening-frames-and-full-pages), short landscape and the larger screens. A Chromium pinch simulation changed scale with the shell both closed and open, without changing its state. Actual Safari, thermal behavior and device performance remain open.
- **Negative controls.** On separate disposable copies, a saturated four-pixel-square patch on the masthead failed the hue scan, hiding the image body failed the story check, disabling the sphere failed rotation and inserting a form failed the build scan. Replaying the font test on the prior two-line fallback detected the 12 px displacement. No visitor fixture, screenshot mask or palette tolerance was added. The unchanged Chromium setting for LCD text is covered by the [prior investigation](https://github.com/T-rex-G/nebulavisory-website/blob/0f905e19c28a80a73379c8856c8e0f88d22b46c0/docs/Checks.md).
- **Release boundary.** Local responses use the built headers. Browser and output tests check self-contained requests, no registration or third-party scripts, no stored subscriber data, closed access, restrictive CSP, disabled indexing and a genuine missing-route response. The local server returns the committed robots exclusion. These checks cannot verify a future host or authorize production.

### A motion test failed during review

One run alongside video processing finished 134/135. Chromium still exposed the static layout after an emulated motion change. A timing probe saw the scroll arrive before the change event in 3 of 18 immediate switches and 0 of 18 switches made after painting and checking the new layout. All 36 probes ultimately switched, so the original timeout remains unexplained. The [test adjustment](https://github.com/T-rex-G/nebulavisory-website/commit/9c3b63fc8b10095d4f285580f30dac6543957b89) checks the initial preference, gives the static view a paint, then requires the animated stage before testing scroll in both directions. The assertions, timeout and retry policy are intact. Four fresh repetitions in each engine passed, 12/12, ahead of the separate full run.

## Measurements

Debian 13 x86-64 container, two CPU equivalents, 8 GiB limit. Local Chromium 156.0.8078.79, software graphics, fresh browser contexts on loopback. Phone 390 × 844 at 2× and desktop 1440 × 900 at 1×. Two rounds per size and build, reversing order, with Home and Company in separate contexts. No throttling unless specified. Profiling ran separately from recordings, CI and layout sweeps. These small samples describe this machine only.

### Company · matched interaction

Browser task duration in ms after the control appears. Each cell gives the range of two trials. The columns separate a 3.35 s introduction from opening the shell with a click and waiting 1.85 s. All three sites were retested together.

| View | Intro, early | Reviewed | Candidate | Open, early | Reviewed | Candidate |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Phone | 366.6–458.1 | 613.8–673.8 | 104.9–113.0 | 310.6–320.2 | 454.6–554.5 | 114.5–121.9 |
| Desktop | 653.1–665.6 | 875.0–944.5 | 181.8–196.5 | 517.9–529.6 | 746.5–810.1 | 169.2–198.4 |

- **Phone.** First animation opportunity after reveal at 201–261 ms from navigation. Click to next callback 17.0–17.6 ms. Opening had 44 application callbacks versus 70 reviewed. The p95 gap was 16.7–16.8 ms and the longest was 16.8 ms.
- **Desktop.** First animation opportunity after reveal at 198–201 ms from navigation. Click to next callback 17.7–18.9 ms. Opening had 42–43 application callbacks versus 66–67 reviewed. The p95 gap was 16.7–16.8 ms and the longest was 33.4 ms.

The cutaway reaches a settled state sooner and uses a different drawing path. The figures measure the whole interaction. They include the difference in duration. For equivalent geometry and timing see the [96-frame Canvas and WebGL 2 comparison](Graphics.md). Company had zero application callbacks in every 0.6 s rest and 1 s offscreen sample. Independent 1.8 s checks showed unchanged CSS view-timeline positions and zero layer paints at rest and away. Chromium reports scroll timelines as running even when their time stays fixed.

### Home · six seconds through all four chapters

Three alternating visits per size and revision. Percentages are the median share of elapsed time in Chromium tasks, including scripted scrolling. Native scrolling remains under user control on the site.

| View | Reviewed | Candidate | Candidate range | p95 callback gap | Gaps over 50 ms | Deferred artwork |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Phone | 12.74% | 15.64% | 14.98–20.94% | 16.7–16.8 ms | 0 | 279 KiB |
| Desktop | 19.43% | 22.01% | 20.13–22.75% | 16.7–16.8 ms | 1 | 949 KiB |

One desktop traversal included a 67 ms long task. All runs reached each reading and issued zero callbacks in the final settled check. The old line diagrams had no external story images. This version uses four detailed exposures and a separate moving light. Budget 300 KiB on phones and 1 MiB on desktop for a complete journey, requested as scenes approach. Median task share grew 2.90 percentage points on phone and 2.58 on desktop. The artwork buys more detailed depth at this additional cost.

### Delivery and responsiveness

Rounded KiB of local response bodies without CDN compression. Home and Company use the paired visits above. Other routes are sampled once at each size, 800 ms after fonts resolve. The Research check then visits all lazy illustrations. Browser look-ahead changes the split between initial and deferred transfer.

| Route | Phone | Desktop | Additional art, phone / desktop |
| --- | ---: | ---: | ---: |
| Home | 335 | 558 | 279 / 949 |
| Technology | 164 | 283 | — |
| Research | 151 | 197 | 95 / 49 |
| Company | 223 | 262 | — |
| Trust | 107 | 107 | — |
| Contact | 221 | 373 | — |
| Early access | 74 | 74 | — |
| 404 | 99 | 99 | — |

Prior Home, Technology, Research and Company were 342/564, 212/335, 133/133 and 227/266 KiB. The illustrated Research index costs more to distinguish the questions visually. Target 175/210 KiB for its opening and 250/260 KiB with all readings. Keep text-led pages under 150 KiB and other illustrated secondary pages under 250/520 KiB for initial display.

| Two unthrottled samples | Home LCP, reviewed | Candidate | Company LCP, reviewed | Candidate |
| --- | ---: | ---: | ---: | ---: |
| Phone | 192–196 ms | 188–240 ms | 208–216 ms | 208–212 ms |
| Desktop | 288–324 ms | 308–360 ms | 248–328 ms | 312–372 ms |

The two desktop candidate loads skew slower for both routes. Startup remains variable. The longest candidate task across these visits was 117 ms. A separate six-input test measured click to two animation callbacks on Technology and Company.

- Phone · Technology 45–47 ms, Company 46–62 ms. The sphere series uses the named Open and Reassemble button.
- Desktop · Technology 26–30 ms, Company 22–44 ms.

Two additional mobile loads per route and revision used 4× CPU slowdown, 150 ms latency, 200,000 / 94,000 bytes per second down / up and disabled cache. A destination was present at DOMContentLoaded, verified visible before interaction. The controls responded on all visits.

- Home · LCP 1996–2036 ms reviewed, 1952–1968 ms candidate. Candidate first contentful paint 1004–1024 ms. Click to two callbacks 38–42 ms.
- Company · LCP 1064–1144 ms reviewed, 1092 ms candidate. Candidate first contentful paint 980–1092 ms. Click to two callbacks 48–60 ms.

### Home · Lighthouse 13.8.0

One run per preset. Lab results can fluctuate. Raw scores and emulation settings are included in the measurements.

| Preset | Performance | Accessibility | Best practices | SEO | Agentic browsing | LCP | Blocking | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 98 | 100 | 100 | 58 | 50 | 2.40 s | 12.0 ms | 0.0014 |
| Desktop | 100 | 100 | 100 | 58 | 50 | 0.71 s | 0.0 ms | 0.0010 |

Preview indexing is blocked. Lighthouse's robots request was rejected by CSP. Direct local inspection returned HTTP 200 and `Disallow: /`. There is no agent discovery manifest or `llms.txt`. No policy was relaxed for a score.

The first candidate let the phone proposition change from two to three lines as fonts loaded. At 390 × 844 this moved the Iris up 12 px and the action down 12 px. With the balanced 18em line width, both kept their vertical position. The new test deliberately delays both fonts before measuring. See [journey checks](../tests/journey.spec.ts).

Task duration measures browser work. Frame callbacks measure scheduling opportunities. Neither gives physical utilization or a count of presented frames. Heap samples exclude graphics allocations. Actual INP, the field 75th percentile, device energy use and GPU memory remain unknown.

## Captures and reproducibility

Playwright recorded the local Chromium site at normal speed. The phone tour uses touch input including a horizontal drag. The desktop tour uses a mouse and keyboard. Each visits all seven destinations, then requests a real missing path and checks HTTP 404. Scroll positions are driven by the recording harness. Playback has no voice-over, overlays or artificial speed changes. The chapter excerpt is a continuous phone segment beginning at 0:08. See [route times](../README.md#browser-recordings).

| H.264 MP4 | Recorded pixels | Duration | Frames/s |
| --- | ---: | ---: | ---: |
| [Phone](motion/phone.mp4) | 390 × 844 | 98.20 s | 25/1 |
| [Desktop](motion/desktop.mp4) | 1440 × 900 | 97.92 s | 25/1 |
| [Company](motion/company-phone.mp4) | 390 × 844 | 18.68 s | 25/1 |
| [Story](comparisons/chapters.mp4) | 390 × 844 | 13.60 s | 25/1 |

Recordings use FFmpeg 7.1.5, 4:2:0 and fast-start MP4. WebP previews have lower sampling rates. Stills use 390 × 844 and 768 × 1024 at 2×, and 1440 × 900 at 1×. Full-page shots show motion-free figures and expanded Research disclosures. Very tall captures are limited to 16,000 pixels. Other states include text enlargement, disclosure without script and a scrolled short menu. The 30 paired images preserve the original capture scale. The three historical hand images have separate labels.

FFmpeg and Pillow decoded all four MP4s, eight animated WebPs and 123 stills through their last frames. All 135 media paths are referenced by the README. No review file ships in the visitor build. On the shared runner, Chromium completed the four MP4s at 1× with no corrupt frames. During concurrent checks the player reported up to 2.6% dropped frames in one viewing. These are video decoder observations. They do not measure live animation smoothness. No physical phone playback is claimed.

[Review workflow](../.github/workflows/review.yml) runs on a standard public Ubuntu runner with read-only contents permission, pinned actions and no deployment. The earlier [run 3](https://github.com/T-rex-G/nebulavisory-website/actions/runs/50615620588) covers only the previous checkpoint. For hosted status, check the [push run](https://github.com/T-rex-G/nebulavisory-website/actions/workflows/review.yml?query=branch%3Acreative%2Fcorporate-v0.5) whose SHA exactly matches the revision being reviewed.

From a clean checkout use the [build steps](../README.md#local-interactive-review). Install the three pinned Playwright browser revisions and the required system libraries. Use a separate terminal for the scripts that need the loopback server. Rebuild both historical revisions in their own directories from their lockfiles. The comparison scripts serve those directories locally.

```sh
npm test -- --workers=1 --forbid-only
npm run test:fixtures
LC_ALL=C find dist -type f | LC_ALL=C sort | xargs sha256sum | sha256sum

# Loopback review server on 4326 for route checks, shots and recordings.
node scripts/scales.mjs
node scripts/alternate-views.mjs
node scripts/capture.mjs stills
node scripts/capture-company.mjs
node scripts/capture.mjs phone motion
node scripts/capture.mjs desktop motion
node scripts/comparisons.mjs ../reviewed/dist dist --clip

# Point CHROMIUM_PATH at the benchmark browser for these and the captures.
node scripts/pair.mjs ../early/dist ../reviewed/dist dist
node scripts/scroll-profile.mjs ../reviewed/dist dist
node scripts/constrained.mjs ../reviewed/dist dist
node scripts/idle.mjs
node scripts/interaction.mjs
node scripts/pinch.mjs
node scripts/sizes.mjs
```

The raw report normalizes directory labels to early, reviewed and candidate. The capture commands replace evidence in the current checkout. Use a scratch copy. Motion needs FFmpeg and ffprobe. For Lighthouse 13.8.0 use the default mobile preset, then the desktop preset, against the local root. Keep the same browser version. Timing is expected to vary.
