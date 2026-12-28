# Horizon qualification

27 December 2026 · [Compiled source](https://github.com/T-rex-G/nebulavisory-website/commit/7544533ba505edc1c44afc0c8cadf0db28a027db) · [Mobile evidence](Phone.md) · [Risks and decisions](Findings.md)

## Identity of the test subject

The remote and local starting point matched [Gate A](https://github.com/T-rex-G/nebulavisory-website/tree/e591226a955062eccdf7e0962945f6cee0a9ccaf). A rebuilt baseline produced the same manifest digest as [the earlier integrated checkpoint](https://github.com/T-rex-G/nebulavisory-website/blob/dc9c88bdc7741e0cd73b15c4994e78a9ab8cbedf/docs/Checks.md), `cc043a6a958ae6234d62189b28ea722fd86399ec22d370a0391731bf57b8b56e`. Either snapshot remains available for comparison. Build the historical revision separately to recover its preview. No remote ref needs to move backward.

| SHA-256 | Input |
|---|---|
| `89dd6926d9ecb1f9996238d2a57c9fd59261f0cef19b18362242ab77dcf6233c` | `git archive --format=tar 7544533 -- .nvmrc package.json package-lock.json astro.config.mjs tsconfig.json src public scripts` |
| `1e99d2867841db22e918ebe38b53e7ca7b3f4c5fdfe061a5f4f2bd5ae85b51b0` | [Compiled file inventory](horizon/artifact.sha256) from `find dist -type f \| LC_ALL=C sort \| xargs sha256sum` |

The digest covers the inventory including filenames. Run `sha256sum -c docs/horizon/artifact.sha256` from the root to check every built file, then run `node scripts/check-build.mjs` to detect extras. The final commit includes the evidence. Verify the exact GitHub [push run](https://github.com/T-rex-G/nebulavisory-website/actions/workflows/review.yml?query=branch%3Acreative%2Fcorporate-v0.5) by matching its head SHA to the review URL. The run ID is assigned after the commit.

## Local checks

| Area | Observations on compiled pages |
| --- | --- |
| Fresh archive | The lock and [CycloneDX inventory](Controls.md) matched. A scripts-disabled clean install, the live npm advisory check (zero reported), Astro diagnostics (85 files, zero errors, warnings or hints) and strict TypeScript passed. Two builds reproduced all 59 output files. Astro issued an empty-publications build warning. No research is published. Isolated draft and approved-publication fixtures exercise both outcomes. |
| Browser suite | 150 passed, 50 per engine, two workers, no retries or skips. Local Chromium 156.0.8078.79, Firefox 162.0.1 and mobile-emulated WebKit 27.2 on Linux. The local runner used system Chromium and skipped Playwright’s host dependency preflight. The hosted job installs the revisions in the lockfile. Separate publication and registration fixtures passed in all three engines. |
| Access | No axe violations in the tested A/AA rules at 390 × 844 and 1440 × 900 across the eight routes and selected expanded states. Exercised Tab, Escape, focus restoration, touch and keyboard alternatives to dragging, no JavaScript, enlarged text, reduced motion, delayed assets, URL fragments, history, missing Canvas and motion reversal. This covers specific states, not WCAG certification. |
| Layout | [48 viewport sizes](../scripts/scales.mjs) from 320 × 568 to 3840 × 2160 including short landscape, breakpoint edges and equivalent reduced CSS widths at 200% zoom. All 384 Chromium route and size combinations passed. Simulated pinch zoom changed page scale from 1 to 1.40 closed and 1.56 open on Company. |
| Lifecycle | Company reported zero layer paints and unchanged view timelines in each of four 1.8 s windows at rest and offscreen, phone and desktop. The [WebGL test](../scripts/scene.mjs) passed real software context loss, static substitution, restoration, reverse scroll and disposal. |
| Isolation | The [build guard](Controls.md) verified preview-only output. All 24 negative artifact cases were rejected and the clean copy passed again. [Six deliberate browser faults](../scripts/browser-controls.mjs) were detected, covering an off-palette color, a hidden drawing, blank pixels, a broken sphere control, late displacement and a CSP-blocked external image. |

**Review and corrections.** The first Chromium run had five failures. Two route checks still expected early access in the header, one expected the previous proposition, one caught a mobile motion issue and axe flagged contrast on Contact. Separate visual checks found font movement and crowded wide-screen controls. The checks now follow the footer route for closed access, and the corrected build passed a full rerun. The visual review also removed an unexplained folded surface and wave. The [replacements](Findings.md) label the two possible destinations, the two explanations for a decoy contact and the distinct permissions to read and publish. Reviewed the route captures and sampled both tour recordings. No frames from the superseded design or partial earlier benchmark are used for the comparison.

## Performance

[Measurements and ranges](horizon/Comparison.md) · [Raw visits](horizon/visits.jsonl) · [Lab samples](horizon/lab.jsonl)

Three alternating trials on each build at 390 × 844 (2×) and 1440 × 900 (1×) cover eight routes, 96 visits in total. After the workspace interruption the last complete pair of desktop passes (visits 81 through 96) ran in a new browser process. The Node, OS, CPU model and quota, renderer, browser version, test commits and two artifact digests matched. Both timestamps are recorded in the raw file.

| Home | Gate A | Horizon | Tradeoff |
| --- | ---: | ---: | --- |
| Phone, median main-thread share during scroll | 27.1% | 12.0% | 349 KiB opening, then 300 KiB extra through the story |
| Desktop, same six-second path | 44.6% | 22.7% | 572 KiB opening, then 963 KiB extra through the story |

The default low-core path blends prepared frames. It kept the opening transfer level and moved work out of scrolling at the cost of later image downloads. The new scroll windows showed no long tasks or callback gaps over 50 ms. The median 95th percentile gap between displayed frames was 18.3 ms on phone and 19.1 ms on desktop. Browser tasks at startup remain a risk. The longest observed Horizon task was 136 ms on Company.

Company trades more work for inspectable depth. Median task share during the drag rose from 6.2% to 12.5% on phone and 11.8% to 23.7% on desktop. Drag callbacks stayed under 50 ms in all candidate runs. There was one longer gap during desktop opening. Home and Company had zero application animation callbacks during the sampled settled and offscreen windows. All 48 candidate visits passed [route budgets](../scripts/budgets.mjs). The larger diagrams, the Company interaction cost and sustained mobile use need founder and device review.

**Typography follow-up.** The 96 visits and video captures used [099bf26](https://github.com/T-rex-G/nebulavisory-website/commit/099bf260a0664bf3f2953e2432bb875733cf2e7a). Delaying font delivery exposed an extra line in the desktop Technology title. The [correction](https://github.com/T-rex-G/nebulavisory-website/commit/7544533ba505edc1c44afc0c8cadf0db28a027db) changed only Technology HTML and its CSS in the compiled output. A new three-engine test checks the break and clearance at 1440, 1920 and 3840 pixels before and after loading the fonts.

[12 additional matched visits](horizon/technology.jsonl) used the same harness with the route loop restricted to Technology. The candidate’s maximum observed opening shift at 1440 px fell from 0.07057 to 0.01103. Phone remained at zero. The corrected page transferred 166 / 271 KiB on phone / desktop, within 195 / 295 KiB limits. Median opening LCP on loopback measured 184 / 196 ms against Gate A’s 192 / 200 ms. The linked comparison report retains the original values so the issue is visible.

**Lighthouse 13.8.0.** Three runs per Home preset in headless Chromium 156, fresh lab profiles over loopback. Default simulated mobile throttling, then desktop preset. One pair ran before the interruption and two afterward. The Home artifact stayed identical.

| Preset | Performance, median (range) | LCP, median (range) | Max blocking time | Max CLS |
| --- | --- | --- | --- | --- |
| Mobile | 97 (95–97) | 2.63 s (2.55–2.78) | 59 ms | 0.0019 |
| Desktop | 100 | 0.76 s (0.72–0.80) | 0 ms | 0.0027 |

Mobile missed the 2.5 s LCP goal in all three runs. Test responsive Iris encoding and the delivery path on actual devices before any release. Accessibility and best practices each scored 100. SEO scored 58 with indexing deliberately restricted. These are synthetic observations. Field LCP, CLS and INP remain unknown.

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

The previous generated gallery, video takes and capture helpers are retained by [immutable history](https://github.com/T-rex-G/nebulavisory-website/tree/e591226a955062eccdf7e0962945f6cee0a9ccaf/docs). Original masters, Gate A studies and source remain in the checkout. This reduces current checkout size without reducing historical Git storage. Keep raw takes, temporary copies, profiles and test outputs outside Git. Follow the [retention proposal](../studies/gate-a/Audit.md) before adopting another storage service.

## Limits

The tests exercise local static documents. The preview is intentionally excluded from indexing. No physical iPhone or GPU, VoiceOver, independent customer review, real-world responsiveness, thermal, energy or hosting assurance is established. Complete the [phone checklist](Phone.md) and [release prerequisites](Launch.md) separately.
