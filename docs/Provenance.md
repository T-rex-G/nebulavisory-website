# Horizon · Asset and dependency register

[Artwork review](Art.md) · [Visitor media digests and sizes](../scripts/visitor-media.json) · [Dependency and notice checks](Controls.md) · [Design decisions](Brief.md)

The reviewed scope is commercial website use and publication of this project’s source and review materials. Keep all upstream notices. Public repository access grants no general license to the brand, artwork or code. Before launch, the founder and counsel must confirm title, contributor permissions, generated-output terms, applicable jurisdiction and trademark use.

## Visitor artwork

| Material | Source, rights and treatment |
| --- | --- |
| [Official SVG](../public/mark.svg) and [favicon](../public/icon.svg) | Supplied Nebulavisory identity. Both files match the [Iris checkpoint](https://github.com/T-rex-G/nebulavisory-website/tree/cc52589071312510c95aa6f6c5810075e43dfb53/public). The light header adjusts brightness in CSS. No geometry change. |
| [Iris master](../studies/iris.png) and [two sizes](../src/components/Iris.astro) | The original generated macro illustration and both WebPs match that checkpoint byte for byte. Project-authored SVG scales, optical mask and GSAP timing. No stock subject or camera input. |
| [Hand master](../studies/hand.png) and [composite](../src/components/Boundary.astro) | Original generated image of an adult woman’s hand. The PNG and both WebPs match the [previous integrated checkpoint](https://github.com/T-rex-G/nebulavisory-website/tree/dc9c88bdc7741e0cd73b15c4994e78a9ab8cbedf). CSS shapes illumination and the wrist fade. Fingers remain still. |
| [Company sphere](../src/scripts/surface.ts) | Project-authored point sampling and projection for the shell. Original Canvas drawings for the four case sheets and their tabs. [Input and motion](../src/scripts/boundary.ts) use local browser APIs. The [still generator](../scripts/sphere.mjs) draws the closed fallback. |
| [Home case](../scripts/illustrate.mjs) | Four original illustrations in two sizes. [Shared drawing code](../scripts/print.mjs) renders original page layouts, lettering, clips, file tabs and stamps using local fonts and Chromium. Sharp encodes the WebPs. [WebGL 2 and Canvas 2D](../src/scripts/geometry.ts) implement the reversible page comparison. |
| [Agent permissions](../src/components/Fold.astro) and [closing](../src/layouts/Shell.astro) | Home reuses the third research drawing with a written explanation. The closing reuses the small Iris. The folded texture from Current remains in the Gate A study only. |
| Technology and Research | The [drawing source](../scripts/research.mjs) uses the same print routine for the export, its draft, the decoy lens and four research examples with thumbnails. The [build records](../src/components/Systems.astro) and [recovery decision](../src/components/Decision.astro) use authored HTML, CSS and SVG. All records are fictional. |
| Sharing and review | [Sharing card](../public/share.jpg) uses the mark, local type and optical artwork. [Error graphic](../src/pages/404.astro), arrows and interface glyphs are project SVG. [Browser tours](../scripts/tour.mjs) and stills capture local pages. No third-party screenshots, external footage, music or customer material. |

The [earlier provenance record](https://github.com/T-rex-G/nebulavisory-website/blob/dc9c88bdc7741e0cd73b15c4994e78a9ab8cbedf/docs/Provenance.md) records OpenAI image generation for Iris and the hand. [Terms of Use](https://openai.com/policies/terms-of-use/) and the [Services Agreement](https://openai.com/policies/services-agreement/) assign available output rights under the applicable agreement and law. No exclusivity or independent copyright determination is implied.

[OriginKit Hero 19](https://www.originkit.dev/sections/hero-19) and [Folding Particle Shell](https://www.originkit.dev/components/folding-particle-shell?preset=base) informed the interaction review. No exported component, preset, asset or shader was imported. The [new design references](Art.md) also informed decisions only. Their code, screenshots, stock assets and templates remain outside the repository. The [reference notes](../studies/gate-a/Research.md) record limits on access and reuse. Recheck [OriginKit’s terms](https://www.originkit.dev/docs/licensing) before considering any future import.

## Dependencies and attribution

- [Instrument Sans](../public/licenses/instrument-sans.txt) and [Geist Mono](../public/licenses/geist-mono.txt) use unmodified Latin variable WOFF2 from Fontsource 5.3.1. [SIL OFL 1.1](https://openfontlicense.org/ofl-faq/) permits commercial embedding and redistribution with the notices. Verify reserved names before modification.
- [GSAP 3.15.1](https://gsap.com/community/standard-license/) uses its Standard License for integrated website animation. Preserve GSAP and CSSPlugin banners. No standalone distribution or competing visual builder. [Tailwind 4.3.5](../public/licenses/tailwind.txt) contributes generated CSS with its MIT notice.
- [Package versions](../package.json), [immutable resolutions](../package-lock.json) and [CycloneDX inventory](../studies/gate-a/baseline.cdx.json) retain the reviewed dependency graph. Astro, its checker, Tailwind’s Vite plugin and Node types use MIT. TypeScript, Sharp and Playwright use Apache 2.0. Axe and its adapter use MPL 2.0. [FFmpeg](https://ffmpeg.org/legal.html) terms depend on build options. Tool executables and dependency trees stay out of the visitor files and source distribution. Resolve the remaining package notice and native library obligations before distributing any such tools.

## Reproduction

A normal build uses committed renditions. For a deliberate artwork update run `node scripts/research.mjs`, `node scripts/sphere.mjs --sphere-only` and `node scripts/illustrate.mjs` as needed. Omit the sphere flag only when also regenerating the hand encodings. Set `CHROMIUM_PATH` for a local Chromium binary or use Playwright’s installed Chromium. The print routine uses the pinned local typefaces. It requires no WebGL context. Regenerate both the Home and Research sets after changing shared drawing code. Use `node scripts/share.mjs` against the compiled review server on port 4326 for the 1200 × 630 card.

Browser, graphics driver and encoder versions can affect pixels. Review visual output, rights, metadata and the exact file diff before updating hashes with `node scripts/inventory.mjs --write-assets`. Rebuild and verify the manifest. Review media stay outside the visitor bundle.
