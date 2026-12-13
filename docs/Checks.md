# Prototype review · 13 December 2026

Linux, Node 24.22.3, npm 11.19.1. Tested the Astro static build on loopback with the local preview headers. No public deployment. The [browser tests](../tests/prototype.spec.ts) and [measurement script](../scripts/profile.mjs) are reproducible from the [review guide](../README.md).

## Results

- **30 of 30 Playwright tests passed** across Chromium 156, Firefox 162 and WebKit 27.2. Astro check returned zero diagnostics. The locked install passed npm audit on the review date.
- **Layout and controls.** Tested widths of 320, 390, 768, 1024 and 1440 CSS pixels, including image decoding, horizontal overflow and action placement. Inspected the rendered artwork, phone layouts and recordings. Keyboard checks covered scene selection, artwork, signup, Escape and focus restoration. Tested motion preference, manual pause and resume, scene cleanup and stills with scripting disabled.
- **Accessibility.** Axe reported zero violations under the selected WCAG A and AA tags at 390 and 1440 px on all three scenes, comparison and the initial signup dialog in all three engines. Physical iPhone Safari, VoiceOver, other human screen reader testing, thermal behavior and prolonged battery use remain unverified. Automated results cannot establish WCAG conformance.
- **Registration and isolation.** Tested blank and malformed samples, consent, loading, pending, confirmation, duplicate, withdrawal, failure, recovery, quota and dismissal during a pending response. No free-text fields, form submission, cookie or web storage writes in the tested flow. HTTP headers deny connections, form actions and embedding. Only synthetic fixtures exist. No live abuse, provider or infrastructure testing was performed.
- **Standalone review.** Opened the saved HTML directly in Firefox and WebKit at 390 × 844 and exercised all three scenes, confirmation and withdrawal without external requests. Chromium policy on this host blocked file URLs. The same single document passed in Chromium via a local intercepted response at both phone and desktop sizes. WebKit reported a blocked stylesheet during automated screenshot capture. Repeating the interaction without capture produced no policy errors. The content policy stayed restrictive.

## What changed during review

A rapid scene switch could beat the keyboard bindings. Routing now synchronizes focus and activation. Matching Trace’s fallback type metrics reduced a desktop layout shift from roughly 0.14 to below 0.02 in repeat checks. On small screens we brightened Formation’s shaded planes and moved the no-script contact notice below the copy. Each signup attempt now clears consent and cancels its delayed response on close, so reviewers can compare the scenes independently.

[Stills and movies](../README.md#review-on-a-phone) are Chromium captures. Phone stills use 390 × 844 at 2× and desktop uses 1440 × 900 at 1×. Movies are silent H.264 at 25 fps, 10.3–11.6 seconds each. Animated WebP excerpts use 12 fps. These recordings demonstrate the interactions, including synthetic signup. Subsequent refinements to mobile image delivery, no-script presentation and clearing the demo on close are in the working file.

## Mobile Lighthouse

Lighthouse 13.8.0 in headless Chromium. Default simulated mobile profile at 412 × 823, 1.75×, 150 ms RTT, 1,638 Kbps and 4× CPU slowdown. Each URL was opened directly with its scene hash. These are individual lab samples. A prior pass after image tuning scored 99, 90 and 88 for performance, respectively.

| Scene | Performance | Accessibility | Best practices | SEO | Largest paint | Blocking time | Layout shift |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Iris | 99 | 100 | 100 | 58 | 2.3 s | 0 ms | 0.005 |
| Trace | 90 | 100 | 100 | 58 | 3.6 s | 0 ms | 0.006 |
| Formation | 99 | 100 | 100 | 58 | 1.7 s | 80 ms | 0 |

Trace fell short of the 95 performance target. The large condensed headline was its largest paint. This single-page comparison can start fetching Iris before resolving a different fragment. That makes load costs variable, especially for Formation. A selected direction could omit the other two sets of assets entirely. SEO was intentionally constrained by noindex and the content policy blocking the audit’s robots.txt fetch.

## Motion and resource sample

Unthrottled headless Chromium on loopback, active motion, 390 × 844 at 2× and 1440 × 900 at 1×. Measured 3.2 seconds after fonts settled and 1.75 seconds of entrance time. Each row reports the encoded resources, browser animation callbacks, gaps over 50 ms and the DevTools task duration as a share of elapsed time.

| Scene | Width | KiB | Callbacks/s | Long gaps | Task time |
| --- | ---: | ---: | ---: | ---: | ---: |
| Iris | 390 | 296 | 58 | 1 | 5% |
| Trace | 390 | 457 | 58 | 0 | 25% |
| Formation | 390 | 377 | 58 | 2 | 35% |
| Iris | 1440 | 519 | 59 | 0 | 8% |
| Trace | 1440 | 715 | 60 | 0 | 19% |
| Formation | 1440 | 396 | 60 | 0 | 63% |

The 95th percentile callback gap was 17 ms throughout. Browser callbacks measure scheduling. Artwork updates are capped around 30 Hz for Formation, small screens and devices reporting four or fewer cores. The JS heap ended at roughly 2–3 MiB per sample, excluding graphics buffers. Formation is the most expensive to sustain. Test battery use on real phones and profile adaptive particle counts before choosing a production budget.
