# Prototype checks

**Original Phase B measurements · 12 December 2026.** A clean npm install, strict Astro check and static build succeeded on Linux, Node 24.22.3 and npm 11.19.1. All 20 output files matched by SHA-256 on repeat build. The one-file preview ran in a fresh Chromium document with no network requests during the test. Its initial 1440 × 900 capture matched the local site byte for byte.

**15 of 15 Playwright tests passed.** Five checks per engine in Chromium 156, Firefox 162 and WebKit 27.2. WebKit used touch emulation and temporary user-level libraries. Tests covered synthetic validation and consent, disabled submission during loading, pending and repeat responses, confirmation, withdrawal, outage and quota recovery, dialog focus and Escape, manual gallery, reduced motion, header assertions, local storage and no submission requests. Reflow checks covered 12 sizes from 320 to 1920 px. Axe reported zero violations for the selected WCAG A/AA tags across entry, consent and privacy views at 390 and 1440 px in each engine.

| Lighthouse 13.8.0 | Performance | Accessibility | Best practices | SEO | LCP | CLS | Transfer |
|---|---|---|---|---|---|---|---|
| Mobile | 100 | 100 | 100 | 58 | 1.7 s | 0.021 | 213 KiB |
| Desktop | 100 | 100 | 100 | 58 | 0.2 s | 0.004 | 499 KiB |

One local lab run per profile before the wordmark capitalization correction, headless Chromium 156 on loopback with preview headers, simulated mobile defaults and desktop preset. Total blocking time was zero in both runs. Preview `noindex` intentionally fails crawlability. CSP blocked Lighthouse's robots fetch. A separate HTTP check returned 200 and `Disallow: /`. The additional agentic browsing score was 50 on both. Local scores cannot predict edge delivery or establish compliance.

**Supply chain.** Initial npm audit flagged four moderate entries along Astro → SVGO → css-what. A scoped override to [8.1.0](https://github.com/advisories/GHSA-4x64-245j-54h4) removed them. The SVG style optimization smoke test and project build passed. The override crosses the declared major range. Review upstream compatibility on every dependency update and remove the override when supported. Final npm audit reported zero known advisories in this lockfile at review time.

The browser tests were rerun after the branding correction. WebKit emulation does not verify physical iOS Safari. Screen reader testing and real delivery workflows are outside these prototype checks.
