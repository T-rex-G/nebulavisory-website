# How the case illustrations work

On [Home](../src/pages/index.astro), Focus reveals the fictional field `privateNote` and the value `EMBER`. Both reappear in the case. The Iris is a metaphor for close observation. It has no camera input or biometric function.

## Home

[Main](../src/scripts/main.ts) owns three GSAP timelines. Copy settles in about a second. Calibration ends after 6.2 seconds on the compact tier or 8 seconds on the wider tier. The focus control can reverse while the introduction runs. Scroll, links and contact remain usable throughout. The color comes from a radial mask over a second use of the one responsive source. Pause, visibility, the menu, the viewport and the operating system’s motion preference govern playback.

[Story](../src/scripts/story.ts) measures the four native document chapters. Only the figure sticks. Scroll position controls entry, a short hold at each chapter and movement between chapters. Reversing scroll retraces the same path. The numbered links, skip link, example captions, reading text and links into Research belong to [the HTML](../src/components/Story.astro). The illustration adds no claims.

The four [source drawings](../scripts/illustrate.mjs) keep the same case file on the left. Only the evidence beside it changes. [The renderer](../src/scripts/geometry.ts) draws on demand. It requests the current image and, during a transition, its neighbor. It keeps a completed image visible while the next loads. A direct chapter jump can load just that chapter.

- **WebGL 2.** Above four reported logical cores, try a two-texture comparison. An angled edge follows the printed rows as the next page appears. The slight lift and shadow stay at the edge so settled lettering remains sharp. Release deletes textures and the program.
- **Canvas 2D.** Smaller reported CPU budgets and missing WebGL use the same images, a clipping path and a shaded edge. Both modes cap raster width at 1,200 pixels. Core count is only a hint about the device.
- **Static.** Short views, reduced motion, unavailable drawing surfaces and context loss place each illustration beside its paragraph. The HTML also carries a text description. With scripting disabled the reader can still follow the case. A restored context can resume drawing.

[The scene check](../scripts/scene.mjs) exercises responsive image selection, a direct phone jump, reverse scrolling, context loss, restoration and release. The [Gate A trial](../studies/gate-a/Graphics.md) measured a different renderer. Its performance figures do not transfer to this scene.

## Technology and Research

[The cover](../src/components/PathStudy.astro) pairs the original export with its public report. On first selection, the browser loads the local draft showing the reduced field list. A failed load keeps the original visible. The caption announces the current example. No report is generated or saved. [Build records](../src/components/Systems.astro) and [service recovery](../src/components/Decision.astro) use HTML controls and separate explanations. Research links [the four illustrations](../scripts/research.mjs) to [editorial questions](../src/content/topics/) and native disclosures. A separate [publication schema](../src/publication.ts) governs articles.

## Company

[Surface](../src/scripts/surface.ts) draws the rotating hemispheres and four tabbed sheets. The case stays readable as the shell turns. The same projection positions each tab and its touch target. [Input handling](../src/scripts/boundary.ts) distinguishes taps and horizontal drags, bounds momentum and preserves vertical scrolling and pinch. Small surfaces use a density factor of 0.52 and a raster cap of 760 px. The full tier caps width at 1,100 px. At rest the scene needs no continuous rotation.

[The hand, closed still and written case](../src/components/Boundary.astro) remain available without Canvas. Named controls provide an alternative to dragging. The [Gate A React exercise](../studies/gate-a/React.md) showed a viable island. Each current interaction has a single local owner, so Astro, strict TypeScript, GSAP and browser drawing APIs cover the work without another framework.

See [design decisions](Brief.md), [research and artwork review](Art.md) and [asset rights and regeneration](Provenance.md).
