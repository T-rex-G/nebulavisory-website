# Horizon artwork qualification

30 December 2026 · [Before and after](Art.md) · [Phone gallery](Phone.md) · [Open decisions](Findings.md)

## What was tested

The revision starts at [01d2e3f](https://github.com/T-rex-G/nebulavisory-website/commit/01d2e3f62a983fb2cbaa9f060787e6088863104f) on `creative/corporate-v0.5`. [483fa98](https://github.com/T-rex-G/nebulavisory-website/commit/483fa98de7a41bdfdc6f9bead254130eb3ac6765) contains the implementation and test sources. The [gallery commit](https://github.com/T-rex-G/nebulavisory-website/commit/67ea29d388e1a2e794f51b2a384c57010cb97c62) adds review material only. Check the [push workflow](https://github.com/T-rex-G/nebulavisory-website/actions/workflows/review.yml?query=branch%3Acreative%2Fcorporate-v0.5) against the complete review SHA. The run ID is assigned after the push.

| SHA-256 | Input |
|---|---|
| `7079234ad3ab6008facb84820fffc83d9a69aeab2e2684e2f1e80340582f8fd3` | `git archive --format=tar 483fa98 -- .nvmrc package.json package-lock.json astro.config.mjs tsconfig.json src public scripts` |
| `69c9c56f45a97457fe634743a96de0f72d73609a43f2033f23bf58b2739896e0` | [Compiled inventory](horizon/artifact.sha256) from `find dist -type f \| LC_ALL=C sort \| xargs sha256sum` |

Use `sha256sum -c docs/horizon/artifact.sha256` at the root after a clean build. Run `node scripts/check-build.mjs` to detect extras. The reconstructed Gate A build matched the [earlier integrated digest](https://github.com/T-rex-G/nebulavisory-website/blob/dc9c88bdc7741e0cd73b15c4994e78a9ab8cbedf/docs/Checks.md) of `cc043a6a958ae6234d62189b28ea722fd86399ec22d370a0391731bf57b8b56e`.

## Corrections and checks

| Check | Observed result |
| --- | --- |
| Build | Scripts-disabled install, lock and [CycloneDX comparison](Controls.md), advisory service checks and strict TypeScript passed. No reported advisories. Two builds of `fba977d` reproduced all 62 files. Removed three unused imports in offline art generators at `483fa98`. Astro diagnostics then reported 77 files and zero errors, warnings or hints. Astro build separately warns that the intentionally empty publications collection has no entries. |
| Export | Firefox fetched an image inside a template speculatively. Chromium could lose the draft after a failed image selection on rotation. The control now sets the source on request, handles a width change explicitly, restores the original on failure and allows retry. The [five Technology cases](../tests/technology.spec.ts) passed in all three engines after correction. |
| Browser coverage | Local Chromium, Firefox and touch WebKit passed the 156-case run before the rotation regression was added. The 15 focused passes include overlap with that run. The complete workflow runs 53 cases per engine. Isolated registration and publication fixtures passed separately in all three engines. Linux used system Chromium and skipped Playwright’s host-dependency preflight. |
| Access | Axe reported zero violations of the tested A/AA rules at 390 × 844 and 1440 × 900 on eight routes and selected interactive states. Keyboard and touch alternatives, reduced motion, missing JavaScript, image failures, enlarged text, late fonts, focus, menu dismissal and reverse navigation were exercised. |
| Layout | All 384 combinations of [48 viewport sizes](../scripts/scales.mjs) and eight routes passed in Chromium, from 320 × 568 to 3840 × 2160 including short landscape. Emulated pinch zoom changed scale from 1 to 1.66 closed and 1.40 open on Company. |
| Lifecycle | Company recorded zero layer paints and unchanged timeline positions across four 1.8-second samples at rest and offscreen. The [WebGL exercise](../scripts/scene.mjs) passed chapter changes, context loss, fallback, restoration, reverse travel, release and direct phone navigation. |
| Isolation | Preview allowlist and header checks passed. All 24 deliberate artifact faults were rejected. The [six browser controls](../scripts/browser-controls.mjs) detected an off-palette color, hidden drawing, blank pixels, an unresponsive control, a late shift and an external image blocked by CSP. No live registration, camera input, telemetry or third-party scripts. |

## Measurement

[Paired run and ranges](horizon/Comparison.md) · [Raw visits](horizon/visits.jsonl) · [Home Lighthouse samples](horizon/lab.jsonl) · [Prior results](https://github.com/T-rex-G/nebulavisory-website/blob/01d2e3f62a983fb2cbaa9f060787e6088863104f/docs/Checks.md)

Lighthouse 13.8.0 ran once per preset against the compiled Home page on loopback in headless Chromium 156. Mobile performance 97, LCP 2.63 s, CLS 0.00186. Desktop performance 100, LCP 0.78 s, CLS 0.00261. Both reported zero blocking time, accessibility 100 and best practices 100. SEO scored 58 with indexing prohibited and no production robots file. No agents manifest or discovery files were supplied. These samples cannot predict field performance.

## Cost of the artwork change

The [paired run](horizon/Comparison.md) compares Gate A and this revision with 96 fresh contexts. All 48 candidate visits met [the existing budgets](../scripts/budgets.mjs) for initial bytes, scroll bytes, opening layout shift and idle callbacks where applicable.

The table below instead compares the preceding **integrated** site with this revision. It uses the [earlier eight-route results](https://github.com/T-rex-G/nebulavisory-website/blob/01d2e3f62a983fb2cbaa9f060787e6088863104f/docs/horizon/visits.jsonl) and the [corrected Technology run](https://github.com/T-rex-G/nebulavisory-website/blob/01d2e3f62a983fb2cbaa9f060787e6088863104f/docs/horizon/technology.jsonl). These runs occurred on different days. Read timings as observations. Each cell gives the phone / desktop median.

| Metric | Earlier Horizon | Revised artwork |
| --- | ---: | ---: |
| Home initial KiB | 349.2 / 572.0 | 337.9 / 560.7 |
| Additional KiB through all four chapters | 300.3 / 963.2 | 212.4 / 567.7 |
| Technology initial KiB | 165.8 / 270.8 | 147.2 / 174.1 |
| Research initial KiB | 149.9 / 315.3 | 176.5 / 235.4 |
| Company initial KiB | 240.6 / 280.1 | 241.1 / 280.6 |
| Home scroll task share (%) | 12.0 / 22.7 | 14.2 / 21.7 |
| Company drag task share (%) | 12.5 / 23.7 | 22.5 / 39.6 |

Research transfers more on phone. The draft image costs an additional 20.3 / 44.4 KiB on request. Company needs more main-thread work during a drag to draw the case file. No drag sample contained a long task or an animation callback gap over 50 ms. Display timing on this host does include longer gaps. Measure sustained touch response on real devices before launch. Home and Company registered zero page animation callbacks in the settled and offscreen windows.

## Reproduce the comparison

Use the pinned environment in [the controls](Controls.md). Run the local review server on 4326. In an isolated checkout of Gate A, install the same graph and build its static site. In that checkout serve it on 4342 with `sed 's/4326/4342/' tests/serve.mjs | node --input-type=module`. Back at the candidate root, use the same Chromium executable for both sites, and avoid running tests or recordings during timing.

```sh
node scripts/matched.mjs > visits.jsonl
node scripts/matched.mjs --report visits.jsonl
node scripts/budgets.mjs visits.jsonl
node scripts/scales.mjs
node scripts/pinch.mjs
node scripts/idle.mjs
node scripts/scene.mjs
```

The [scene check](../scripts/scene.mjs) requests eight logical cores through Chromium emulation to exercise the WebGL route on the software renderer. It checks all four active chapters, genuine context loss through the browser extension, static fallback, restore, reverse traversal and release. This is a path check. The performance figures apply to the browser’s default path.

## Evidence handling

[Views](../scripts/views.mjs) capture the real compiled site at rest under reduced motion. Some phone details use a full-width section clip to preserve the caption and controls. [Tours](../scripts/tour.mjs) use uninterrupted Playwright video with the normal motion preference until the reduced-motion return. [WebGL clip](horizon/field.mp4) uses the same four chapters with a controlled scroll. Animated WebPs are excerpts from the phone recording at nine frames per second. [Media inventory](horizon/evidence.tsv) lists sizes, durations, dimensions and digests.

The 44 media files were decoded, including every animated WebP frame and all three silent H.264 recordings. Both tours were reviewed at two-second intervals. [Older captures and measurements](https://github.com/T-rex-G/nebulavisory-website/tree/01d2e3f62a983fb2cbaa9f060787e6088863104f/docs/horizon) remain in Git history. Raw footage and test scratch files stay outside the repository.

## Limits

The tests exercise local static documents. The preview is intentionally excluded from indexing. No physical iPhone or GPU, VoiceOver, independent customer review, real-world responsiveness, thermal, energy or hosting assurance is established. Complete the [phone checklist](Phone.md) and [release prerequisites](Launch.md) separately.
