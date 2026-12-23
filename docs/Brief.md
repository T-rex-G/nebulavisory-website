# Nebulavisory · corporate design system

**See Beyond The Unseen** · Cybersecurity Research & Engineering

This v0.5 candidate is for review. A visitor should understand why a change to software can alter a security decision, what Nebulavisory aims to help with and where to ask a useful question. Code security provides the starting point. The company’s wider interests include the services that run software and the agents that interact with them. The site offers no commercial service.

## Design decisions

| Destination | Visitor task | Visual decision |
| --- | --- | --- |
| [Home](previews/phone-home.webp) | Understand the intended value. Follow the story or go straight to Technology. | The existing Iris resolves into fibers. The bright route stands for the path under examination. On the final band the lens returns as a negative print, with the two next steps together on paper. |
| [Technology](previews/desktop-technology-full.webp) | Trace one dependency, distinguish possible impact from tested exposure and reconsider a restriction. | A single, wide branching drawing replaces the radial inventory. Trace, Validate and Retest change the evidence on that drawing. A separate recovery example asks when a service may regain access. |
| [Research](previews/phone-research-full.webp) | Find a relevant question and follow the reasoning. | A dark index leads into illustrated readings on paper. A crossing, a deviation, a permission boundary and interrupted histories distinguish topics. Native disclosures work without script. |
| [Company](previews/phone-company-layer.webp) | Understand the mission and the distinction between evidence and permission. | A hand supports a sphere. The two halves remain visible as a single four-part core opens for closer inspection. The text explains an unfamiliar sign-in. |
| Trust, Contact and Early access | Check scope, choose an email address or confirm availability. | A single passage through a boundary introduces authorization. Two separate paths identify contact channels. A still horizon accompanies the closed status and actionable links. |
| Navigation | Reach the right destination without completing an animation. | Put Contact last in the masthead. Keep Early access accessible with its status on the page and mobile menu. The footer groups related reading, the two addresses and a return to the tagline. The real 404 offers a route home and a way to report a broken link. |

## Reusable rules

- **Identity.** Keep the [official mark](../public/mark.svg) intact. Use the two-line tagline as the primary Home heading and the exact name as the wordmark. Keep the descriptor distinct from the supporting proposition.
- **Palette.** Start from ink `#020202` and neutral graphite, with silver `#C5C5C5` and paper `#F5F5F5`. Use `#FF5427` for action, optical alignment, selection and material changes. The approximate 50/40/10 balance describes emphasis. Keep readable type in ink on orange, use shape and wording alongside color, and avoid fine orange text on paper.
- **Typography.** Instrument Sans at 500 carries the large, tightly spaced headings, with regular body text and short lines. Geist Mono is for small labels and calibration indices. Use normal capitalization for prose. Keep explanatory text outside bright artwork.
- **Space.** Use the shared safe-area-aware gutter, broad editorial bands and fine rules. Keep primary controls around 44 CSS px or larger. Stack the phone lens above the headline and the short figure rail above the reading. Use inline figures on short screens.
- **Motion.** The introduction settles and can be paused or replayed. A reversible focus control examines the Iris. Native scrolling changes the scale, illuminated route and meaning of the story. The Technology illustration draws only the selected connection. A direct drag rotates the sphere. The split, illumination and reassembly stop on settling. Every interaction has a named control and equivalent text.
- **Expansion.** Add an application when it explains a distinct customer need. Add a separate destination only with enough approved material for a useful next step. Publish real research only after source, author, date, disclosure and approval checks. Keep unapproved or confidential material outside this public repository.

## Implementation

[Astro](../astro.config.mjs) builds seven pages and the error document as HTML. The [shared layout](../src/layouts/Shell.astro), [site tokens](../src/styles/site.css) and [navigation](../src/styles/shell.css) keep typography, links and metadata consistent. Tailwind supplies layout utilities. TypeScript enhances local controls. Home alone loads GSAP. Each route owns its assets and lifecycle. No client router, account, third-party runtime or storage is needed.

The [graphics study](Graphics.md) compares equivalent point rendering paths. The [earlier island trial](React.md) covers control overhead only. Native controls suit this design because no other component shares the drawing state. See [visual references](Research.md), [claim boundaries](Claims.md), [checks](Checks.md) and [release review](Launch.md).
