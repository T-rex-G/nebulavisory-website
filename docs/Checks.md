# v0.3 qualification · 18 December 2026

**Development review only.** The findings [register](Findings.md) records the original issues, fixes and regressions. [Measurements](measurements.json) include individual visits and all paired scrolls. The [review index](../README.md) links responsive evidence for each page.

## Interaction and isolation

- **84/84 checks passed** in Chromium 156, Firefox 162 and WebKit 27.2 on Linux. The suite replaces the single-page v0.2 checks with route tests and separate fixture tests. Astro and TypeScript diagnostics on 47 files returned zero errors, warnings or hints. npm audit reported zero known vulnerabilities on the review date. Package versions match v0.2.
- The [home suite](../tests/prototype.spec.ts) covers 320–2560 px, 568 × 320 and 844 × 390 landscape, motion preferences and changes, rapid focus reversal, vertical alignment, keyboard and touch navigation, image selection, a simulated visibility change and simulated cache restoration. The [route suite](../tests/routes.spec.ts) checks history in both motion modes, menu dismissal, fragment destinations, controls, 404, the hand reflection and single sphere canvas through a cache restoration, the reversible scroll transition, static reading, reflow and doubled paragraph text at 320 px.
- A WebKit history check initially missed a keypress during navigation. After waiting for the destination control to become visible, the focused test passed nine times across the three engines.
- The separate Chromium [scale review](../scripts/scales.mjs) checked 44 viewport sizes on eight documents, including 320 × 568, 844 × 390, 1280 × 600, 3440 × 1440 and 3840 × 2160. It tested document overflow, visible navigation, headings, controls and the two-line tagline. It also checked clearance between the optical rim and header and between the action and lower controls. The same sweep checked that the Company control clears the introduction and leaves space above the top of the hand at every width.
- Axe returned zero violations under selected WCAG 2.0/2.1 A and AA and 2.2 AA tags at 390 and 1440 px, across all eight documents and selected open states. Signal orange on ink is 6.47:1 and on graphite 6.14:1. Active controls also use placement, line weight, text or programmatic state. Visual review included intro, focus, each chapter, menu, reading pages, diagrams and short landscape.
- Verified local headers, no remote page requests, no live inputs, cookies or local/session storage. Unslashed paths reached the correct document. Missing pages and fixture paths returned 404. A local empty POST received 405. In temporary copies of the output, inserting a select element or fixture confirmation text failed the [build guard](../scripts/check-build.mjs). This check catches known regressions and does not replace code review.
- The [isolated fixture checks](../review/test.mjs) passed independently in all three engines. They cover invalid and missing values, synthetic consent, cancellation, duplicates, confirmation, withdrawal, outage and quota recovery. No real addresses or providers. The Node type-stripping API used by local tooling printed an experimental feature notice.

## Repeated measurements

Unthrottled loopback with Chromium 156.0.8078.79. Phone 390 × 844 at 2×, desktop 1440 × 900 at 1×. Fresh contexts, two opening visits per size. Active task share is DevTools main-thread task duration divided by wall time over the first eight seconds after fonts. The extended visit also samples 20–32 s and 5.5 s after replaying the opening, navigating away from it and settling. Transfer uses encoded body sizes with no server compression. Local times vary with host load.

| Home | KiB | LCP (ms) | Active task share | CLS |
| --- | ---: | --- | --- | --- |
| Phone v0.2 | 325 | 284, 224 | 12.51%, 8.82% | 0, 0 |
| Phone v0.3 | 328 | 292, 320 | 10.93%, 12.24% | 0, 0 |
| Desktop v0.2 | 547 | 520, 304 | 7.55%, 8.21% | 0.0008, 0.0001 |
| Desktop v0.3 | 551 | 704, 276 | 8.5%, 8.36% | 0.0017, 0.0011 |

Both revisions reached **zero frame callbacks and zero observed main-element attribute mutations** in the late and offscreen intervals on both layouts. Each opening loaded one iris size. The new navigation and optics added 3 KiB on phone and 4 KiB on desktop. The paired Home and Lighthouse measurements preceded the final Company artwork. The Home scripts, type, layout and optical plates were unchanged. Generated shared CSS changed slightly. One earlier phone quiet interval overlapped a reference page running elsewhere on this host, so interpret only its callback and mutation counts. An earlier session on the same Chromium version is included separately in the JSON to illustrate host variability. Two samples cannot predict field experience.

**Six-second continuous scroll.** Three paired trials per width, alternating revision order. Same driver, start at the research question, end at the last chapter’s reading position. The new phone layout is shorter. The driver covers the whole narrative at each size, so pixel velocity varies by layout.

| Layout | v0.2 task share | v0.3 task share | Median v0.2 → v0.3 | Distance in CSS px |
| --- | --- | --- | --- | --- |
| Phone | 26.34%, 17.31%, 20.13% | 19.30%, 18.60%, 26.99% | 20.13% → 19.30% | 1550 → 1300 |
| Desktop | 56.12%, 55.37%, 60.36% | 23.16%, 23.50%, 21.33% | 56.12% → 23.16% | 2353 → 2353 |

Desktop drawing work fell substantially. The phone ranges overlap, and v0.3 cost more on two of the three paired phone visits. All 12 samples reached chapters 01–04. Driver intervals at the 95th percentile were 16.7–16.8 ms. None exceeded 50 ms. Every four-second quiet window after the 3.5-second settling period recorded zero frame callbacks. These are scheduling observations. They cannot measure displayed FPS, battery use or thermals. The scroll runs preceded adjustments to the menu, transitions and layout at other widths. The four poses, renderer and scroll geometry at the two measured sizes stayed the same.

**Route budgets.** Keep the opening within roughly 5% of v0.2’s initial 325/547 KiB. Reading-only documents should stay below 150 KiB, including the shared fonts. Illustrated routes allow 250 KiB on phone and 520 KiB desktop for the full-width artwork. Each secondary route had two visits at each size. The static profiler reads the 404 document as an asset. Separate HTTP checks require a real 404 response. The values below use the larger transfer.

| Page | Phone KiB | Desktop KiB | Max CLS |
| --- | ---: | ---: | ---: |
| technology | 112 | 112 | 0.002 |
| research | 229 | 383 | 0.0019 |
| company | 169 | 217 | 0.0008 |
| trust | 108 | 108 | 0.0025 |
| contact | 220 | 372 | 0.0012 |
| early-access | 165 | 243 | 0.0019 |
| 404.html | 98 | 98 | 0.0012 |

**Company motion.** Across the two opening visits, the first two seconds used 29.58%, 35.3% task share on the phone profile and 57.26%, 57.56% on desktop. The following interaction measurements used one additional Chromium session per size. During the first 3.5 seconds, task share was 22.32% on phone and 41.27% on desktop. During the tap or click and the next 1.8 seconds it was 28.13% and 50.05% respectively. Only the sphere needs a drawing surface. The hand is a responsive image. Its reflection and angle change in CSS. Each two-second idle and offscreen window had zero observed frame callbacks, as did the open phone menu. Escape resumed the interrupted gesture. Native scroll timelines can run without a JavaScript callback. These samples do not measure their compositor cost.

**Lighthouse 13.8.0.** One simulated mobile and one desktop run on the local homepage. Both scored 100 for accessibility and best practices, with 20 ms total blocking time. Performance was 98 mobile and 100 desktop, compared with the earlier v0.2 report of 99 and 100. Largest contentful paint was 2.4 s mobile and 0.7 s desktop. Layout shift was 0.001 at both sizes. These single runs use Lighthouse throttling and differ from the loopback profiles above.

Both SEO scores were 58. The preview blocks indexing by design, and the restrictive content policy blocked Lighthouse’s robots fetch. A separate HTTP request returned a disallow-all robots file. Both agentic browsing scores were 50. There is no discovery manifest or llms.txt, and the latter fetch was also blocked. We kept the restrictive policy. No automated score establishes accessibility conformance or security.

## Reproduce

Run from the checkout using Node 24.22.3 and npm 11.19.1. The comparison expects a built sibling checkout of [v0.2](https://github.com/T-rex-G/nebulavisory-website/tree/e2e46e2cc910d778983bb7a2fbb3bc4519edb12f). Install Playwright 1.66.0 browser dependencies as needed. CHROMIUM_PATH selects system Chromium. Run profiles separately from capture and tests.

```sh
npm ci
npm run check
npm run build
npm audit
npm test
npm run test:fixtures
node scripts/profile.mjs --home ../corporate-v02/dist dist
node scripts/profile.mjs --routes dist
node scripts/scroll-profile.mjs ../corporate-v02/dist dist
npm run review
```

In a second shell, with FFmpeg, FFprobe and Lighthouse 13.8.0 available, use the following commands. The optional image generators depend on the reference Chromium rasterizer. The website build uses the committed files directly.

```sh
node scripts/sphere.mjs
node scripts/plates.mjs
node scripts/illustrate.mjs
node scripts/share.mjs
node scripts/capture.mjs
node scripts/capture-company.mjs
node scripts/profile-company.mjs
node scripts/scales.mjs
lighthouse http://127.0.0.1:4326/ --quiet --chrome-flags="--headless --disable-dev-shm-usage --no-sandbox" --output=json --output-path=/tmp/nv-mobile.json
lighthouse http://127.0.0.1:4326/ --quiet --chrome-flags="--headless --disable-dev-shm-usage --no-sandbox" --preset=desktop --output=json --output-path=/tmp/nv-desktop.json
```

## Boundaries

These checks used browser emulation. Physical iPhone Safari, VoiceOver with a human user, physical touch, sustained real-device energy and thermal behavior, network conditions, production headers, email delivery and legal compliance remain unverified. The preview sets no tracking cookies and includes no consent banner. Reassess the actual hosting and processing before launch. The [claim and privacy register](Claims.md) states the outstanding decisions.
