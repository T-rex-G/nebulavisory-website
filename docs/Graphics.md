# A code change, two builds and one decision

## What to look for

| Scene | What moves and what that means | What stays uncertain or available without motion |
| --- | --- | --- |
| [Iris](motion/iris.webp) and [scope](previews/phone-applications.webp) | Focus brings out warm fibers. Scroll magnifies the lens. A separate index identifies software, digital assets and agents by stage. | A metaphor for examining context. No image input. The proposition, links and original macro plate are present immediately. |
| [Release story](comparisons/chapters.webp) | A marked source line rides above the build record. The camera turns and the assembly opens. A solid line follows the tested path and two dashed paths remain untested. A striped **Hold** plate separates permission to read from permission to act. A replacement revision enters. | The check covers one route in the earlier build. A changed dependency needs another check. No measured security events. All four chapters have a heading, summary and image description. [Static reading](previews/phone-home-full.webp) uses stills of the same model. |
| [Build comparison](motion/map.webp) | The optical barrel moves along a three-position track. Toggle Web and Worker while keeping the same question. A check in Web gives way to an absent revision in Worker, then a new question on retest. | A path through code alone cannot settle impact. This is an authored SVG illustration. Native buttons or the static reading expose all six explanations. |
| [Access](previews/desktop-technology-active.webp) | The selected question changes the path through a permission boundary. | Two requests cannot establish a result for every route. Text provides each condition. |
| [Research](previews/desktop-research-full.webp) | Compare one changed input, one decoy contact, a constrained channel and a restored setting that moved. The page changes from an index to full-sized plates with disclosures. | These are study proposals. The plates stay still so readers can compare the details. Every question has text and a native disclosure. |
| [Company](motion/company-phone.webp) | A record is the nucleus. The grain of the surface moves aside, revealing forks for competing explanations and paired arcs for independent evidence. The outer rim limits authority. Tap center to edge or use the named controls. | An unusual sign-in alone cannot establish who used an account or authorize suspension. Drag to rotate, or use arrows. Reduced motion changes pose immediately. The [static version](previews/company-static.webp) includes the explanation. |

The hand is an unchanged generated still. Light on the palm comes from a separate CSS layer. The sphere is a 3D point model rendered onto a transparent plane. There is no rigged hand, real-world tracking or physical interaction. Trust, Contact and the missing page use the same layered materials for filing, correspondence and a broken connection. They carry no operational data.

## How it runs

[Native scroll](../src/scripts/story.ts) determines chapter positions in both directions. A paused GSAP timeline follows the opening. The small-screen camera uses the space above the text. The first plate prepares near the viewport and the stage releases its textures when sufficiently far away. Short displays and reduced motion get the full reading sequence. The [plate renderer](../src/scripts/geometry.ts) projects each plane and edge, draws engraved textures, and changes reflection, occlusion and magnification with the viewing angle. This is a custom orthographic projection in Canvas 2D. No frame sequence or WebGL scene download.

Early measurements caught a heavy drawing path. It repeated a filled silhouette at multiple depths for every edge. One six-second drive on [that local iteration](https://github.com/T-rex-G/nebulavisory-website/commit/f76f17a920b46d2c80b51296c8528a23afcce682) took 93% browser task time on phone and 99% on desktop. The revised renderer walks the rounded rim, projects just the visible side wall and its two highlights, stores the stationary light and guide marks, and stops camera adjustments at the reading positions. Only the supported path carries a moving dot. See the [final measurements](Checks.md) against the earlier review.

Five 660 × 440 textures, the 708 × 590 calibration surface and the same-sized stage would need about 8.7 MiB together at four bytes per pixel. At the maximum scale, five 990 × 660 textures and a 1200 × 1000 stage and backdrop are about 21.6 MiB. These are raw pixel estimates excluding browser copies, buffers, fonts, the Iris and compositor memory. Static fallback sizes are 744 × 620 and 1440 × 1200.

[The sphere](../src/scripts/surface.ts) samples one seeded material. The shell and core keep their sample identities through rotation, opening and reversal. A 512-entry ramp resolves accumulated light. Small renders use up to 640 pixels per side and 12,250 points, larger ones up to 896 and 20,000 points. [Input and lifecycle](../src/scripts/boundary.ts) distinguish a tap from a drag, allow page scroll and pinch, sleep after settling and handle suspension and context restoration.

## Equivalent sphere trial

[Reproduce](../scripts/graphics.mjs) with `node scripts/graphics.mjs` in the browser used for [measurements](Checks.md). Each of two sizes runs Canvas, streamed WebGL 2 and resident WebGL 2, then reverses order. Each trial covers 96 requested animation frames, including opening, selecting, pointing and closing. The streamed variant uploads projected points. The resident variant uploads the material once and projects it in GLSL with uniform updates. Each draws directly to a visible surface. Readback for comparisons happens outside the timed loop.

Chromium 156.0.8078.79 on Linux. The WebGL implementation was **SwiftShader**, a software renderer. Ranges span the two trials. Submit is JavaScript call time. A short submit can leave the actual rendering work queued. The interval and elapsed columns include that effect.

| Side | Renderer | Wall seconds | Task ms | p95 submit ms | p95 interval ms | Gaps over 50 ms |
| --- | --- | --- | --- | --- | --- | --- |
| 640 | Canvas 2D | 1.64–1.65 | 266.7–295.53 | 4.3–5.1 | 16.7 | 0.0 |
| 640 | WebGL 2 · streamed | 1.68–1.73 | 842.36–898.67 | 1.2–1.4 | 16.8 | 0.0–1.0 |
| 640 | WebGL 2 · resident | 1.6–1.73 | 756.7–909.19 | 0.1 | 16.7 | 0.0–1.0 |
| 896 | Canvas 2D | 1.61–1.7 | 360.58–441.2 | 5.0–6.4 | 16.7 | 0.0–1.0 |
| 896 | WebGL 2 · streamed | 1.76–1.89 | 1408.56–1657.32 | 0.7–1.9 | 33.3–33.4 | 1.0–2.0 |
| 896 | WebGL 2 · resident | 1.78–1.83 | 1419.05–1554.41 | 0.1–0.2 | 33.3 | 1.0 |

Across closed, partially open and open poses at both sizes, the largest mean absolute RGB channel difference from Canvas on black was 3.064 out of 255 on the visible artwork. Each WebGL trial suspended draws on simulated context loss, rebuilt the resources and recovered the three-region light counts. All trials removed the surface. [Raw trials](graphics.json) include submission, scheduling, task work, heap samples and pixel checks. A region count cannot establish perceptual equivalence.

The visitor path keeps Canvas 2D. It renders the intended material without a second shader implementation, a GPU capability check or a new framework. The resident experiment tests a different architecture from per-frame CPU uploads. Real mobile GPU scheduling, power, heat and memory remain open. Reconsider the resident renderer on representative devices before increasing point density or introducing multiple interacting volumes.
