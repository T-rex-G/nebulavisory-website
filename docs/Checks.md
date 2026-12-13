# v0.2 qualification · 13 December 2026

Static build on Linux loopback with Node 24.22.3 and npm 11.19.1. The [review index](../README.md) links the browser captures. The [comparison](Brief.md#visual-comparison) describes the design trade-offs against v0.1.

## Browser and accessibility review

- **54 of 54 [Playwright checks](../tests/prototype.spec.ts) passed** across Chromium 156, Firefox 162 and WebKit 27.2. Astro diagnostics for 22 files returned zero errors, warnings or hints. The dependency lock matches v0.1. npm audit reported zero known vulnerabilities on the review date. [Notices and rights](Provenance.md) cover the integrated website and offline copy.
- Checked overflow and action placement at 320 × 568, 320 × 640, 390 × 844, 768 × 1024, 1024 × 768, 1440 × 900, 568 × 320 and 844 × 390. Reviewed the phone and desktop recordings, focused optics, full-page stills, tablet composition, landscape and dialog states. The updated compact layout brings the invitation back into view on short landscape screens.
- Tested focus reversal, keyboard and touch controls, Escape and focus return, scrolling in both directions, fragment navigation, preference changes, a simulated visibility change and cancellation during a dialog. The story now reacts to media query changes as well as resize after an orientation test exposed stale layout state. Short screens and reduced motion use inline figures. With scripts disabled the identity, research, illustrations and contact links remain available.
- Axe found **zero violations** under the selected WCAG 2.0/2.1 A and AA and 2.2 AA tags on overview, research, signup and pending at 390 and 1440 px across the three engines. Early runs flagged dim numerals and a fading action. Chapter copy now stays at least 93% opaque and the dialog moves at full contrast. Signal orange against ink measures 6.47:1, against research graphite 6.14:1. Labels and shape changes supplement color.
- The [offline document](previews/Nebulavisory.html) passed decoding, touch focus, motion, chapter jumping, consent, confirmation, unsubscribe and reset. Firefox and WebKit opened the file directly. Chromium used the same bytes in an intercepted loopback response due to local file restrictions. An initial WebKit capture logged a blocked stylesheet during automated screenshot injection. Repeating the interaction test without screenshot injection produced no errors or additional requests. The restrictive policy remains intact.

## Cost against v0.1

[Raw samples](measurements.json) · [Load and idle measurement](../scripts/profile.mjs) · [Scroll measurement](../scripts/scroll-profile.mjs)

Values are **phone / desktop**, 390 × 844 at 2× and 1440 × 900 at 1×. Same host, Chromium 156.0.8078.79 reporting three processors, one unthrottled visit per size and final build. Sizes include the document and fetched resources without server compression. Task share divides DevTools main-thread task time by wall time. Windows begin after fonts are ready.

| Version | Initial KiB | Local largest paint, ms | Active 0–8 s | Idle 20–32 s | Hero offscreen 5.5 s |
| --- | ---: | ---: | ---: | ---: | ---: |
| [v0.1](https://github.com/T-rex-G/nebulavisory-website/tree/002bdf3ea82e6f77d04eb71e0cd0001756599126) | 315 / 537 | 164 / 300 | 6.32% / 6.18% | 0.21% / 0.22% | 0.01% / 0.02% |
| **v0.2** | **325 / 547** | **212 / 216** | **7.44% / 5.10%** | **0.19% / 0.15%** | **0.01% / 0.01%** |

Each opening fetched only the appropriate iris plate. Both versions recorded zero animation frame callbacks, observed attribute changes and layouts during the idle and offscreen samples. The latter follows replay, a jump to research and settling. The new build added 10 KiB per opening. Active task share increased by 1.12 percentage points on phone and fell by 1.08 on desktop. Local layout shift stayed at 0 / 0.0008. The raw file also includes a trial before the short landscape layout adjustment.

**Six seconds of continuous scroll.** The v0.2 driver reached all four chapters with 360 / 361 intervals, a 95th percentile of 16.8 ms on both and no intervals above 50 ms. Main-thread task share was **15.59% / 43.94%**. An earlier implementation drawing individual points cost 38.49% / 95.61% and reached 33.4 ms at the desktop 95th percentile. Reusing a pixel buffer and limiting samples cut that cost. After 3.5 seconds to settle, both final runs had zero frame callbacks for four seconds. v0.1 used individual disclosures and had no equivalent continuous morph. These intervals measure scheduling. They cannot establish displayed frame rate or battery use.

## Lighthouse 13.8.0

One loopback run per simulated profile. Mobile at 412 × 823, 150 ms RTT, 1,638 Kbps and 4× CPU slowdown. Desktop at 1350 × 940, 40 ms RTT, 10,240 Kbps and 1× CPU.

| Profile | Performance | Accessibility | Best practices | SEO | Largest paint | Blocking | Layout shift |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 99 | 100 | 100 | 58 | 2.3 s | 20 ms | 0.002 |
| Desktop | 100 | 100 | 100 | 58 | 0.7 s | 0 ms | 0.001 |

The [earlier v0.1 report](https://github.com/T-rex-G/nebulavisory-website/blob/002bdf3ea82e6f77d04eb71e0cd0001756599126/docs/Checks.md) recorded 97 / 100 performance. Small differences can reflect run variance. The preview disallows indexing and blocks the audit’s robots.txt fetch. Agentic browsing scored 50 in both runs due to a blocked llms.txt probe and absent ARD manifest. The preview restrictions are intentional.

## Evidence and limits

Silent H.264 at 25 fps from Chromium. Full tours run 37.16 s on phone and 37.28 s on desktop. The 18.2 s research clips and 6.88 s waitlist clip show the same browser sequences. Animated WebP samples use 12 fps for focus and 10 fps for the phone tour. Full-page stills show the static reading mode. GitHub may serve MP4 as a download. Quick Look may restrict local HTML.

The simulation covered empty, invalid, repeat, pending, confirmed, withdrawn, unavailable, quota, retry and cancellation. No editable subscriber address, live submission, tracking, registration cookies, web storage writes or remote assets were observed. [HTTP policy](../public/_headers) blocks connections, forms, camera access and framing. The offline copy uses script and style hashes. No nonessential storage calls for a cookie prompt in this prototype. Reassess if hosting or processing changes. GitHub and mail clients have their own policies.

Physical iPhone Safari, VoiceOver, human accessibility conformance, thermal behavior, battery life and production security remain unverified. Before collection, resolve the controller, applicable Tunisian declarations and authorizations under Organic Law 2004-63, GDPR and electronic communications requirements, consent evidence, notices, retention, rights, processors and international transfers. Provider approval, abuse controls, production security review, rollback and launch authorization remain separate gates.
