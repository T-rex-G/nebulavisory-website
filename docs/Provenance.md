# Asset and dependency register

Reviewed 18 December 2026. Public source is limited to the site, its own review evidence, the dependency manifest and permitted notices and assets.

| Resource | Origin, terms and use |
| --- | --- |
| [Official mark](../public/mark.svg) and [favicon](../public/icon.svg) | Existing Nebulavisory assets, unchanged from the reviewed baseline. No new trademark or third-party reuse rights granted. |
| [Iris master](../studies/iris.png), [small](../public/art/iris-small.webp) and [large](../public/art/iris.webp) | Byte-identical to the [reviewed V2 assets](https://github.com/T-rex-G/nebulavisory-website/blob/cc52589071312510c95aa6f6c5810075e43dfb53/docs/Provenance.md). Original generated macro illustration, no stock model or identifiable subject. [OpenAI terms](https://openai.com/policies/terms-of-use/) and [services agreement](https://openai.com/policies/services-agreement/) assign available output rights to the user or customer, subject to applicable terms and law. No exclusivity claimed. |
| [Company hand](../studies/hand.png), [small](../public/art/hand-small.webp) and [large](../public/art/hand.webp) | We used OpenAI image generation to create a photorealistic rendering of an adult woman’s hand for this project. No real person was photographed or represented. The OpenAI output terms cited above apply. |
| [Particle sphere](../src/scripts/surface.ts) | Project-authored geometry, lighting and Canvas 2D rendering. [CSS](../src/components/Boundary.astro) adjusts the position and reflected light of the separate hand image. |
| Artwork, interface and recordings | Project-authored optical scales, rosette, engraved curves, [procedural security illustrations](../src/scripts/geometry.ts), motion, controls and status glyphs. The [sharing card](../public/share.jpg) combines only the approved mark, existing fonts and optical illustration. Stills and silent recordings show the site alone. No globe, external gallery media, audio, paid templates or premium code. |
| [Instrument Sans](../public/licenses/instrument-sans.txt) and [Geist Mono](../public/licenses/geist-mono.txt) | Unmodified variable Latin WOFF2 from Fontsource 5.3.1. [SIL OFL 1.1](https://openfontlicense.org/ofl-faq/) permits commercial embedding and redistribution with notices. Both notices accompany the website. |
| [GSAP 3.15.1](https://gsap.com/standard-license/) | Standard license sections I–IV permit commercial website implementation, reproduction and display. Preserve proprietary notices. The client bundle includes the GSAP and CSSPlugin notices. No standalone GSAP distribution or competing visual builder. |
| [Astro](https://github.com/withastro/astro/blob/main/LICENSE), [Tailwind](https://github.com/tailwindlabs/tailwindcss/blob/main/LICENSE), [TypeScript](https://github.com/microsoft/TypeScript/blob/main/LICENSE.txt) | MIT, MIT and Apache 2.0 build tools. The [Tailwind notice](../public/licenses/tailwind.txt) accompanies the generated CSS. Use the locked packages to reproduce the build. |
| [Playwright](https://github.com/microsoft/playwright/blob/main/LICENSE), [axe-core](https://github.com/dequelabs/axe-core/blob/develop/LICENSE), [FFmpeg](https://ffmpeg.org/legal.html), [Lighthouse](https://github.com/GoogleChrome/lighthouse/blob/main/LICENSE) | Local testing or encoding tools. No tool source or binaries shipped. |

The [manifest](../package.json) and [lockfile](../package-lock.json) still select the v0.2 packages. Only the concept version and task commands changed. The static visitor build and the synthetic test are separate.

[Originkit Hero 19](https://www.originkit.dev/sections/hero-19) was listed as free. [License sections 1, 2, 4 and 8](https://www.originkit.dev/docs/licensing) allow commercial site use and modified components in genuine open-source applications without attribution. Redistribution as design assets or a component library is restricted. Third-party assets and dependencies have separate terms. We studied the preview and implementation for reference. No Originkit source or preview assets are included.

The [Codrops type demo](https://github.com/AntoineW/Codrops-GSAP-Scroll/blob/main/LICENSE) has MIT code. The [A Drift author](https://github.com/zen-aperios/a-drift) restricts reuse. Our implementation is independent of both demos. The site includes no component gallery code, screenshots, demo media or fonts. See [reference decisions](Research.md).

## Reproduction

- [plates.mjs](../scripts/plates.mjs) draws original line surfaces for Research, Contact and Early access, each in two responsive WebP sizes. [illustrate.mjs](../scripts/illustrate.mjs) produces the four motion-free 1200 × 1000 home figures.
- We encoded both hand sizes from the PNG with [Sharp](https://github.com/lovell/sharp) 0.35.6, an Apache 2.0 build dependency already in the lockfile. [sphere.mjs](../scripts/sphere.mjs) renders the sphere’s static WebP fallback. [boundary.ts](../src/scripts/boundary.ts) manages input, motion preferences, suspension and cleanup.
- [Decision](../src/components/Decision.astro) and [Model](../src/components/Model.astro) generate their SVG geometry directly. [Iris](../src/components/Iris.astro) uses the original two plates with project-authored calibration marks and a reversible sweep.
- [share.mjs](../scripts/share.mjs) composes a separate 1200 × 630 JPEG. Both social tags refer to the intended domain. Nothing was hosted at that address.
- [capture.mjs](../scripts/capture.mjs) and [capture-company.mjs](../scripts/capture-company.mjs) record the actual browser and encode the review files. [scales.mjs](../scripts/scales.mjs) captures six extra sizes with reduced motion. Browser and encoder versions can affect rasterization. Evidence files live outside the visitor build.
