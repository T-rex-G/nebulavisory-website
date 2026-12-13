# Nebulavisory · v0.2 design proposal

The [verified v0.1 branch](https://github.com/T-rex-G/nebulavisory-website/tree/002bdf3ea82e6f77d04eb71e0cd0001756599126) supplies the engineering baseline. The [original Iris](https://github.com/T-rex-G/nebulavisory-website/tree/cc52589071312510c95aa6f6c5810075e43dfb53) and [V3](https://github.com/T-rex-G/nebulavisory-website/tree/9f0ec6af21c3b7d30b72c467c1fc074370ed6f84) remain independent references. We verified all three local and remote revisions before branching.

Preserve the mark, the exact tagline, the detail of the original iris and a direct route to the simulated invitation. Carry a single orange signal through four research questions. Keep the questions legible and the page navigable with motion or scripting disabled. These are editorial proposals for review.

## Design system

- **Signature.** Keep the original SVG and two fixed headline phrases. The default silver iris has an orange center control and graduated scales. Focus reveals a second rendering of the same fibers through radial and angular masks, followed by 128 curves. The focal button remains still. The mark never morphs.
- **Color.** Aim for about 50% perceived ink and graphite, 40% neutral contrast and at most 10% signal emphasis. Ink #020202, graphite #0B0B0B, dialog #141414, silver #C5C5C5, white #F5F5F5, invitation #E9E9E9. The original #FF5427 marks the primary invitation, active navigation, selected paths, consent and focus. The warm reveal is temporary and user-controlled. Keep reading text neutral. The light band reverses the action to ink.
- **Contrast.** The signal and ink pair measures 6.47:1. Orange on the research background measures 6.14:1. A thicker rule and current-step semantics identify navigation progress. Words, icons, borders and focus outlines carry meaning independently of color.
- **Type and space.** Instrument Sans 500 for display, 400 for prose and 600 for the primary action. Geist Mono 500 for figure numbers and chapter cues. Display headlines use close tracking and 0.98 line height. The fluid 8–14 px unit and 5.55% desktop gutters preserve v0.1’s alignment. Phone gutters are 6%. See [site tokens](../src/styles/site.css) and [story layout](../src/styles/story.css).
- **Scroll.** The iris opens into the same radial pattern as the first diagram. Its field unfolds into a terrain, separates into a protected volume and a decoy, passes through permission planes and reconnects as a recovery loop. One orange route links the questions. The drawing is illustrative throughout.
- **Timing.** The headline resolves across two phrases 95 ms apart. Calibration settles after 9 or 12 seconds, with pause and replay. Focus reverses from any point in its 1.83 s transformation. Dialogs translate and scale for 380 ms while text retains full contrast. Native scrolling drives the story without snapping, wheel interception or an autoplay chapter timer.
- **Phone.** The normal optical assembly fits within 37.5% of the small viewport height and the CTA stays above the fold on the tested portrait layouts. The story uses a 43% sticky strip for the illustration and four jump links. At 570 px height or less, with reduced motion, or without scripting, each illustration sits beside or above its question. The longest reading path still offers direct contact and waitlist access in the opening view.

## Visual comparison

| Review point | [v0.1](https://github.com/T-rex-G/nebulavisory-website/tree/002bdf3ea82e6f77d04eb71e0cd0001756599126) | [v0.2](../README.md) |
| --- | --- | --- |
| First impression | [Neutral aperture and white invitation](https://github.com/T-rex-G/nebulavisory-website/blob/002bdf3ea82e6f77d04eb71e0cd0001756599126/docs/previews/phone.png) | [Signal calibration and action](previews/phone.png), with the full professional descriptor |
| Focus | [Fine white rosette](https://github.com/T-rex-G/nebulavisory-website/blob/002bdf3ea82e6f77d04eb71e0cd0001756599126/docs/previews/desktop-focused.png) | [Warm fibers and geometric overlay](previews/desktop-focused.png) preserve the photographic detail |
| Reading | [Three disclosures and a circular diagram](https://github.com/T-rex-G/nebulavisory-website/blob/002bdf3ea82e6f77d04eb71e0cd0001756599126/docs/previews/desktop-full.png) | [Four linked questions](motion/phone-research.mp4), direct chapter navigation and illustrated static alternatives |
| Trade-off | Compact and quick to skim | More vertical reading space and drawing work during scroll. Four questions stay visible without opening controls. |

V2’s [original animation](https://github.com/T-rex-G/nebulavisory-website/blob/cc52589071312510c95aa6f6c5810075e43dfb53/src/scripts/main.ts) warmed the entire plate over 920 ms. The new mask preserves local contrast, while [V3’s corporate structure](https://github.com/T-rex-G/nebulavisory-website/blob/9f0ec6af21c3b7d30b72c467c1fc074370ed6f84/docs/previews/desktop-full.png) still guides navigation and the invitation. The key judgment for review is whether the change from natural fibers to an abstract path makes the metaphor clear enough to avoid a biometric reading.
