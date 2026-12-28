# The optical field and the cutaway

[Home](../src/pages/index.astro) gives the opening to the Iris. The composition closes the circle in two different ways. Focus reveals a finer layer of paths inside the optical surface. Entering the case brings those paths into focus at the scale of one field in a file. No camera, identification or live data is involved.

## Home

[Main](../src/scripts/main.ts) owns three GSAP timelines. Copy settles in about a second. Calibration ends after 6.2 seconds on the compact tier or 8 seconds on the wider tier. The focus control can reverse while the introduction runs. Scroll, links and contact remain usable throughout. The color comes from a radial mask over a second use of the one responsive source. Pause, visibility, the menu, the viewport and the operating system’s motion preference govern playback.

[Story](../src/scripts/story.ts) measures the four native document chapters. Only the figure sticks. Scroll position controls entry, a short hold at each chapter and movement between chapters. Reversing scroll retraces the same path. The numbered links, skip link, example captions, reading text and links into Research belong to [the HTML](../src/components/Story.astro). The illustration adds no claims.

[Field](../src/scripts/geometry.ts) has two moving tiers. It receives a pose and a travel fraction, without a clock or an animation loop of its own.

- **WebGL 2.** On a larger reported CPU budget with an available context, one additive draw projects 67,584 points. The vertex index addresses strands, a veil and calibrated terminals. The vertex program unfolds the arc, separates possible destinations in depth, rolls toward the tested route, marks the approval boundary and turns back the revised path. The fragment program shapes the grain. Raster width is bounded at 1,200 px. Programs are deleted and canvas dimensions cleared on release. No streamed model, external shader or additional framework.
- **Canvas 2D.** At four or fewer reported logical cores, or when WebGL 2 is unavailable, blend local renders of the same four poses. Keep endpoint positions fixed so their labels remain readable. Only neighboring poses are requested as needed, with at most four images held while the scene is active. This trades deferred bytes and intermediate depth for less work during scrolling. Core count is a coarse hint. A desktop in a constrained container can take this path and a phone can take the other one.
- **Static.** Compact heights, reduced motion, a missing drawing surface and lost contexts return the chapter figures to the text. Native links and descriptions remain available. A restored context can resume. The [generator](../scripts/illustrate.mjs) renders the same shader at high resolution before producing phone and wide WebP files. A script-free visit uses the static figures.

The [Gate A trial](../studies/gate-a/Graphics.md) motivated a selective GPU path. Its percentage improvement belongs to its own camera experiment. See [current measurements](horizon/Comparison.md) for the integrated site.

## Company

[Surface](../src/scripts/surface.ts) generates shell and interior samples in three dimensions. Projected coordinates, visible depth and region identity drive picking as the object turns. The same set of relationships can be selected by name. [Input handling](../src/scripts/boundary.ts) distinguishes taps and horizontal drags, bounds release momentum, restores the object on reset and preserves vertical scrolling and pinch. Small surfaces use a density factor of 0.52 and a raster cap of 760 px. The full tier caps width at 1,100 px. The ordinary resting state needs no ongoing rotation.

The hand, still and text load independently of Canvas. The projected material does not require a second WebGL context, a scene graph or a new vendor bundle. [The Gate A React exercise](../studies/gate-a/React.md) showed a viable island. Here each interaction has a single local owner. A stateful, shared workspace could justify revisiting that decision.

## Content and maintenance

Astro owns routing, metadata and the shared shell. Strict TypeScript guards editorial schema and browser behavior. Tailwind supplies utility styles while CSS owns layout, tokens, focus and material changes. Technology has independent build and inspection choices. Research uses validated Markdown with native disclosure and a separate [publication schema](../src/publication.ts). Reading pages never initialize the optical renderer. No new data store or external runtime service.

See [asset rights and regeneration](Provenance.md), [the design specification](Brief.md) and the [previous renderer study](https://github.com/T-rex-G/nebulavisory-website/blob/dc9c88bdc7741e0cd73b15c4994e78a9ab8cbedf/docs/Graphics.md).
