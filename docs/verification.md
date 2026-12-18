# Prototype checks

**Reviewed 18 December 2026.** The current light, product-led redesign was checked on the active PR branch.

| Check | Result |
| --- | --- |
| `npm run check` | Passed with zero errors or warnings across 20 files. |
| `npm run build` | Passed; static output generated. One non-fatal Vite chunk-size warning remains. |
| `npm run offline` | Passed; standalone review prototype generated. |
| Standalone file smoke test | Passed; WebGL `ready`, 1200px poster loaded, reduced motion respected, no remote requests or page errors. |
| `npx playwright test --project=chromium` | **10 passed** in 25.2 seconds. |
| `git diff --check` | Passed. |

The Chromium suite covers identity and complete sections, responsive reflow from `320px` through `1920px`, reduced-motion readability and motion controls, the readable research sequence, mobile navigation and dialog focus return, fictional waitlist validation/consent/confirmation/withdrawal/recovery, pending-request cancellation, WebGL failure fallback, axe WCAG A/AA scans at phone and desktop sizes, and no-script content and contact actions.

Fresh review captures are in `docs/previews/` for narrow phone, phone, tablet, desktop and wide desktop in WebP and PNG formats, plus the waitlist dialog. `docs/motion/` contains interaction recordings and dedicated actual-scroll recordings for desktop and phone in MP4 and animated WebP formats. The desktop scroll capture reached `4387/4387` and the phone capture reached `6395/6395`; both reported no page errors.

Checks used Node `22.23.4`; the sandbox’s default Node `22.22.3` is below Astro’s declared minimum. Firefox and WebKit were not run because their Playwright binaries are not installed. No cross-browser pass is claimed. The preview remains `noindex`; local checks do not establish production compliance or launch readiness.

The offline copy is `docs/previews/Nebulavisory.html`.
