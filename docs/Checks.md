# Qualification · 13 December 2026

## Functional and visual review

- **36 of 36 Playwright tests passed** in Chromium 156, Firefox 162 and WebKit 27.2 on Linux. Astro check reported zero errors, warnings or hints. The locked npm audit returned zero known vulnerabilities on the review date.
- Tested 320, 390, 768, 1024 and 1440 px widths. Inspected desktop, tablet and phone renders, including wide and short layouts, the two real-time recordings and the WebKit phone view. Adjusted the desktop horizon to clear the header, moved the fade behind the title, balanced the paragraph and gave portrait tablets a separate crop. The official mark and favicon match V2 byte for byte.
- The [suite](../tests/prototype.spec.ts) checked exact headline text, neutral full-page pixels in Chromium, decoded art, keyboard activation, modal focus return, nested privacy, reduced motion, offscreen suspension, synthetic visibility changes and JavaScript-disabled operation. A Firefox no-script test initially timed out inspecting a JavaScript property. It now checks the native open attribute and visible content, and passed in the full rerun.
- Axe reported zero violations for the selected WCAG A and AA rules on the opening view, research and initial registration state at 390 and 1440 px in all three engines. This covers a subset of accessibility requirements.
- The offline document passed image and font loading, pause, research, registration, confirmation, withdrawal and reset. WebKit and Firefox opened the saved file directly. Chromium received the identical document via one intercepted loopback response due to the host’s file URL restriction. No other requests were observed.
- The stills show the stable reduced-motion rendering. Chromium recorded the interactions at 390 × 844 and 1440 × 900. Silent H.264 at 25 fps and 12 fps animated WebP previews demonstrate timing. Phone and tablet layouts are emulated.

## Loading

One Lighthouse 13.8.0 lab pass per profile against the local static build, headless Chromium 156. Simulated mobile at 412 × 823, 150 ms RTT, 1,638 Kbps, 4× CPU slowdown. Desktop at 1350 × 940, 40 ms RTT, 10,240 Kbps, 1× CPU.

| Profile | Performance | Accessibility | Best practices | SEO | Largest paint | Blocking time | Layout shift |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 98 | 100 | 100 | 58 | 2.4 s | 10 ms | 0.001 |
| Desktop | 100 | 100 | 100 | 58 | 0.7 s | 0 ms | 0.001 |

The preview deliberately disables indexing. The content policy blocked the audit’s separate robots.txt request. Keep these restrictions until a release review. Scores will vary with the connection and device.

## Sustained motion

The [profile script](../scripts/profile.mjs) measures DevTools main-thread task duration as a share of elapsed time on an unthrottled local visit. It counts page-requested frame callbacks and observed atlas attribute mutations without adding a continuous frame loop. Chromium reported three processors, so these measurements use the conservative animation path.

| View | Encoded page | Active 7.5 s | Settled 12 s | Scrolled away 5.5 s | Idle / offscreen frame callbacks |
| --- | ---: | ---: | ---: | ---: | ---: |
| 390 × 844 at 2× | 345 KiB | 6.99% | 0.00% | 0.31% | 0 / 0 |
| 1440 × 900 at 1× | 580 KiB | 8.50% | 0.00% | 0.30% | 0 / 0 |

Each visit fetched just one WebP. Active samples counted 450 and 446 frame callbacks respectively. These are scheduling counts. They cannot establish displayed frame rate. After playback ended and after scrolling away there were zero atlas mutations and zero layouts in both measured windows. The JS heap ranged from 1.7 to 3.1 MiB at sample boundaries, excluding graphics memory.

For context, [V2](https://github.com/T-rex-G/nebulavisory-website/blob/cc52589071312510c95aa6f6c5810075e43dfb53/docs/Checks.md) reported 35% phone and 63% desktop task time for the particle study during a shorter, continuously moving sample. Another scene scored 90 on mobile and could fetch artwork from a different scene. V3 removes both runtime patterns. The windows differ, so the numbers are indicative.

## Privacy, security and remaining gates

The page accepts fixture identifiers and a checkbox only. Tests covered blank, invalid, duplicate, pending, confirmed, withdrawn, unavailable and quota states, plus closing during the delay. There were no submission requests, remote assets, signup cookies or web storage writes. The [preview policy](../public/_headers) denies connections, form actions and framing. This covers the preview only.

No cookie-consent interface is warranted for this implementation. It uses no analytics, trackers, advertising identifiers or nonessential device storage. Reassess if hosting, scripts or storage change, including any host logs or cookies. The simulated mailing checkbox illustrates a separate future permission. See the [EU online privacy guidance](https://europa.eu/youreurope/business/dealing-with-customers/data-protection/online-privacy/index_en.htm). GitHub has its own policies when viewing repository files.

Physical iPhone Safari, VoiceOver and other human assistive-technology review, prolonged battery use, real networks and production security remain unverified. Before collection, resolve controller identity, applicable Tunisian declarations and authorizations under Organic Law 2004-63, GDPR and electronic communications scope, international transfers, processors, retention, disclosure, consent evidence and rights handling. There is no live subscriber system or approval to launch.
