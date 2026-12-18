# Prototype checks

**Reviewed 18 December 2026.** The current v3-based motion edition was checked on the active PR branch.

| Check | Result |
| --- | --- |
| `npm run check` | Passed with zero errors or warnings. |
| `npm run build` | Passed; static output generated. |
| `npm run offline` | Passed; single-file review prototype generated. |
| `npx playwright test --project=chromium` | **13 passed.** |

The Chromium suite covers identity and monochrome rendering, fictional waitlist validation/consent/confirmation/withdrawal/recovery, keyboard motion and disclosures, dialog focus return, responsive reflow, axe WCAG A/AA checks at phone and desktop sizes, no-script behavior, pending-request cancellation, motion pausing, local-only resources, field controls, pointer response and direct-scroll reveals.

Firefox and WebKit were not run in this sandbox because their Playwright binaries are not installed. No cross-browser pass is claimed. The preview remains `noindex`; local checks do not establish production compliance or launch readiness.

Fresh review captures are in `docs/previews/`. The offline copy is `docs/previews/Nebulavisory.html`.
