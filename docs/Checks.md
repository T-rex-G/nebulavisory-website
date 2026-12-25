# v0.5 · verification and limits

25 December 2026 UTC · [Reviewed build](https://github.com/T-rex-G/nebulavisory-website/commit/4f0e8de006155a5ac2757276239c652fecde5164) → [visitor source](https://github.com/T-rex-G/nebulavisory-website/commit/a232661b21911c1be388ff622573fce94824db09). Documentation and media are outside the visitor build. Check the [push workflow](https://github.com/T-rex-G/nebulavisory-website/actions/workflows/review.yml?query=branch%3Acreative%2Fcorporate-v0.5) against the exact revision in the review link. The workflow requires a public repository, uses a single standard runner with read-only contents permission and cannot deploy.

## Local gates

- Clean checkout of the visitor source, Node 26.15.1, npm 11.21.3, lifecycle scripts disabled. Astro checked 66 files with zero errors, warnings or hints. TypeScript strict no-emit, static build and isolation assertions passed. All 56 compiled files matched on rebuild. SHA-256 of the sorted manifest was `cc043a6a958ae6234d62189b28ea722fd86399ec22d370a0391731bf57b8b56e`.
- **144 passed** in one local run with one worker, Chromium 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2 with no focused tests. The local Playwright setup bypassed host dependency preflight, and actual engine launches and tests ran. The hosted workflow installs the pinned revisions with system dependencies. Retained the original 45 cases per engine, adapting the chapter, contact and fragment expectations to the revised routes and disclosures. The image transition check now inspects the visible canvas, counts bright and orange pixels and distinguishes the four outputs. [Cutaway selection](../tests/exhibit.spec.ts) adds one case per engine. [Build comparison](../tests/technology.spec.ts) adds two per engine covering all six outcomes, keyboard selection and script-free reading. No increase in test timeouts.
- **352** route and viewport combinations in Chromium, including 320 × 568, 390 × 844, 568 × 320, 768 × 1024 and 3840 × 2160. Browser cases cover keyboard, native touch emulation, text enlargement, motion preferences, static fallbacks, history, fragments, menu focus, context loss and restoration. The measured orange and ink action pair gives 6.47∶1 contrast. Axe A/AA scans passed in selected states at 390 and 1440 across the three engines. Automated checks cannot establish WCAG conformance or VoiceOver usability.
- The first full run found a link name mismatch and excess space below the mobile chapter controls in all engines. Removed the overriding accessible name and shortened the portrait chapter minimum. All nine affected checks passed on recheck, then the full suite passed. Earlier fragment expectations were corrected to follow the relocated application index. Every chapter identifies the fictional example even on direct entry.
- **Negative controls** in disposable copies caught a 4 × 4 blue patch, invisible projected canvas, disabled sphere control, 10 px action displacement after font readiness and an injected form. The selector adapter and inlining checks passed, as did isolated registration in all three engines and the publication schema, draft exclusion and sample build. The extra sample page never enters the eight-page preview.
- All eight compiled routes use local resources, a restrictive [policy](../public/_headers), no indexing and no registration. The direct route suite rejects external requests, non-GET requests, query parameters, programmatic data calls and broken internal links. Verified the real missing-route response locally, disabled launch settings and absence of form controls, fixtures and release artifacts. No mail delivery, analytics, biometric input or subscriber data. There is no optional tracking to consent to in this build. Handling real correspondence and host logs remains a [release gate](Launch.md).
- `npm audit --ignore-scripts` returned zero known vulnerabilities. [Override risks and versions](Stack.md) remain under review. Both built fonts matched the locked WOFF2 files. The client bundle retained GSAP and CSSPlugin notices. All five scene libraries passed a local check for embedded texts, linked libraries and external font or image paths with auto-execution disabled. [Source register](Provenance.md). These checks do not constitute a security or rights certification.

## Matched browser measurements

[Per-visit data](measurements.json) · Debian 13 x86-64, Chromium 156.0.8078.79 on a shared host with two CPU equivalents. Fresh loopback contexts. Phone 390 × 844 at DPR 2, desktop 1440 × 900 at DPR 1. Alternate build order each round. Response body KiB include local assets and uncompressed HTML, CSS and JavaScript. Small samples and scheduling noise make these ranges descriptive.

### Home · load and travel

Two cold loads and three separate six-second scrolls per build and size. Each drive visits all four chapters, then checks 1.6 seconds of quiet after a 2.6-second settle. Task share is main-thread task time divided by elapsed time. Intervals measure requested callbacks, not displayed frames. The route length changed.

| Width · build | Opening KiB | Extra chapter KiB | LCP ms | Scroll task share · median | p95 interval ms | Intervals over 50 ms · total | Settled callbacks |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 390 · reviewed | 335 | 279 | 204–272 | 17.4% | 16.7–16.8 | 2 | 0 |
| 390 · candidate | 349 | 0 | 192–248 | 31.9% | 16.8 | 3 | 0 |
| 1440 · reviewed | 558 | 949 | 264–356 | 21.1% | 16.7–16.8 | 0 | 0 |
| 1440 · candidate | 572 | 0 | 264–276 | 55.9% | 16.7–16.8 | 3 | 0 |

The opening spends about 14 KiB more on the focus index, projected renderer and styles. For future checks I propose a ceiling of 16 KiB extra over the reviewed version for Home before scrolling, with no animated chapter downloads. The motion-free layout instead requests WebP stills. The figures above apply to the motion-enabled journey. [Pixel storage estimates](Graphics.md) are separate from transfer size.

### Company · two visits per build and size

Windows include 3.35 seconds of introduction, 0.6 seconds at rest, 1.85 seconds after activating the cutaway, then 1 second offscreen after a short settling period. Opening work covers that full interval, including selection and highlight. The timing from click to the next animation callback does not measure completion.

| Width · build | KiB | LCP ms | Intro work ms | Opening work ms | Click to callback ms | Open p95 gap ms | Heap after GC MiB | Rest / away callbacks |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 390 · reviewed | 223 | 168–220 | 86.7–131.8 | 137.9–156.6 | 16.9–20.5 | 16.7 | 2.11 | 0 / 0 |
| 390 · candidate | 227 | 148–236 | 118.8–120.9 | 141.2–157.3 | 19.9–22.8 | 16.7 | 2.12 | 0 / 0 |
| 1440 · reviewed | 262 | 380–512 | 167.8–175.0 | 164.3–177.9 | 18.8–18.9 | 16.7–16.8 | 2.13 | 0 / 0 |
| 1440 · candidate | 266 | 316 | 177.5–273.1 | 195.7–208.7 | 22.0–25.5 | 16.8 | 2.13 | 0 / 0 |

### Constrained mobile

Two loads each with caching disabled, 4× CPU throttling, 150 ms latency and 200,000 / 94,000 bytes per second down / up. The interaction is Focus on Home and the open control on Company. The two-callback measurement is a lab proxy.

| Route · build | FCP ms | LCP ms | Click to two callbacks ms | Largest shift | Longest task ms |
| --- | --- | --- | --- | --- | --- |
| Home · reviewed | 968–972 | 1976–1980 | 37–53 | 0.0017 | 51 |
| Home · candidate | 988–1072 | 2040–2052 | 28–37 | 0.0012 | 57 |
| Company · reviewed | 1004–1144 | 1144–1152 | 50–83 | 0 | 167 |
| Company · candidate | 1056–1092 | 1056–1092 | 54–79 | 0 | 107 |

### Additional route and control checks

Company sizes above use the matched visits. The separate route sweep waited 800 ms after font readiness and then visited lazy images.

| Page | Phone KiB | Desktop KiB | Additional lazy images KiB · phone / desktop |
| --- | --- | --- | --- |
| /technology/ | 139 | 139 | 0 / 0 |
| /research/ | 187 | 286 | 179 / 101 |
| /company/ | 227 | 266 | 0 / 0 |
| /trust/ | 103 | 103 | 0 / 0 |
| /contact/ | 100 | 100 | 0 / 0 |
| /early-access/ | 94 | 94 | 0 / 0 |
| /404.html | 95 | 95 | 0 / 0 |

- 390 · Technology recorded 42–46 ms from activation to the second animation callback across six inputs.
- 390 · Company recorded 41–46 ms from activation to the second animation callback across six inputs.
- 1440 · Technology recorded 23–30 ms from activation to the second animation callback across six inputs.
- 1440 · Company recorded 23–64 ms from activation to the second animation callback across six inputs.

Chromium pinch simulation changed visual scale from 1 to 1.40 with the sphere open and closed. Both retained their toggle state. In four separate 1.8-second Home windows after settling or leaving the opening, the browser reported 0 layer paints in total. Timeline samples were unchanged.

### Lighthouse · one run per preset

| Preset | Performance | Accessibility | Best practices | SEO | Agentic browsing | LCP | Blocking | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mobile | 97 | 100 | 100 | 58 | 50 | 2.55 s | 7.0 ms | 0.0010 |
| desktop | 100 | 100 | 100 | 58 | 50 | 0.74 s | 0.0 ms | 0.0010 |

The candidate spends more main-thread time during scroll for a continuous camera and material changes. Home now delivers about 349 / 572 KiB through the animated story versus about 614 / 1507 KiB on the earlier build. The revised [drawing path](Graphics.md) resolved the first prototype’s near-saturated task time. Median task share still rises from 17% to 32% on phone and from 21% to 56% on desktop. Both sizes had three callback gaps over 50 ms across the three drives. The longest observed in-scroll task was 87 ms. Keep the still path and check frame pacing on a real phone before increasing detail.

Company’s mobile cutaway timing overlapped the previous range. Desktop used more work. The longest candidate task in the unthrottled paired visits was 171 ms during desktop Company startup. Consider spreading initial point generation over multiple frames if this repeats in device traces. The largest individual layout shift in those visits was about 0.0011. These are browser samples on a shared machine, with no physical frame, battery or field INP inference.

Preview indexing is intentionally blocked. There is no canonical or sitemap. Recheck search readiness under an approved public policy. Lighthouse and axe describe tested states only.

The single mobile Lighthouse run measured the Iris as LCP at 2.55 s, about 55 ms above the 2.5 s goal. The prior published sample was 2.40 s on a separate run. The paired throttled samples above also show a small first-load cost. Before release, test a narrower rendition of the macro image on a physical phone against the current fiber detail. The SEO deductions were crawlability and the robots check. Direct local requests returned the blocking robots file correctly. Keep the preview restrictions in place.

## Capture and reproduction

All 153 media paths resolve from the README. FFmpeg decoded 10 MP4s to the end. Pillow decoded all frames of the eight animated WebPs and read the 135 stills. The phone and desktop films run 103.72 and 101.40 seconds respectively. Main scenes were also checked visually at sampled times.


The [review index](../README.md#browser-recordings) lists exact paths and approximate start times measured during continuous Playwright sessions. Normal-speed silent 25 fps MP4 tours show Chromium at 390 × 844 with touch input and 1440 × 900 with mouse and keyboard. Navigation, drag, control activations and native document scroll positions were driven by script. Browser recording on shared CPU can skip visual samples, especially during fast movement. These captures establish sequence and layout. They cannot establish physical frame delivery. The short story clip is a continuous 13.6-second excerpt starting at 9.4 seconds. WebP previews use lower frame rates. FFmpeg 7.1.5 encoded the clips.

Openings and selected states use the live layout. Full pages show all chapters with motion reduced and Research disclosures open. Primary phone and tablet stills use DPR 2, desktop DPR 1. Full-height captures are capped at 16,000 physical pixels. The 33 paired comparisons place the earlier version first. Three hand crops are a separately labelled historical comparison, regenerated from their sources. Six study pages and their clips come from the earlier design stage. See [device tasks](Phone.md#open-device-checks) for remaining checks.

Use [the build instructions](../README.md#local-interactive-review) in a fresh checkout, install the pinned browser revisions with their system libraries and run the tests. Build the reviewed revision from its own lock in a sibling directory. Run the local server in another terminal. Capture scripts replace review files. Use a disposable copy.

```sh
npm test -- --workers=1 --forbid-only
npm run test:fixtures
find dist -type f | LC_ALL=C sort | xargs sha256sum | sha256sum
node scripts/scales.mjs

# Set CHROMIUM_PATH to the same benchmark executable throughout.
node scripts/pair.mjs ../reviewed/dist dist
node scripts/scroll-profile.mjs ../reviewed/dist dist
node scripts/idle.mjs
node scripts/interaction.mjs
node scripts/pinch.mjs
node scripts/sizes.mjs
node scripts/constrained.mjs ../reviewed/dist dist
node scripts/graphics.mjs
node scripts/alternate-views.mjs
node scripts/capture.mjs stills
node scripts/capture-company.mjs
node scripts/capture.mjs phone motion
node scripts/capture.mjs desktop motion
node scripts/comparisons.mjs ../reviewed/dist dist --clip
```

For Lighthouse 13.8.0 run the default mobile preset, then desktop, on the local root with the same Chromium executable. Directory labels in the raw samples are normalized to reviewed and candidate. There is no field traffic, battery, thermal, iPhone, independent human or production-host evidence. Field Web Vitals goals remain subject to separate release approval.
