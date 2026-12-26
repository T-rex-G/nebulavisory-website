# Gate A checks · 26 December 2026

**Scope.** Three isolated studies at [ca34218](https://github.com/T-rex-G/nebulavisory-website/commit/ca34218c22c95966ef146adaf066fb5de7f8faff) and the unchanged visitor build. Phone, tablet and desktop sizes are simulated. No user study, device, battery, production security, field performance or screen reader result is implied.

## Baseline and isolation

- Clean archive of [dc9c88b](https://github.com/T-rex-G/nebulavisory-website/commit/dc9c88bdc7741e0cd73b15c4994e78a9ab8cbedf). Node 26.15.1, npm 11.21.3, locked install with lifecycle scripts disabled. Astro diagnostics, strict noEmit, build and fixture suite passed. Existing browser suite passed 144/144 with one worker. Separately verified the [previous hosted review](https://github.com/T-rex-G/nebulavisory-website/actions/runs/51789854734).
- Added the isolated study sources to the clean tree and repeated diagnostics, TypeScript and build. Removed an unused template argument. Final diagnostics reported zero errors, warnings and hints. The build reports the expected empty publications collection. No invented posts. All 56 compiled files matched the baseline. The SHA-256 of the sorted visitor manifest was `cc043a6a958ae6234d62189b28ea722fd86399ec22d370a0391731bf57b8b56e`. Recreate with `find dist -type f | LC_ALL=C sort | xargs sha256sum | sha256sum` on Linux.
- Local GET and HEAD only with the baseline headers. No new external origins, contact intake, registration, analytics or storage. The header directory and footer use existing routes. Registration remains closed. The audit identifies unresolved release risks. Local policy tests do not cover a future host.

## Study checks

[Runner](verify.mjs) on Linux x64, two CPU quota, loopback. Playwright 1.66.1 with system Chromium 156.0.8078.79, Firefox 162.0.1 and WebKit 27.2. Local Playwright host preflight skipped with preinstalled browser libraries. All three engines ran. The repository CI exercises the visitor implementation. This comparison ran separately.

| Coverage | Observed result |
| --- | --- |
| 36 sessions, 1,647 assertions | No failures in the complete rerun. Includes branding, contacts, local links, fonts, header open and close, Escape, focus return, disclosure, art controls and reversible chapter selection. |
| 108 layout combinations | 320×568, 375×667, 390×844, 430×932, 667×375, 844×390, 768×1024, 1024×768, 1280×720, 1440×900, 2560×1440, 3840×2160. No remaining measured horizontal page overflow or tested control collisions. |
| Reduced motion and JavaScript disabled | Layout sweep found no running CSS animations in reduced motion. Static runs checked the directory, research disclosures, headings and both primary destinations at phone and desktop widths. No script required to understand the examples. |
| Privacy and interaction | No foreign requests or unexpected client failures in the sweep. Storage surfaces checked in script-enabled cases were empty where supported. Simulated taps fired touchstart and changed state in all three engines. Firefox and WebKit reported zero maximum touch points, so that property alone was an ineffective test. |
| 27 axe 4.14.1 scans | Zero reported violations in the selected WCAG A/AA tags with menu or research open. Color contrast flagged for manual review in every scan. Solid pairs computed at 6.21 to 1 for dark text on orange, 10.13 for silver on graphite and 17.00 for ink on paper. Manually recheck image overlays and all focus states on target hardware. |

**Corrections.** A WebKit resize exposed a 151 px overflow at 390 px in the terrain image. Explicit width bounds fixed the diagram. The first short landscape pass left Current’s action below the fold at 844 × 390. A final narrow CSS change for short landscape moved the action up. Its follow-up sweep across all 12 sizes in all three engines added 279 assertions with no failures or remaining below-fold observations. We also replaced the slow Canvas redraw in Horizon with the static fallback. See [GPU trial](Graphics.md) and [component tradeoff](React.md). The photography-style hand stays still.

**Company detail.** In isolated Chromium trials the 390 × 810 DPR 3 view made 50 pixel writes in 813 ms while opening. At 880 × 810 DPR 2 it made 42 in 844 ms. Zero further writes in 500 ms windows after settling and offscreen. These count canvas writes, not presented frames. Synthetic touch checks distinguished a sideways drag from a tap and preserved vertical scrolling and pinch zoom. The isolated renderer exercised four readings, arrow rotation, reset, context events and cleanup in all three engines.

**Evidence.** [Inventory and checksums](evidence.tsv). All 60 review files decoded. Six continuous, silent MP4s are H.264 at original CSS viewport resolution, DPR 1. Opening loops sampled at 8 fps can coalesce repeated frames. Browser recordings show actual local playback, including any dropped or repeated frames. [Capture script](capture.mjs) uses timed programmatic native scrolling and browser clicks or taps. Full-page stills use the reduced-motion layout to show the complete reading order without sticky overlap. No new Lighthouse or field comparison is claimed.

## Pending review

On a physical iPhone, check Safari chrome changes, safe areas, short landscape, 200% zoom, text sizing, keyboard and VoiceOver reading order, drag versus vertical pan, pinch zoom, return from background, Reduce Motion and Low Power Mode. Repeat on constrained Android. Ask representative readers to identify the category, intended value, first focus and next action after ten seconds. Current participant count is zero. Requalify routes, hosting, copy, rights, legal responsibilities and workload after approval.
