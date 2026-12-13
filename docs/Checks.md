# Qualification · 13 December 2026

Review of the static build on loopback. Linux, Node 24.22.3, npm 11.19.1. Browser dimensions are CSS pixels.

## Functional and visual review

- **45 of 45 [Playwright checks](../tests/prototype.spec.ts) passed** across Chromium 156, Firefox 162 and WebKit 27.2. Astro diagnostics returned zero errors, warnings or hints. The unchanged dependency lock passed npm audit with zero known vulnerabilities reported on the review date.
- Checked 320, 390, 768, 1024 and 1440 px widths in all three engines for overflow, control placement and first-screen access. Inspected phone, portrait tablet, desktop and wide layouts. Compared rendered baseline stills and sequences with the new browser captures. The original master and WebPs match V2 byte for byte. The SVG mark and favicon match V3.
- Visual review caught a calibration ring drifting from the center during focus. Each scale now rotates on its own square layer. A regression check verifies concentric alignment within one CSS pixel mid-transition and tests a change to reduced motion during focus.
- Checked heading, metadata, monochrome full-page pixels in Chromium, responsive image selection, keyboard and touch, focus return, modal nesting, preference changes, pause, visibility events, scrolling and no-script reading. A simulated visibility change exercises the hidden-tab handler. A separate Chromium run overriding the reported processor count to eight verified the longer calibration, fixed focus target during pointer movement, return to center, mid-transition reversal and replay.
- Axe reported **zero violations** for selected WCAG A/AA rules at 390 and 1440 px across the opening, research and initial signup views in all three engines. The [V2](https://github.com/T-rex-G/nebulavisory-website/blob/cc52589071312510c95aa6f6c5810075e43dfb53/docs/Checks.md) and [V3](https://github.com/T-rex-G/nebulavisory-website/blob/9f0ec6af21c3b7d30b72c467c1fc074370ed6f84/docs/Checks.md) reports also recorded zero selected violations on their respective views. This iteration preserves V3’s keyboard and modal behavior while restoring Iris focus as a reversible button with an instant reduced-motion state.
- The [offline file](previews/Nebulavisory.html) passed asset decoding, pause, focus, registration, confirmation, withdrawal, reset and topic selection. WebKit and Firefox opened the local file. Chromium received the identical document via an intercepted loopback response because host policy restricts file URLs. No additional network requests or script errors occurred.

The phone and desktop recordings are silent Chromium captures encoded as H.264 at 25 fps, 22.44 s and 21.36 s respectively. The WebP previews sample those captures at 12 fps.

## Comparative measurements

[Profiler](../scripts/profile.mjs) and [raw samples](measurements.json) for comparisons against each reviewed build on the same host, Chromium 156.0.8078.79, three reported processors, one unthrottled visit per size. Phone 390 × 844 at 2×, desktop 1440 × 900 at 1×. Values are **phone / desktop**. The task percentages divide DevTools main-thread task duration by wall time. Windows start after font readiness. Bytes include the document and fetched assets served without HTTP compression.

| Version | Page KiB | Local largest paint, ms | Active 0–8 s | Late 20–32 s | Late frame callbacks |
| --- | ---: | ---: | ---: | ---: | ---: |
| Iris V2 | 296 / 519 | 384 / 292 | 3.82% / 6.04% | 2.92% / 6.03% | 720 / 718 |
| V3 | 345 / 580 | 148 / 228 | 6.84% / 8.03% | 0.23% / 0.24% | 0 / 0 |
| **v0.1** | **315 / 537** | **172 / 224** | **6.19% / 6.79%** | **0.09% / 0.15%** | **0 / 0** |

The new design costs 19 / 18 KiB and more initial work than Iris V2. It saves 30 / 43 KiB against V3 and ends ongoing frame requests. Each visit fetched only one relevant WebP. Active v0.1 callbacks totaled 476 / 447. Layout shifts were 0 / 0.0005. In a second interval after replay and scrolling away, v0.1 used 0.01% / 0.01% task time across 5.5 s. Both late and offscreen intervals had zero frame callbacks, observed attribute mutations and layouts. These are scheduling measurements. They cannot establish displayed frame rate or battery usage.

## Lighthouse

One local Lighthouse 13.8.0 run per Chromium profile. Mobile simulation at 412 × 823, 150 ms RTT, 1,638 Kbps and 4× CPU slowdown. Desktop at 1350 × 940, 40 ms RTT, 10,240 Kbps and 1× CPU.

| Profile | Performance | Accessibility | Best practices | SEO | Largest paint | Blocking | Layout shift |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 97 | 100 | 100 | 58 | 2.5 s | 20 ms | 0.001 |
| Desktop | 100 | 100 | 100 | 58 | 0.7 s | 0 ms | 0.001 |

The preview disallows indexing. Its content policy also blocked the audit’s robots.txt fetch. The separate agentic browsing category scored 50 in both runs due to a blocked llms.txt fetch and absent ARD manifest. Keep the preview restrictions. Lab results vary by host and run.

## Privacy and limits

Fixtures covered blank, invalid, repeat, pending, confirmed, withdrawn, unavailable, quota, retry and closing during the delay. No free-text entry, form submission, remote assets, signup cookies, tracking or web storage writes were observed. [HTTP policy](../public/_headers) denies connections, form actions, camera access and framing. The local copy uses an embedded policy with hashes for scripts and styles.

The preview has no nonessential storage or tracking that calls for a cookie banner. Reassess once hosting or data processing changes. The simulated consent checkbox is independent of cookie consent. GitHub and email clients have separate policies.

Physical iPhone Safari, VoiceOver and human accessibility review, real network conditions, battery, thermal behavior and production security remain unverified. Before any collection, resolve controller identity, applicable Tunisian declarations and authorizations under Organic Law 2004-63, GDPR and electronic communication rules, consent evidence, notice, retention, subscriber rights, processors and international transfers. Provider approval, abuse controls, production security review, rollback and launch authorization remain separate gates.
